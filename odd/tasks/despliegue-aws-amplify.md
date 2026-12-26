# Despliegue en AWS Amplify Hosting con SDK TypeScript

## Vision y alcance

Implementar el aprovisionamiento y despliegue continuo (CI/CD) del portafolio estatico en Astro (`frontend/`) sobre **AWS Amplify Hosting** en la region `us-east-2`, utilizando el **AWS SDK for JavaScript v3 (`@aws-sdk/client-amplify`)** en TypeScript dentro de una carpeta dedicada `infra/` en la raiz del repositorio.

El flujo conecta la aplicacion de Amplify directamente al repositorio de GitHub (`https://github.com/maxskaink/personal-portfolio`, rama `main`) mediante un Personal Access Token (PAT) provisto por variable de entorno, usando `amplify.yml` en la raiz para ejecutar el build de `frontend/` con acceso a `data/*.json` y publicar `frontend/dist` en el subdominio gratuito `*.amplifyapp.com` con cabeceras de seguridad HTTP.

## Requerimientos clave

- Carpeta raiz `infra/` con proyecto TypeScript independiente (ESM, modo estricto).
- Uso del cliente bare-bones `@aws-sdk/client-amplify` (`AmplifyClient` y comandos individuales, `paginateListApps`, manejo de errores con `AmplifyServiceException`).
- Region por defecto `us-east-2` (configurable via `AWS_REGION`).
- Conexion CI/CD a GitHub (`https://github.com/maxskaink/personal-portfolio`, rama `main`) con `enableAutoBuild: true` y `GITHUB_TOKEN` inyectado por entorno (nunca hardcodeado ni logueado).
- Archivo `amplify.yml` en la raiz del repositorio que instale y compile `frontend/` conservando acceso a `data/` y publique `frontend/dist`.
- Cabeceras de seguridad HTTP (`Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) aplicadas en la configuracion de Amplify.
- Scripts operativos idempotentes:
  - `npm run deploy`: crea o actualiza la app y la rama, dispara un job `RELEASE` y opcionalmente espera su finalizacion.
  - `npm run status`: muestra URL publica, estado de la rama y ultimos despliegues.
  - `npm run destroy -- --confirm`: elimina la aplicacion de Amplify de forma controlada.
- Documentacion de uso, variables de entorno (`.env.example`) y permisos IAM minimos necesarios.

## Checklist de tareas

- [x] Definir decisiones arquitectonicas con el usuario (CI/CD GitHub, `infra/`, `us-east-2`, dominio `*.amplifyapp.com` con cabeceras de seguridad).
- [x] Crear `amplify.yml` en la raiz del repositorio.
- [x] Inicializar proyecto TypeScript en `infra/` (`package.json`, `tsconfig.json`, `.env.example`, `README.md`).
- [x] Implementar configuracion y validacion de entorno (`infra/src/config.ts`).
- [x] Implementar cliente Amplify, especificaciones de build/headers y logica idempotente (`infra/src/amplify/`).
- [x] Implementar scripts CLI `deploy.ts`, `status.ts` y `destroy.ts`.
- [x] Instalar dependencias y verificar compilacion estricta (`npm run check` / `npm run build` en `infra/`).
- [x] Actualizar `odd/architecture.md` con la carpeta `infra/` y `amplify.yml`.

## Criterios de verificacion

1. `npm run check` (`tsc --noEmit`) y `npm run build` en `infra/` completan sin errores ni advertencias de tipos.
2. `npm run build` en `frontend/` sigue funcionando correctamente y genera `frontend/dist` (coincidiendo con `baseDirectory` en `amplify.yml`).
3. Ningun secreto (`GITHUB_TOKEN`, credenciales AWS) queda versionado en Git ni impreso en consola.
4. La ejecucion de `infra/` valida variables faltantes con mensajes accionables antes de realizar llamadas a AWS.
