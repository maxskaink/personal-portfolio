import { GetJobCommand } from "@aws-sdk/client-amplify";
import { loadConfig } from "./config.js";
import { createAmplifyClient, formatAwsError } from "./amplify/client.js";
import { getDeploymentStatus } from "./amplify/deployer.js";

async function main(): Promise<void> {
  const showLogs = process.argv.includes("--logs");
  const config = loadConfig();
  const client = createAmplifyClient(config);

  const status = await getDeploymentStatus(client, config);
  if (!status) {
    console.log(
      `No se encontro la aplicacion "${config.appName}" en la region ${config.awsRegion}.`,
    );
    return;
  }

  console.log(`Aplicacion:  ${status.app.name} (${status.app.appId})`);
  console.log(`Region:      ${config.awsRegion}`);
  console.log(`Repo:        ${status.app.repository ?? "n/a"} (clone=${status.app.repositoryCloneMethod ?? "n/a"})`);
  console.log(`ServiceRole: ${status.app.iamServiceRoleArn ?? "ninguno"}`);
  console.log(`URL:         ${status.publicUrl}`);

  if (!status.branch) {
    console.log(`Rama "${config.branchName}": no creada todavia.`);
    return;
  }

  console.log(
    `Rama:       ${status.branch.branchName} (stage=${status.branch.stage ?? "n/a"}, autoBuild=${String(status.branch.enableAutoBuild)})`,
  );

  if (status.recentJobs.length === 0) {
    console.log("Jobs recientes: ninguno.");
    return;
  }

  console.log("Jobs recientes:");
  for (const job of status.recentJobs) {
    const start = job.startTime ? job.startTime.toISOString() : "n/a";
    console.log(
      `  - #${job.jobId ?? "?"} | ${job.status ?? "UNKNOWN"} | ${job.jobType ?? "?"} | ${start}`,
    );
  }

  const latestJob = status.recentJobs[0];
  if (showLogs && latestJob?.jobId && status.app.appId) {
    const detail = await client.send(
      new GetJobCommand({
        appId: status.app.appId,
        branchName: config.branchName,
        jobId: latestJob.jobId,
      }),
    );
    const failedStep = detail.job?.steps?.find((s) => s.status === "FAILED");
    const targetStep = failedStep ?? detail.job?.steps?.[0];
    if (targetStep?.logUrl) {
      const response = await fetch(targetStep.logUrl);
      console.log("");
      console.log(`Log del job #${latestJob.jobId} (${targetStep.stepName ?? "step"}):`);
      console.log(await response.text());
    }
  }
}

main().catch((error: unknown) => {
  console.error(formatAwsError(error));
  process.exitCode = 1;
});
