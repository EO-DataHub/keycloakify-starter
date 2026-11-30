import { useEffect, useRef, useState } from "react";
import { getKcClsx, type KcClsx } from "keycloakify/login/lib/kcClsx";
import type { PageProps } from "keycloakify/login/pages/PageProps";
import { useScript } from "keycloakify/login/pages/WebauthnRegister.useScript";
import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";

export default function WebauthnRegister(props: PageProps<Extract<KcContext, { pageId: "webauthn-register.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;

    const { kcClsx } = getKcClsx({ doUseDefaultCss, classes });

    const { url, isSetRetry, isAppInitiatedAction } = kcContext;

    const { msg, msgStr } = i18n;

    const authButtonId = "authenticateWebAuthnButton";

    useScript({
        authButtonId,
        kcContext,
        i18n
    });

    const [defaultPasskeyName] = useState(getDefaultPasskeyName);
    const passkeyNameRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const originalPrompt = window.prompt;
        // Keycloak's webauthnRegister.js asks for the passkey name with window.prompt
        // once the passkey exists; answer it from the field instead of a dialog.
        window.prompt = () => passkeyNameRef.current?.value.trim() || defaultPasskeyName;
        return () => {
            window.prompt = originalPrompt;
        };
    }, [defaultPasskeyName]);

    return (
        <Template
            kcContext={kcContext}
            i18n={i18n}
            doUseDefaultCss={doUseDefaultCss}
            classes={classes}
            headerNode={
                <>
                    <span className={kcClsx("kcWebAuthnKeyIcon")} />
                    {msg("webauthn-registration-title")}
                </>
            }
        >
            <form
                id="eodh-passkey-name-form"
                className={kcClsx("kcFormClass")}
                onSubmit={event => {
                    // Enter in the field: run Register's flow, which submits the hidden form itself.
                    event.preventDefault();
                    document.getElementById(authButtonId)?.click();
                }}
            >
                <div className={kcClsx("kcFormGroupClass")}>
                    <div className={kcClsx("kcLabelWrapperClass")}>
                        <label htmlFor="eodh-passkey-name" className={kcClsx("kcLabelClass")}>
                            {msg("passkeyNameLabel")}
                        </label>
                    </div>
                    <div className={kcClsx("kcInputWrapperClass")}>
                        <input
                            ref={passkeyNameRef}
                            type="text"
                            id="eodh-passkey-name"
                            className={kcClsx("kcInputClass")}
                            defaultValue={defaultPasskeyName}
                            maxLength={64}
                            autoComplete="off"
                            onKeyDown={event => {
                                // A held Enter repeats; start registration only once.
                                if (event.key === "Enter" && event.repeat) {
                                    event.preventDefault();
                                }
                            }}
                        />
                    </div>
                </div>
            </form>
            <form id="register" className={kcClsx("kcFormClass")} action={url.loginAction} method="post">
                <div className={kcClsx("kcFormGroupClass")}>
                    <input type="hidden" id="clientDataJSON" name="clientDataJSON" />
                    <input type="hidden" id="attestationObject" name="attestationObject" />
                    <input type="hidden" id="publicKeyCredentialId" name="publicKeyCredentialId" />
                    <input type="hidden" id="authenticatorLabel" name="authenticatorLabel" />
                    <input type="hidden" id="transports" name="transports" />
                    <input type="hidden" id="authenticatorAttachment" name="authenticatorAttachment" />
                    <input type="hidden" id="error" name="error" />
                    <LogoutOtherSessions kcClsx={kcClsx} i18n={i18n} />
                </div>
            </form>
            <input
                type="submit"
                className={kcClsx("kcButtonClass", "kcButtonPrimaryClass", "kcButtonBlockClass", "kcButtonLargeClass")}
                id={authButtonId}
                value={msgStr("doRegisterSecurityKey")}
            />

            {!isSetRetry && isAppInitiatedAction && (
                <form action={url.loginAction} className={kcClsx("kcFormClass")} id="kc-webauthn-settings-form" method="post">
                    <button
                        type="submit"
                        className={kcClsx("kcButtonClass", "kcButtonDefaultClass", "kcButtonBlockClass", "kcButtonLargeClass")}
                        id="cancelWebAuthnAIA"
                        name="cancel-aia"
                        value="true"
                    >
                        {msg("doCancel")}
                    </button>
                </form>
            )}
        </Template>
    );
}

function LogoutOtherSessions(props: { kcClsx: KcClsx; i18n: I18n }) {
    const { kcClsx, i18n } = props;

    const { msg } = i18n;

    return (
        <div id="kc-form-options" className={kcClsx("kcFormOptionsClass")}>
            <div className={kcClsx("kcFormOptionsWrapperClass")}>
                <div className="checkbox">
                    <label>
                        <input type="checkbox" id="logout-sessions" name="logout-sessions" value="on" />
                        {msg("logoutOtherSessions")}
                    </label>
                </div>
            </div>
        </div>
    );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type NavigatorUAData = { brands?: { brand: string }[]; platform?: string };

/** For example "Chrome on macOS, 30 Nov 2026". Keycloak rejects a name the user already has. */
function getDefaultPasskeyName(): string {
    const userAgent = navigator.userAgent;
    const uaData = (navigator as Navigator & { userAgentData?: NavigatorUAData }).userAgentData;

    const browser = (() => {
        const brands = (uaData?.brands ?? []).map(({ brand }) => brand).filter(brand => !/not.a.brand/i.test(brand));
        const brand = brands.find(brand => brand !== "Chromium") ?? brands[0];
        if (brand !== undefined) {
            return brand.replace(/^(Google|Microsoft) /, "");
        }
        if (/Edg(e|A|iOS)?\//.test(userAgent)) return "Edge";
        if (/OPR\//.test(userAgent)) return "Opera";
        if (/(Firefox|FxiOS)\//.test(userAgent)) return "Firefox";
        if (/(Chrome|CriOS)\//.test(userAgent)) return "Chrome";
        if (/Safari\//.test(userAgent)) return "Safari";
        return undefined;
    })();

    const os = (() => {
        if (uaData?.platform && uaData.platform !== "Unknown") {
            return uaData.platform === "Chrome OS" ? "ChromeOS" : uaData.platform;
        }
        // iPad Safari can send a desktop Mac user agent; a touch screen gives it away.
        if (/iPad/.test(userAgent) || (/Macintosh/.test(userAgent) && navigator.maxTouchPoints > 1)) return "iPadOS";
        if (/iPhone|iPod/.test(userAgent)) return "iOS";
        if (/Android/.test(userAgent)) return "Android";
        if (/Windows/.test(userAgent)) return "Windows";
        if (/Mac OS X|Macintosh/.test(userAgent)) return "macOS";
        if (/CrOS/.test(userAgent)) return "ChromeOS";
        if (/Linux/.test(userAgent)) return "Linux";
        return undefined;
    })();

    const device = browser !== undefined && os !== undefined ? `${browser} on ${os}` : browser ?? os ?? "Passkey";

    const today = new Date();

    return `${device}, ${today.getDate()} ${MONTHS[today.getMonth()]} ${today.getFullYear()}`;
}
