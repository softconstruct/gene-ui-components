import React, { useMemo, useState } from "react";
import { Meta, StoryObj } from "@storybook/react";
// eslint-disable-next-line import/no-extraneous-dependencies
import { fn } from "@storybook/test";

// Components
import Text from "@components/atoms/Text";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";
import {
    advancedSearchItems,
    advancedSearchOwnerOptions,
    advancedSearchTypeOptions
} from "../../../../stories/data/__advancedSearch";
import AdvancedSearch, { AdvancedSearchFilterValues, IAdvancedSearchFilter, IAdvancedSearchProps } from "./index";

const PAGE_SIZE = 9;
const OWNERS_PAGE_SIZE = 4;

const filters: IAdvancedSearchFilter[] = [
    { id: "type", title: "Filter by object type", options: advancedSearchTypeOptions },
    { id: "owner", title: "Filter by user", options: advancedSearchOwnerOptions }
];

const meta: Meta<IAdvancedSearchProps> = {
    title: "Molecules/AdvancedSearch",
    component: AdvancedSearch,
    argTypes: {
        className: args({ control: "false", ...propCategory.appearance }),
        size: args({
            control: "select",
            options: ["xLarge", "medium"],
            defaultValue: "medium",
            ...propCategory.appearance
        }),
        position: args({ control: "select", options: ["bottom-left", "bottom-right"], ...propCategory.appearance }),
        placeholder: args({ control: "text", ...propCategory.content }),
        value: args({ control: "text", ...propCategory.content }),
        defaultValue: args({ control: "text", ...propCategory.content }),
        recentItems: args({ control: "false", ...propCategory.content }),
        recentTitle: args({ control: "text", ...propCategory.content }),
        items: args({ control: "false", ...propCategory.content }),
        resultTitle: args({ control: "text", ...propCategory.content }),
        totalCount: args({ control: "number", ...propCategory.content }),
        loadingText: args({ control: "text", ...propCategory.content }),
        emptyText: args({ control: "text", ...propCategory.content }),
        showMoreText: args({ control: "text", ...propCategory.content }),
        filters: args({ control: "false", ...propCategory.content }),
        filterValues: args({ control: "object", ...propCategory.content }),
        defaultFilterValues: args({ control: "object", ...propCategory.content }),
        filterText: args({ control: "text", ...propCategory.content }),
        applyText: args({ control: "text", ...propCategory.content }),
        cancelText: args({ control: "text", ...propCategory.content }),
        "aria-label": args({ control: "text", ...propCategory.others }),
        backAriaLabel: args({ control: "text", ...propCategory.others }),
        disabled: args({ control: "boolean", ...propCategory.states }),
        loading: args({ control: "boolean", ...propCategory.states }),
        open: args({ control: "boolean", ...propCategory.functionality }),
        showMore: args({ control: "boolean", ...propCategory.functionality }),
        debounceTime: args({ control: "number", defaultValue: 300, ...propCategory.functionality }),
        onChange: args({ control: "false", ...propCategory.action }),
        onSearch: args({ control: "false", ...propCategory.action }),
        onOpenChange: args({ control: "false", ...propCategory.action }),
        onFilterChange: args({ control: "false", ...propCategory.action }),
        onItemClick: args({ control: "false", ...propCategory.action }),
        onShowMore: args({ control: "false", ...propCategory.action })
    },
    args: {
        placeholder: "Search",
        recentItems: advancedSearchItems.slice(0, PAGE_SIZE),
        recentTitle: "Recently Viewed",
        items: advancedSearchItems.slice(0, PAGE_SIZE),
        resultTitle: "Results",
        totalCount: advancedSearchItems.length,
        filters,
        loadingText: "Loading info",
        emptyText: "No data",
        showMoreText: "Show More",
        filterText: "Filter",
        applyText: "Apply",
        cancelText: "Cancel",
        "aria-label": "Search",
        backAriaLabel: "Back to results",
        showMore: true,
        debounceTime: 300,
        onChange: fn(),
        onSearch: fn(),
        onOpenChange: fn(),
        onFilterChange: fn(),
        onItemClick: fn(),
        onShowMore: fn()
    },
    decorators: [
        (Story) => (
            <div style={{ minHeight: "66rem" }}>
                <Story />
            </div>
        )
    ]
};

export default meta;

type Story = StoryObj<IAdvancedSearchProps>;

type AdvancedSearchCase = {
    key: string;
    label: string;
    RenderComponent?: (props: IAdvancedSearchProps) => React.JSX.Element;
} & IAdvancedSearchProps;

const caseStyle = { display: "flex", flexDirection: "column", gap: "0.8rem", width: "32rem" } as const;
const casesStyle = { display: "flex", flexWrap: "wrap", gap: "2rem" } as const;

const SearchStory = ({ onSearch, onFilterChange, onShowMore, ...renderProps }: IAdvancedSearchProps) => {
    const { value, defaultValue = "" } = renderProps;
    const [searchedText, setSearchedText] = useState(defaultValue);
    const [filterValues, setFilterValues] = useState<AdvancedSearchFilterValues>({});
    const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
    const [visibleOwnersCount, setVisibleOwnersCount] = useState(OWNERS_PAGE_SIZE);
    const query = value ?? searchedText;

    const results = useMemo(() => {
        const normalizedQuery = query.trim().toLowerCase();
        const selectedTypes = filterValues.type || [];
        const selectedOwners = filterValues.owner || [];

        return advancedSearchItems.filter(
            ({ title, idText, type, owner }) =>
                (title.toLowerCase().includes(normalizedQuery) || idText?.includes(normalizedQuery)) &&
                (!selectedTypes.length || selectedTypes.includes(type)) &&
                (!selectedOwners.length || selectedOwners.includes(owner))
        );
    }, [query, filterValues]);

    const storyFilters = useMemo<IAdvancedSearchFilter[]>(
        () => [
            filters[0],
            {
                ...filters[1],
                options: advancedSearchOwnerOptions.slice(0, visibleOwnersCount),
                showMore: visibleOwnersCount < advancedSearchOwnerOptions.length,
                onShowMore: () => setVisibleOwnersCount(advancedSearchOwnerOptions.length)
            }
        ],
        [visibleOwnersCount]
    );

    return (
        <AdvancedSearch
            {...renderProps}
            items={results.slice(0, visibleCount)}
            totalCount={results.length}
            showMore={!!query && visibleCount < results.length}
            filters={storyFilters}
            filterValues={filterValues}
            onSearch={(text) => {
                setSearchedText(text);
                setVisibleCount(PAGE_SIZE);
                onSearch?.(text);
            }}
            onFilterChange={(nextFilterValues) => {
                setFilterValues(nextFilterValues);
                setVisibleCount(PAGE_SIZE);
                onFilterChange?.(nextFilterValues);
            }}
            onShowMore={() => {
                setVisibleCount((prev) => prev + PAGE_SIZE);
                onShowMore?.();
            }}
        />
    );
};

const advancedSearchCases: AdvancedSearchCase[] = [
    { key: "results", label: "With search text", defaultValue: "bonus", RenderComponent: SearchStory },
    {
        key: "xLarge",
        label: "XLarge size",
        size: "xLarge",
        defaultValue: "bonus",
        RenderComponent: SearchStory
    },
    { key: "loading", label: "Loading", defaultValue: "bonus", loading: true },
    { key: "empty", label: "Empty", defaultValue: "bonus", items: [], totalCount: 0 },
    { key: "disabled", label: "Disabled", disabled: true }
];

export const Default: Story = {
    render: ({ defaultValue, ...renderProps }) => (
        <div style={caseStyle}>
            <SearchStory key={defaultValue} defaultValue={defaultValue} {...renderProps} />
        </div>
    ),
    argTypes: {
        totalCount: args({ control: "false", ...propCategory.content }),
        filterValues: args({ control: "false", ...propCategory.content }),
        defaultFilterValues: args({ control: "false", ...propCategory.content }),
        showMore: args({ control: "false", ...propCategory.functionality })
    }
};

export const States: Story = {
    render: (renderProps) => (
        <div style={casesStyle}>
            {advancedSearchCases.map(({ key, label, RenderComponent = AdvancedSearch, ...item }) => (
                <div key={key} style={caseStyle}>
                    <Text as="span" variant="labelMediumSemibold">
                        {label}
                    </Text>
                    <RenderComponent {...renderProps} {...item} />
                </div>
            ))}
        </div>
    )
};
