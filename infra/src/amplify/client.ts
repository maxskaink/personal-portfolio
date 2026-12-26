import { AmplifyClient, AmplifyServiceException } from "@aws-sdk/client-amplify";
import type { AmplifyDeployConfig } from "../config.js";

export function createAmplifyClient(config: AmplifyDeployConfig): AmplifyClient {
  return new AmplifyClient({
    region: config.awsRegion,
    maxAttempts: 5,
    ...(config.awsProfile !== undefined ? { profile: config.awsProfile } : {}),
  });
}

export function formatAwsError(error: unknown): string {
  if (error instanceof AmplifyServiceException) {
    const status = error.$metadata.httpStatusCode ?? "unknown";
    const requestId = error.$metadata.requestId ?? "n/a";
    return `AWS Amplify error [${error.name}] (HTTP ${status}, requestId=${requestId}): ${error.message}`;
  }
  if (error instanceof Error) {
    return `${error.name}: ${error.message}`;
  }
  return String(error);
}
