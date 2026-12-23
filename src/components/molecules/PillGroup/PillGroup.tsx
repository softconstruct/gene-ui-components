import React, { FC } from "react";
import classNames from "classnames";

// Styles
import "./PillGroup.scss";

interface IPillGroupProps {
    /**
     * Additional class for the parent element.
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
    // fill PillGroup component props interface
}

/**
 * Pill Group displays a read-only list of values in one line, such as the view mode of a multi-select field. Use Tag Group when the values can be removed.
 */
const PillGroup: FC<IPillGroupProps> = ({ className }) => {
    return <div className={classNames("pillGroup", className)}>PillGroup</div>;
};

export { IPillGroupProps, PillGroup as default };
