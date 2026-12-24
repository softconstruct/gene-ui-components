import React, { FC, KeyboardEvent, Ref } from "react";
import classNames from "classnames";

import { CheckMark, IconProps } from "@geneui/icons";

// Components
import Info from "@components/atoms/Info";
import Checkbox from "@components/molecules/Checkbox";

// Types
import { DropdownSize, DropdownVariant } from "../types";

// Styles
import "./DropdownItem.scss";

export interface IDropdownItemProps {
    className?: string;
    label: string;
    variant: DropdownVariant;
    selected?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    Icon?: FC<IconProps>;
    size?: DropdownSize;
    infoText?: string;
    textAfter?: string;
    onClick?: () => void;
    onKeyDown?: (event: KeyboardEvent<HTMLButtonElement>) => void;
    buttonRef?: Ref<HTMLButtonElement>;
}

const DropdownItem: FC<IDropdownItemProps> = ({
    className,
    label,
    variant,
    selected,
    disabled,
    readOnly,
    Icon,
    size = "medium",
    infoText,
    textAfter,
    onClick,
    onKeyDown,
    buttonRef
}) => {
    return (
        <div
            className={classNames(
                "dropdownItem",
                `dropdownItem_size_${size}`,
                {
                    dropdownItem_single_selected: variant === "single" && selected,
                    dropdownItem_disabled: disabled,
                    dropdownItem_readOnly: readOnly,
                    dropdownItem_multi: variant === "multi",
                    dropdownItem_single: variant === "single"
                },
                className
            )}
        >
            <button
                className="dropdownItem__action"
                type="button"
                role="option"
                aria-selected={selected}
                onClick={onClick}
                onKeyDown={onKeyDown}
                disabled={disabled}
                ref={buttonRef}
            >
                <span className="dropdownItem__main">
                    {variant === "multi" && !readOnly && (
                        <Checkbox checked={selected} disabled={disabled} className="dropdownItem__checkbox" />
                    )}
                    {Icon ? (
                        <span className="dropdownItem__iconLabel">
                            <Icon className="dropdownItem__icon" size={20} />
                            <span className="dropdownItem__label ellipsis-text">{label}</span>
                        </span>
                    ) : (
                        <span className="dropdownItem__label ellipsis-text">{label}</span>
                    )}
                </span>
                {textAfter && (
                    <span className="dropdownItem__trailing">
                        <span className="dropdownItem__textAfter ellipsis-text">{textAfter}</span>
                    </span>
                )}
            </button>
            {infoText && (
                <Info
                    infoText={infoText}
                    size="smallNudge"
                    className="dropdownItem__info"
                    disabled={disabled}
                    aria-label={`More information about ${label}`}
                />
            )}
            {variant === "single" && selected && <CheckMark className="dropdownItem__checkmark" size={20} />}
        </div>
    );
};

export { DropdownItem as default };
