import { FC } from "react";

// Types
import {
    DataTableColumn,
    IDataTableBulkAction,
    IDataTableBulkActionsConfig,
    IDataTableBulkActionsTexts,
    IDataTableCellChangePayload,
    IDataTableEditConfig,
    IDataTableEditTexts,
    IDataTableRowSelection,
    IManageColumnsDiffPayload,
    IManageColumnsTexts,
    ManageColumnsConfig
} from "@components/organisms/DataTable/types";

/*
 * Docs-only components: they render nothing and exist so Storybook's docgen builds a props table for the
 * DataTable config objects. The DataTable feature pages (`src/components/organisms/DataTable/docs/*.mdx`) show
 * them with the `ArgTypes` block.
 */

// Bulk actions

/**
 * Fields of the `bulkActionsConfig` prop.
 */
export const BulkActionsConfigDocs: FC<IDataTableBulkActionsConfig<unknown>> = () => null;

/**
 * Fields of an item of `bulkActionsConfig.actions`.
 */
export const BulkActionDocs: FC<IDataTableBulkAction<unknown>> = () => null;

/**
 * Fields of `bulkActionsConfig.texts`.
 */
export const BulkActionsTextsDocs: FC<IDataTableBulkActionsTexts> = () => null;

/**
 * Selection passed to `bulkActionsConfig.onSelectionChange` and to an action's `onClick`.
 */
export const RowSelectionDocs: FC<IDataTableRowSelection<unknown>> = () => null;

// Manage columns

/**
 * Fields of the `manageColumnsConfig` prop.
 */
export const ManageColumnsConfigDocs: FC<ManageColumnsConfig> = () => null;

/**
 * Fields of `manageColumnsConfig.texts`.
 */
export const ManageColumnsTextsDocs: FC<IManageColumnsTexts> = () => null;

/**
 * Changes passed to `manageColumnsConfig.onSave`.
 */
export const ManageColumnsDiffDocs: FC<IManageColumnsDiffPayload> = () => null;

/**
 * Column fields read by Manage Columns.
 */
export const ManageColumnsColumnDocs: FC<
    Pick<DataTableColumn<unknown>, "id" | "header" | "defaultVisible" | "defaultPinned" | "hideable">
> = () => null;

// Edit mode

/**
 * Fields of the `editConfig` prop.
 */
export const EditConfigDocs: FC<IDataTableEditConfig<unknown>> = () => null;

/**
 * Fields of `editConfig.texts`.
 */
export const EditTextsDocs: FC<IDataTableEditTexts> = () => null;

/**
 * Payload passed to `editConfig.onCellChange`.
 */
export const CellChangePayloadDocs: FC<IDataTableCellChangePayload<unknown>> = () => null;

/**
 * Column fields read by edit mode.
 */
export const EditColumnDocs: FC<Pick<DataTableColumn<unknown>, "editable" | "type" | "renderEditCell">> = () => null;
