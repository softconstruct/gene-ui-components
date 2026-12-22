import type { IActionableListItem, IActionableListTexts } from "@components/molecules/ActionableList";

type TTransferListDirection = "forward" | "backward";

interface ITransferListPanel {
    /**
     * Stable panel key and drag scope identifier.
     */
    id: string;
    /**
     * Controlled tree for this panel. When at least one panel has `items`, the whole list is controlled and a panel
     * without `items` (e.g. while it is `loading`) is treated as empty.
     */
    items?: IActionableListItem[];
    /**
     * Uncontrolled initial tree for this panel. Ignored when any panel has `items`.
     */
    defaultItems?: IActionableListItem[];
    /**
     * Per-panel ActionableList texts; `searchLabel` is the panel label.
     */
    texts?: Partial<IActionableListTexts>;
    /**
     * Shows the panel loader instead of its items; the loader text is `texts.loadingTitle`.
     */
    loading?: boolean;
}

interface ITransferListChangePayload {
    /**
     * Index of the panel items were moved from.
     */
    fromPanelIndex: number;
    /**
     * Index of the panel items were moved to.
     */
    toPanelIndex: number;
    /**
     * Move direction relative to panel order.
     */
    direction: TTransferListDirection;
    /**
     * IDs moved by the action (empty for in-panel reorder).
     */
    movedIds: string[];
    /**
     * Next state for all panels.
     */
    panels: IActionableListItem[][];
}

interface ITransferListProps {
    /**
     * Additional class for the parent element.
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
    /**
     * Two to four actionable list panels.
     */
    panels: ITransferListPanel[];
    /**
     * Enables drag-and-drop reorder within a panel and transfer to root rows of adjacent panels.
     */
    draggable?: boolean;
    /**
     * Called after move, cross-panel drag, or in-panel reorder.
     */
    onChange?: (payload: ITransferListChangePayload) => void;
}

export type { ITransferListChangePayload, ITransferListPanel, ITransferListProps, TTransferListDirection };
