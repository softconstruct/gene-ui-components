import React, { ReactNode } from "react";

import { Pencil } from "@geneui/icons";

// Components
import Button from "@components/atoms/Button";

// Context
import { useDataTableContext } from "../context";
import BulkActions from "./BulkActions/BulkActions";
import ManageColumns from "./ManageColumns/ManageColumns";

// Styles
import "./Toolbar.scss";

interface IToolbarProps {
    /**
     * Whether the table is in loading state.
     */
    isTableLoading: boolean;
    /**
     * Custom content displayed before the Edit and Manage Columns buttons.
     */
    swappableElement?: ReactNode;
}

const Toolbar = <TData,>({ isTableLoading, swappableElement }: IToolbarProps) => {
    const { table, manageColumnsConfig, editConfig, bulkActionsConfig } = useDataTableContext<TData>();
    const { visible: isManageColumnsVisible } = manageColumnsConfig;

    if (!isManageColumnsVisible && !editConfig && !bulkActionsConfig && !swappableElement) return null;

    const isEditing = editConfig?.editing;
    const isSaveDisabled = editConfig?.loading || editConfig?.saveDisabled;
    const hasRows = table.getCoreRowModel().rows.length > 0;

    return (
        <div className="tableToolbar">
            {bulkActionsConfig && <BulkActions />}
            <div className="tableToolbar__actions">
                {swappableElement && !isEditing && <div className="tableToolbar__swappable">{swappableElement}</div>}
                {editConfig &&
                    (isEditing ? (
                        <>
                            <Button appearance="secondary" disabled={editConfig.loading} onClick={editConfig.onCancel}>
                                {editConfig.texts.cancelButton}
                            </Button>
                            <Button
                                appearance="primary"
                                loading={editConfig.loading}
                                disabled={isSaveDisabled}
                                onClick={editConfig.onSave}
                            >
                                {editConfig.texts.saveButton}
                            </Button>
                        </>
                    ) : (
                        <Button
                            Icon={Pencil}
                            iconPosition="before"
                            appearance="secondary"
                            layout="outline"
                            disabled={isTableLoading || !hasRows}
                            onClick={editConfig.onEditStart}
                        >
                            {editConfig.texts.editButton}
                        </Button>
                    ))}
                {isManageColumnsVisible && !isEditing && <ManageColumns />}
            </div>
        </div>
    );
};

export default Toolbar;
