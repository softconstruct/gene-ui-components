import { FC, MouseEvent } from "react";

import { IconProps } from "@geneui/icons";

export type AdvancedSearchSize = "xLarge" | "medium";

export type AdvancedSearchFilterValues = Record<string, string[]>;

export interface IAdvancedSearchItemContent {
    /**
     * Unique identifier of the item. It is not displayed, use `idText` for that.
     */
    id: string | number;
    /**
     * Icon rendered before the item content.
     * Must be a React component that accepts this library's `IconProps`.
     */
    Icon?: FC<IconProps>;
    /**
     * Identifier displayed before the title (e.g. an entity number).
     */
    idText?: string;
    /**
     * Title of the item.
     */
    title: string;
    /**
     * Secondary text displayed under the title (e.g. the owner or the category of the item).
     */
    helperText?: string;
    /**
     * Date information displayed after the helper text, already formatted and localised (e.g. `Updated: 04/04/2023`).
     */
    dateText?: string;
    /**
     * Disables the item and its actions.
     */
    disabled?: boolean;
}

export interface IAdvancedSearchItemAction {
    /**
     * Unique identifier of the action within its item.
     */
    id: string | number;
    /**
     * Icon of the action button.
     * Must be a React component that accepts this library's `IconProps`.
     */
    Icon: FC<IconProps>;
    /**
     * Text of the tooltip shown when the action button is hovered.
     */
    tooltipText?: string;
    /**
     * Accessible name of the action button. The button has no visible text, so screen readers rely on it.
     */
    "aria-label"?: string;
    /**
     * Disables the action button.
     */
    disabled?: boolean;
    /**
     * Callback fired when the action button is clicked. Receives the item the action belongs to.
     */
    onClick?: (item: IAdvancedSearchItemContent, event: MouseEvent<HTMLButtonElement>) => void;
}

export interface IAdvancedSearchItem extends IAdvancedSearchItemContent {
    /**
     * Icon actions rendered at the end of the item.
     */
    actions?: IAdvancedSearchItemAction[];
}

export interface IAdvancedSearchFilterOption {
    /**
     * Unique identifier of the option within its filter.
     */
    id: string | number;
    /**
     * Text of the option.
     */
    label: string;
    /**
     * Value of the option. Selected values are reported in `filterValues`.
     */
    value: string;
    /**
     * Icon rendered before the label.
     * Must be a React component that accepts this library's `IconProps`.
     */
    Icon?: FC<IconProps>;
    /**
     * Extra information displayed with the tooltip next to the option.
     */
    infoText?: string;
    /**
     * Disables the option.
     */
    disabled?: boolean;
}

export interface IAdvancedSearchFilter {
    /**
     * Unique identifier of the filter. It is the key of the filter in `filterValues`.
     */
    id: string;
    /**
     * Title displayed above the options.
     */
    title?: string;
    /**
     * Extra information displayed with the tooltip next to the title.
     */
    infoText?: string;
    /**
     * Options of the filter.
     */
    options: IAdvancedSearchFilterOption[];
    /**
     * Shows the loader instead of the options.
     */
    loading?: boolean;
    /**
     * Shows the "show more" button under the options. The button text is the `showMoreText` of `AdvancedSearch`.
     */
    showMore?: boolean;
    /**
     * Callback fired when the "show more" button of the filter is clicked. Loading more options is up to the consumer.
     */
    onShowMore?: () => void;
}
