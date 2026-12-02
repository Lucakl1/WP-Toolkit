import { PanelBody } from "@wordpress/components";
import { labelWithInfoBox } from "../InspectorControlsHelper";
import { WPTTextControl, WPTColor, WPTSelector, WPTBoxControl } from "./InspectorControlsStyleFields";

/**
 * Text size, weight, font, align, decoration and color
 *
 * @param {string} selector                  - Where the styles go, e.g. ".faq-item .faq-question/" ("" for the block itself)
 * @param {Object} responsiveHelperFunctions - From useResponsiveStyles
 */
function TextStyles(selector, responsiveHelperFunctions) {
    return (
        <PanelBody
            className="__settings-panel"
            title="Text"
            initialOpen={false}
        >
            <WPTTextControl
                label={labelWithInfoBox("Text Size")}
                styleName={selector + "font-size"}
                responsiveHelperFunctions={responsiveHelperFunctions}
                presets={"fontSize"}
            />
            <WPTTextControl
                label={labelWithInfoBox("Text Weight")}
                styleName={selector + "font-weight"}
                responsiveHelperFunctions={responsiveHelperFunctions}
                suffix=""
                type="number"
                presets={"fontWeight"}
            />
            <WPTTextControl
                label={labelWithInfoBox("Text Font")}
                styleName={selector + "font-family"}
                responsiveHelperFunctions={responsiveHelperFunctions}
                suffix=""
                presets={"fontFamilies"}
            />
            <WPTSelector
                label={labelWithInfoBox("Text Align")}
                styleName={selector + "text-align"}
                responsiveHelperFunctions={responsiveHelperFunctions}
                options={[
                    { label: "Center", value: "center" },
                    { label: "Left", value: "left" },
                    { label: "Right", value: "right" },
                    { label: "Justify", value: "justify" },
                ]}
            />
            <WPTSelector
                label={labelWithInfoBox("Text decoration")}
                styleName={selector + "text-decoration"}
                responsiveHelperFunctions={responsiveHelperFunctions}
                options={[
                    { label: "None", value: "none" },
                    { label: "Underline", value: "underline" },
                    { label: "Overline", value: "overline" },
                    { label: "Grammar error", value: "grammar-error" },
                    { label: "Line though", value: "line-through" },
                    { label: "Spelling error", value: "spelling-error" },
                ]}
            />
            <WPTColor
                label={labelWithInfoBox("Text Color")}
                styleName={selector + "color"}
                responsiveHelperFunctions={responsiveHelperFunctions}
            />
        </PanelBody>
    );
}

/**
 * Padding, margin and background color
 *
 * @param {string} selector                  - Where the styles go, e.g. ".faq-item/" ("" for the block itself)
 * @param {Object} responsiveHelperFunctions - From useResponsiveStyles
 */
function SpacingStyles(selector, responsiveHelperFunctions) {
    return (
        <PanelBody
            className="__settings-panel"
            title="Spacing & Background"
            initialOpen={false}
        >
            <WPTBoxControl
                label={labelWithInfoBox("Padding")}
                styleNames={[
                    selector + "padding-top",
                    selector + "padding-right",
                    selector + "padding-bottom",
                    selector + "padding-left",
                ]}
                responsiveHelperFunctions={responsiveHelperFunctions}
                presets={"spacingSizes"}
            />
            <WPTBoxControl
                label={labelWithInfoBox("Margin")}
                styleNames={[
                    selector + "margin-top",
                    selector + "margin-right",
                    selector + "margin-bottom",
                    selector + "margin-left",
                ]}
                responsiveHelperFunctions={responsiveHelperFunctions}
                presets={"spacingSizes"}
            />
            <WPTColor
                label={labelWithInfoBox("Background Color")}
                styleName={selector + "background-color"}
                responsiveHelperFunctions={responsiveHelperFunctions}
            />
        </PanelBody>
    );
}

/**
 * Border width, style, color and radius
 *
 * @param {string} selector                  - Where the styles go, e.g. ".faq-item/" ("" for the block itself)
 * @param {Object} responsiveHelperFunctions - From useResponsiveStyles
 */
function BorderStyles(selector, responsiveHelperFunctions) {
    return (
        <PanelBody
            className="__settings-panel"
            title="Border"
            initialOpen={false}
        >
            <WPTBoxControl
                label={labelWithInfoBox("Border Width", "Set to 0 to remove the border")}
                styleNames={[
                    selector + "border-top-width",
                    selector + "border-right-width",
                    selector + "border-bottom-width",
                    selector + "border-left-width",
                ]}
                responsiveHelperFunctions={responsiveHelperFunctions}
            />
            <WPTSelector
                label={labelWithInfoBox("Border style")}
                styleName={selector + "border-style"}
                responsiveHelperFunctions={responsiveHelperFunctions}
                options={[
                    { label: "Dotted", value: "dotted" },
                    { label: "Dashed", value: "dashed" },
                    { label: "Solid", value: "solid" },
                    { label: "Double", value: "double" },
                    { label: "Groove", value: "groove" },
                    { label: "Ridge", value: "ridge" },
                    { label: "Inset", value: "inset" },
                    { label: "Outset", value: "outset" },
                ]}
            />
            <WPTColor
                label={labelWithInfoBox("Border Color")}
                styleName={selector + "border-color"}
                responsiveHelperFunctions={responsiveHelperFunctions}
            />
            <WPTBoxControl
                label={labelWithInfoBox("Border radius")}
                styleNames={[
                    selector + "border-top-right-radius",
                    selector + "border-top-left-radius",
                    selector + "border-bottom-right-radius",
                    selector + "border-bottom-left-radius",
                ]}
                responsiveHelperFunctions={responsiveHelperFunctions}
                corners={true}
            />
        </PanelBody>
    );
}

export { TextStyles, SpacingStyles, BorderStyles };
