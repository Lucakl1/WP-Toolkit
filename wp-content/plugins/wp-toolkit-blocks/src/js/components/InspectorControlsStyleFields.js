import { TextControl, Button, ColorPalette as ColorPicker, SelectControl } from "@wordpress/components";
import { ColorPalette } from "@wordpress/block-editor";
import { useRef } from "@wordpress/element";
import { cleanValue } from "../InspectorControlsHelper";

/**
 * Adds a unit to plain numbers, so "16" becomes "16px".
 * Values that already have a unit (e.g. "2rem", "auto") or are empty are returned unchanged.
 *
 * @param {string} value         - The value to format, e.g. "16"
 * @param {string} [suffix="px"] - (Optional) The unit to add, e.g. "rem" or "%"
 * @return {string} The value with the unit added, e.g. "16px"
 */
const format = (value, suffix = "px") => (value !== "" && !isNaN(value) ? `${value}${suffix}` : value);

/**
 * Text input for a responsive style, with a reset button.
 *
 * @example
 * const responsiveHelperFunctions = useResponsiveStyles(attributes, setAttributes, currentBreakpoint, responsiveness);
 * <WPTTextControl label="Font size" styleName="p/font-size" responsiveHelperFunctions={ responsiveHelperFunctions } />
 *
 * @param {Object} props                           - Component props
 * @param {string} props.label                     - The label shown above the field, for tooltip use helper function labelWithInfoBox()
 * @param {string} props.styleName                 - The CSS property to edit. Use / for child styles (e.g. "p/font-size")
 * @param {Object} props.responsiveHelperFunctions - The object returned from useResponsiveStyles
 * @param {string} [props.suffix="px"]             - (Optional) The unit added to plain numbers on blur, e.g. "rem" or "%"
 * @param {string} [props.type="text"]             - (Optional) The input type: number | text | search | date | datetime-local | email | password | tel | time | url
 * @return {JSX.Element} The text field with a reset button
 */
function WPTTextControl({ label, styleName, responsiveHelperFunctions, suffix = "px", type = "text" }) {
    const { getResponsiveStyle, setResponsiveStyle, hasOwnResponsiveStyle, resetResponsiveStyle } = responsiveHelperFunctions;

    // Tracks whether the user has typed since the field got focus
    const hasChanged = useRef(false);

    return (
        <div style={{ position: "relative" }}>

            <TextControl
                label={ label }
                type={ type }
                value={ getResponsiveStyle(styleName) }
                placeholder={ getResponsiveStyle(styleName, true) }
                onChange={(newValue) => {
                    hasChanged.current = true;
                    setResponsiveStyle(styleName, newValue);
                }}
                onBlur={(input) => {
                    if (!hasChanged.current) {
                        return;
                    }
                    hasChanged.current = false;

                    let newValue = cleanValue(input.target.value);
                    newValue = format(newValue, suffix);
                    if (newValue === "") {
                        newValue = getResponsiveStyle(styleName, true);
                    }
                    setResponsiveStyle(styleName, cleanValue(newValue));
                }}
            />

            <Button
                style={{
                    position: "absolute", top: "0", right: "0", height: "fit-content", minWidth: "fit-content", padding: "0",
                }}
                icon="image-rotate"
                label={"Reset"}
                title={"Reset Current value to closest set value"}
                iconSize={11}
                disabled={ !hasOwnResponsiveStyle(styleName) }
                onClick={() => resetResponsiveStyle(styleName)}
            />
        </div>
    );
}

export { WPTTextControl };

/**
 * Color picker for a responsive style, with a reset button.
 * Shows both a custom color picker and the theme's color palette - both save to the same style.
 *
 * @example
 * const responsiveHelperFunctions = useResponsiveStyles(attributes, setAttributes, currentBreakpoint, responsiveness);
 * <WPTColor label="Text color" styleName="color" responsiveHelperFunctions={ responsiveHelperFunctions } />
 *
 * @param {Object} props                           - Component props
 * @param {string} props.label                     - The label shown above the color picker, for tooltip use helper function labelWithInfoBox()
 * @param {string} props.styleName                 - The CSS property to edit. Use / for child styles (e.g. "h2/color")
 * @param {Object} props.responsiveHelperFunctions - The object returned from useResponsiveStyles
 * @return {JSX.Element} The color picker, the theme palette and a reset button
 */
function WPTColor({ label, styleName, responsiveHelperFunctions }) {
    const { getResponsiveStyle, setResponsiveStyle, resetResponsiveStyle } = responsiveHelperFunctions;

    return (
        <div style={{ position: "relative", marginBottom: "16px" }}>
            <p>{label}</p>
            <ColorPicker
                style={{ marginBottom: "16px" }}
                value={ getResponsiveStyle(styleName) }
                onChange={(newValue) => {
                    setResponsiveStyle(styleName, newValue);
                }}
                enableAlpha={true}
                clearable={false}
            />
            <ColorPalette
                value={ getResponsiveStyle(styleName) }
                onChange={(newValue) => {
                    setResponsiveStyle(styleName, newValue);
                }}
                clearable={false}
            />

            <Button
                style={{
                    position: "absolute", top: "0", right: "0", height: "fit-content", minWidth: "fit-content", padding: "0",
                }}
                icon="image-rotate"
                label={"Reset"}
                title={"Reset Current value"}
                iconSize={11}
                disabled={ getResponsiveStyle(styleName) === "" }
                onClick={() => resetResponsiveStyle(styleName)}
            />
        </div>
    );
}

export { WPTColor };

/**
 * Dropdown for a responsive style, with a reset button.
 * A "Not specified" option (empty value) is always added first, so the style can be left unset.
 *
 * @example
 * const responsiveHelperFunctions = useResponsiveStyles(attributes, setAttributes, currentBreakpoint, responsiveness);
 * <WPTSelector
 *     label="Text align"
 *     styleName="text-align"
 *     responsiveHelperFunctions={ responsiveHelperFunctions }
 *     options={[
 *         { label: "Left", value: "left" },
 *         { label: "Center", value: "center" },
 *     ]}
 * />
 *
 * @param {Object} props                           - Component props
 * @param {string} props.label                     - The label shown above the dropdown, for tooltip use helper function labelWithInfoBox()
 * @param {string} props.styleName                 - The CSS property to edit. Use / for child styles (e.g. "p/text-align")
 * @param {Object} props.responsiveHelperFunctions - The object returned from useResponsiveStyles
 * @param {Array}  props.options                   - The choices, e.g. [{ label: "Center", value: "center" }, ...]
 * @return {JSX.Element} The dropdown with a reset button
 */
function WPTSelector({ label, styleName, responsiveHelperFunctions, options }) {
    const { getResponsiveStyle, setResponsiveStyle, resetResponsiveStyle } = responsiveHelperFunctions;

    //Ensure field is an array and give it a default option fore reseting
    const selectOptions = [
        { label: "Not specified", value: "" },
        ...(Array.isArray(options) ? options : []),
    ];

    return (
        <div style={{ position: "relative" }}>
            <SelectControl
                label={ label }
                value={ getResponsiveStyle(styleName) }
                onChange={(newValue) => {
                    setResponsiveStyle(styleName, newValue);
                }}
                options={ selectOptions }
            />

            <Button
                style={{
                    position: "absolute", top: "0", right: "0", height: "fit-content", minWidth: "fit-content", padding: "0",
                }}
                icon="image-rotate"
                label={"Reset"}
                title={"Reset Current value"}
                iconSize={11}
                disabled={ getResponsiveStyle(styleName) === "" }
                onClick={() => resetResponsiveStyle(styleName)}
            />
        </div>
    );
}

export { WPTSelector };

/**
 * 4 text fields in a 2 by 2 grid for box styles like padding, margin or border-radius.
 * Each field saves its own style (e.g. "padding-top"), generateCSS makes it into a shorthand when all 4 are set.
 * Does not handle the styles: scroll-margin, scroll-padding or inset.
 *
 * @example
 * <WPTBoxControl
 *     label="Padding"
 *     styleNames={[ "padding-top", "padding-right", "padding-bottom", "padding-left" ]}
 *     responsiveHelperFunctions={ responsiveHelperFunctions }
 * />
 *
 * @param {Object}  props                           - Component props
 * @param {string}  props.label                     - The label shown above the fields, for tooltip use helper function labelWithInfoBox()
 * @param {Array}   props.styleNames                - The 4 CSS properties in the order top, right, bottom, left | Top left, Top right, Bottom left, Bottom right. Use / for child styles (e.g. "p/padding-top")
 * @param {Object}  props.responsiveHelperFunctions - The object returned from useResponsiveStyles
 * @param {string}  [props.suffix="px"]             - (Optional) The unit added to plain numbers on blur, e.g. "rem" or "%"
 * @param {boolean} [props.corners=false]           - (Optional) Use corner names (Top left, Top right...) as labels, e.g. for border-radius
 * @return {JSX.Element} The 4 text fields in a 2 by 2 grid
 */
function WPTBoxControl({ label, styleNames, responsiveHelperFunctions, suffix = "px", corners = false }) {
    const names = corners ? ["Top left", "Top right", "Bottom left", "Bottom right"] : ["Top", "Right", "Bottom", "Left"];

    // Make one text field per side/corner
    const textFields = [];
    for (let i = 0; i < styleNames.length; i++) {

        let gridColumn = "auto";
        let gridRow = "auto";
        let marginBottom = "0";
        switch (i) {
            case 0: gridColumn = "3 / 7"; gridRow = "2"; marginBottom = "-8px"; break;
            case 1: gridColumn = "5 / 9"; gridRow = "3"; marginBottom = "-8px"; break;
            case 2: gridColumn = "3 / 7"; gridRow = "4"; break;
            case 3: gridColumn = "1 / 5"; gridRow = "3"; marginBottom = "-8px"; break;
        }

        const inputStyle = corners ? {
            //Cornors style
            marginBottom: i < 2 ? "-8px" : "0",
        } : {
            //Not cornors style
            marginBottom,
            gridColumn,
            gridRow,
        };

        textFields.push(
            <div key={ styleNames[i] } style={ inputStyle }>
                <WPTTextControl
                    key={ styleNames[i] }
                    label={ names[i] }
                    styleName={ styleNames[i] }
                    responsiveHelperFunctions={ responsiveHelperFunctions }
                    suffix={ suffix }
                />
            </div>,
        );
    }

    return (
        <div style={{
            position: "relative",
            display: "grid",
            gridTemplateColumns: corners ? "1fr 1fr" : "repeat(8, 1fr)",
            gap: "0 1rem",
        }}>
            <p style={{ gridColumn: "1 / -1", marginBottom: "0.5rem" }}>
                { label }
            </p>

            { textFields }
        </div>
    );
}

export { WPTBoxControl };
