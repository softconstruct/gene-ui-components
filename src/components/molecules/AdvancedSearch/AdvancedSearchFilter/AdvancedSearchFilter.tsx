import React, { FC, useMemo } from "react";
import classNames from "classnames";
import { nanoid } from "nanoid/non-secure";

// Components
import Button from "@components/atoms/Button";
import Info from "@components/atoms/Info";
import Loader from "@components/atoms/Loader";
import Scrollbar from "@components/atoms/Scrollbar";
import Checkbox from "@components/molecules/Checkbox";

// Types
import { IAdvancedSearchFilter, IAdvancedSearchFilterOption } from "../types";

// Styles
import "./AdvancedSearchFilter.scss";

const OPTION_ICON_SIZE = 20;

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
    const { title, infoText, options, loading, showMore, onShowMore } = filter;
    const titleId = useMemo(() => `advanced-search-filter-${nanoid()}`, []);

    const optionChangeHandler = ({ value }: IAdvancedSearchFilterOption) => {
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
                        <div className="advancedSearchFilter__list">
                            {options.map((option) => {
                                const { id, label, value, Icon, infoText: optionInfoText, disabled } = option;

                                return (
                                    <div
                                        key={id}
                                        className={classNames("advancedSearchFilter__option", {
                                            advancedSearchFilter__option_disabled: disabled
                                        })}
                                    >
                                        <label className="advancedSearchFilter__optionControl">
                                            <Checkbox
                                                className="advancedSearchFilter__optionCheckbox"
                                                checked={values.includes(value)}
                                                disabled={disabled}
                                                onChange={() => optionChangeHandler(option)}
                                            />
                                            <span className="advancedSearchFilter__optionContent">
                                                {Icon && (
                                                    <Icon
                                                        className="advancedSearchFilter__optionIcon"
                                                        size={OPTION_ICON_SIZE}
                                                    />
                                                )}
                                                <span className="advancedSearchFilter__optionLabel ellipsis-text">
                                                    {label}
                                                </span>
                                            </span>
                                        </label>
                                        {optionInfoText && (
                                            <Info infoText={optionInfoText} size="smallNudge" disabled={disabled} />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </Scrollbar>
                )}
            </div>
            {showMore && !loading && (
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
