import Highcharts from "highcharts";

/**
 * Text style shared by Cartesian chart axis titles and labels.
 */
const CHART_AXIS_TEXT_STYLE: Highcharts.CSSObject = {
    fontFamily: "var(--guit-sem-font-caption-large-medium-font-family)",
    fontSize: "var(--guit-sem-font-caption-large-medium-font-size)",
    letterSpacing: "var(--guit-sem-font-caption-large-medium-letter-spacing)"
};

/**
 * Text style of a Cartesian chart axis title.
 */
export const CHART_AXIS_TITLE_STYLE: Highcharts.CSSObject = {
    ...CHART_AXIS_TEXT_STYLE,
    color: "var(--guit-sem-color-foreground-neutral-1)",
    fontWeight: "var(--guit-sem-font-caption-large-semibold-font-weight)"
};

/**
 * Text style of Cartesian chart axis labels.
 */
export const CHART_AXIS_LABEL_STYLE: Highcharts.CSSObject = {
    ...CHART_AXIS_TEXT_STYLE,
    color: "var(--guit-sem-color-foreground-neutral-2)",
    fontWeight: "var(--guit-sem-font-caption-large-medium-font-weight)"
};
