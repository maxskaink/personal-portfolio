import { readFile } from "node:fs/promises";

export async function loadBuildSpec(amplifyYmlPath: string): Promise<string> {
  const content = await readFile(amplifyYmlPath, "utf8");
  const trimmed = content.trim();
  if (trimmed.length === 0) {
    throw new Error(`El archivo buildSpec esta vacio: ${amplifyYmlPath}`);
  }
  return `${trimmed}\n`;
}

export function buildSecurityHeadersSpec(): string {
  return [
    "customHeaders:",
    "  - pattern: '**/*'",
    "    headers:",
    "      - key: Strict-Transport-Security",
    "        value: max-age=31536000; includeSubDomains",
    "      - key: X-Content-Type-Options",
    "        value: nosniff",
    "      - key: X-Frame-Options",
    "        value: DENY",
    "      - key: Referrer-Policy",
    "        value: strict-origin-when-cross-origin",
    "      - key: Permissions-Policy",
    "        value: camera=(), microphone=(), geolocation=()",
    "",
  ].join("\n");
}
