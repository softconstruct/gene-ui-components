import React, { FC } from "react";
import classNames from "classnames";

// Styles
import "./FunnelChart.scss";

interface IFunnelChartProps {
    /**
     * Additional class for the parent element.
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
    // fill FunnelChart component props interface
}

const FunnelChart: FC<IFunnelChartProps> = ({ className }) => {
    return <div className={classNames("funnelChart", className)}>FunnelChart</div>;
};

export { IFunnelChartProps, FunnelChart as default };
