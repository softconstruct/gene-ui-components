import {
    Document,
    EmailTemplate,
    Globe,
    Magnifier,
    PersonFilled,
    RecycleBin,
    ThreeDotsHorizontal
} from "@geneui/icons";

import {
    IAdvancedSearchFilterOption,
    IAdvancedSearchItem,
    IAdvancedSearchItemAction
} from "@components/molecules/AdvancedSearch";

export interface IAdvancedSearchStoryItem extends IAdvancedSearchItem {
    type: string;
    owner: string;
}

const DISABLED_ITEM_INDEX = 3;

const types = [
    { label: "Segment", value: "segment", Icon: Globe },
    { label: "Template", value: "template", Icon: EmailTemplate },
    { label: "Campaign", value: "campaign", Icon: Globe },
    {
        label: "Customer Journey",
        value: "customer-journey",
        Icon: Globe,
        infoText: "A sequence of messages sent to a customer step by step"
    },
    { label: "Reports", value: "reports", Icon: Document },
    { label: "Archive", value: "archive", Icon: Document, disabled: true }
];

const owners = ["Liam Anderson", "Emma Garcia", "Noah Patel", "Lucas Kim", "James Oliveira", "Sofia Rossi"];

const titles = [
    "Welcome bonus",
    "Weekly retention",
    "High rollers",
    "Churn prevention",
    "Deposit reminder",
    "VIP onboarding",
    "Birthday offer",
    "Inactive players",
    "Year-end loyalty and reactivation programme for inactive players"
];

const itemTypes = types.filter(({ disabled }) => !disabled);

const itemActions: IAdvancedSearchItemAction[] = [
    { id: "preview", Icon: Magnifier, tooltipText: "Preview" },
    { id: "delete", Icon: RecycleBin, tooltipText: "Delete" },
    { id: "more", Icon: ThreeDotsHorizontal, tooltipText: "More" }
];

export const advancedSearchItems: IAdvancedSearchStoryItem[] = Array.from({ length: 40 }, (_, index) => {
    const type = itemTypes[index % itemTypes.length];
    const owner = owners[index % owners.length];
    const day = String((index % 28) + 1).padStart(2, "0");

    return {
        id: index + 1,
        Icon: type.Icon,
        idText: String(1200 + index),
        title: `${titles[index % titles.length]} ${type.label.toLowerCase()}`,
        helperText: owner,
        dateText: `Updated: ${day}/04/2023`,
        disabled: index === DISABLED_ITEM_INDEX,
        type: type.value,
        owner,
        actions: itemActions
    };
});

export const advancedSearchTypeOptions: IAdvancedSearchFilterOption[] = types.map(
    ({ label, value, infoText, disabled }, index) => ({
        id: index + 1,
        label,
        value,
        infoText,
        disabled
    })
);

export const advancedSearchOwnerOptions: IAdvancedSearchFilterOption[] = owners.map((owner, index) => ({
    id: index + 1,
    label: owner,
    value: owner,
    Icon: PersonFilled
}));
