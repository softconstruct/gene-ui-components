import { ChangeEvent, useEffect, useMemo, useState } from "react";

// Constants
import { DEFAULT_SEARCH_DEBOUNCE_MS } from "@components/molecules/Dropdown/constants";
// Types
import { IDropdownOption } from "@components/molecules/Dropdown/types";

// Hooks
import { useDebounce } from "@hooks/index";

interface IUseDropdownSearchOptions {
    /**
     * All options to filter.
     */
    options: IDropdownOption[];
    /**
     * The open/closed state of the popover. Used to reset the search on close.
     */
    open: boolean;
    /**
     * Enables filtering by the search term.
     */
    searchable?: boolean;
    /**
     * Controlled search value.
     */
    searchValue?: string;
    /**
     * Initial search value for the uncontrolled mode.
     */
    defaultSearchValue?: string;
    /**
     * Custom filter, or `false` to disable filtering (the consumer supplies filtered options).
     */
    filterFn?: false | ((option: IDropdownOption, searchTerm: string) => boolean);
    /**
     * Resets the search value when the popover closes.
     * @default true
     */
    resetSearchOnClose?: boolean;
    /**
     * Called when the search value changes. Debounced in the uncontrolled mode.
     */
    onSearchChange?: (value: string) => void;
}

/**
 * Search state, debounce and option filtering for `DropdownPopover`.
 */
const useDropdownSearch = ({
    options,
    open,
    searchable,
    searchValue,
    defaultSearchValue,
    filterFn,
    resetSearchOnClose = true,
    onSearchChange
}: IUseDropdownSearchOptions) => {
    const isControlledSearch = searchValue !== undefined;
    const isExternalSearch = filterFn === false;
    const [internalSearchValue, setInternalSearchValue] = useState<string>(searchValue ?? defaultSearchValue ?? "");

    useEffect(() => {
        if (isControlledSearch) {
            setInternalSearchValue(searchValue || "");
        }
    }, [searchValue, isControlledSearch]);

    const searchTerm = isControlledSearch ? searchValue || "" : internalSearchValue;

    const emitSearchRaw = (nextValue: string) => {
        onSearchChange?.(nextValue);
    };

    const { debouncedCallback: emitSearchDebounced, clearDebounce } = useDebounce(
        (...args: unknown[]) => emitSearchRaw(args[0] as string),
        DEFAULT_SEARCH_DEBOUNCE_MS
    );

    const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
        const nextValue = event.target.value;

        if (isControlledSearch) {
            onSearchChange?.(nextValue);
            return;
        }

        setInternalSearchValue(nextValue);
        emitSearchDebounced(nextValue);
    };

    const clearSearchHandler = () => {
        clearDebounce();
        if (!isControlledSearch) setInternalSearchValue("");
        onSearchChange?.("");
    };

    const filteredOptions = useMemo(() => {
        if (!searchable || isExternalSearch) {
            return options;
        }
        const normalizedTerm = searchTerm.trim().toLowerCase();
        if (!normalizedTerm.length) {
            return options;
        }

        return options.filter((option) => {
            if (typeof filterFn === "function") {
                return filterFn(option, normalizedTerm);
            }
            const optionLabel = option.label.toLowerCase();
            const valueSnapshot = option.value.toLowerCase();
            return optionLabel.includes(normalizedTerm) || valueSnapshot.includes(normalizedTerm);
        });
    }, [options, filterFn, searchable, searchTerm, isExternalSearch]);

    useEffect(() => {
        if (open || !resetSearchOnClose) return;
        clearDebounce();
        if (!isControlledSearch) setInternalSearchValue("");
        onSearchChange?.("");
        // onSearchChange/clearDebounce are stable from useDebounce/parent; intentionally narrow deps to popover state and the toggle.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, resetSearchOnClose]);

    return {
        searchTerm,
        filteredOptions,
        handleSearchChange,
        clearSearchHandler
    };
};

export { IUseDropdownSearchOptions, useDropdownSearch as default };
