import { Placement } from "@floating-ui/utils";

// Constants
import { KEYBOARD_KEY } from "@constants";

export const DEFAULT_DEBOUNCE_TIME = 300;

/**
 * Keys that open the panel from the closed search field without typing into it.
 */
export const PANEL_OPEN_KEYS: string[] = [KEYBOARD_KEY.ENTER, KEYBOARD_KEY.SPACE, KEYBOARD_KEY.ARROW_DOWN];

/**
 * Placements the panel can take when it does not fit: it has to stay over the search field, so only its
 * alignment to the field changes.
 */
export const PANEL_FALLBACK_PLACEMENTS: Placement[] = ["bottom-start", "bottom-end", "bottom"];
