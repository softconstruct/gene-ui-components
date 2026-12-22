import React, { FC, JSX, KeyboardEvent, MouseEvent, PropsWithChildren, useContext } from "react";
import classNames from "classnames";

import { CircleAlert, IconProps, X } from "@geneui/icons";

// Components
import Button from "@components/atoms/Button";

// Constants
import { KEYBOARD_KEY } from "../../../constants";
import { TabsContext } from "./Tabs";

interface ITabProps extends PropsWithChildren {
    /**
     * The title of the tab, displayed as the tab label.
     * Accepts a string or a number.
     */
    title?: string | number;

    /**
     * An optional icon component to display next to the title.
     * Accepts a functional component with `IconProps` or `null` if no icon is needed.
     */
    Icon?: FC<IconProps> | null;

    /**
     * Indicates whether the tab should be marked as an error state.
     * The default value is `false`.
     */
    error?: boolean;

    /**
     * The index of the tab within the parent `Tabs` component.
     */
    index?: number;

    /**
     * The content of the tab, rendered when the tab is active.
     * Accepts a JSX element.
     */
    content?: JSX.Element;
}

const Tab: FC<ITabProps> = ({ title, Icon, error, index, content }) => {
    const { getIndex, size, selectedTabIndex, closable, removeTabHandler } = useContext(TabsContext);

    const provideChildren = (e: MouseEvent<HTMLDivElement> & KeyboardEvent<HTMLDivElement>) => {
        if (e?.key) {
            if (e.key === KEYBOARD_KEY.ENTER) {
                getIndex(index!);
            }
            return;
        }

        getIndex(index!);
    };

    const handleCloseClick = (e: MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        if (index === undefined) return;
        removeTabHandler(index);
    };

    return (
        <div
            role="tab"
            tabIndex={selectedTabIndex === index ? -1 : 0}
            aria-selected={selectedTabIndex === index}
            className={classNames(`tabs__button  tabs__button_${size}`, {
                tabs__button_selected: selectedTabIndex === index,
                tabs__button_error: error,
                tabs__button_textOnly: !Icon,
                tabs__button_icon: Icon && title,
                tabs__button_iconOnly: !title
            })}
            onClick={provideChildren}
            onKeyDown={provideChildren}
        >
            {!error && Icon && <Icon className="tabs__button_icon" size={24} />}
            {title && <span className="tabs__button_text">{title}</span>}
            {closable && (
                <Button appearance="secondary" size="small" layout="text" onClick={handleCloseClick} Icon={X} />
            )}
            {error && <CircleAlert className="tabs__button_iconError" size={24} />}
            {!closable && content}
        </div>
    );
};
export { ITabProps, Tab as default };
