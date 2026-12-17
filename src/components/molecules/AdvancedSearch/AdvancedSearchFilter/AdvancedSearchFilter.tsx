import React, { FC, useMemo } from "react";
import classNames from "classnames";
import { nanoid } from "nanoid/non-secure";

// Components
import Button from "@components/atoms/Button";
import Info from "@components/atoms/Info";
import Loader from "@components/atoms/Loader";
import Scrollbar from "@components/atoms/Scrollbar";
import DropdownItem from "@components/molecules/Dropdown/DropdownItem/DropdownItem";

// Types
import { IAdvancedSearchFilter, IAdvancedSearchFilterOption } from "../types";

// Styles
import "./AdvancedSearchFilter.scss";

interface IAdvancedSearchFilterProps {
    /**
     * Additional class for the parent element.
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
    /**
     * The filter to render.
     */
    filter: IAdvancedSearchFilter;
    /**
     * Values of the selected options.
     */
    values: string[];
    /**
     * Text of the "show more" button.
     */
    showMoreText?: string;
    /**
     * Text shown with the loader.
     */
    loadingText?: string;
    /**
     * Applies the mobile layout: the "show more" button is centered.
     */
    isMobile?: boolean;
    /**
     * Callback fired when an option is selected or deselected. Receives the new selected values.
     */
    onChange: (values: string[]) => void;
}

/**
 * A titled group of checkbox options of the `AdvancedSearch` filters.
 */
const AdvancedSearchFilter: FC<IAdvancedSearchFilterProps> = ({
    className,
    filter,
    values,
    showMoreText,
    loadingText,
    isMobile,
    onChange
}) => {
    const { title, infoText, options, loading, hasMore, onShowMore } = filter;
    const titleId = useMemo(() => `advanced-search-filter-${nanoid()}`, []);

    const optionClickHandler = ({ value }: IAdvancedSearchFilterOption) => {
        onChange(values.includes(value) ? values.filter((current) => current !== value) : [...values, value]);
    };

    return (
        <div
            className={classNames("advancedSearchFilter", { advancedSearchFilter_mobile: isMobile }, className)}
            role="group"
            aria-labelledby={title ? titleId : undefined}
        >
            {(title || infoText) && (
                <div className="advancedSearchFilter__header">
                    <span className="advancedSearchFilter__title ellipsis-text" id={titleId}>
                        {title}
                    </span>
                    {infoText && <Info infoText={infoText} size="smallNudge" />}
                </div>
            )}
            <div className="advancedSearchFilter__body">
                {loading ? (
                    <div className="advancedSearchFilter__loading">
                        <Loader text={loadingText} textPosition="below" />
                    </div>
                ) : (
                    <Scrollbar>
                        <div className="advancedSearchFilter__list" role="listbox" aria-multiselectable>
                            {options.map((option) => (
                                <DropdownItem
                                    key={option.id}
                                    variant="multi"
                                    size="large"
                                    label={option.label}
                                    selected={values.includes(option.value)}
                                    disabled={option.disabled}
                                    Icon={option.Icon}
                                    infoText={option.infoText}
                                    onClick={() => optionClickHandler(option)}
                                />
                            ))}
                        </div>
                    </Scrollbar>
                )}
            </div>
            {hasMore && !loading && (
                <div className="advancedSearchFilter__footer">
                    <Button appearance="secondary" layout="text" size="small" onClick={onShowMore}>
                        {showMoreText}
                    </Button>
                </div>
            )}
        </div>
    );
};

export { IAdvancedSearchFilterProps, AdvancedSearchFilter as default };
