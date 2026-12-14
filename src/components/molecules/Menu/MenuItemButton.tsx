import React, { FC, ReactNode, useMemo, useRef } from "react";
import classNames from "classnames";

import { CheckMark, ChevronLeft, ChevronRight, IconProps } from "@geneui/icons";

import Divider from "@components/atoms/Divider";
import Text from "@components/atoms/Text";
import Tooltip from "@components/molecules/Tooltip";

import useEllipsisDetection from "@hooks/useEllipsisDetection";

interface IMenuItemButtonProps {
    type: "header" | "parent" | "simple" | "custom";
    onItemClickHandler: (isBack: boolean) => void;
    disabled?: boolean;
    danger?: boolean;
    active?: boolean;
    children?: ReactNode;
    selected?: boolean;
    divider?: boolean;
    propsForPopover?: Record<string, HTMLButtonElement>;
    IconBefore?: FC<IconProps>;
    IconAfter?: FC<IconProps>;
    title?: string;
}

interface IMenuItemContentProps {
    type: IMenuItemButtonProps["type"];
    IconBefore?: FC<IconProps>;
    IconAfter?: FC<IconProps>;
    selected?: boolean;
    danger?: boolean;
    children?: ReactNode;
}

/**
 * Inner content of a menu item: the cell with the icon before and the label, then the icon after.
 * Shared by `MenuItemButton` and by items rendered through `MenuItem`'s `render`.
 */
export const MenuItemContent: FC<IMenuItemContentProps> = ({
    type,
    IconBefore,
    IconAfter,
    selected,
    danger,
    children
}) => {
    const isRTLMode = document.dir === "rtl";

    const iconAfter = useMemo(() => {
        if (type === "parent") {
            return isRTLMode ? (
                <ChevronLeft className="menu__icon" size={20} />
            ) : (
                <ChevronRight className="menu__icon" size={20} />
            );
        }
        if (type !== "header" && type !== "custom") {
            if (selected && !IconAfter && !danger) {
                return <CheckMark className="menu__icon" size={20} />;
            }
            if (IconAfter) {
                return <IconAfter className="menu__icon" size={20} />;
            }
        }

        return null;
    }, [type, selected, IconAfter, danger, isRTLMode]);

    return (
        <>
            <span className="menu__cell">
                {type === "header" &&
                    (isRTLMode ? (
                        <ChevronRight className="menu__icon" size={20} />
                    ) : (
                        <ChevronLeft className="menu__icon" size={20} />
                    ))}
                {IconBefore && <IconBefore className="menu__icon" size={20} />}
                {children}
            </span>
            {iconAfter}
        </>
    );
};

const MenuItemButton: FC<IMenuItemButtonProps> = ({
    type,
    onItemClickHandler,
    disabled,
    children,
    danger,
    propsForPopover = {},
    IconBefore,
    IconAfter,
    selected,
    title,
    active,
    divider
}) => {
    const titleRef = useRef<HTMLSpanElement | null>(null);
    const isTitleTruncated = useEllipsisDetection(titleRef, [title]);

    const onItemClick = () => {
        switch (type) {
            case "parent":
                return onItemClickHandler(!!active);
            case "header":
                return onItemClickHandler(true);
            default:
                return onItemClickHandler(false);
        }
    };

    const titleElement = title ? (
        <Tooltip text={title} isVisible={isTitleTruncated}>
            <Text as="span" variant="bodyMediumSemibold" className="menu__headerTitle ellipsis-text" ref={titleRef}>
                {title}
            </Text>
        </Tooltip>
    ) : null;

    return (
        <>
            <button
                type="button"
                role="menuitem"
                className={classNames("menu__item", {
                    menu__item_danger: danger,
                    menu__item_disabled: disabled,
                    menu__item_active: active,
                    menu__item_selected: selected,
                    menu__item_header: type === "header",
                    menu__item_icon_after: !!IconAfter || type === "parent",
                    menu__item_icon_before: !!IconBefore || type === "header"
                })}
                onClick={onItemClick}
                {...(disabled ? { tabIndex: -1 } : {})}
                {...propsForPopover}
            >
                <MenuItemContent
                    type={type}
                    IconBefore={IconBefore}
                    IconAfter={IconAfter}
                    selected={selected}
                    danger={danger}
                >
                    {children || titleElement}
                </MenuItemContent>
            </button>
            {divider && (
                <div className="menu__divider">
                    <Divider />
                </div>
            )}
        </>
    );
};

export { IMenuItemButtonProps, MenuItemButton as default };
