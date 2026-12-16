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

const types = [
    { label: "Segment", value: "segment", Icon: Globe },
    { label: "Template", value: "template", Icon: EmailTemplate },
    { label: "Campaign", value: "campaign", Icon: Globe },
    { label: "Customer Journey", value: "customer-journey", Icon: Globe },
    { label: "Reports", value: "reports", Icon: Document }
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
    "Monthly revenue",
    "First deposit"
];

const itemActions: IAdvancedSearchItemAction[] = [
    { id: "preview", Icon: Magnifier, tooltipText: "Preview" },
    { id: "delete", Icon: RecycleBin, tooltipText: "Delete" },
    { id: "more", Icon: ThreeDotsHorizontal, tooltipText: "More" }
];

export const advancedSearchItems: IAdvancedSearchStoryItem[] = Array.from({ length: 40 }, (_, index) => {
    const type = types[index % types.length];
    const owner = owners[index % owners.length];
    const day = String((index % 28) + 1).padStart(2, "0");

    return {
        id: index + 1,
        Icon: type.Icon,
        idText: String(1200 + index),
        title: `${titles[index % titles.length]} ${type.label.toLowerCase()}`,
        helperText: owner,
        dateText: `Updated: ${day}/04/2023`,
        type: type.value,
        owner,
        actions: itemActions
    };
});

export const advancedSearchTypeOptions: IAdvancedSearchFilterOption[] = types.map(({ label, value }, index) => ({
    id: index + 1,
    label,
    value
}));

export const advancedSearchOwnerOptions: IAdvancedSearchFilterOption[] = owners.map((owner, index) => ({
    id: index + 1,
    label: owner,
    value: owner,
    Icon: PersonFilled
}));
