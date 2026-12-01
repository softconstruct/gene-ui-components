import React, { ChangeEvent, FC, KeyboardEvent, MouseEvent, useRef, useState } from "react";
import classNames from "classnames";

import { CaretDownFilled, Magnifier, X } from "@geneui/icons";

// Components
import Button from "@components/atoms/Button";

// Constants
import { clearButtonSizeMap, iconSizeMap } from "./constants";

// Styles
import "./SearchFieldWithAddon.scss";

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
     */
    placeholder?: string;
    /**
     * Text of the addon button. It stays the same when options are selected.
     */
    addonText?: string;
    /**
     * Accessible name of the input. Recommended, as the component has no visible label.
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
     * Fires after the clear button is pressed.
     */
    onClear?: () => void;
    /**
     * Fires on Enter and after the input is cleared.
     */
    onSearch?: (value: string) => void;
}

/**
 * A combined input field that allows users to search using keywords and refine results with a filter dropdown.
 */
const SearchFieldWithAddon: FC<ISearchFieldWithAddonProps> = ({
    className,
    size = "medium",
    disabled,
    placeholder,
    addonText,
    "aria-label": ariaLabel,
    value,
    defaultValue = "",
    clearable = true,
    onChange,
    onClear,
    onSearch
}) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [internalValue, setInternalValue] = useState(defaultValue);

    const isControlled = value !== undefined;
    const inputValue = isControlled ? value : internalValue;
    const isClearable = clearable && !disabled && inputValue.length > 0;

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        if (!isControlled) setInternalValue(event.target.value);
        onChange?.(event);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Enter") onSearch?.(inputValue);
    };

    const handleClear = () => {
        if (!isControlled) setInternalValue("");
        inputRef.current?.focus();
        onClear?.();
        onSearch?.("");
    };

    const handleFieldMouseDown = (event: MouseEvent<HTMLDivElement>) => {
        if (event.target === inputRef.current) return;

        event.preventDefault();
        inputRef.current?.focus();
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
            <button type="button" className="searchFieldWithAddon__addon" disabled={disabled}>
                <span className="searchFieldWithAddon__addonText">{addonText}</span>
                <CaretDownFilled className="searchFieldWithAddon__icon" size={iconSizeMap[size]} />
            </button>
        </div>
    );
};

export { ISearchFieldWithAddonProps, SearchFieldWithAddon as default };
