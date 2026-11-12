import { Tooltip } from "@wordpress/components";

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
