import React, { FC, useEffect, useState } from "react";

import { ThreeDotsHorizontal } from "@geneui/icons";

// Components
import Button from "@components/atoms/Button";
import { Menu, MenuItem } from "@components/molecules/Menu";
import Tooltip from "@components/molecules/Tooltip";

// Types
import { IDataTableAction } from "../types";

// Styles
import "./OverflowActions.scss";

interface IOverflowActionsProps {
    /**
     * All actions, in order. The first `maxVisible` are shown as icon buttons, the rest go to the "more" menu.
     */
    actions: IDataTableAction[];
    /**
     * How many actions are shown as icon buttons. The "more" button is not counted.
     */
    maxVisible: number;
    /**
     * Tooltip and accessible name of the "more" button.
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

/**
 * Shows the first actions as icon buttons and puts the rest behind a "more" button that opens a menu.
 */
const OverflowActions: FC<IOverflowActionsProps> = ({ actions, maxVisible, moreLabel, type, onOpenChange }) => {
    const [propsForPopover, setPropsForPopover] = useState({});
    const hiddenActions = actions.slice(maxVisible);
    const hasHiddenActions = hiddenActions.length > 0;
    const isRTL = document.dir === "rtl";

    useEffect(() => {
        if (!hasHiddenActions) onOpenChange?.(false);
    }, [hasHiddenActions, onOpenChange]);

    if (actions.length === 0) return null;

    return (
        <div className={`overflowActions overflowActions_type_${type}`}>
            {actions.slice(0, maxVisible).map(({ id, Icon, title, disabled, onClick }) => (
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
                    <Tooltip text={moreLabel} isVisible={!!moreLabel}>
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
};

export default OverflowActions;
