import React, { FC } from "react";
import classNames from "classnames";

// Styles
import "./TextFieldWithAddon.scss";

interface ITextFieldWithAddonProps {
    /**
     * Additional class for the parent element.
     * This prop should be used to set placement properties for the element relative to its parent using BEM conventions.
     */
    className?: string;
}

/**
 * A text field with an addon attached to its start or end, for supporting content or choosing an option related to the field's value.
 */
const TextFieldWithAddon: FC<ITextFieldWithAddonProps> = ({ className }) => {
    return <div className={classNames("textFieldWithAddon", className)}>TextFieldWithAddon</div>;
};

export { ITextFieldWithAddonProps, TextFieldWithAddon as default };
