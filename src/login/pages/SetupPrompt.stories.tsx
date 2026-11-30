import type { Meta, StoryObj } from "@storybook/react";
import { createKcPageStory } from "../KcPageStory";

const { KcPageStory } = createKcPageStory({ pageId: "eodh-setup-prompt.ftl" });

const meta = {
    title: "login/eodh-setup-prompt.ftl",
    component: KcPageStory
} satisfies Meta<typeof KcPageStory>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: () => <KcPageStory />
};

export const SkipUntil: Story = {
    render: () => (
        <KcPageStory
            kcContext={{
                skipMode: "until",
                skipUntil: "2027-01-31",
                notNowAllowed: true,
                declineAllowed: false
            }}
        />
    )
};

export const SkipUntilPassed: Story = {
    render: () => (
        <KcPageStory
            kcContext={{
                skipMode: "until",
                skipUntil: "2026-10-31",
                notNowAllowed: false,
                declineAllowed: false
            }}
        />
    )
};

export const NeverSkip: Story = {
    render: () => <KcPageStory kcContext={{ skipMode: "never", notNowAllowed: false, declineAllowed: false }} />
};
