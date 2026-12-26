import path from "node:path";
import { fileURLToPath } from "node:url";
import { Stage } from "@aws-sdk/client-amplify";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const INFRA_ROOT = path.resolve(__dirname, "..");
export const REPO_ROOT = path.resolve(INFRA_ROOT, "..");

// Carga infra/.env si existe sin sobrescribir variables ya definidas en el shell
dotenv.config({ path: path.join(INFRA_ROOT, ".env") });

export interface AmplifyDeployConfig {
  readonly awsRegion: string;
  readonly awsProfile?: string;
  readonly appName: string;
  readonly repoUrl: string;
  readonly branchName: string;
  readonly githubToken?: string;
  readonly stage: Stage;
  readonly waitForDeploy: boolean;
  readonly iamServiceRoleArn?: string;
  readonly amplifyYmlPath: string;
}

const VALID_STAGES = new Set<string>(Object.values(Stage));

function parseStage(raw: string | undefined): Stage {
  const normalized = (raw ?? "PRODUCTION").trim().toUpperCase();
  if (!VALID_STAGES.has(normalized)) {
    throw new Error(
      `AMPLIFY_STAGE invalido: "${raw}". Valores permitidos: ${Array.from(VALID_STAGES).join(", ")}.`,
    );
  }
  return normalized as Stage;
}

function parseBoolean(raw: string | undefined, defaultValue: boolean): boolean {
  if (raw === undefined || raw.trim() === "") {
    return defaultValue;
  }
  const normalized = raw.trim().toLowerCase();
  if (normalized === "true" || normalized === "1" || normalized === "yes") {
    return true;
  }
  if (normalized === "false" || normalized === "0" || normalized === "no") {
    return false;
  }
  throw new Error(`Valor booleano invalido: "${raw}". Usa "true" o "false".`);
}

function readOptional(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value && value.length > 0 ? value : undefined;
}

export interface LoadConfigOptions {
  readonly requireGithubToken?: boolean;
}

export function loadConfig(options: LoadConfigOptions = {}): AmplifyDeployConfig {
  const awsRegion = readOptional("AWS_REGION") ?? "us-east-2";
  const awsProfile = readOptional("AWS_PROFILE");
  const appName = readOptional("AMPLIFY_APP_NAME") ?? "personal-portfolio";
  const repoUrl =
    readOptional("GITHUB_REPO_URL") ?? "https://github.com/maxskaink/personal-portfolio";
  const branchName = readOptional("GITHUB_BRANCH") ?? "main";
  const githubToken = readOptional("GITHUB_TOKEN");
  const stage = parseStage(process.env["AMPLIFY_STAGE"]);
  const waitForDeploy = parseBoolean(process.env["WAIT_FOR_DEPLOY"], true);
  const iamServiceRoleArn = readOptional("AMPLIFY_IAM_SERVICE_ROLE_ARN");

  if (options.requireGithubToken && !githubToken) {
    throw new Error(
      [
        "Falta la variable de entorno GITHUB_TOKEN.",
        "Crea infra/.env a partir de infra/.env.example o exporta GITHUB_TOKEN en tu shell.",
        "El token necesita acceso al repositorio y webhooks para conectar AWS Amplify con GitHub.",
      ].join(" "),
    );
  }

  return {
    awsRegion,
    ...(awsProfile !== undefined ? { awsProfile } : {}),
    appName,
    repoUrl,
    branchName,
    ...(githubToken !== undefined ? { githubToken } : {}),
    stage,
    waitForDeploy,
    ...(iamServiceRoleArn !== undefined ? { iamServiceRoleArn } : {}),
    amplifyYmlPath: path.join(REPO_ROOT, "amplify.yml"),
  };
}
