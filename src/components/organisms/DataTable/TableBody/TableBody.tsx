import React, { FC, ReactNode } from "react";
import { Row } from "@tanstack/table-core";

// Components
import { IButtonProps } from "@components/atoms/Button";
import Loader from "@components/atoms/Loader";
import Empty from "@components/molecules/Empty";

import {
    DataTableEditValues,
    DataTableGetRowActions,
    DataTableGetRowStatus,
    DataTableRenderExpandedRow,
    IDataTableCellChangePayload,
    ITableNoDataTexts
} from "../types";
import TableRow from "./Row/TableRow";

// Styles
import "./TableBody.scss";

/**
 * Props for the {@link TableBody} component.
 * @template TData - The shape of the overall row data object.
 */
interface ITableBody<TData> {
    /**
     * An array of TanStack Table row instances to be rendered.
     */
    rows: Row<TData>[];
    /**
     * Determines if the table is currently in a loading state.
     */
    loading: boolean;
    /**
     * The text label displayed alongside the loading spinner.
     */
    loadingText?: string;
    /**
     * A collection of text strings used for fallback UIs
     * (e.g., when no data exists or no search results are found).
     */
    noDataTexts?: ITableNoDataTexts;
    /**
     * An array of action button objects to display in the `empty` component's footer.
     * The rendered buttons are automatically wrapped in a `ButtonGroup` component to ensure proper spacing and alignment.
     * Each object conforms to the `IButtonProps` interface, allowing full customization of each button.
     * @example
     * actions={[
     * { children: 'Cancel', appearance: 'secondary', onClick: handleCancel },
     * { children: 'Reload', appearance: 'primary', onClick: handleReload }
     * ]}
     */
    noDataAvailableActions?: IButtonProps[];
    /**
     * Returns the actions of a row from its data.
     */
    getRowActions?: DataTableGetRowActions<TData>;
    /**
     * Accessible name of the "more" button of the row actions.
     */
    rowActionsMoreLabel?: string;
    /**
     * Resolves the visual status variant for a row from its data.
     */
    getRowStatus?: DataTableGetRowStatus<TData>;
    /**
     * Returns expanded row content for a given row.
     */
    renderExpandedRow?: DataTableRenderExpandedRow<TData>;
    /**
     * Whether the table is in edit mode, so that the cells of `editable` columns render an editor.
     */
    isEditing?: boolean;
    /**
     * Whether the editors are interactive.
     */
    isEditDisabled?: boolean;
    /**
     * Draft values displayed by the editing cells, keyed by row id.
     */
    editValues?: DataTableEditValues<TData>;
    /**
     * Reports what was typed into an editor.
     */
    onCellChange?: (payload: IDataTableCellChangePayload<TData>) => void;
}

interface ITableEmptyDataWrapperProps {
    children: ReactNode;
}

/**
 * Renders empty data component with following the rules of data displaying at table.
 */
const TableEmptyDataWrapper: FC<ITableEmptyDataWrapperProps> = ({ children }) => (
    <tbody className="tableBody__emptyBody">
        <tr>
            <td>{children}</td>
        </tr>
    </tbody>
);

/**
 * Renders the `<tbody>` section of the table, including empty and loading states.
 * * Handles conditional rendering based on the data's status:
 * - Displays a {@link Loader} if the data is currently fetching.
 * - Displays an {@link Empty} "No Data" state if the `rows` array is falsy.
 * - Displays an {@link Empty} "No Results" state if the `rows` array is empty.
 * - Otherwise, maps through the provided rows to render {@link TableRow} components.
 *
 * @template TData - The shape of the overall row data object.
 * @param props - The properties for the component.
 * @returns The table body element, or a fallback UI (loader/empty state) depending on the data.
 */
const TableBody = <TData,>({
    rows,
    loading,
    loadingText,
    noDataTexts,
    noDataAvailableActions,
    getRowActions,
    rowActionsMoreLabel,
    getRowStatus,
    renderExpandedRow,
    isEditing,
    isEditDisabled,
    editValues,
    onCellChange
}: ITableBody<TData>) => {
    if (loading) {
        return (
            <TableEmptyDataWrapper>
                <Loader size="large" text={loadingText} textPosition="below" />
            </TableEmptyDataWrapper>
        );
    }

    if (!rows || rows.length === 0) {
        return (
            <TableEmptyDataWrapper>
                <Empty
                    appearance="noData"
                    title={noDataTexts?.noDataAvailableTitle}
                    description={noDataTexts?.noDataAvailableText}
                    actions={noDataAvailableActions}
                />
            </TableEmptyDataWrapper>
        );
    }

    return (
        <tbody className="tableBody">
            {rows.map((row) => (
                <TableRow
                    key={row.id}
                    row={row}
                    getRowActions={getRowActions}
                    rowActionsMoreLabel={rowActionsMoreLabel}
                    getRowStatus={getRowStatus}
                    renderExpandedRow={renderExpandedRow}
                    isEditing={isEditing}
                    isEditDisabled={isEditDisabled}
                    rowEditValues={editValues?.[row.id]}
                    onCellChange={onCellChange}
                />
            ))}
        </tbody>
    );
};

export default TableBody;
