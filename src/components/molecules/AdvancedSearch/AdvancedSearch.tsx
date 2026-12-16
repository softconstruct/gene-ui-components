import React, { FC } from "react";
import classNames from "classnames";

// Styles
import "./AdvancedSearch.scss";

interface IAdvancedSearchProps {
    /**
     * Additional class for the parent element.
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
    // fill AdvancedSearch component props interface
}

/**
 * Advanced Search Component is a global search feature that provides users with the ability to perform deep searches across multiple categories (e.g., products, users) through a detailed search interface.
 */
const AdvancedSearch: FC<IAdvancedSearchProps> = ({ className }) => {
    return <div className={classNames("advancedSearch", className)}>AdvancedSearch</div>;
};

export { IAdvancedSearchProps, AdvancedSearch as default };
