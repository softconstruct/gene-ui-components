import React, { useMemo, useRef } from "react";
import { flexRender } from "@tanstack/react-table";
import { Header } from "@tanstack/table-core";
import classNames from "classnames";
import { nanoid } from "nanoid/non-secure";

import { ArrowDown, ArrowUp, ArrowUpDown } from "@geneui/icons";

// Components
import Text from "@components/atoms/Text";
import Tooltip from "@components/molecules/Tooltip";

// Hooks
import useEllipsisDetection from "@hooks/useEllipsisDetection";

import { EXPANDER_COLUMN_ID, SELECTION_COLUMN_ID } from "../../constants";
import { useDataTableContext } from "../../context";
import { getCellContentStyle, getCellStyle, getHeaderActions } from "../../helper";
import OverflowActions from "../../OverflowActions/OverflowActions";
import SelectionHeaderCell from "../SelectionHeaderCell/SelectionHeaderCell";
import useVisibleHeaderActions from "./useVisibleHeaderActions";

// Styles
import "./TableHeaderCell.scss";

/**
 * Props for the {@link TableHeaderCell} component.
 * @template TData - The shape of the overall row data object.
 * @template TValue - The type of the specific value held within this column.
 */
interface ITableHeaderCellProps<TData, TValue> {
    /**
     * The TanStack Table header instance.
     * Contains the column definition, context data, and structural information
     * (like whether this specific cell is a placeholder in a grouped header setup).
     */
    header: Header<TData, TValue>;
    offset: number;
}

const sortIcons = { none: ArrowUpDown, asc: ArrowUp, desc: ArrowDown } as const;

const sortTextKeys = { none: "sortAscending", asc: "sortDescending", desc: "clearSorting" } as const;

const ariaSortValues = { asc: "ascending", desc: "descending" } as const;

/**
 * Renders an individual table header cell (`<th>`).
 * * This component checks if the header is a structural placeholder (used in complex,
 * multi-row header groups). If it is a placeholder, it renders empty content.
 * Otherwise, it uses TanStack Table's `flexRender` utility to display the defined header UI
 * on a single line, truncated with a tooltip when it exceeds the maximum cell width.
 *
 * @template TData - The shape of the overall row data object.
 * @template TValue - The type of the specific value held within this column.
 * @param props - The properties for the component.
 * @returns A table header cell element containing the rendered column header, or an empty cell if it's a placeholder.
 */
const TableHeaderCell = <TData, TValue>({ header, offset }: ITableHeaderCellProps<TData, TValue>) => {
    const { column } = header;
    const isExpanderHeader = column.id === EXPANDER_COLUMN_ID;
    const isSelectionHeader = column.id === SELECTION_COLUMN_ID;
    const isPinned = column.getIsPinned();
    const explicitSize = column.columnDef.meta?.explicitSize;
    const label = flexRender(column.columnDef.header, header.getContext()) as string;
    const { isTableLoading, isSortingDisabled, sortingTexts } = useDataTableContext<TData>();
    const canSort = column.getCanSort();
    const sortDirection = column.getIsSorted();
    const SortIcon = sortIcons[sortDirection || "none"];

    const labelRef = useRef<HTMLSpanElement | null>(null);
    const labelId = useMemo(() => `tableHeaderCell-label-${nanoid()}`, []);

    const isTruncated = useEllipsisDetection(labelRef, [column.getSize()]);

    const sortTrigger = canSort
        ? {
              Icon: SortIcon,
              title: sortingTexts[sortTextKeys[sortDirection || "none"]],
              buttonProps: {
                  className: "tableHeaderCell__sort",
                  "aria-describedby": labelId,
                  disabled: isSortingDisabled,
                  // The native `disabled` would drop the focus of a button that has just started a server-side sort
                  "aria-disabled": isTableLoading,
                  onClick: isTableLoading ? undefined : column.getToggleSortingHandler()
              }
          }
        : undefined;
    const customActions = column.columnDef.meta?.headerActions;
    const headerActions = getHeaderActions({ sort: sortTrigger, headerActions: customActions });
    const hasCustomActions = Boolean(customActions?.length);
    const { actionsWrapperRef, actionsRef, maxVisible } = useVisibleHeaderActions({
        triggersCount: sortTrigger ? 1 : 0,
        actionsCount: customActions?.length ?? 0
    });

    return (
        <th
            aria-sort={sortDirection ? ariaSortValues[sortDirection] : undefined}
            // Auto-sized columns are measured by the TableHeader, which mirrors their rendered width into TanStack
            data-column-id={explicitSize === undefined ? column.id : undefined}
            className={classNames("tableHeaderCell", {
                tableHeaderCell_expander: isExpanderHeader,
                tableHeaderCell_selection: isSelectionHeader,
                tableHeaderCell_pinned: isPinned
            })}
            style={getCellStyle(explicitSize, offset, isPinned)}
        >
            {isSelectionHeader && (
                <div className="tableHeaderCell__content" style={getCellContentStyle(explicitSize)}>
                    <SelectionHeaderCell />
                </div>
            )}
            {!isExpanderHeader && !isSelectionHeader ? (
                <div className="tableHeaderCell__content" style={getCellContentStyle(explicitSize)}>
                    <Tooltip text={label} isVisible={isTruncated}>
                        <Text
                            ref={labelRef}
                            id={labelId}
                            className={classNames("tableHeaderCell__text", {
                                tableHeaderCell__text_withActions: hasCustomActions,
                                tableHeaderCell__text_withActions_sortable: hasCustomActions && canSort
                            })}
                            as="span"
                            variant="labelMediumSemibold"
                        >
                            {label}
                        </Text>
                    </Tooltip>
                    {headerActions.length > 0 && (
                        <div
                            ref={actionsWrapperRef}
                            className={classNames("tableHeaderCell__actionsWrapper", {
                                tableHeaderCell__actionsWrapper_sortable: canSort
                            })}
                        >
                            <OverflowActions
                                ref={actionsRef}
                                actions={headerActions}
                                maxVisible={maxVisible}
                                moreLabel={column.columnDef.meta?.headerActionsMoreLabel}
                                type="column"
                            />
                        </div>
                    )}
                </div>
            ) : null}
        </th>
    );
};

export default TableHeaderCell;
