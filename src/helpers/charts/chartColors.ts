import Highcharts from "highcharts";

/** Figma `color/background/accent-blue-2` — default single-series bar fill. */
export const DEFAULT_CHART_SERIES_COLOR_TOKEN = "--guit-sem-color-background-accent-blue-2";

/**
 * Default palette for multi-series charts (Figma Grouped Bar Chart channels).
 * Order: red, blue, green, purple, then additional accents.
 */
export const DEFAULT_GROUPED_CHART_SERIES_COLOR_TOKENS = [
    "--guit-sem-color-background-accent-red-2",
    "--guit-sem-color-background-accent-blue-2",
    "--guit-sem-color-background-accent-green-2",
    "--guit-sem-color-background-accent-purple-2",
    "--guit-sem-color-background-accent-orange-2",
    "--guit-sem-color-background-accent-magenta-2",
    "--guit-sem-color-background-accent-lagoon-2",
    "--guit-sem-color-background-accent-slate-2"
] as const;

export const getDefaultGroupedChartSeriesColorToken = (index: number): string =>
    DEFAULT_GROUPED_CHART_SERIES_COLOR_TOKENS[index % DEFAULT_GROUPED_CHART_SERIES_COLOR_TOKENS.length];

/**
 * Resolves a series color for Highcharts.
 */
export const resolveChartSeriesColor = (color?: string): string => {
    const value = color?.trim() || DEFAULT_CHART_SERIES_COLOR_TOKEN;

    return value.startsWith("--") ? `var(${value})` : value;
};

/**
 * Converts a Highcharts color to a CSS color string.
 * A gradient gives its first stop color, a pattern gives its own color.
 */
export const parseChartColor = (color?: Highcharts.ColorType): string | undefined => {
    if (typeof color !== "object") {
        return color;
    }

    return "stops" in color ? color.stops[0]?.[1] : color.pattern.color;
};

/**
 * Resolves a grouped-series color. Falls back to the palette token at `index` when `color` is omitted.
 */
export const resolveGroupedChartSeriesColor = (color: string | undefined, index: number): string =>
    resolveChartSeriesColor(color?.trim() || getDefaultGroupedChartSeriesColorToken(index));
