import React, { forwardRef, useEffect, useState } from "react";

import { ThreeDotsHorizontal } from "@geneui/icons";

// Components
import Button from "@components/atoms/Button";
import { Menu, MenuItem } from "@components/molecules/Menu";
import Tooltip from "@components/molecules/Tooltip";

// Types
import { DataTableOverflowAction, IDataTableAction, IDataTableTriggerAction } from "../types";

// Styles
import "./OverflowActions.scss";

interface IOverflowActionsProps {
    /**
     * All actions, in order. Triggers are rendered first. Then the actions are shown as icon buttons
     * while there is room in `maxVisible`, and the rest go to the "more" menu.
     */
    actions: DataTableOverflowAction[];
    /**
     * How many triggers and icon buttons are shown. The "more" button is not counted.
     */
    maxVisible: number;
    /**
     * Tooltip and accessible name of the "more" button.
     * @default "More actions"
     */
    moreLabel?: string;
    /**
     * Where the actions are shown. Changes only the space between the buttons.<br>
     * Possible values: `row | column`
     */
    type: "row" | "column";
    /**
     * Fires when the "more" menu opens or closes.
     */
    onOpenChange?: (open: boolean) => void;
}

const isTrigger = (action: DataTableOverflowAction): action is IDataTableTriggerAction => action.type === "trigger";

const isCallbackAction = (action: DataTableOverflowAction): action is IDataTableAction => !isTrigger(action);

/**
 * Shows the first actions as icon buttons and puts the rest behind a "more" button that opens a menu.
 */
const OverflowActions = forwardRef<HTMLDivElement, IOverflowActionsProps>(
    ({ actions, maxVisible, moreLabel = "More actions", type, onOpenChange }, ref) => {
        const [propsForPopover, setPropsForPopover] = useState({});
        const triggers = actions.filter(isTrigger);
        const callbackActions = actions.filter(isCallbackAction);
        const visibleActions = callbackActions.slice(0, Math.max(maxVisible - triggers.length, 0));
        const hiddenActions = callbackActions.slice(visibleActions.length);
        const hasHiddenActions = hiddenActions.length > 0;
        const isRTL = document.dir === "rtl";

        useEffect(() => {
            if (!hasHiddenActions) onOpenChange?.(false);
        }, [hasHiddenActions, onOpenChange]);

        if (actions.length === 0) return null;

        return (
            <div ref={ref} className={`overflowActions overflowActions_type_${type}`}>
                {triggers.map(({ id, Icon, title, buttonProps }) => (
                    <Tooltip key={id} text={title}>
                        <Button
                            aria-label={title}
                            {...buttonProps}
                            appearance="secondary"
                            layout="text"
                            size="small"
                            Icon={Icon}
                        />
                    </Tooltip>
                ))}
                {visibleActions.map(({ id, Icon, title, disabled, onClick }) => (
                    <Tooltip key={id} text={title}>
                        <Button
                            appearance="secondary"
                            layout="text"
                            size="small"
                            Icon={Icon}
                            aria-label={title}
                            disabled={disabled}
                            onClick={() => onClick()}
                        />
                    </Tooltip>
                ))}
                {hasHiddenActions && (
                    <>
                        <Tooltip text={moreLabel}>
                            <Button
                                appearance="secondary"
                                layout="text"
                                size="small"
                                Icon={ThreeDotsHorizontal}
                                {...propsForPopover}
                                aria-label={moreLabel}
                            />
                        </Tooltip>
                        <Menu
                            setPropsForPopover={setPropsForPopover}
                            position={isRTL ? "bottom-left" : "bottom-right"}
                            size="small"
                            mobileHeightMode="fit"
                            onOpenChange={onOpenChange}
                            onChange={(item) =>
                                hiddenActions.find((action) => action.id === item.id && !action.disabled)?.onClick()
                            }
                        >
                            {hiddenActions.map(({ id, Icon, title, disabled }) => (
                                <MenuItem key={id} id={id} IconBefore={Icon} disabled={disabled}>
                                    {title}
                                </MenuItem>
                            ))}
                        </Menu>
                    </>
                )}
            </div>
        );
    }
);

export default OverflowActions;
