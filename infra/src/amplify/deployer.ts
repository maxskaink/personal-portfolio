import {
  AmplifyClient,
  CreateAppCommand,
  CreateBranchCommand,
  DeleteAppCommand,
  GetBranchCommand,
  GetJobCommand,
  JobStatus,
  JobType,
  ListJobsCommand,
  NotFoundException,
  Platform,
  StartJobCommand,
  UpdateAppCommand,
  UpdateBranchCommand,
  paginateListApps,
  type App,
  type Branch,
  type JobSummary,
} from "@aws-sdk/client-amplify";
import type { AmplifyDeployConfig } from "../config.js";
import { ensureAmplifyServiceRole } from "./iam-role.js";
import { buildSecurityHeadersSpec, loadBuildSpec } from "./specs.js";

const TERMINAL_JOB_STATUSES = new Set<string>([
  JobStatus.SUCCEED,
  JobStatus.FAILED,
  JobStatus.CANCELLED,
]);

export interface DeployResult {
  readonly appId: string;
  readonly appName: string;
  readonly branchName: string;
  readonly publicUrl: string;
  readonly jobId: string;
  readonly jobStatus: string;
}

export interface StatusResult {
  readonly app: App;
  readonly branch?: Branch;
  readonly publicUrl: string;
  readonly recentJobs: JobSummary[];
}

export function buildPublicUrl(branchName: string, defaultDomain: string): string {
  return `https://${branchName}.${defaultDomain}`;
}

export async function findAppByName(
  client: AmplifyClient,
  appName: string,
): Promise<App | undefined> {
  for await (const page of paginateListApps({ client }, {})) {
    const match = page.apps?.find((app) => app.name === appName);
    if (match) {
      return match;
    }
  }
  return undefined;
}

export async function ensureApp(
  client: AmplifyClient,
  config: AmplifyDeployConfig,
): Promise<App> {
  const buildSpec = await loadBuildSpec(config.amplifyYmlPath);
  const customHeaders = buildSecurityHeadersSpec();
  const iamServiceRoleArn = await ensureAmplifyServiceRole(config);
  const existing = await findAppByName(client, config.appName);

  if (existing?.appId) {
    console.log(`Actualizando aplicacion Amplify existente: ${existing.name} (${existing.appId})`);
    const response = await client.send(
      new UpdateAppCommand({
        appId: existing.appId,
        name: config.appName,
        description: "Portafolio personal en Astro desplegado con AWS Amplify Hosting",
        repository: config.repoUrl,
        platform: Platform.WEB,
        iamServiceRoleArn,
        buildSpec,
        customHeaders,
        enableBranchAutoBuild: true,
        ...(config.githubToken !== undefined ? { accessToken: config.githubToken } : {}),
      }),
    );
    if (!response.app) {
      throw new Error("UpdateAppCommand no devolvio el objeto de la aplicacion.");
    }
    return response.app;
  }

  if (!config.githubToken) {
    throw new Error(
      "GITHUB_TOKEN es obligatorio para crear la aplicacion de Amplify conectada a GitHub.",
    );
  }

  console.log(`Creando aplicacion Amplify "${config.appName}" en ${config.awsRegion}...`);
  const response = await client.send(
    new CreateAppCommand({
      name: config.appName,
      description: "Portafolio personal en Astro desplegado con AWS Amplify Hosting",
      repository: config.repoUrl,
      accessToken: config.githubToken,
      platform: Platform.WEB,
      iamServiceRoleArn,
      buildSpec,
      customHeaders,
      enableBranchAutoBuild: true,
      tags: {
        Project: config.appName,
        ManagedBy: "aws-sdk-typescript",
      },
    }),
  );

  if (!response.app) {
    throw new Error("CreateAppCommand no devolvio el objeto de la aplicacion.");
  }
  return response.app;
}

async function getBranchIfExists(
  client: AmplifyClient,
  appId: string,
  branchName: string,
): Promise<Branch | undefined> {
  try {
    const response = await client.send(
      new GetBranchCommand({
        appId,
        branchName,
      }),
    );
    return response.branch;
  } catch (error: unknown) {
    if (error instanceof NotFoundException) {
      return undefined;
    }
    throw error;
  }
}

export async function ensureBranch(
  client: AmplifyClient,
  appId: string,
  config: AmplifyDeployConfig,
): Promise<Branch> {
  const existing = await getBranchIfExists(client, appId, config.branchName);

  if (existing) {
    console.log(`Actualizando rama "${config.branchName}" (stage=${config.stage})...`);
    const response = await client.send(
      new UpdateBranchCommand({
        appId,
        branchName: config.branchName,
        stage: config.stage,
        enableAutoBuild: true,
        framework: "Astro",
        description: "Rama principal del portafolio personal",
      }),
    );
    if (!response.branch) {
      throw new Error("UpdateBranchCommand no devolvio el objeto de la rama.");
    }
    return response.branch;
  }

  console.log(`Creando rama "${config.branchName}" (stage=${config.stage})...`);
  const response = await client.send(
    new CreateBranchCommand({
      appId,
      branchName: config.branchName,
      stage: config.stage,
      enableAutoBuild: true,
      framework: "Astro",
      description: "Rama principal del portafolio personal",
    }),
  );
  if (!response.branch) {
    throw new Error("CreateBranchCommand no devolvio el objeto de la rama.");
  }
  return response.branch;
}

export async function startReleaseJob(
  client: AmplifyClient,
  appId: string,
  branchName: string,
): Promise<JobSummary> {
  console.log(`Iniciando job RELEASE en rama "${branchName}"...`);
  const response = await client.send(
    new StartJobCommand({
      appId,
      branchName,
      jobType: JobType.RELEASE,
      jobReason: "Despliegue iniciado desde infra/ con @aws-sdk/client-amplify",
    }),
  );

  if (!response.jobSummary?.jobId) {
    throw new Error("StartJobCommand no devolvio un jobId valido.");
  }
  return response.jobSummary;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function waitForJobCompletion(
  client: AmplifyClient,
  appId: string,
  branchName: string,
  jobId: string,
  options: { readonly pollIntervalMs?: number; readonly timeoutMs?: number } = {},
): Promise<string> {
  const pollIntervalMs = options.pollIntervalMs ?? 5000;
  const timeoutMs = options.timeoutMs ?? 15 * 60 * 1000;
  const deadline = Date.now() + timeoutMs;
  let lastStatus = "";

  while (Date.now() < deadline) {
    const response = await client.send(
      new GetJobCommand({
        appId,
        branchName,
        jobId,
      }),
    );

    const status = response.job?.summary?.status ?? "UNKNOWN";
    if (status !== lastStatus) {
      console.log(`Job #${jobId} estado: ${status}`);
      lastStatus = status;
    }

    if (TERMINAL_JOB_STATUSES.has(status)) {
      if (status !== JobStatus.SUCCEED) {
        const failedStep = response.job?.steps?.find(
          (step) => step.status === JobStatus.FAILED,
        );
        const logHint = failedStep?.logUrl ? ` Log: ${failedStep.logUrl}` : "";
        throw new Error(
          `El despliegue termino con estado ${status}.${logHint}`,
        );
      }
      return status;
    }

    await sleep(pollIntervalMs);
  }

  throw new Error(
    `Tiempo de espera agotado (${Math.round(timeoutMs / 1000)}s) monitoreando el job #${jobId}.`,
  );
}

export async function deployPortfolio(
  client: AmplifyClient,
  config: AmplifyDeployConfig,
): Promise<DeployResult> {
  const app = await ensureApp(client, config);
  if (!app.appId || !app.defaultDomain) {
    throw new Error("La respuesta de Amplify no incluye appId o defaultDomain.");
  }

  await ensureBranch(client, app.appId, config);
  const jobSummary = await startReleaseJob(client, app.appId, config.branchName);
  const jobId = jobSummary.jobId!;

  const finalStatus = config.waitForDeploy
    ? await waitForJobCompletion(client, app.appId, config.branchName, jobId)
    : (jobSummary.status ?? JobStatus.PENDING);

  return {
    appId: app.appId,
    appName: app.name ?? config.appName,
    branchName: config.branchName,
    publicUrl: buildPublicUrl(config.branchName, app.defaultDomain),
    jobId,
    jobStatus: finalStatus,
  };
}

export async function getDeploymentStatus(
  client: AmplifyClient,
  config: AmplifyDeployConfig,
): Promise<StatusResult | undefined> {
  const app = await findAppByName(client, config.appName);
  if (!app?.appId || !app.defaultDomain) {
    return undefined;
  }

  const branch = await getBranchIfExists(client, app.appId, config.branchName);
  const jobsResponse = branch
    ? await client.send(
        new ListJobsCommand({
          appId: app.appId,
          branchName: config.branchName,
          maxResults: 5,
        }),
      )
    : undefined;

  return {
    app,
    ...(branch !== undefined ? { branch } : {}),
    publicUrl: buildPublicUrl(config.branchName, app.defaultDomain),
    recentJobs: jobsResponse?.jobSummaries ?? [],
  };
}

export async function destroyPortfolioApp(
  client: AmplifyClient,
  config: AmplifyDeployConfig,
): Promise<{ readonly deleted: boolean; readonly appId?: string }> {
  const app = await findAppByName(client, config.appName);
  if (!app?.appId) {
    return { deleted: false };
  }

  await client.send(
    new DeleteAppCommand({
      appId: app.appId,
    }),
  );

  return { deleted: true, appId: app.appId };
}
