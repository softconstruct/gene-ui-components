import React, { ChangeEvent, FC, KeyboardEvent, MouseEvent, useMemo, useRef, useState } from "react";
import classNames from "classnames";

import { CaretDownFilled, Magnifier, X } from "@geneui/icons";

// Components
import Button from "@components/atoms/Button";
import { IDropdownOption } from "@components/molecules/Dropdown/types";

import DropdownPopover, { useDropdownSelection } from "@internal/components/DropdownPopover";

// Constants
import { clearButtonSizeMap, iconSizeMap } from "./constants";

// Styles
import "./SearchFieldWithAddon.scss";

interface ISearchFieldWithAddonOption {
    /**
     * Unique value of the option, used in `addonValues` and `defaultAddonValues`.
     */
    value: string;
    /**
     * Text of the option in the addon menu.
     */
    label: string;
}

interface ISearchFieldWithAddonProps {
    /**
     * Additional class for the parent element.
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
    /**
     * Size of the component.<br>
     * Possible values: `large | medium | small`
     * @default "medium"
     */
    size?: "large" | "medium" | "small";
    /**
     * Disables the input and the addon.
     */
    disabled?: boolean;
    /**
     * Text shown while the input is empty.
     * @default "Search"
     */
    placeholder?: string;
    /**
     * Text of the addon button. It stays the same when an option is selected.
     * @default "Filter"
     */
    addonText?: string;
    /**
     * Options of the addon menu.
     */
    addonOptions: ISearchFieldWithAddonOption[];
    /**
     * Controlled selected option values. Use together with `onAddonChange`.
     */
    addonValues?: string[];
    /**
     * Initial selected option values for the uncontrolled mode.
     * @default []
     */
    defaultAddonValues?: string[];
    /**
     * Fires when the selected options change, with the selected options in `addonOptions` order.
     */
    onAddonChange?: (options: ISearchFieldWithAddonOption[]) => void;
    /**
     * Label of the `Select all` checkbox in the addon menu.
     * @default "Select All"
     */
    selectAllLabel?: string;
    /**
     * Label of the clear action in the addon menu.
     * @default "Clear"
     */
    clearLabel?: string;
    /**
     * Accessible name of the input. Recommended, as the component has no visible label.
     * @default "Search"
     */
    "aria-label"?: string;
    /**
     * Controlled search text. Use together with `onChange`.
     */
    value?: string;
    /**
     * Initial search text for the uncontrolled mode.
     */
    defaultValue?: string;
    /**
     * Shows the clear button when the input has a value.
     * @default true
     */
    clearable?: boolean;
    /**
     * Fires on every input change.
     */
    onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
    /**
     * Fires when a key is pressed while the input is focused.
     */
    onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
    /**
     * Fires after the clear button is pressed.
     */
    onClear?: () => void;
}

/**
 * A combined input field that allows users to search using keywords and refine results with a filter dropdown.
 */
const SearchFieldWithAddon: FC<ISearchFieldWithAddonProps> = ({
    className,
    size = "medium",
    disabled,
    placeholder = "Search",
    addonText = "Filter",
    addonOptions,
    addonValues,
    defaultAddonValues = [],
    onAddonChange,
    selectAllLabel = "Select All",
    clearLabel = "Clear",
    "aria-label": ariaLabel = "Search",
    value,
    defaultValue = "",
    clearable = true,
    onChange,
    onKeyDown,
    onClear
}) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [internalValue, setInternalValue] = useState(defaultValue);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [popoverProps, setPopoverProps] = useState<Record<string, unknown>>({});

    const menuOptions = useMemo<IDropdownOption[]>(
        () => addonOptions.map((option) => ({ id: option.value, value: option.value, label: option.label })),
        [addonOptions]
    );

    const handleAddonChange = (selected: IDropdownOption | IDropdownOption[] | null) => {
        if (!Array.isArray(selected)) return;

        const nextValues = selected.map((option) => option.value);
        const selectedOptions = addonOptions.filter((option) => nextValues.includes(option.value));

        onAddonChange?.(selectedOptions);
    };

    const { selectedValues, selectAllChecked, selectAllIndeterminate, clearDisabled, selectOption, selectAll, clear } =
        useDropdownSelection({
            variant: "multi",
            options: menuOptions,
            values: addonValues,
            defaultValues: defaultAddonValues,
            disabled,
            onChange: handleAddonChange
        });

    const isControlled = value !== undefined;
    const inputValue = isControlled ? value : internalValue;
    const isClearable = clearable && !disabled && inputValue.length > 0;

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        if (!isControlled) setInternalValue(event.target.value);
        onChange?.(event);
    };

    const handleClear = () => {
        if (!isControlled) setInternalValue("");
        inputRef.current?.focus();
        onClear?.();
    };

    const handleFieldMouseDown = (event: MouseEvent<HTMLDivElement>) => {
        if (event.target === inputRef.current) return;

        event.preventDefault();
        inputRef.current?.focus();
    };

    const toggleMenu = () => {
        if (disabled) return;
        setIsMenuOpen((prev) => !prev);
    };

    const closeMenu = () => {
        setIsMenuOpen(false);
    };

    return (
        <div
            className={classNames(
                "searchFieldWithAddon",
                `searchFieldWithAddon_size_${size}`,
                { searchFieldWithAddon_disabled: disabled },
                className
            )}
        >
            <div
                role="presentation"
                className={classNames("searchFieldWithAddon__field", {
                    searchFieldWithAddon__field_withClearButton: isClearable
                })}
                onMouseDown={handleFieldMouseDown}
            >
                <Magnifier className="searchFieldWithAddon__icon" size={iconSizeMap[size]} />
                <input
                    ref={inputRef}
                    className="searchFieldWithAddon__input"
                    type="text"
                    inputMode="search"
                    value={inputValue}
                    placeholder={placeholder}
                    disabled={disabled}
                    aria-label={ariaLabel}
                    onChange={handleChange}
                    onKeyDown={onKeyDown}
                />
                {isClearable && (
                    <Button
                        Icon={X}
                        appearance="secondary"
                        size={clearButtonSizeMap[size]}
                        layout="text"
                        onClick={handleClear}
                    />
                )}
            </div>
            <button
                {...popoverProps}
                type="button"
                className={classNames("searchFieldWithAddon__addon", {
                    searchFieldWithAddon__addon_open: isMenuOpen
                })}
                disabled={disabled}
                onClick={toggleMenu}
            >
                <span className="searchFieldWithAddon__addonText">{addonText}</span>
                <CaretDownFilled className="searchFieldWithAddon__icon" size={iconSizeMap[size]} />
            </button>
            <DropdownPopover
                className="searchFieldWithAddon__menu"
                open={isMenuOpen}
                setProps={setPopoverProps}
                onClose={closeMenu}
                position="bottom-right"
                size={size}
                variant="multi"
                disabled={disabled}
                options={menuOptions}
                selectedValues={selectedValues}
                onOptionSelect={selectOption}
                selectAllLabel={selectAllLabel}
                selectAllChecked={selectAllChecked}
                selectAllIndeterminate={selectAllIndeterminate}
                onSelectAll={selectAll}
                clearLabel={clearLabel}
                clearDisabled={clearDisabled}
                onClear={clear}
            />
        </div>
    );
};

export { ISearchFieldWithAddonOption, ISearchFieldWithAddonProps, SearchFieldWithAddon as default };
