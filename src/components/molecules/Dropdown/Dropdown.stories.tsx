import React, { useEffect, useMemo, useState } from "react";
import { Meta, StoryObj } from "@storybook/react";
// eslint-disable-next-line import/no-extraneous-dependencies
import { fn } from "@storybook/test";

// Hooks
import { useDebounce } from "@hooks/index";

// Helpers
import { args, propCategory } from "../../../../stories/assets/storybook.globals";
import { dropdownOptions } from "../../../../stories/data/__dropdown";
import { DEFAULT_SEARCH_DEBOUNCE_MS } from "./constants";
// Components
import Dropdown, { IDropdownOption, IDropdownProps } from "./index";

const meta: Meta<IDropdownProps> = {
    title: "Molecules/Dropdown",
    component: Dropdown,
    argTypes: {
        className: args({ control: "false", ...propCategory.appearance }),
        size: args({ control: "select", options: ["large", "medium", "small"], ...propCategory.appearance }),
        status: args({ control: "select", options: ["rest", "warning", "error"], ...propCategory.appearance }),
        options: args({ control: "false", ...propCategory.content }),
        label: args({ control: "text", ...propCategory.content }),
        infoText: args({ control: "text", ...propCategory.content }),
        helperText: args({ control: "text", ...propCategory.content }),
        placeholder: args({ control: "text", ...propCategory.content }),
        loadingText: args({ control: "text", ...propCategory.content }),
        emptyText: args({ control: "text", ...propCategory.content }),
        selectAllLabel: args({ control: "text", ...propCategory.content }),
        clearLabel: args({ control: "text", ...propCategory.content }),
        searchPlaceholder: args({ control: "text", ...propCategory.content }),
        defaultSearchValue: args({ control: "text", ...propCategory.content }),
        searchValue: args({ control: "text", ...propCategory.content }),
        variant: args({ control: "select", options: ["single", "multi"], ...propCategory.functionality }),
        searchable: args({ control: "boolean", ...propCategory.functionality }),
        searchAutoFocus: args({ control: "boolean", ...propCategory.functionality }),
        resetSearchOnClose: args({
            control: "boolean",
            defaultValue: true,
            ...propCategory.functionality
        }),
        filterFn: args({ control: "false", ...propCategory.functionality }),
        disableMobileSpreadsheet: args({ control: "boolean", ...propCategory.functionality }),
        actions: args({ control: "object", ...propCategory.functionality }),
        disabled: args({ control: "boolean", ...propCategory.states }),
        readOnly: args({ control: "boolean", ...propCategory.states }),
        loading: args({ control: "boolean", ...propCategory.states }),
        required: args({ control: "boolean", ...propCategory.validation }),
        value: args({ control: "text", ...propCategory.content }),
        defaultValue: args({ control: "text", ...propCategory.content }),
        values: args({ control: "object", ...propCategory.content }),
        defaultValues: args({ control: "object", ...propCategory.content }),
        onOpenChange: args({ control: "false", action: "onOpenChange", ...propCategory.action }),
        onChange: args({ control: "false", action: "onChange", ...propCategory.action }),
        onSearchChange: args({ control: "false", action: "onSearchChange", ...propCategory.action })
    },
    args: {
        options: dropdownOptions,
        variant: "single",
        size: "medium",
        label: "Label",
        infoText: "Info text",
        helperText: "Helper text",
        placeholder: "Select option",
        status: "rest",
        searchable: true,
        resetSearchOnClose: true,
        disableMobileSpreadsheet: true,
        loadingText: "Loading info",
        emptyText: "No data",
        onOpenChange: fn(),
        onChange: fn(),
        onSearchChange: fn()
    }
};

export default meta;

type Story = StoryObj<IDropdownProps>;

type DropdownCase = {
    key: string;
    RenderComponent?: (props: IDropdownProps) => React.JSX.Element;
} & Partial<IDropdownProps>;

const caseStyle = { width: 300 } as const;
const casesStyle = { display: "flex", flexWrap: "wrap", gap: "2rem" } as const;

export const Default: Story = {};

const MultiSelectStory = (renderProps: IDropdownProps) => {
    const [values, setValues] = useState<string[]>(["product-design", "frontend-engineering"]);
    return (
        <Dropdown
            {...renderProps}
            variant="multi"
            values={values}
            onChange={(nextValue) => {
                if (Array.isArray(nextValue)) {
                    setValues(nextValue.map((item) => item.value));
                }
            }}
        />
    );
};

const AsyncSearchStory = ({ variant, ...renderProps }: IDropdownProps) => {
    const isMulti = variant === "multi";
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [results, setResults] = useState<IDropdownOption[]>(dropdownOptions);
    const [loading, setLoading] = useState(false);
    const [values, setValues] = useState<string[]>([]);
    const [value, setValue] = useState<string | null>(null);

    const { debouncedCallback: debounceSearch, clearDebounce } = useDebounce(
        (...callbackArgs: unknown[]) => setDebouncedSearch(callbackArgs[0] as string),
        DEFAULT_SEARCH_DEBOUNCE_MS
    );

    const handleSearchChange = (nextValue: string) => {
        setSearch(nextValue);

        if (!nextValue) {
            clearDebounce();
            setDebouncedSearch("");
            return;
        }

        debounceSearch(nextValue);
    };

    useEffect(() => {
        setValue(null);
        setValues([]);
    }, [variant]);

    /* eslint consistent-return: off */
    useEffect(() => {
        if (!debouncedSearch) {
            setResults(dropdownOptions);
            setLoading(false);
            return;
        }
        setLoading(true);
        const timeoutId = window.setTimeout(() => {
            const normalized = debouncedSearch.toLowerCase();
            setResults(dropdownOptions.filter((option) => option.label.toLowerCase().includes(normalized)));
            setLoading(false);
        }, 600);
        return () => window.clearTimeout(timeoutId);
    }, [debouncedSearch]);

    return (
        <Dropdown
            {...renderProps}
            variant={variant}
            options={results}
            loading={loading}
            filterFn={false}
            searchValue={search}
            onSearchChange={handleSearchChange}
            {...(isMulti
                ? {
                      values,
                      onChange: (nextValue) => {
                          if (Array.isArray(nextValue)) {
                              setValues(nextValue.map((item) => item.value));
                          }
                      }
                  }
                : {
                      value,
                      onChange: (nextValue) => {
                          if (!Array.isArray(nextValue)) {
                              setValue(nextValue?.value ?? null);
                          }
                      }
                  })}
        />
    );
};

const CustomFilterStory = (renderProps: IDropdownProps) => {
    const [search, setSearch] = useState("");
    const startsWithFilter = useMemo(
        () => (option: IDropdownOption, term: string) => option.label.toLowerCase().startsWith(term),
        []
    );
    return (
        <Dropdown
            {...renderProps}
            filterFn={startsWithFilter}
            searchValue={search}
            onSearchChange={(value) => {
                setSearch(value);
            }}
        />
    );
};

const dropdownCases: DropdownCase[] = [
    { key: "multiSelect", label: "Multi select", RenderComponent: MultiSelectStory },
    { key: "loading", label: "Loading", loading: true },
    { key: "empty", label: "Empty", options: [] },
    {
        key: "footerActions",
        label: "With footer actions",
        actions: {
            secondary: { text: "Secondary" },
            primary: { text: "Submit" }
        }
    },
    {
        key: "asyncSearch",
        label: "Async search",
        searchable: true,
        helperText: "Type to search; results are fetched by the parent.",
        RenderComponent: AsyncSearchStory
    },
    {
        key: "customFilter",
        label: "Custom filter",
        searchable: true,
        helperText: "Custom filter: starts-with match on label.",
        RenderComponent: CustomFilterStory
    },
    { key: "readOnly", label: "Read only", readOnly: true, defaultValue: "product-design" },
    {
        key: "readOnlyMultiSelect",
        label: "Read only multi select",
        readOnly: true,
        variant: "multi",
        defaultValues: ["product-design", "frontend-engineering"]
    },
    { key: "readOnlyEmpty", label: "Read only without value", readOnly: true },
    {
        key: "readOnlyMultiSelectEmpty",
        label: "Read only multi select without value",
        readOnly: true,
        variant: "multi"
    }
];

export const States: Story = {
    render: (renderProps) => (
        <div style={casesStyle}>
            {dropdownCases.map(({ key, RenderComponent = Dropdown, ...item }) => (
                <div key={key} style={caseStyle}>
                    <RenderComponent {...renderProps} {...item} />
                </div>
            ))}
        </div>
    ),
    args: { infoText: "" }
};
