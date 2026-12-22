import React, { KeyboardEvent } from "react";
import { Column } from "@tanstack/react-table";
import classNames from "classnames";

import { GripDots, Pin, PinFilled } from "@geneui/icons";

// Components
import Checkbox from "@components/molecules/Checkbox";

// Constants
import { KEYBOARD_KEY } from "../../../../../../constants";
// Hooks
import { useColumnListItemDnD } from "./useListItemDnD";

// Styles
import "./ManageColumnListItem.scss";

interface IManageColumnListItemProps<TData> {
    /**
     * The TanStack Table column instance to be displayed in the list item.
     * Contains the column definition, including the header text used for the label.
     */
    column: Column<TData>;
    /**
     * Id of the list the item belongs to.
     * Used to scope drag and drop to one list and to build a unique checkbox id.
     */
    listId: string;
    /**
     * Indicates whether the column is currently selected (visible in the table).
     */
    checked: boolean;
    /**
     * Indicates whether the list item should be in a disabled state.
     */
    disabled?: boolean;
    /**
     * Locks only the visibility checkbox; the column can still be pinned and reordered.
     */
    visibilityDisabled?: boolean;
    /**
     * Callback function triggered when the checkbox state is toggled.
     * @param column - The column instance whose visibility state is being changed.
     */
    onChange: (column: Column<TData>) => void;
    /**
     * Indicates whether the column is currently pinned in the table.
     */
    isPinnedDraft: boolean;
    /**
     * Callback function triggered when the pin icon is clicked.
     * @param column
     */
    onPinToggle: (column: Column<TData>) => void;
    /**
     * The edge of the list item where the drop gap will appear.
     * Can be either "top" or "bottom", indicating the position above or below the list item.
     * If null, the drop gap will not be displayed.
     */
    dropGapEdge?: string | null;
    /**
     * Callback function triggered when the drag target changes.
     * @param edge
     */
    onDragTargetChange?: (edge: string | null) => void;
    /**
     * Indicates whether the list has a drop gap.
     */
    hasDropGap?: boolean;
}

const ManageColumnListItem = <TData,>({
    column,
    listId,
    checked,
    disabled,
    visibilityDisabled,
    onChange,
    isPinnedDraft,
    onPinToggle,
    dropGapEdge = null,
    onDragTargetChange,
    hasDropGap
}: IManageColumnListItemProps<TData>) => {
    const { header } = column.columnDef;
    const headerText = typeof header === "string" && header ? header : column.id;
    const PinIconElement = isPinnedDraft ? PinFilled : Pin;

    const { itemRef, dragHandleRef, isDragging } = useColumnListItemDnD({
        columnId: column.id,
        listId,
        onDragTargetChange,
        disabled
    });

    const handlePinToggle = () => {
        if (disabled) return;
        onPinToggle(column);
    };

    const onPinKeyDown = (e: KeyboardEvent) => {
        if (e.key === KEYBOARD_KEY.ENTER || e.key === KEYBOARD_KEY.SPACE) {
            e.preventDefault();
            e.stopPropagation();
            handlePinToggle();
        }
    };

    return (
        <div
            ref={itemRef}
            className={classNames("manageColumnListItem", {
                [`manageColumnListItem__drop-gap-${dropGapEdge}`]: dropGapEdge,
                manageColumnListItem_dragging: isDragging,
                manageColumnListItem_collapsed: isDragging && hasDropGap,
                manageColumnListItem_disabled: disabled
            })}
        >
            <div className="manageColumnListItem__content">
                <Checkbox
                    id={`${listId}-${column.id}`}
                    checked={checked}
                    disabled={disabled || visibilityDisabled}
                    onChange={() => onChange(column)}
                    className="manageColumnListItem__checkbox"
                    label={headerText}
                />
            </div>
            <div className="manageColumnListItem__actions">
                <div
                    className="manageColumnListItem__pinAction"
                    onClick={(e) => {
                        e.stopPropagation();
                        handlePinToggle();
                    }}
                    tabIndex={disabled ? -1 : 0}
                    role="button"
                    aria-label={isPinnedDraft ? "Unpin column" : "Pin column"}
                    aria-disabled={disabled}
                    onKeyDown={onPinKeyDown}
                >
                    <PinIconElement />
                </div>
                <div
                    ref={dragHandleRef}
                    className="manageColumnListItem__dragHandle"
                    tabIndex={disabled ? -1 : 0}
                    role="button"
                    aria-disabled={disabled}
                >
                    <GripDots
                        className={classNames("manageColumnListItem__dragIcon", {
                            manageColumnListItem__dragIcon_dragging: isDragging
                        })}
                    />
                </div>
            </div>
        </div>
    );
};

export default ManageColumnListItem;
