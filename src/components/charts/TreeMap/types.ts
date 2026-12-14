import Highcharts from "highcharts";

import { IChartTooltipItem } from "@internal/components/ChartTooltip";

export interface ITreeMapSeries {
    /**
     * Item name shown on its block and in the tooltip. Channel names are also shown in the legend.
     */
    name: string;
    /**
     * Numeric value of the item. Its block is sized by its share of its siblings.
     * Ignored when `subChannels` is passed: the item then takes the sum of its sub-channel values.
     */
    value?: number;
    /**
     * Optional item color. Channels default to the grouped chart accent palette; nested items default to
     * their parent's color, a step lighter on each nesting level.
     * Accepts any CSS color; a CSS variable or a custom-property name (`--name`) follows the theme.
     */
    color?: string;
    /**
     * Optional breakdown of the item, nested to any depth. An item with sub-channels is drawn as a titled
     * group of blocks inside its parent, on every level. Clicking a group, or a block inside it, renders
     * that group on the whole plot under the titles of all its parents; clicking a parent there opens it,
     * clicking the group goes one level back.
     */
    subChannels?: ITreeMapSeries[];
}

export interface ITreeMapNode {
    name: string;
    value: number;
    color: string;
    children: ITreeMapNode[];
}

export interface ITreeMapPointCustom {
    node: ITreeMapNode;
    parent?: ITreeMapNode;
    percentage?: number;
    isGroup?: boolean;
    target?: number[];
}

export interface ITreeMapTooltipState {
    open: boolean;
    items: IChartTooltipItem[];
    pointIndex: number | null;
    left: number;
    top: number;
}

export interface ITreeMapLayoutArea {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface ITreeMapLayoutSeries {
    yAxis: { len: number };
    squarified: (parent: ITreeMapLayoutArea, children: unknown[]) => ITreeMapLayoutArea[];
}

export type TreeMapPoint = Highcharts.Point & {
    dataLabel?: Highcharts.SVGElement;
    firePointEvent: (eventType: string) => void;
};
