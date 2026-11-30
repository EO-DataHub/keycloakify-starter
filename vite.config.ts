import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { keycloakify } from "keycloakify/vite-plugin";
import { cpSync, existsSync } from "node:fs";
import { join } from "node:path";

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        react(),
        keycloakify({
            accountThemeImplementation: "Single-Page",
            // The account console's Signing in page loads passkey icons from passkeys/ and
            // a fallback icon, favicon.svg, at the root of the account theme's resources,
            // where Keycloak's own account theme keeps them. Without these copies the
            // passkey list shows a broken image.
            postBuild: async buildContext => {
                const { projectDirPath } = buildContext;
                const passkeyIcons = join(projectDirPath, "src/account/assets/passkeys");
                const favicon = join(projectDirPath, "public/favicon.svg");
                for (const themeName of buildContext.themeNames) {
                    const resourcesDir = join("theme", themeName, "account", "resources");
                    if (!existsSync(resourcesDir)) {
                        continue;
                    }
                    cpSync(passkeyIcons, join(resourcesDir, "passkeys"), {
                        recursive: true
                    });
                    cpSync(favicon, join(resourcesDir, "favicon.svg"));
                }
            }
        })
    ]
});
