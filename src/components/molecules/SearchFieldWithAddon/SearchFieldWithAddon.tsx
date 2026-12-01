import React, { FC } from "react";
import classNames from "classnames";

import { CaretDownFilled, Magnifier } from "@geneui/icons";

// Constants
import { iconSizeMap } from "./constants";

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
    "aria-label": ariaLabel
}) => {
    return (
        <div
            className={classNames(
                "searchFieldWithAddon",
                `searchFieldWithAddon_size_${size}`,
                { searchFieldWithAddon_disabled: disabled },
                className
            )}
        >
            <div className="searchFieldWithAddon__field">
                <Magnifier className="searchFieldWithAddon__icon" size={iconSizeMap[size]} />
                <input
                    className="searchFieldWithAddon__input"
                    type="text"
                    inputMode="search"
                    placeholder={placeholder}
                    disabled={disabled}
                    aria-label={ariaLabel}
                />
            </div>
            <button type="button" className="searchFieldWithAddon__addon" disabled={disabled}>
                <span className="searchFieldWithAddon__addonText">{addonText}</span>
                <CaretDownFilled className="searchFieldWithAddon__icon" size={iconSizeMap[size]} />
            </button>
        </div>
    );
};

export { ISearchFieldWithAddonProps, SearchFieldWithAddon as default };
