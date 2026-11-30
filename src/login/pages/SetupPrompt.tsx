import { getKcClsx } from "keycloakify/login/lib/kcClsx";
import type { PageProps } from "keycloakify/login/pages/PageProps";
import type { I18n } from "../i18n";
import type { KcContext } from "../KcContext";

export default function SetupPrompt(props: PageProps<Extract<KcContext, { pageId: "eodh-setup-prompt.ftl" }>, I18n>) {
    const { kcContext, i18n, doUseDefaultCss, Template, classes } = props;

    const { kcClsx } = getKcClsx({ doUseDefaultCss, classes });

    const { url, skipMode, skipUntil, notNowAllowed, declineAllowed } = kcContext;

    const { msg } = i18n;

    return (
        <Template kcContext={kcContext} i18n={i18n} doUseDefaultCss={doUseDefaultCss} classes={classes} headerNode={msg("setupPromptTitle")}>
            <div id="eodh-setup-prompt">
                <p>{msg("setupPromptBody")}</p>
                {skipMode === "until" && skipUntil !== undefined && <p>{msg("setupPromptDeadline", formatDate(skipUntil))}</p>}
                <form action={url.loginAction} method="post" className="eodh-setup-prompt-actions">
                    <button
                        type="submit"
                        name="choice"
                        value="add"
                        className={kcClsx("kcButtonClass", "kcButtonPrimaryClass", "kcButtonBlockClass", "kcButtonLargeClass")}
                    >
                        {msg("setupPromptAdd")}
                    </button>
                    {notNowAllowed && (
                        <button
                            type="submit"
                            name="choice"
                            value="not-now"
                            className={kcClsx("kcButtonClass", "kcButtonDefaultClass", "kcButtonBlockClass", "kcButtonLargeClass")}
                        >
                            {msg("setupPromptNotNow")}
                        </button>
                    )}
                    {declineAllowed && (
                        <button type="submit" name="choice" value="decline" className="eodh-link-button">
                            {msg("setupPromptDecline")}
                        </button>
                    )}
                </form>
            </div>
        </Template>
    );
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2027-01-31" as "31 Jan 2027", without a time zone shift. */
function formatDate(isoDate: string): string {
    const [year, month, day] = isoDate.split("-").map(Number);
    const monthName = MONTHS[month - 1];
    return monthName === undefined || !day ? isoDate : `${day} ${monthName} ${year}`;
}
