import { useState } from "react";
import DefaultUserProfileFormFields from "keycloakify/login/UserProfileFormFields";
import type { UserProfileFormFieldsProps } from "keycloakify/login/UserProfileFormFieldsProps";
import { getUserProfileApi } from "keycloakify/login/lib/getUserProfileApi";

export default function UserProfileFormFields(props: UserProfileFormFieldsProps) {
    const { kcContext, doMakeUserConfirmPassword } = props;

    // keycloakify hides a field's errors until it loses focus, but still disables Submit.
    // Show them at once for prefilled values, such as a Google email used as the username.
    useState(() => {
        const api = getUserProfileApi({ kcContext, doMakeUserConfirmPassword });

        for (const { attribute, valueOrValues } of api.getFormState().formFieldStates) {
            if (typeof valueOrValues === "string" && valueOrValues !== "") {
                api.dispatchFormAction({
                    action: "focus lost",
                    name: attribute.name,
                    fieldIndex: undefined
                });
            }
        }
    });

    return <DefaultUserProfileFormFields {...props} />;
}
