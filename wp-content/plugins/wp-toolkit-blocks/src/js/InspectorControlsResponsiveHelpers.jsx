/* eslint-disable @wordpress/no-unsafe-wp-apis */
import {
    PanelBody, TextControl,
    __experimentalToggleGroupControl as ToggleGroupControl,
    __experimentalToggleGroupControlOption as ToggleGroupControlOption,
} from "@wordpress/components";
/* eslint-enable @wordpress/no-unsafe-wp-apis */
import { colors, labelWithInfoBox, cleanValue } from "./InspectorControlsHelper";
import { useDispatch } from "@wordpress/data";
import { generateCSS } from "../js/styleGenerator";
import { useState, useEffect } from "@wordpress/element";

/**
 * Which breakpoint is selected, and getting/setting styles for that breakpoint.
 * Must be called inside a component (e.g. at the top of Edit), like any other hook.
 *
 * Get individuel functions like this
 * const { getResponsiveStyle, setResponsiveStyle, hasOwnResponsiveStyle, resetResponsiveStyle } = useResponsiveStyles(...);
 *
 * @param {Object}   attributes        - The block's attributes (needs breakPoints and responsiveStyles)
 * @param {Function} setAttributes     - The block's setAttributes function
 * @param {Function} currentBreakpoint - The block's setAttributes function
 * @param {Array}    responsiveness    - The toggle options from useResponsiveStyles, e.g. [{ label: "Desktop", value: "desktop" }, ...]
 * @return {Object} { currentBreakpoint, setCurrentBreakpoint, responsiveness, getResponsiveStyle, setResponsiveStyle }
 */
function useResponsiveStyles(attributes, setAttributes, currentBreakpoint, responsiveness) {
    const { responsiveStyles } = attributes;

    /**
     * Saves a style on the current breakpoint.
     * If you want a child style use / to seperate them (e.g. p/font-size --> "p":{"font-size": value})
     *
     * Can also save the same value to several styles at once by giving an array of properties.
     *
     * @param {string|Array} properties - The CSS property, e.g. "font-size", or an array, e.g. ["padding-top", "padding-bottom"]
     * @param {string}       value      - The value to save
     */
    function setResponsiveStyle(properties, value) {
        // Allow both a single property and an array of properties
        const propertyList = Array.isArray(properties) ? properties : [properties];

        // A refrende to the whole style "tree"
        const newStyles = { ...responsiveStyles };

        for (const property of propertyList) {
            // "border/top/width" on tablet → ["tablet", "border", "top", "width"]
            const keys = [currentBreakpoint, ...property.split("/")];
            const lastKey = keys.pop();

            // A new referende but one we edit
            let current = newStyles;
            //"walk" down the "tree"
            for (const key of keys) {
                current[key] = { ...current[key] };
                current = current[key];
            }
            current[lastKey] = value;
        }

        setAttributes({ responsiveStyles: newStyles });
    }

    /**
     * Gets a style for the current breakpoint. If it isn't set, it falls back to
     * the nearest larger breakpoint that is set (mobile → tablet → desktop).
     *
     * @param {string} property               - The CSS property, e.g. "font-size"
     * @param {bool}   [checkForeEmpty=false] - (Optional) Weather or not to check the value is an empty string - used in blur functions
     * @return {string} The nearest set value, or "" if no breakpoint has one
     */
    function getResponsiveStyle(property, checkForeEmpty = false) {
        // ["desktop", "tablet", "mobile"]
        const breakpointOrder = responsiveness.map(({ value }) => value);

        for (let i = breakpointOrder.indexOf(currentBreakpoint); i >= 0; i--) {
            let value = responsiveStyles?.[breakpointOrder[i]];

            for (const key of property.split("/")) {
                value = value?.[key];
            }

            if (value !== undefined && value !== null && (!checkForeEmpty || value !== "")) {
                return value;
            }
        }
        return "";
    }

    /**
     * Removes a style from the current breakpoint, so it inherits from the nearest larger one again.
     *
     * Can also reset several styles at once by giving an array of properties.
     *
     * @param {string|Array} properties - The CSS property, e.g. "font-size", or an array, e.g. ["padding-top", "padding-bottom"]
     */
    function resetResponsiveStyle(properties) {
        // Allow both a single property and an array of properties
        const propertyList = Array.isArray(properties) ? properties : [properties];

        // A reference to the whole style "tree"
        const newStyles = { ...responsiveStyles };

        for (const property of propertyList) {
            // "border/top/width" on tablet → ["tablet", "border", "top", "width"]
            const keys = [currentBreakpoint, ...property.split("/")];
            const lastKey = keys.pop();

            // A new reference but one we edit
            let current = newStyles;
            //"walk" down the "tree"
            for (const key of keys) {
                current[key] = { ...current[key] };
                current = current[key];
            }
            delete current[lastKey];
        }

        setAttributes({ responsiveStyles: newStyles });
    }

    /**
     * Whether the current breakpoint has its own value or is the widest setting.
     *
     * @param {string} property - The CSS property, e.g. "font-size"
     * @return {bool} Returns false if is set
     */
    function hasOwnResponsiveStyle(property) {
        //if we are on the widest setting we can't reset the style
        // if (currentBreakpoint === responsiveness[0].value) {
        //     return false;
        // }

        let value = responsiveStyles?.[currentBreakpoint];
        for (const key of property.split("/")) {
            value = value?.[key];
        }
        return value !== undefined && value !== null && value !== "";
    }

    return { getResponsiveStyle, setResponsiveStyle, resetResponsiveStyle, hasOwnResponsiveStyle };
}
export { useResponsiveStyles };

/**
 * Responsive settings for the block inspector.
 *
 * Renders two things:
 * 1. A sticky toggle group at the top of the sidebar for switching between
 *    "Desktop" and each breakpoint defined in "breakPoints" (e.g. Tablet, Mobile).
 * 2. A collapsible "Responsive Settings" panel with a number input per breakpoint,
 *    where the user sets the width at each breakpoint.
 *
 * @param {Object}   props                      - Component props
 * @param {Object}   props.breakPoints          - breakPoints attribute, mapping each breakpoint name to its width (e.g. { tablet: 1024, mobile: 768 })
 * @param {Function} props.setAttributes        - setAttributes function, used to save changed breakpoint values
 * @param {string}   props.currentBreakpoint    - The breakpoint selected in the toggle (e.g. "desktop", "tablet", "mobile")
 * @param {Function} props.setCurrentBreakpoint - The setter from useResponsiveStyles, called with the new breakpoint name when the toggle changes
 * @param {Array}    props.responsiveness       - The toggle options from useResponsiveStyles, e.g. [{ label: "Desktop", value: "desktop" }, ...]
 * @return {JSX.Element} The responsive toggle and the breakpoint settings panel
 */
function ResponsiveStyleSettings({ breakPoints, setAttributes, currentBreakpoint, setCurrentBreakpoint, responsiveness }) {
    const { setDeviceType } = useDispatch("core/editor");

    /**
     * Changes our breakpoint, and also switches Gutenberg's preview to match it.
     *
     * @param {string} value - The breakpoint name "desktop", "tablet" or "mobile"
     */
    function changeBreakpoint(value) {
        setCurrentBreakpoint(value);

        // Gutenberg only knows these three names, with a capital first letter
        if (value === "desktop") {
            setDeviceType("Desktop");
        } else if (value === "tablet" || (breakPoints[value] <= 980 && breakPoints[value] > 768)) {
            setDeviceType("Tablet");
        } else if (value === "mobile" || breakPoints[value] <= 768) {
            setDeviceType("Mobile");
        }
    }

    return (
        <>
            <div style={{
                position: "sticky",
                top: "47px",
                zIndex: 10,
                background: "#fff",
                padding: "1rem",
                borderBottom: `1px solid ${colors.borderGray}`,
            }}>
                <ToggleGroupControl
                    isBlock
                    label="Resposive"
                    value={currentBreakpoint}
                    onChange={(value) => changeBreakpoint(value)}
                >
                    {responsiveness.map(({ label, value }) => (
                        <ToggleGroupControlOption
                            key={value}
                            value={value}
                            label={label}
                        />
                    ))}
                </ToggleGroupControl>
            </div>

            <PanelBody
                className="__settings-panel"
                title={"Resposive Settings"}
                initialOpen={false}
            >
                <div style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "0 1rem",
                }}>
                    {
                        Object.entries(breakPoints).map(([name, value]) => {
                            const UppercaseName = name.charAt(0).toUpperCase() + name.slice(1);

                            return (
                                <TextControl
                                    key={name}
                                    label={labelWithInfoBox(UppercaseName, `${UppercaseName} Break Point`, `Where this container should break into ${name} styles`)}
                                    type="number"
                                    placeholder={value}
                                    value={value}
                                    onChange={(newValue) =>
                                        setAttributes({ breakPoints: { ...breakPoints, [name]: newValue } })
                                    }
                                    onBlur={(input) => {
                                        const newValue = cleanValue(input.target.value);
                                        setAttributes({ breakPoints: { ...breakPoints, [name]: newValue } });
                                    }}
                                />
                            );
                        })
                    }

                </div>

            </PanelBody>
        </>
    );
}
export { ResponsiveStyleSettings };

function useStyleBreakpointLoader(attributes, setAttributes, clientId) {
    const { breakPoints, generatedCSS } = attributes;

    //A getter and setter for the current responsive breakpoint
    //Used in the ResponsiveStyleSettings component
    const [currentBreakpoint, setCurrentBreakpoint] = useState("desktop");

    //A list of the different breakpoints names
    //Dont add anything to this list if you want more breakpoints add them in the block.json file
    const responsiveness = [
        { label: "Desktop", value: "desktop" },
    ];
    for (const [breakpoint] of Object.entries(breakPoints)) {
        responsiveness.push({ label: breakpoint.charAt(0).toUpperCase() + breakpoint.slice(1), value: breakpoint });
    }

    //CSS generator
    const css = generateCSS(attributes, breakPoints);
    useEffect(() => {
        if (css !== generatedCSS) {
            setAttributes({ generatedCSS: css });
        }
    }, [css, generatedCSS]);
    const editorCSS = `body [data-block="${clientId}"].wp-block{${css}}`;

    return { breakPoints, currentBreakpoint, setCurrentBreakpoint, responsiveness, editorCSS };
}
export { useStyleBreakpointLoader };
