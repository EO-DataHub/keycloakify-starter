/* eslint-disable @typescript-eslint/no-unused-vars */
import { i18nBuilder } from "keycloakify/login";
import type { ThemeName } from "../kc.gen";

/** @see: https://docs.keycloakify.dev/features/i18n */
const { useI18n, ofTypeI18n } = i18nBuilder
    .withThemeName<ThemeName>()
    .withCustomTranslations({
        en: {
            loginIntroHeading: "Sign in to EO DataHub",
            loginIntroBody:
                "Choose one of the options below to sign in with your existing account.",
            passkeyNameLabel: "Passkey name",
            setupPromptTitle: "Add a passkey",
            setupPromptBody:
                "A passkey lets you sign in to EO DataHub with your fingerprint, face or device PIN.",
            setupPromptDeadline: "You need to add a passkey by {0}.",
            setupPromptAdd: "Add a passkey",
            setupPromptNotNow: "Not now",
            setupPromptDecline: "Don't ask again"
        }
    })
    .build();

type I18n = typeof ofTypeI18n;

export { useI18n, type I18n };
