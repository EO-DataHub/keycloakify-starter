import type { Meta, StoryObj } from "@storybook/react";
import { createKcPageStory } from "../KcPageStory";

const { KcPageStory } = createKcPageStory({ pageId: "idp-review-user-profile.ftl" });

const meta = {
    title: "login/idp-review-user-profile.ftl",
    component: KcPageStory
} satisfies Meta<typeof KcPageStory>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: () => <KcPageStory />
};

/**
 * WithEmailAsUsername:
 * - Purpose: First sign-in with Google or Microsoft, which send the email as the username.
 * - Scenario: The prefilled username fails the realm's username pattern.
 * - Key Aspect: The username error shows straight away, so a disabled Submit has a reason.
 */
export const WithEmailAsUsername: Story = {
    render: () => (
        <KcPageStory
            kcContext={{
                profile: {
                    attributesByName: {
                        username: {
                            value: "alex.smith@gmail.com",
                            validators: {
                                pattern: {
                                    pattern: "^[a-zA-Z](?!.*--)[a-zA-Z0-9-]*(?<!-)$",
                                    "error-message": "Username must start with a letter and only contain letters, digits or hyphens"
                                }
                            }
                        },
                        email: { value: "alex.smith@gmail.com" },
                        firstName: { value: "Alex" },
                        lastName: { value: "Smith" }
                    }
                }
            }}
        />
    )
};
