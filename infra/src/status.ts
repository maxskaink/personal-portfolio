import { loadConfig } from "./config.js";
import { createAmplifyClient, formatAwsError } from "./amplify/client.js";
import { getDeploymentStatus } from "./amplify/deployer.js";

async function main(): Promise<void> {
  const config = loadConfig();
  const client = createAmplifyClient(config);

  const status = await getDeploymentStatus(client, config);
  if (!status) {
    console.log(
      `No se encontro la aplicacion "${config.appName}" en la region ${config.awsRegion}.`,
    );
    return;
  }

  console.log(`Aplicacion: ${status.app.name} (${status.app.appId})`);
  console.log(`Region:     ${config.awsRegion}`);
  console.log(`Repo:       ${status.app.repository ?? "n/a"}`);
  console.log(`URL:        ${status.publicUrl}`);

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
}

main().catch((error: unknown) => {
  console.error(formatAwsError(error));
  process.exitCode = 1;
});
