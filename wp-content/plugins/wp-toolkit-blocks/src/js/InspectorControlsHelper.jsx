import { Tooltip } from "@wordpress/components";
import { useSettings } from "@wordpress/block-editor";

export const colors = {
    admin: "var(--wp-admin-theme-color, #3858e9)",
    adminSlightTransparent: "color-mix(in srgb, var(--wp-admin-theme-color, #3858e9) 25%, #fff)",
    labelBlack: "#1E1E1E",
    borderGray: "#e0e0e0",
};

/**
 * Creates a label component paired with an info icon and tooltip.
 *
 * @param {string} labelText               - The main visible text for the input label.
 * @param {string} TooltipText             - The primary explanation text inside the tooltip.
 * @param {string} [TooltipTextLine2=null] - (Optional) secondary line of text inside the tooltip.
 * @return {JSX.Element} A inline component containing the label and info tooltip icon.
 */
function labelWithInfoBox(labelText, TooltipText, TooltipTextLine2 = null) {
    return (
        <div style={{ whiteSpace: "nowrap", fontSize: "0.7rem", fontWeight: "600", textTransform: "uppercase", color: colors.labelBlack, margin: "0" }}>
            {labelText}
            { TooltipText && (
                <Tooltip text={
                    <div style={{ textAlign: "start" }}>
                        {TooltipText}
                        {TooltipTextLine2 && (<><br/>{TooltipTextLine2}</>)}
                    </div>
                }>
                    <span style={{ color: "#fff", padding: "2px", borderRadius: "10px", background: "#667085", fontSize: "10px", width: "10px", height: "10px", display: "inline-flex", justifyContent: "center", alignItems: "center", marginLeft: "4px", verticalAlign: "top", cursor: "help" }}>
                            ?
                    </span>
                </Tooltip>
            )}
        </div>
    );
};
export { labelWithInfoBox };

/**
 * Cleans a value fore leading zeros and trims it
 * Numbers (e.g., "010" -> "10", "00100" -> "100")
 * Preserves decimals (e.g., "0.5" stays "0.5", "00.5" becomes "0.5")
 * Preserves single zero values (e.g., "0" or "0px" stays "0" / "0px")
 *
 * @param {any} value             - The value you want cleaned
 * @param {any} [defaultValue=""] - (Optional) The value you want if the initial value is undefined, null or empty
 * @return {any} The cleaned value or an empty string
 */
function cleanValue(value, defaultValue = "") {
    if (value === undefined || value === null || value === "") {
        return defaultValue ? defaultValue : "";
    }

    const str = String(value).trim();
    if (str === "") {
        return defaultValue ? defaultValue : "";
    }

    return str.replace(/^0+(?=\d)/, "");
}

export { cleanValue };

/**
 * Adds a unit to plain numbers, so "16" becomes "16px".
 * Values that already have a unit (e.g. "2rem", "auto") or are empty are returned unchanged.
 *
 * @param {string} value         - The value to format, e.g. "16"
 * @param {string} [suffix="px"] - (Optional) The unit to add, e.g. "rem" or "%"
 * @return {string} The value with the unit added, e.g. "16px"
 */
function format(value, suffix = "px") {
    return value !== "" && !isNaN(value) ? `${value}${suffix}` : value;
}

export { format };

/**
 * Turn a preset slug into the same format WordPress uses for CSS variables (h1 -> h-1)
 *
 * @param {string} slug - The value you want to have KebabCased
 * @return {string} The KebabCased string
 */
function toKebabCase(slug) {
    // Step 1: dash between a letter and a number (h1 -> h-1)
    let result = slug.replace(/([a-zA-Z])([0-9])/g, "$1-$2");
    // Step 2: dash between a number and a letter (2xl -> 2-xl)
    result = result.replace(/([0-9])([a-zA-Z])/g, "$1-$2");
    // Step 3: dash between camelCase words (bigTitle -> big-title)
    result = result.replace(/([a-z])([A-Z])/g, "$1-$2");
    return result.toLowerCase();
}

export { toKebabCase };

/**
 * Get the themes style useign a string
 * returns an empty array if no preset is found
 *
 * @param {string} presets - Choose one of the following to make the input a preset: fontSize | spacingSizes | fontFamilies | fontWeight | palette | gradients | shadows | aspectRatios
 * @return {Array} an list of objects in format { label: [labelValue], value: [value] }
 */
function useThemeStyle(presets = "") {

    const PRESET_TYPES = {
        /* eslint-disable key-spacing */
        fontSize:     { path: "typography.fontSizes",           prefix: "--wp--preset--font-size--",    key: "size" },
        spacingSizes: { path: "spacing.spacingSizes",           prefix: "--wp--preset--spacing--",      key: "size" },
        fontFamilies: { path: "typography.fontFamilies.theme",  prefix: "--wp--preset--font-family--",  key: "fontFamily" },
        palette:      { path: "color.palette",                  prefix: "--wp--preset--color--",        key: "color" },
        gradients:    { path: "color.gradients",                prefix: "--wp--preset--gradient--",     key: "gradient" },
        shadows:      { path: "shadow.presets",                 prefix: "--wp--preset--shadow--",       key: "shadow" },
        aspectRatios: { path: "dimensions.aspectRatios",        prefix: "--wp--preset--aspect-ratio--", key: "ratio" },
        fontWeight:   { path: "typography.fontFamilies.theme",  prefix: "",                             key: "fontWeight" },
        /* eslint-enable key-spacing */
    };
    const presetType = PRESET_TYPES[presets];
    const [presetValues] = useSettings(presetType ? presetType.path : "typography.fontSizes");

    const themeValues = [];
    if (presets === "fontWeight" && presetValues) {
        // Every weight the theme's font files have, each weight only once
        for (let i = 0; i < presetValues.length; i++) {
            const fontFaces = presetValues[i].fontFace || [];
            for (let j = 0; j < fontFaces.length; j++) {
                // Skip the weight if it is already in the list (e.g. the italic file has the same weight)
                const weight = fontFaces[j].fontWeight;
                const alreadyAdded = themeValues.some((option) => option.value === weight);
                if (!alreadyAdded) {
                    themeValues.push({ label: weight, value: weight });
                }
            }
        }
    } else if (presetType && presetValues) {
        // Make every preset into a { label, value } object for the dropdown
        // The value is the CSS variable, so the block follows the theme if the preset changes
        for (let i = 0; i < presetValues.length; i++) {
            themeValues.push({
                label: `${presetValues[i].name} (${presetValues[i][presetType.key]})`,
                value: `var(${presetType.prefix}${toKebabCase(presetValues[i].slug)})`,
            });
        }
    }

    return themeValues;
}

export { useThemeStyle };
