import { loadConfig } from "./config.js";
import { createAmplifyClient, formatAwsError } from "./amplify/client.js";
import { deployPortfolio } from "./amplify/deployer.js";

async function main(): Promise<void> {
  const config = loadConfig({ requireGithubToken: true });
  const client = createAmplifyClient(config);

  console.log(`Region AWS: ${config.awsRegion}`);
  console.log(`Aplicacion: ${config.appName}`);
  console.log(`Repositorio: ${config.repoUrl} (rama: ${config.branchName})`);

  const result = await deployPortfolio(client, config);

  console.log("");
  console.log("Despliegue completado:");
  console.log(`  App ID:  ${result.appId}`);
  console.log(`  Rama:    ${result.branchName}`);
  console.log(`  Job ID:  ${result.jobId}`);
  console.log(`  Estado:  ${result.jobStatus}`);
  console.log(`  URL:     ${result.publicUrl}`);
}

main().catch((error: unknown) => {
  console.error(formatAwsError(error));
  process.exitCode = 1;
});
