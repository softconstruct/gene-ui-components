import React, { useState } from "react";
import { Row } from "@tanstack/table-core";
import classNames from "classnames";

import { useDirMode } from "../../context";
import { resolveCopyValue } from "../../helper";
import OverflowActions from "../../OverflowActions/OverflowActions";
import TableBodyCell from "../../TableBody/Cell/TableBodyCell";
import {
    DataTableEditValues,
    DataTableGetRowActions,
    DataTableGetRowStatus,
    DataTableRenderExpandedRow,
    IDataTableCellChangePayload
} from "../../types";
import TableExpandedRow from "../Row/TableExpandedRow";

// Styles
import "./TableRow.scss";

const MAX_VISIBLE_ROW_ACTIONS = 3;

/**
 * Props for the {@link TableRow} component.
 * @template TData - The shape of the overall row data object.
 */
interface ITableRowProps<TData> {
    /**
     * The TanStack Table row instance.
     * Provides access to row-level data and internal methods, such as retrieving
     * the visible cells to be rendered within this specific row.
     */
    row: Row<TData>;
    /**
     * Returns the actions of the current row.
     */
    getRowActions?: DataTableGetRowActions<TData>;
    /**
     * Accessible name of the "more" button of the row actions.
     */
    rowActionsMoreLabel?: string;
    /**
     * Resolves the visual status variant for the current row.
     */
    getRowStatus?: DataTableGetRowStatus<TData>;
    /**
     * Returns expanded row content for the current row.
     */
    renderExpandedRow?: DataTableRenderExpandedRow<TData>;
    /**
     * Whether the table is in edit mode, so that the cells of `editable` columns render an editor.
     */
    isEditing?: boolean;
    /**
     * Whether the editors of the row are interactive.
     */
    isEditDisabled?: boolean;
    /**
     * Draft values of this row, keyed by column id.
     */
    rowEditValues?: DataTableEditValues<TData>[string];
    /**
     * Reports what was typed into an editor of this row.
     */
    onCellChange?: (payload: IDataTableCellChangePayload<TData>) => void;
}

/**
 * Renders an individual table row (`<tr>`).
 * * This component iterates through all visible cells for the provided row instance
 * and delegates the rendering of each specific cell to the {@link TableBodyCell} component.
 *
 * @template TData - The shape of the overall row data object.
 * @param props - The properties for the component.
 * @returns A table row element containing its respective rendered cells.
 */
const TableRow = <TData,>({
    row,
    getRowActions,
    rowActionsMoreLabel,
    getRowStatus,
    renderExpandedRow,
    isEditing,
    isEditDisabled,
    rowEditValues,
    onCellChange
}: ITableRowProps<TData>) => {
    const [isActionsMenuOpen, setIsActionsMenuOpen] = useState(false);
    const dirMode = useDirMode();
    const isRTL = dirMode === "rtl";
    const drafts = rowEditValues as Record<string, unknown> | undefined;
    const rowStatus = getRowStatus?.(row.original);
    const rowActions = getRowActions?.(row.original);
    // Rendered even for a row without actions, to keep header and body cell counts equal
    const hasRowActionsCell = Boolean(getRowActions);
    const isRowExpanded = row.getIsExpanded();
    const expandedRow = isRowExpanded ? renderExpandedRow?.(row.original) : null;
    const hasExpandedRow = expandedRow != null;

    return (
        <>
            <tr
                className={classNames(`tableRow`, {
                    [`tableRow_status_${rowStatus}`]: rowStatus
                })}
                aria-selected={row.getCanSelect() ? row.getIsSelected() : undefined}
            >
                {row.getVisibleCells().map((cell) => {
                    const isPinned = !!cell.column.getIsPinned();
                    const offset = isPinned ? cell.column.getStart("left") : 0;
                    const columnId = cell.column.id;
                    const value = cell.getValue();
                    const hasDraft = !!drafts && columnId in drafts;
                    const copyValue = resolveCopyValue(cell, value);

                    return (
                        <TableBodyCell<TData, unknown>
                            key={cell.id}
                            cell={cell}
                            isExpanded={isRowExpanded}
                            renderer={cell.column.columnDef.cell}
                            isPinned={isPinned}
                            offset={offset}
                            width={cell.column.getSize()}
                            value={value}
                            rowData={row.original}
                            copyValue={copyValue}
                            isCellEditing={!!isEditing && !!cell.column.columnDef.meta?.editable}
                            isEditDisabled={isEditDisabled}
                            editValue={hasDraft ? drafts[columnId] : value}
                            renderEditCell={cell.column.columnDef.meta?.renderEditCell}
                            onCellChange={onCellChange}
                        />
                    );
                })}

                {hasRowActionsCell && (
                    <td
                        className={classNames("tableRow__actionsWrapper", {
                            tableRow__actionsWrapper_visible: isActionsMenuOpen
                        })}
                    >
                        {!!rowActions?.length && (
                            <div
                                className={classNames("tableRow__actions", {
                                    tableRow__actions_rtl: isRTL,
                                    tableRow__actions_ltr: !isRTL
                                })}
                            >
                                <OverflowActions
                                    actions={rowActions}
                                    maxVisible={MAX_VISIBLE_ROW_ACTIONS}
                                    moreLabel={rowActionsMoreLabel}
                                    type="row"
                                    onOpenChange={setIsActionsMenuOpen}
                                />
                            </div>
                        )}
                    </td>
                )}
            </tr>
            {isRowExpanded && hasExpandedRow && (
                <TableExpandedRow colspan={row.getVisibleCells().length + (hasRowActionsCell ? 1 : 0)}>
                    {expandedRow}
                </TableExpandedRow>
            )}
        </>
    );
};

export default TableRow;
