import { TextControl, Button, ColorPalette as ColorPicker, SelectControl } from "@wordpress/components";
import { ColorPalette } from "@wordpress/block-editor";
import { useRef, useState } from "@wordpress/element";
import { cleanValue, colors, useThemeStyle } from "../InspectorControlsHelper";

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
 * @param {Object} props.presets                   - (Optional) Choose one of the following to make the input a preset: fontSize | spacingSizes | fontFamilies | fontWeight | palette | gradients | shadows | aspectRatios
 * @param {string} [props.suffix="px"]             - (Optional) The unit added to plain numbers on blur, e.g. "rem" or "%"
 * @param {string} [props.type="text"]             - (Optional) The input type: number | text | search | date | datetime-local | email | password | tel | time | url
 * @param {Array}  [props.linkedStyleNames]        - (Optional) All the styles that should get the same value, e.g. ["padding-top", "padding-bottom"]. Defaults to only styleName
 * @return {JSX.Element} The text field with a reset button
 */
function WPTTextControl({ label, styleName, responsiveHelperFunctions, presets = "", suffix = "px", type = "text", linkedStyleNames = [styleName] }) {
    const { getResponsiveStyle, setResponsiveStyle, hasOwnResponsiveStyle, resetResponsiveStyle } = responsiveHelperFunctions;

    // Tracks whether the user has typed since the field got focus
    const hasChanged = useRef(false);

    const themeValues = useThemeStyle(presets);

    // Check if the current value is one of the presets
    const currentValue = getResponsiveStyle(styleName);
    let currentValueIsPreset = false;
    for (let i = 0; i < themeValues.length; i++) {
        if (themeValues[i].value === currentValue) {
            currentValueIsPreset = true;
        }
    }

    // True when the user clicked the button to type a custom value
    const [wantsCustom, setWantsCustom] = useState(false);
    // Worked out on every render, so linked fields switch too when they get a custom value
    const showCustomField = wantsCustom || (currentValue !== "" && !currentValueIsPreset);

    let field;
    if (themeValues.length > 0 && !showCustomField) {
        field = (
            <WPTSelector
                label={ label }
                styleName={ styleName }
                linkedStyleNames={ linkedStyleNames }
                responsiveHelperFunctions={ responsiveHelperFunctions }
                options={ themeValues }
            />
        );
    } else {
        field = (
            <TextControl
                label={ label }
                type={ type }
                value={ getResponsiveStyle(styleName) }
                placeholder={ getResponsiveStyle(styleName, true) }
                onChange={(newValue) => {
                    hasChanged.current = true;
                    setResponsiveStyle(linkedStyleNames, newValue);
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
                    setResponsiveStyle(linkedStyleNames, cleanValue(newValue));
                }}
            />
        );
    }

    return (
        <div style={{ position: "relative" }}>

            { field }

            { presets !== "" && (
                <Button
                    style={{
                        position: "absolute", top: "0", right: "16px", height: "fit-content", minWidth: "fit-content", padding: "0",
                    }}
                    icon={ showCustomField ? "list-view" : "admin-customizer" }
                    label={ showCustomField ? "Use a preset" : "Custom value" }
                    title={ showCustomField ? "Go back to the theme presets" : "Go to a custom value" }
                    iconSize={11}
                    onClick={() => {
                        if (showCustomField) {
                            setWantsCustom(false);
                            setResponsiveStyle(linkedStyleNames, "");
                            return;
                        }
                        setWantsCustom(true);
                    }}
                />
            )}

            <Button
                style={{
                    position: "absolute", top: "0", right: "0", height: "fit-content", minWidth: "fit-content", padding: "0",
                }}
                icon="image-rotate"
                label="Reset"
                title="Reset Current value to closest set value"
                iconSize={11}
                disabled={ !hasOwnResponsiveStyle(styleName) }
                onClick={() => resetResponsiveStyle(linkedStyleNames)}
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
 * @param {Array}  [props.linkedStyleNames]        - (Optional) All the styles that should get the same value, e.g. ["padding-top", "padding-bottom"]. Defaults to only styleName
 * @return {JSX.Element} The dropdown with a reset button
 */
function WPTSelector({ label, styleName, responsiveHelperFunctions, options, linkedStyleNames = [styleName] }) {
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
                    setResponsiveStyle(linkedStyleNames, newValue);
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
                onClick={() => resetResponsiveStyle(linkedStyleNames)}
            />
        </div>
    );
}

export { WPTSelector };

/**
 * 4 text fields in a 2 by 2 grid for box styles like padding, margin or border-radius.
 * Each field saves its own style (e.g. "padding-top"), generateCSS makes it into a shorthand when all 4 are set.
 * Has chain buttons to make values the same: one for all 4, one for top/bottom and one for right/left.
 * Corners only get the "all" chain.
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
 * @param {Object}  props.presets                   - (Optional) Choose one of the following to make the input a preset: fontSize | spacingSizes | fontFamilies | fontWeight | palette | gradients | shadows | aspectRatios
 * @param {string}  [props.suffix="px"]             - (Optional) The unit added to plain numbers on blur, e.g. "rem" or "%"
 * @param {boolean} [props.corners=false]           - (Optional) Use corner names (Top left, Top right...) as labels, e.g. for border-radius
 * @return {JSX.Element} The 4 text fields in a 2 by 2 grid
 */
function WPTBoxControl({ label, styleNames, responsiveHelperFunctions, presets = "", suffix = "px", corners = false }) {
    const { getResponsiveStyle, setResponsiveStyle } = responsiveHelperFunctions;
    const names = corners ? ["Top left", "Top right", "Bottom left", "Bottom right"] : ["Top", "Right", "Bottom", "Left"];

    // The current values
    const top = getResponsiveStyle(styleNames[0]);
    const right = getResponsiveStyle(styleNames[1]);
    const bottom = getResponsiveStyle(styleNames[2]);
    const left = getResponsiveStyle(styleNames[3]);
    const allEqual = top === right && right === bottom && bottom === left && top !== "";

    // Chains start locked if their values are already the same (and not empty)
    // The pairs only start locked if "all" doesn't, so unlocking "all" frees every field
    const [allLocked, setAllLocked] = useState(allEqual);
    const [topBottomLocked, setTopBottomLocked] = useState(!allEqual && top === bottom && top !== "");
    const [rightLeftLocked, setRightLeftLocked] = useState(!allEqual && right === left && right !== "");

    // Make one text field per side/corner
    const textFields = [];
    for (let i = 0; i < styleNames.length; i++) {
        // Find the styles that should get the same value as this field
        let linkedStyleNames = [styleNames[i]];
        if (allLocked) {
            linkedStyleNames = styleNames;
        } else if (!corners && (i === 0 || i === 2) && topBottomLocked) {
            linkedStyleNames = [styleNames[0], styleNames[2]];
        } else if (!corners && (i === 1 || i === 3) && rightLeftLocked) {
            linkedStyleNames = [styleNames[1], styleNames[3]];
        }

        textFields.push(
            <div key={ styleNames[i] } style={{ marginBottom: i < 2 ? "-16px" : "0" }}>
                <WPTTextControl
                    label={ names[i] }
                    styleName={ styleNames[i] }
                    linkedStyleNames={ linkedStyleNames }
                    responsiveHelperFunctions={ responsiveHelperFunctions }
                    presets={ presets }
                    suffix={ suffix }
                />
            </div>,
        );
    }

    return (
        <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 1rem" }}>
            <p style={{ gridColumn: "1 / -1", gridRow: "1" }}>{ label }</p>

            {/* Top and right */}
            { textFields[0] }
            { textFields[1] }

            <div style={{ gridColumn: "1 / -1", display: "flex", alignItems: "center", height: "32px" }}>
                {/* Top and Bottom chain */}
                { !corners && (
                    <div style={{ position: "relative", display: "flex", alignItems: "center", height: "32px", margin: "0 auto" }}>
                        {/* Button indicators */}
                        <div style={{ position: "absolute", top: "2px", left: "50%", width: "1px", height: "6px", background: colors.borderGray }}></div>
                        <div style={{ position: "absolute", bottom: "2px", left: "50%", width: "1px", height: "6px", background: colors.borderGray }}></div>

                        <Button
                            style={{ height: "fit-content", minWidth: "fit-content", padding: "0" }}
                            icon={ allLocked || topBottomLocked ? "admin-links" : "editor-unlink" }
                            label="Link top and bottom"
                            iconSize={16}
                            disabled={ allLocked }
                            onClick={() => {
                                // When locking, copy the top value to the bottom
                                if (!topBottomLocked && top !== "") {
                                    setResponsiveStyle(styleNames[2], top);
                                }
                                setTopBottomLocked(!topBottomLocked);
                            }}
                        />
                    </div>
                )}
                {/* All chain, in the middle */}
                <div style={{ position: "relative", display: "flex", alignItems: "center", height: "32px", margin: "0 auto" }}>
                    {/* Button indicators */}
                    <div style={{ position: "absolute", top: "calc(50% - 10px - 3px)", left: "calc(50% - 10px)", rotate: "-45deg", width: "1px", height: "6px", background: colors.borderGray }}></div>
                    <div style={{ position: "absolute", top: "calc(50% - 10px - 3px)", left: "calc(50% + 10px)", rotate: "45deg", width: "1px", height: "6px", background: colors.borderGray }}></div>
                    <div style={{ position: "absolute", top: "calc(50% + 10px - 3px)", left: "calc(50% - 10px)", rotate: "45deg", width: "1px", height: "6px", background: colors.borderGray }}></div>
                    <div style={{ position: "absolute", top: "calc(50% + 10px - 3px)", left: "calc(50% + 10px)", rotate: "-45deg", width: "1px", height: "6px", background: colors.borderGray }}></div>

                    <Button
                        style={{ height: "fit-content", minWidth: "fit-content", padding: "0" }}
                        icon={ allLocked ? "admin-links" : "editor-unlink" }
                        label="Link all values"
                        iconSize={16}
                        onClick={() => {
                            // When locking, copy the top value to all of them
                            if (!allLocked && top !== "") {
                                setResponsiveStyle(styleNames, top);
                            }
                            setAllLocked(!allLocked);
                        }}
                    />
                </div>
                {/* Right and Left chain */}
                { !corners && (
                    <div style={{ position: "relative", display: "flex", alignItems: "center", height: "32px", margin: "0 auto" }}>
                        {/* Button indicators */}
                        <div style={{ position: "absolute", top: "2px", left: "50%", width: "1px", height: "6px", background: colors.borderGray }}></div>
                        <div style={{ position: "absolute", bottom: "2px", left: "50%", width: "1px", height: "6px", background: colors.borderGray }}></div>

                        <Button
                            style={{ margin: "0 auto", height: "fit-content", minWidth: "fit-content", padding: "0" }}
                            icon={ allLocked || rightLeftLocked ? "admin-links" : "editor-unlink" }
                            label="Link right and left"
                            iconSize={16}
                            disabled={ allLocked }
                            onClick={() => {
                                // When locking, copy the right value to the left
                                if (!rightLeftLocked && right !== "") {
                                    setResponsiveStyle(styleNames[3], right);
                                }
                                setRightLeftLocked(!rightLeftLocked);
                            }}
                        />
                    </div>
                )}

            </div>

            {/* Bottom and left */}
            { textFields[2] }
            { textFields[3] }
        </div>
    );
}

export { WPTBoxControl };
