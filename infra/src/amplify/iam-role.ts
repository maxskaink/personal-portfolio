import {
  AttachRolePolicyCommand,
  CreateRoleCommand,
  GetRoleCommand,
  IAMClient,
  NoSuchEntityException,
  PutRolePolicyCommand,
  UpdateAssumeRolePolicyCommand,
} from "@aws-sdk/client-iam";
import { GetCallerIdentityCommand, STSClient } from "@aws-sdk/client-sts";
import type { AmplifyDeployConfig } from "../config.js";

const IAM_PROPAGATION_DELAY_MS = 10_000;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function buildRoleName(appName: string): string {
  const sanitized = appName.replace(/[^a-zA-Z0-9+=,.@_-]/g, "-").slice(0, 42);
  return `AmplifyHostingRole-${sanitized}`;
}

function buildTrustPolicy(region: string): string {
  return JSON.stringify({
    Version: "2012-10-17",
    Statement: [
      {
        Effect: "Allow",
        Principal: {
          Service: [
            "amplify.amazonaws.com",
            `amplify.${region}.amazonaws.com`,
          ],
        },
        Action: "sts:AssumeRole",
      },
    ],
  });
}

function buildLoggingPolicy(region: string, accountId: string): string {
  return JSON.stringify({
    Version: "2012-10-17",
    Statement: [
      {
        Sid: "AmplifyHostingBuildLogs",
        Effect: "Allow",
        Action: [
          "logs:CreateLogGroup",
          "logs:CreateLogStream",
          "logs:PutLogEvents",
          "logs:DescribeLogGroups",
        ],
        Resource: [
          `arn:aws:logs:${region}:${accountId}:log-group:/aws/amplify/*`,
          `arn:aws:logs:${region}:${accountId}:log-group:/aws/amplify/*:log-stream:*`,
        ],
      },
    ],
  });
}

export async function ensureAmplifyServiceRole(
  config: AmplifyDeployConfig,
): Promise<string> {
  if (config.iamServiceRoleArn) {
    console.log(`Usando IAM Service Role provisto: ${config.iamServiceRoleArn}`);
    return config.iamServiceRoleArn;
  }

  const clientConfig = {
    region: config.awsRegion,
    maxAttempts: 5,
    ...(config.awsProfile !== undefined ? { profile: config.awsProfile } : {}),
  };

  const sts = new STSClient(clientConfig);
  const iam = new IAMClient(clientConfig);

  const identity = await sts.send(new GetCallerIdentityCommand({}));
  if (!identity.Account) {
    throw new Error("STS GetCallerIdentity no devolvio el Account ID.");
  }

  const accountId = identity.Account;
  const roleName = buildRoleName(config.appName);
  const trustPolicy = buildTrustPolicy(config.awsRegion);
  const loggingPolicy = buildLoggingPolicy(config.awsRegion, accountId);

  let roleArn: string | undefined;
  let trustPolicyChanged = false;

  try {
    const existing = await iam.send(new GetRoleCommand({ RoleName: roleName }));
    roleArn = existing.Role?.Arn;
    const currentDoc = existing.Role?.AssumeRolePolicyDocument
      ? decodeURIComponent(existing.Role.AssumeRolePolicyDocument)
      : "";
    if (currentDoc !== trustPolicy) {
      console.log(`Actualizando trust policy del IAM Service Role: ${roleName}`);
      await iam.send(
        new UpdateAssumeRolePolicyCommand({
          RoleName: roleName,
          PolicyDocument: trustPolicy,
        }),
      );
      trustPolicyChanged = true;
    } else {
      console.log(`Usando IAM Service Role existente: ${roleName}`);
    }
  } catch (error: unknown) {
    if (!(error instanceof NoSuchEntityException)) {
      throw error;
    }
    console.log(`Creando IAM Service Role para Amplify Hosting: ${roleName}...`);
    const response = await iam.send(
      new CreateRoleCommand({
        RoleName: roleName,
        Description: `Service role de AWS Amplify Hosting para ${config.appName}`,
        AssumeRolePolicyDocument: trustPolicy,
      }),
    );
    roleArn = response.Role?.Arn;
    trustPolicyChanged = true;
  }

  if (!roleArn) {
    throw new Error(`No se pudo obtener el ARN del IAM Role "${roleName}".`);
  }

  await iam.send(
    new AttachRolePolicyCommand({
      RoleName: roleName,
      PolicyArn: "arn:aws:iam::aws:policy/AdministratorAccess-Amplify",
    }),
  );

  await iam.send(
    new PutRolePolicyCommand({
      RoleName: roleName,
      PolicyName: "AmplifyHostingLogsPolicy",
      PolicyDocument: loggingPolicy,
    }),
  );

  if (trustPolicyChanged) {
    console.log("Esperando propagacion de IAM (10s)...");
    await sleep(IAM_PROPAGATION_DELAY_MS);
  }

  return roleArn;
}
