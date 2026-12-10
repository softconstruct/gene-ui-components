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
     * Unique value of the option, used in `addonValue` and `defaultAddonValue`.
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
     * Controlled selected option value. Use together with `onAddonChange`.
     */
    addonValue?: string | null;
    /**
     * Initial selected option value for the uncontrolled mode.
     * @default null
     */
    defaultAddonValue?: string | null;
    /**
     * Fires when the selected option changes, with the selected option or `null`.
     */
    onAddonChange?: (option: ISearchFieldWithAddonOption | null) => void;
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
     * Fires on every input change. `fields` holds the selected addon option values, empty when none is selected.
     */
    onChange?: (event: ChangeEvent<HTMLInputElement>, fields: string[]) => void;
    /**
     * Fires after the clear button is pressed.
     */
    onClear?: () => void;
    /**
     * Fires on Enter, after the input is cleared, and when the selected addon option changes while the input has text.
     * `fields` holds the selected addon option values, empty when none is selected.
     */
    onSearch?: (value: string, fields: string[]) => void;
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
    addonValue,
    defaultAddonValue = null,
    onAddonChange,
    "aria-label": ariaLabel = "Search",
    value,
    defaultValue = "",
    clearable = true,
    onChange,
    onClear,
    onSearch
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
        if (Array.isArray(selected)) return;

        const selectedOption = addonOptions.find((option) => option.value === selected?.value) ?? null;

        onAddonChange?.(selectedOption);
    };

    const { selectedValues, selectOption } = useDropdownSelection({
        variant: "single",
        options: menuOptions,
        value: addonValue,
        defaultValue: defaultAddonValue,
        disabled,
        onChange: handleAddonChange
    });

    const isControlled = value !== undefined;
    const inputValue = isControlled ? value : internalValue;
    const isClearable = clearable && !disabled && inputValue.length > 0;

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        if (!isControlled) setInternalValue(event.target.value);
        onChange?.(event, selectedValues);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Enter") onSearch?.(inputValue, selectedValues);
    };

    const handleClear = () => {
        if (!isControlled) setInternalValue("");
        inputRef.current?.focus();
        onClear?.();
        onSearch?.("", selectedValues);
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

    const handleOptionSelect = (option: IDropdownOption) => {
        const isFieldChanged = !selectedValues.includes(option.value);

        selectOption(option);
        closeMenu();

        if (isFieldChanged && inputValue) onSearch?.(inputValue, [option.value]);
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
                    onKeyDown={handleKeyDown}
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
                disabled={disabled}
                options={menuOptions}
                selectedValues={selectedValues}
                onOptionSelect={handleOptionSelect}
            />
        </div>
    );
};

export { ISearchFieldWithAddonOption, ISearchFieldWithAddonProps, SearchFieldWithAddon as default };
