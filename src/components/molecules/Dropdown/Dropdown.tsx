import React, { ChangeEvent, FC, KeyboardEvent, MouseEvent, useEffect, useMemo, useRef, useState } from "react";
import classNames from "classnames";

import { CaretDownFilled } from "@geneui/icons";

// Components
import { IPopoverRef } from "@components/atoms/Popover";
import TextField from "@components/molecules/TextField";
import { ITextFieldRef } from "@components/molecules/TextField/TextField";

import DropdownPopover, { IDropdownPopoverRef } from "@internal/components/DropdownPopover";

// Hooks
import { useDebounce, useWindowSize } from "@hooks/index";

// Constants
import {
    DEFAULT_CLEAR_LABEL,
    DEFAULT_SEARCH_DEBOUNCE_MS,
    DEFAULT_SEARCH_PLACEHOLDER,
    DEFAULT_SELECT_ALL_LABEL
} from "./constants";
import { getCompactSelectedView } from "./helpers";
// Types
import { DropdownStatus, DropdownVariant, IDropdownFooterActions, IDropdownOption } from "./types";

// Styles
import "./Dropdown.scss";

interface IDropdownProps {
    /**
     * Additional class for the parent element.
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
    /**
     * List of available options.
     * Each option defines value, label, and optional visual metadata.
     */
    options: IDropdownOption[];
    /**
     * Selection mode of the dropdown.
     * Possible values: `single | multi`
     * @default "single"
     */
    variant?: DropdownVariant;
    /**
     * Dropdown size.
     * Possible values: `large | medium | small`
     * @default "medium"
     */
    size?: "large" | "medium" | "small";
    /**
     * Visual status of the trigger field.
     * Possible values: `rest | warning | error`
     * @default "rest"
     */
    status?: DropdownStatus;
    /**
     * Controlled selected value for `single` variant.
     */
    value?: string | null;
    /**
     * Initial selected value for `single` variant in uncontrolled mode.
     */
    defaultValue?: string | null;
    /**
     * Controlled selected values for `multi` variant.
     */
    values?: string[];
    /**
     * Initial selected values for `multi` variant in uncontrolled mode.
     */
    defaultValues?: string[];
    /**
     * Placeholder shown when nothing is selected.
     */
    placeholder?: string;
    /**
     * Label shown above the dropdown trigger.
     */
    label?: string;
    /**
     * Additional descriptive text shown in an info tooltip icon near the label.
     */
    infoText?: string;
    /**
     * Helper text displayed below the dropdown trigger.
     */
    helperText?: string;
    /**
     * Marks the dropdown as required.
     */
    required?: boolean;
    /**
     * Disables all dropdown interactions.
     */
    disabled?: boolean;
    /**
     * Makes dropdown non-editable and non-selectable while keeping it visible.
     */
    readOnly?: boolean;
    /**
     * Enables search input inside the dropdown panel.
     */
    searchable?: boolean;
    /**
     * Automatically focuses search input when dropdown opens.
     * @default true
     */
    searchAutoFocus?: boolean;
    /**
     * Placeholder text for search input.
     * @default "Search"
     */
    searchPlaceholder?: string;
    /**
     * Controlled search value. When defined, the input mirrors this value.
     * Pair with `onSearchChange` to react to user input.
     */
    searchValue?: string;
    /**
     * Initial search value in uncontrolled mode.
     * Ignored when `searchValue` is provided.
     */
    defaultSearchValue?: string;
    /**
     * Clears the search value when the popover closes.
     * In controlled mode only `onSearchChange("")` is emitted - the parent owns the actual reset.
     * @default true
     */
    resetSearchOnClose?: boolean;
    /**
     * Forces regular Popover rendering on mobile instead of Spreadsheet fallback.
     * @default true
     */
    disableMobileSpreadsheet?: boolean;
    /**
     * Displays loading state in dropdown panel.
     */
    loading?: boolean;
    /**
     * Text shown with loader in loading state.
     * @default "Loading"
     */
    loadingText?: string;
    /**
     * Text shown when there are no options to render.
     * @default "No data"
     */
    emptyText?: string;
    /**
     * Label for the `Select all` checkbox in multi mode.
     * @default "Select All"
     */
    selectAllLabel?: string;
    /**
     * Label for inline clear action in multi mode.
     * @default "Clear"
     */
    clearLabel?: string;
    /**
     * Footer action buttons displayed in dropdown footer.
     * `primary` action is required, `secondary` is optional.
     * Button appearances are derived internally:
     * - `primary`: `primary` for `rest/warning`, `danger` for `error`
     * - `secondary`: always `secondary`
     */
    actions?: IDropdownFooterActions;
    /**
     * Controls how options are filtered.
     * - `undefined` (default): built-in internal filter matches the search term against `label` and `value`.
     * - `function`: custom internal filter; receives the option and the normalized lowercased search term.
     * - `false`: disables internal filtering. The parent must supply pre-filtered `options` (typical for async/external search). `onSearchChange` is then the place to fetch results.
     */
    filterFn?: false | ((option: IDropdownOption, searchTerm: string) => boolean);
    /**
     * Callback fired when the search value changes.
     * Always fires regardless of `filterFn` value, so it can be used safely for analytics,
     * form integrations, or async fetching. Debounced by 400ms in uncontrolled search mode only;
     * fires immediately when `searchValue` is provided (controlled search).
     */
    onSearchChange?: (value: string) => void;
    /**
     * Callback fired when selection changes.
     * Returns selected option (single), selected options (multi), or null.
     */
    onChange?: (value: IDropdownOption | IDropdownOption[] | null) => void;
    /**
     * Callback fired when dropdown open state changes.
     */
    onOpenChange?: (open: boolean) => void;
}

const Dropdown: FC<IDropdownProps> = ({
    className,
    options,
    variant = "single",
    size = "medium",
    status = "rest",
    value,
    defaultValue = null,
    values,
    defaultValues = [],
    placeholder,
    label,
    infoText,
    helperText,
    required,
    disabled,
    readOnly,
    searchable,
    searchAutoFocus = true,
    searchPlaceholder = DEFAULT_SEARCH_PLACEHOLDER,
    searchValue,
    defaultSearchValue,
    resetSearchOnClose = true,
    disableMobileSpreadsheet = true,
    loading,
    loadingText = "Loading",
    emptyText = "No data",
    selectAllLabel = DEFAULT_SELECT_ALL_LABEL,
    clearLabel = DEFAULT_CLEAR_LABEL,
    actions,
    filterFn,
    onSearchChange,
    onChange,
    onOpenChange
}) => {
    const isMulti = variant === "multi";
    const isControlledSearch = searchValue !== undefined;
    const isExternalSearch = filterFn === false;
    const [internalValue, setInternalValue] = useState<string | null>(defaultValue);
    const [internalValues, setInternalValues] = useState<string[]>(defaultValues);
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [popoverProps, setPopoverProps] = useState<Record<string, unknown>>({});
    const [internalSearchValue, setInternalSearchValue] = useState<string>(searchValue ?? defaultSearchValue ?? "");
    const triggerTextFieldRef = useRef<ITextFieldRef | null>(null);
    const dropdownPopoverRef = useRef<IDropdownPopoverRef | null>(null);
    const selectedOptionCacheRef = useRef<Record<string, IDropdownOption>>({});
    const [triggerInputWidth, setTriggerInputWidth] = useState(0);
    const { width: windowWidth } = useWindowSize();

    const popoverRef = useRef<IPopoverRef>({
        floatingElement: { current: null },
        referenceElement: { current: null }
    });

    useEffect(() => {
        if (isControlledSearch) {
            setInternalSearchValue(searchValue || "");
        }
    }, [searchValue, isControlledSearch]);

    const selectedSingleValue = value !== undefined ? value : internalValue;
    const selectedMultipleValues = values !== undefined ? values : internalValues;
    const searchTerm = isControlledSearch ? searchValue || "" : internalSearchValue;

    useEffect(() => {
        const inputNode = triggerTextFieldRef.current?.getInputRef();
        if (!inputNode) return;
        setTriggerInputWidth(inputNode.clientWidth);
    }, [windowWidth, selectedSingleValue, selectedMultipleValues, size, helperText, label]);

    const handlePopoverClose = () => {
        setIsOpen(false);
    };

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

    const selectedSingleOption = useMemo(() => {
        if (!selectedSingleValue) return null;

        const optionFromList = options.find((option) => option.value === selectedSingleValue);
        if (optionFromList) {
            selectedOptionCacheRef.current[selectedSingleValue] = optionFromList;
            return optionFromList;
        }

        return selectedOptionCacheRef.current[selectedSingleValue] ?? null;
    }, [options, selectedSingleValue]);

    const selectedMultiOptions = useMemo(() => {
        return selectedMultipleValues
            .map((selectedValue) => {
                const optionFromList = options.find((option) => option.value === selectedValue);
                if (optionFromList) {
                    selectedOptionCacheRef.current[selectedValue] = optionFromList;
                    return optionFromList;
                }

                return selectedOptionCacheRef.current[selectedValue];
            })
            .filter((option): option is IDropdownOption => Boolean(option));
    }, [options, selectedMultipleValues]);

    const selectedView = useMemo(() => {
        if (isMulti) {
            const selectedLabels = selectedMultiOptions.map((option) => option.label);
            const inputNode = triggerTextFieldRef.current?.getInputRef() || null;
            return getCompactSelectedView(selectedLabels, triggerInputWidth, inputNode);
        }

        return { visibleText: selectedSingleOption?.label || "", suffixText: "" };
    }, [isMulti, selectedMultiOptions, selectedSingleOption, triggerInputWidth]);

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
    const enabledFilteredOptions = useMemo(
        () => filteredOptions.filter((option) => !option.disabled),
        [filteredOptions]
    );
    const selectedEnabledFilteredOptionsCount = useMemo(
        () => enabledFilteredOptions.filter((option) => selectedMultipleValues.includes(option.value)).length,
        [enabledFilteredOptions, selectedMultipleValues]
    );
    const selectAllChecked =
        !!enabledFilteredOptions.length && selectedEnabledFilteredOptionsCount === enabledFilteredOptions.length;
    const selectAllIndeterminate =
        selectedEnabledFilteredOptionsCount > 0 && selectedEnabledFilteredOptionsCount < enabledFilteredOptions.length;

    const toggleOpen = () => {
        if (disabled) return;
        setIsOpen((prev) => !prev);
    };

    const triggerKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggleOpen();
        }

        if (event.key === "ArrowDown") {
            event.preventDefault();
            dropdownPopoverRef.current?.focusOption(0);
            if (!isOpen) setIsOpen(true);
        }
    };

    const setSingleValue = (nextValue: string | null) => {
        if (value === undefined) {
            setInternalValue(nextValue);
        }

        if (nextValue === null) {
            if (selectedSingleValue) {
                delete selectedOptionCacheRef.current[selectedSingleValue];
            }
            onChange?.(null);
            return;
        }

        const optionFromList = options.find((option) => option.value === nextValue) || null;
        if (optionFromList) {
            selectedOptionCacheRef.current[nextValue] = optionFromList;
        }

        onChange?.(optionFromList ?? selectedOptionCacheRef.current[nextValue] ?? null);
    };

    const setMultiValue = (nextValues: string[]) => {
        if (values === undefined) {
            setInternalValues(nextValues);
        }

        nextValues.forEach((selectedValue) => {
            const optionFromList = options.find((option) => option.value === selectedValue);
            if (optionFromList) {
                selectedOptionCacheRef.current[selectedValue] = optionFromList;
            }
        });

        Object.keys(selectedOptionCacheRef.current).forEach((cachedValue) => {
            if (!nextValues.includes(cachedValue)) {
                delete selectedOptionCacheRef.current[cachedValue];
            }
        });

        const selectedOptions = nextValues
            .map((selectedValue) => selectedOptionCacheRef.current[selectedValue])
            .filter((option): option is IDropdownOption => Boolean(option));

        onChange?.(selectedOptions);
    };

    const optionSelectHandler = (option: IDropdownOption) => {
        if (disabled || readOnly || option.disabled) return;

        if (isMulti) {
            const isSelected = selectedMultipleValues.includes(option.value);
            const nextValues = isSelected
                ? selectedMultipleValues.filter((currentValue) => currentValue !== option.value)
                : [...selectedMultipleValues, option.value];
            setMultiValue(nextValues);
            return;
        }

        setSingleValue(option.value);
        setIsOpen(false);
    };

    const selectAllHandler = (event: ChangeEvent<HTMLInputElement>) => {
        const filteredValueSet = new Set(enabledFilteredOptions.map((option) => option.value));

        if (!event.target.checked) {
            setMultiValue(selectedMultipleValues.filter((selectedValue) => !filteredValueSet.has(selectedValue)));
            return;
        }

        const valuesOutsideFilter = selectedMultipleValues.filter(
            (selectedValue) => !filteredValueSet.has(selectedValue)
        );
        const enabledValues = enabledFilteredOptions.map((option) => option.value);
        setMultiValue([...valuesOutsideFilter, ...enabledValues]);
    };

    const clearAllHandler = (event?: MouseEvent<HTMLButtonElement>) => {
        event?.stopPropagation();
        if (isMulti) {
            setMultiValue([]);
            return;
        }
        setSingleValue(null);
    };

    useEffect(() => {
        if (isOpen || !resetSearchOnClose) return;
        clearDebounce();
        if (!isControlledSearch) setInternalSearchValue("");
        onSearchChange?.("");
        // onSearchChange/clearDebounce are stable from useDebounce/parent; intentionally narrow deps to popover state and the toggle.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, resetSearchOnClose]);

    useEffect(() => {
        onOpenChange?.(isOpen);
    }, [isOpen, onOpenChange]);

    const triggerPopoverProps = {
        ...popoverProps,
        role: "button",
        tabIndex: disabled ? -1 : 0,
        onClick: toggleOpen,
        onKeyDown: triggerKeyDown
    };

    const singleSelectedValues = selectedSingleValue === null ? [] : [selectedSingleValue];

    return (
        <div className={classNames("dropdown", className)}>
            <TextField
                ref={triggerTextFieldRef}
                size={size}
                disabled={disabled}
                readOnly={readOnly}
                inputBehavior="trigger"
                status={status}
                required={required}
                label={label}
                infoText={infoText}
                helperText={helperText}
                value={selectedView.visibleText}
                suffixText={selectedView.suffixText}
                placeholder={placeholder}
                IconAfter={CaretDownFilled}
                popoverProps={triggerPopoverProps}
                autoComplete="off"
            />

            <DropdownPopover
                ref={dropdownPopoverRef}
                popoverRef={popoverRef}
                open={isOpen}
                setProps={setPopoverProps}
                onClose={handlePopoverClose}
                position="bottom-center"
                fitReference
                disableMobileSpreadsheet={disableMobileSpreadsheet}
                size={size}
                variant={variant}
                status={status}
                disabled={disabled}
                readOnly={readOnly}
                options={filteredOptions}
                selectedValues={isMulti ? selectedMultipleValues : singleSelectedValues}
                onOptionSelect={optionSelectHandler}
                searchable={searchable}
                searchValue={searchTerm}
                searchPlaceholder={searchPlaceholder}
                searchAutoFocus={searchAutoFocus}
                onSearchChange={handleSearchChange}
                onSearchClear={clearSearchHandler}
                selectAllLabel={selectAllLabel}
                selectAllChecked={selectAllChecked}
                selectAllIndeterminate={selectAllIndeterminate}
                onSelectAll={selectAllHandler}
                clearLabel={clearLabel}
                clearDisabled={!selectedMultiOptions.length}
                onClear={clearAllHandler}
                loading={loading}
                loadingText={loadingText}
                emptyText={emptyText}
                actions={actions}
            />
        </div>
    );
};

export { IDropdownProps, Dropdown as default };
