import React, { FC } from "react";
import classNames from "classnames";

// Styles
import "./SearchFieldWithAddon.scss";

interface ISearchFieldWithAddonProps {
    /**
     * Additional class for the parent element.
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
}

/**
 * A combined input field that allows users to search using keywords and refine results with a filter dropdown.
 */
const SearchFieldWithAddon: FC<ISearchFieldWithAddonProps> = ({ className }) => {
    return <div className={classNames("searchFieldWithAddon", className)}>SearchFieldWithAddon</div>;
};

export { ISearchFieldWithAddonProps, SearchFieldWithAddon as default };
