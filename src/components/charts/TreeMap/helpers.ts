import Highcharts from "highcharts";

// Helpers
import { resolveChartSeriesColor } from "../../../helpers/charts";
// Constants
import {
    CHANNEL_HEADER_HEIGHT,
    CHANNEL_HEADER_OFFSET,
    CHANNEL_PADDING,
    CLICKABLE_CLASS,
    HOVER_BRIGHTNESS,
    LABEL_LINE_HEIGHT,
    SUB_CHANNEL_TINT,
    SUB_CHANNELS_LAYOUT
} from "./constants";
// Types
import {
    ITreeMapLayoutArea,
    ITreeMapLayoutSeries,
    ITreeMapNode,
    ITreeMapPointCustom,
    ITreeMapSeries,
    TreeMapPoint
} from "./types";

export const defaultValueFormatter = (value: number) => `${value}`;

export const getPointCustom = (point: Highcharts.Point) => point.options.custom as ITreeMapPointCustom | undefined;

export const getValue = (item: ITreeMapSeries): number => {
    const total = (item.subChannels ?? []).reduce((sum, subChannel) => sum + Math.max(getValue(subChannel), 0), 0);

    return total > 0 ? total : (item.value ?? 0);
};

const getShade = (color: string, level: number) =>
    level ? String(Highcharts.color(color).tweenTo(Highcharts.color("#ffffff"), level * SUB_CHANNEL_TINT)) : color;

export const resolveNode = (item: ITreeMapSeries, baseColor: string, level = 0): ITreeMapNode => ({
    name: item.name,
    value: getValue(item),
    color: getShade(baseColor, level),
    children: (item.subChannels ?? [])
        .filter((subChannel) => getValue(subChannel) > 0)
        .map((subChannel) =>
            subChannel.color
                ? resolveNode(subChannel, resolveChartSeriesColor(subChannel.color))
                : resolveNode(subChannel, baseColor, level + 1)
        )
});

const getNode = (nodes: ITreeMapNode[], path: number[]) =>
    path.reduce<ITreeMapNode | undefined>(
        (node, index, depth) => (depth ? node?.children[index] : nodes[index]),
        undefined
    );

const getNodeId = (path: number[]) => `node-${path.join("-")}`;

export const fitsChannelFrame = (width: number, height: number) =>
    width >= 2 * CHANNEL_PADDING + LABEL_LINE_HEIGHT &&
    height >= CHANNEL_HEADER_HEIGHT + CHANNEL_PADDING + LABEL_LINE_HEIGHT;

export const getPoints = (
    nodes: ITreeMapNode[],
    hiddenIndexes: Record<number, boolean>,
    focusPath: number[],
    isRtl: boolean
): Highcharts.PointOptionsObject[] => {
    const visibleTotal = nodes.reduce((total, { value }, index) => (hiddenIndexes[index] ? total : total + value), 0);

    const getShare = (node: ITreeMapNode, parent?: ITreeMapNode) =>
        (node.value / (parent ? parent.value : visibleTotal)) * 100;

    const getGroup = (
        node: ITreeMapNode,
        path: number[],
        target: number[],
        parent?: ITreeMapNode
    ): Highcharts.PointOptionsObject => ({
        id: getNodeId(path),
        name: node.name,
        color: node.color,
        ...(parent && { parent: getNodeId(path.slice(0, -1)), borderColor: parent.color }),
        custom: { node, parent, percentage: getShare(node, parent), isGroup: true, target },
        dataLabels: {
            enabled: true,
            align: isRtl ? "right" : "left",
            verticalAlign: "top",
            x: isRtl ? -CHANNEL_HEADER_OFFSET.x : CHANNEL_HEADER_OFFSET.x,
            y: CHANNEL_HEADER_OFFSET.y,
            style: {
                fontWeight: "var(--guit-sem-font-label-medium-default-semibold-font-weight)",
                pointerEvents: "none"
            }
        }
    });

    const getChildren = (parent: ITreeMapNode, path: number[]): Highcharts.PointOptionsObject[] =>
        parent.children.reduce<Highcharts.PointOptionsObject[]>((points, node, index) => {
            const childPath = [...path, index];

            if (node.children.length) {
                return [...points, getGroup(node, childPath, childPath, parent), ...getChildren(node, childPath)];
            }

            const target = getNodeId(path) === getNodeId(focusPath) ? undefined : path;

            return [
                ...points,
                {
                    id: getNodeId(childPath),
                    parent: getNodeId(path),
                    name: node.name,
                    value: node.value,
                    color: node.color,
                    borderColor: parent.color,
                    className: target && CLICKABLE_CLASS,
                    dataLabels: target && { style: { cursor: "pointer" } },
                    custom: { node, parent, percentage: getShare(node, parent), target }
                }
            ];
        }, []);

    const focused = getNode(nodes, focusPath);

    if (focused?.children.length) {
        return [
            ...focusPath.map((_, depth) => {
                const path = focusPath.slice(0, depth + 1);
                const parentPath = path.slice(0, -1);

                return getGroup(
                    getNode(nodes, path) as ITreeMapNode,
                    path,
                    depth === focusPath.length - 1 ? parentPath : path,
                    getNode(nodes, parentPath)
                );
            }),
            ...getChildren(focused, focusPath)
        ];
    }

    return nodes.reduce<Highcharts.PointOptionsObject[]>((points, node, index) => {
        if (hiddenIndexes[index] || node.value <= 0) {
            return points;
        }

        if (node.children.length) {
            return [...points, getGroup(node, [index], [index]), ...getChildren(node, [index])];
        }

        return [
            ...points,
            {
                id: getNodeId([index]),
                name: node.name,
                value: node.value,
                color: node.color,
                custom: { node, percentage: getShare(node) }
            }
        ];
    }, []);
};

export function subChannelsLayout(this: ITreeMapLayoutSeries, parent: ITreeMapLayoutArea, children: unknown[]) {
    const pixel = 100 / this.yAxis.len;

    if (!fitsChannelFrame(parent.width / pixel, parent.height / pixel)) {
        return this.squarified(parent, children);
    }

    return this.squarified(
        {
            ...parent,
            x: parent.x + CHANNEL_PADDING * pixel,
            y: parent.y + CHANNEL_HEADER_HEIGHT * pixel,
            width: parent.width - 2 * CHANNEL_PADDING * pixel,
            height: parent.height - (CHANNEL_HEADER_HEIGHT + CHANNEL_PADDING) * pixel
        },
        children
    );
}

const channelBackgrounds = new WeakMap<Highcharts.Chart, Highcharts.SVGElement>();

export function renderChannelBackgrounds(this: Highcharts.Chart) {
    channelBackgrounds.get(this)?.destroy();

    const group = this.renderer.g().attr({ zIndex: 1 }).add();
    channelBackgrounds.set(this, group);

    (this.series[0]?.points as TreeMapPoint[] | undefined)?.forEach((point) => {
        const custom = getPointCustom(point);

        if (!custom?.isGroup) {
            return;
        }

        const { x = 0, y = 0, width = 0, height = 0 } = point.shapeArgs ?? {};
        const fill = point.options.color as string;
        const background = this.renderer
            .rect(this.plotLeft + x, this.plotTop + y, width, height)
            .attr({ fill })
            .add(group)
            .on("mouseover", () => {
                background.attr({ fill: Highcharts.color(fill).brighten(HOVER_BRIGHTNESS).get() });
                point.firePointEvent("mouseOver");
            })
            .on("mouseout", () => {
                background.attr({ fill });
                point.firePointEvent("mouseOut");
            });

        if (custom.target) {
            background.addClass(CLICKABLE_CLASS).on("click", () => point.firePointEvent("click"));
        }

        point.dataLabel?.css({ width: Math.max(width - 2 * CHANNEL_HEADER_OFFSET.x, 0) });
    });
}

interface ITreeMapHighcharts {
    version?: string;
    seriesTypes?: { treemap?: { prototype: Record<string, unknown> } };
}

let isSubChannelsLayoutRegistered = false;

/**
 * Registers the custom sub-channels layout on the Highcharts treemap series.
 * Runs on the first TreeMap render instead of at module load, so importing the package
 * never touches Highcharts unless a TreeMap is actually rendered.
 * `highcharts/modules/treemap` self-registers only on Highcharts 12+; on older versions
 * `seriesTypes.treemap` is missing and we fail with an actionable message.
 */
export const registerSubChannelsLayout = () => {
    // Highcharts is a factory function, not an object, when it is imported without a `window` (SSR).
    if (isSubChannelsLayoutRegistered || typeof window === "undefined" || typeof Highcharts !== "object") {
        return;
    }

    const { seriesTypes, version } = Highcharts as unknown as ITreeMapHighcharts;
    const treemapSeries = seriesTypes?.treemap;

    if (!treemapSeries) {
        throw new Error(
            `[@geneui/components] TreeMap requires highcharts >= 12 (found ${version ?? "unknown"}). ` +
                "Install the highcharts version listed in the @geneui/components peerDependencies."
        );
    }

    treemapSeries.prototype[SUB_CHANNELS_LAYOUT] = subChannelsLayout;
    isSubChannelsLayoutRegistered = true;
};
