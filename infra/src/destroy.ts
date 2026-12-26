import { loadConfig } from "./config.js";
import { createAmplifyClient, formatAwsError } from "./amplify/client.js";
import { destroyPortfolioApp } from "./amplify/deployer.js";

async function main(): Promise<void> {
  const confirmed = process.argv.includes("--confirm");
  const config = loadConfig();

  if (!confirmed) {
    console.error(
      `Operacion destructiva bloqueada. Para eliminar "${config.appName}" en ${config.awsRegion}, ejecuta:`,
    );
    console.error("  npm run destroy -- --confirm");
    process.exitCode = 1;
    return;
  }

  const client = createAmplifyClient(config);
  const result = await destroyPortfolioApp(client, config);

  if (!result.deleted) {
    console.log(
      `No se encontro la aplicacion "${config.appName}" en ${config.awsRegion}. Nada que eliminar.`,
    );
    return;
  }

  console.log(
    `Aplicacion "${config.appName}" (${result.appId}) eliminada de AWS Amplify en ${config.awsRegion}.`,
  );
}

main().catch((error: unknown) => {
  console.error(formatAwsError(error));
  process.exitCode = 1;
});
