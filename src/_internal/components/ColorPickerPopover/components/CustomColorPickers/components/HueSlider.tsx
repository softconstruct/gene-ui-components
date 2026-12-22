import React, { FC, KeyboardEvent, useRef } from "react";

import { KEYBOARD_KEY } from "../../../../../../constants";
import { SLIDER_POINTER_RADIUS_PX } from "../constants";
import { useElementDimensions } from "../hooks/useElementDimensions";
import { usePointerDrag } from "../hooks/usePointerDrag";

interface IHueSliderProps {
    hueDegree: number;
    onChange: (hue: number) => void;
    isColorEmpty?: boolean;
}

const KEYBOARD_STEP_DEGREES = 10;

export const HueSlider: FC<IHueSliderProps> = ({ hueDegree, onChange, isColorEmpty = false }) => {
    const sliderRef = useRef<HTMLDivElement>(null);
    const dimensions = useElementDimensions(sliderRef);

    const handleDrag = usePointerDrag(sliderRef, (horizontalPos) => {
        onChange(horizontalPos * 360);
    });

    const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
        let newHue = hueDegree;
        let handled = false;

        switch (e.key) {
            case KEYBOARD_KEY.ARROW_RIGHT:
                newHue = (hueDegree + KEYBOARD_STEP_DEGREES) % 360;
                handled = true;
                break;
            case KEYBOARD_KEY.ARROW_LEFT:
                newHue = (hueDegree - KEYBOARD_STEP_DEGREES + 360) % 360;
                handled = true;
                break;
            default:
                break;
        }

        if (handled) {
            e.preventDefault();
            onChange(newHue);
        }
    };

    const pointerLeftPosition =
        dimensions.width > 0
            ? `${SLIDER_POINTER_RADIUS_PX + (hueDegree / 360) * (dimensions.width - 2 * SLIDER_POINTER_RADIUS_PX)}px`
            : `${(hueDegree / 360) * 100}%`;

    return (
        <div
            className="colorPalette__hue"
            ref={sliderRef}
            role="slider"
            aria-label="Color hue picker"
            aria-valuenow={Math.round(hueDegree)}
            aria-valuemin={0}
            aria-valuemax={360}
            tabIndex={0}
            onMouseDown={handleDrag}
            onTouchStart={handleDrag}
            onKeyDown={handleKeyDown}
            style={{ backgroundImage: "linear-gradient(90deg, red, yellow, lime, cyan, blue, magenta, red)" }}
        >
            {!isColorEmpty && <div className="colorPalette__huePointer" style={{ left: pointerLeftPosition }} />}
        </div>
    );
};

export default HueSlider;
