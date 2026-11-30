import type { ExtendKcContext } from "keycloakify/login";
import type { KcEnvName, ThemeName } from "../kc.gen";

export type KcContextExtension = {
    themeName: ThemeName;
    properties: Record<KcEnvName, string> & {};
    // NOTE: Here you can declare more properties to extend the KcContext
    // See: https://docs.keycloakify.dev/faq-and-help/some-values-you-need-are-missing-from-in-kccontext
};

export type KcContextExtensionPerPage = {
    // Rendered by the eodh-setup-prompt required action in eodh-keycloak.
    "eodh-setup-prompt.ftl": {
        skipMode: "always" | "until" | "never";
        // YYYY-MM-DD, in until mode only.
        skipUntil?: string;
        notNowAllowed: boolean;
        declineAllowed: boolean;
    };
};

export type KcContext = ExtendKcContext<KcContextExtension, KcContextExtensionPerPage>;
