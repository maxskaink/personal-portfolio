# Infraestructura AWS Amplify (`infra/`)

Modulo en TypeScript para aprovisionar y administrar el despliegue CI/CD del portafolio en **AWS Amplify Hosting** usando el AWS SDK for JavaScript v3 (`@aws-sdk/client-amplify`).

## Que hace

- Crea o actualiza de forma idempotente la aplicacion de AWS Amplify Hosting en `us-east-2`.
- Conecta el repositorio `https://github.com/maxskaink/personal-portfolio` y la rama `main` con `enableAutoBuild: true`.
- Aplica el `buildSpec` definido en `../amplify.yml` (compila `frontend/` con acceso a `data/` y publica `frontend/dist`).
- Configura cabeceras de seguridad HTTP basicas (`Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
- Dispara el build inicial (`RELEASE`) y monitorea su progreso hasta publicar la URL `https://<branch>.<appId>.amplifyapp.com`.

## Requisitos previos

1. Node.js >= 20 y npm.
2. Credenciales de AWS configuradas (por ejemplo `AWS_PROFILE`, `aws configure`, `aws login` o variables `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY`).
3. Permisos IAM minimos sobre Amplify en `us-east-2`:
   - `amplify:ListApps`
   - `amplify:CreateApp`
   - `amplify:UpdateApp`
   - `amplify:DeleteApp`
   - `amplify:GetBranch`
   - `amplify:CreateBranch`
   - `amplify:UpdateBranch`
   - `amplify:StartJob`
   - `amplify:GetJob`
   - `amplify:ListJobs`
   - `sts:GetCallerIdentity`, `iam:GetRole`, `iam:CreateRole`, `iam:UpdateAssumeRolePolicy`, `iam:PutRolePolicy`, `iam:PassRole` (para crear y asociar automaticamente el Service Role minimo `AmplifyHostingRole-<appName>`, o define `AMPLIFY_IAM_SERVICE_ROLE_ARN` para usar uno existente)
4. Un **GitHub Personal Access Token** (`GITHUB_TOKEN`) con permisos para leer el repositorio y crear el webhook de Amplify (en classic PAT: scope `repo` o `admin:repo_hook` + `repo` si es privado).

## Configuracion

```bash
cd infra
npm install
cp .env.example .env
# Edita .env y completa GITHUB_TOKEN (y AWS_PROFILE si aplica)
```

## Comandos

- Verificar tipos TypeScript:
  ```bash
  npm run check
  ```
- Compilar TypeScript a `dist/`:
  ```bash
  npm run build
  ```
- Crear/actualizar app en Amplify y desplegar `main`:
  ```bash
  npm run deploy
  ```
- Consultar estado actual, URL publica y ultimos jobs:
  ```bash
  npm run status
  ```
- Eliminar la aplicacion de Amplify (requiere confirmacion explicita):
  ```bash
  npm run destroy -- --confirm
  ```
