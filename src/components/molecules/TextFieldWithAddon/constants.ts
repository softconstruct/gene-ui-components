const textSizeMap = {
    large: "medium",
    medium: "medium",
    small: "small"
} as const;

const labelSizeMap = textSizeMap;
const helperTextSizeMap = textSizeMap;

const iconSizeMap = {
    large: 20,
    medium: 20,
    small: 16
} as const;

const actionButtonSizeMap = {
    large: "small",
    medium: "small",
    small: "smallNudge"
} as const;

export { actionButtonSizeMap, helperTextSizeMap, iconSizeMap, labelSizeMap };
