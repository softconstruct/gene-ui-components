import { ITreeMapTooltipState } from "./types";

export const CHANNEL_PADDING = 8;
export const CHANNEL_HEADER_HEIGHT = 28;
export const CHANNEL_HEADER_OFFSET = { x: 16, y: 4 };
export const LABEL_LINE_HEIGHT = 20;
export const SUB_CHANNEL_TINT = 0.14;
export const SUB_CHANNELS_LAYOUT = "geneUISubChannels";
export const CLICKABLE_CLASS = "treeMap__clickable";
export const HOVER_BRIGHTNESS = 0.1;
export const CLOSED_TOOLTIP: ITreeMapTooltipState = { open: false, items: [], pointIndex: null, left: 0, top: 0 };
