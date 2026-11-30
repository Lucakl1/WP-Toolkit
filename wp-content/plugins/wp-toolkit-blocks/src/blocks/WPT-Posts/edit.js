import "./editor.scss";

import ServerSideRender from "@wordpress/server-side-render";
import { useBlockProps, InspectorControls } from "@wordpress/block-editor";
import { PanelBody } from "@wordpress/components";
import { useState, useEffect } from "@wordpress/element";
import metadata from "./block.json";
import { ResponsiveStyleSettings, useResponsiveStyles } from "../../js/InspectorControlsResponsiveHelpers";
import { WPTColor, WPTTextControl, WPTSelector, WPTBoxControl } from "../../js/components/InspectorControlsStyleFields";
import { labelWithInfoBox } from "../../js/InspectorControlsHelper";
import { generateCSS } from "../../js/styleGenerator";
import { useDragHandle } from "./helpers/dragHandle";
import { Behaviors } from "./helpers/behaviors";

export default function Edit({ attributes, setAttributes, clientId }) {
    const blockName = "wpt-posts";
    const { breakPoints, generatedCSS } = attributes;

    // A getter and setter for the current responsive breakpoint
    const [currentBreakpoint, setCurrentBreakpoint] = useState("desktop");

    //A list of the different breakpoints names
    const responsiveness = [{ label: "Desktop", value: "desktop" }];
    for (const [breakpoint] of Object.entries(breakPoints)) {
        responsiveness.push({
            label: breakpoint.charAt(0).toUpperCase() + breakpoint.slice(1),
            value: breakpoint,
        });
    }

    //CSS generator
    const css = generateCSS(attributes, breakPoints);
    useEffect(() => {
        if (css !== generatedCSS) {
            setAttributes({ generatedCSS: css });
        }
    }, [css, generatedCSS]);
    const editorCSS = `body [data-block="${ clientId }"].wp-block{${ css }}`;

    //Importing helper functions fore responsive styles
    const responsiveHelperFunctions = useResponsiveStyles(attributes, setAttributes, currentBreakpoint, responsiveness);
    //Get individuel functions here
    //const { getResponsiveStyle, setResponsiveStyle, hasOwnResponsiveStyle, resetResponsiveStyle } = responsiveHelperFunctions;

    return (
        <>
            <div {...useBlockProps()}>
                <ServerSideRender
                    block={metadata.name}
                    skipBlockSupportAttributes
                    httpMethod="POST"
                    attributes={attributes}
                />
                <style>{ editorCSS }</style>
            </div>

            <InspectorControls>
                <ResponsiveStyleSettings
                    breakPoints={breakPoints}
                    setAttributes={setAttributes}
                    blockName={blockName}
                    currentBreakpoint={currentBreakpoint}
                    setCurrentBreakpoint={setCurrentBreakpoint}
                    responsiveness={responsiveness}
                />

                <PanelBody
                    className="__settings-panel"
                    title="Settings"
                    initialOpen={false}
                >
                    { useDragHandle(attributes, setAttributes) }

                </PanelBody>

                <PanelBody
                    className="__settings-panel"
                    title="Behavoir"
                    initialOpen={false}
                >
                    { Behaviors(attributes, setAttributes) }
                </PanelBody>

                <PanelBody
                    className="__settings-panel"
                    title="Style"
                    initialOpen={false}
                >
                    <WPTTextControl
                        label={labelWithInfoBox("Columns")}
                        styleName="--columns"
                        responsiveHelperFunctions={responsiveHelperFunctions}
                        suffix=""
                    />
                    <WPTTextControl
                        label={labelWithInfoBox("Gap")}
                        styleName=".posts/gap"
                        responsiveHelperFunctions={responsiveHelperFunctions}
                        suffix="rem"
                    />
                    <PanelBody
                        className="__settings-panel"
                        title="Image"
                        initialOpen={false}
                    >
                        <WPTTextControl
                            label={labelWithInfoBox("Space under")}
                            styleName=".posts/img/margin-bottom"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("Image Height")}
                            styleName=".posts/img/height"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            suffix="px"
                        />
                        <WPTBoxControl
                            label={labelWithInfoBox("Padding")}
                            styleNames={[
                                ".posts/picture/padding-top",
                                ".posts/picture/padding-right",
                                ".posts/picture/padding-bottom",
                                ".posts/picture/padding-left",
                            ]}
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            presets={"spacingSizes"}
                        />
                        <WPTBoxControl
                            label={labelWithInfoBox("Border radius")}
                            styleNames={[
                                ".posts/img/border-top-right-radius",
                                ".posts/img/border-top-left-radius",
                                ".posts/img/border-bottom-right-radius",
                                ".posts/img/border-bottom-left-radius",
                            ]}
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            corners={true}
                        />
                    </PanelBody>
                    <PanelBody
                        className="__settings-panel"
                        title="Header"
                        initialOpen={false}
                    >
                        <WPTTextControl
                            label={labelWithInfoBox("Space under")}
                            styleName=".post_header/margin-bottom"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("Text Size")}
                            styleName=".post_header/font-size"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            presets={"fontSize"}
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("Text Weight")}
                            styleName=".post_header/font-weight"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            suffix=""
                            type="number"
                            presets={"fontWeight"}
                        />
                        <WPTSelector
                            label={labelWithInfoBox("Text Align")}
                            styleName=".post_header/text-align"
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
                            styleName=".post_category/text-decoration"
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
                            styleName=".post_header/color"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                    </PanelBody>
                    <PanelBody
                        className="__settings-panel"
                        title="Author"
                        initialOpen={false}
                    >
                        <WPTTextControl
                            label={labelWithInfoBox("Width", "Make 100% to push other items down")}
                            styleName=".post_author/width"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("Space under")}
                            styleName=".post_author/margin-bottom"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("After tekst", "The css value is a string, set '' around it", "e.g. ' - ' or ' | '")}
                            styleName=".post_author::after/content"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            suffix=""
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("Text Size")}
                            styleName=".post_author/font-size"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            presets={"fontSize"}
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("Text Weight")}
                            styleName=".post_author/font-weight"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            suffix=""
                            type="number"
                            presets={"fontWeight"}
                        />
                        <WPTSelector
                            label={labelWithInfoBox("Text Align")}
                            styleName=".post_author/text-align"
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
                            styleName=".post_category/text-decoration"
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
                            styleName=".post_author/color"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                    </PanelBody>
                    <PanelBody
                        className="__settings-panel"
                        title="Date"
                        initialOpen={false}
                    >
                        <WPTTextControl
                            label={labelWithInfoBox("Width", "Make 100% to push other items down")}
                            styleName=".post_date/width"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("Space under")}
                            styleName=".post_date/margin-bottom"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("After tekst", "The css value is a string, set '' around it", "e.g. ' - ' or ' | '")}
                            styleName=".post_date::after/content"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            suffix=""
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("Text Size")}
                            styleName=".post_date/font-size"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            presets={"fontSize"}
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("Text Weight")}
                            styleName=".post_date/font-weight"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            suffix=""
                            type="number"
                            presets={"fontWeight"}
                        />
                        <WPTSelector
                            label={labelWithInfoBox("Text Align")}
                            styleName=".post_date/text-align"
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
                            styleName=".post_category/text-decoration"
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
                            styleName=".post_date/color"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                    </PanelBody>
                    <PanelBody
                        className="__settings-panel"
                        title="Category"
                        initialOpen={false}
                    >
                        <WPTTextControl
                            label={labelWithInfoBox("Width", "Make 100% to push other items down")}
                            styleName=".post_category/width"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("Space under")}
                            styleName=".post_category/margin-bottom"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("After tekst", "The css value is a string, set '' around it", "e.g. ' - ' or ' | '")}
                            styleName=".post_category::after/content"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            suffix=""
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("Text Size")}
                            styleName=".post_category/font-size"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            presets={"fontSize"}
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("Text Weight")}
                            styleName=".post_category/font-weight"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            suffix=""
                            type="number"
                            presets={"fontWeight"}
                        />
                        <WPTSelector
                            label={labelWithInfoBox("Text Align")}
                            styleName=".post_category/text-align"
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
                            styleName=".post_category/text-decoration"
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
                            styleName=".post_category/color"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                    </PanelBody>
                    <PanelBody
                        className="__settings-panel"
                        title="Excerpt"
                        initialOpen={false}
                    >
                        <WPTTextControl
                            label={labelWithInfoBox("Space under")}
                            styleName=".post_excerpt/margin-bottom"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("After tekst", "The css value is a string, set '' around it", "e.g. ' - ' or ' | '")}
                            styleName=".post_excerpt::after/content"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            suffix=""
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("Text Size")}
                            styleName=".post_excerpt/font-size"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            presets={"fontSize"}
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("Text Weight")}
                            styleName=".post_excerpt/font-weight"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            suffix=""
                            type="number"
                            presets={"fontWeight"}
                        />
                        <WPTSelector
                            label={labelWithInfoBox("Text Align")}
                            styleName=".post_excerpt/text-align"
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
                            styleName=".post_excerpt/text-decoration"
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
                            styleName=".post_excerpt/color"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                    </PanelBody>
                    <PanelBody
                        className="__settings-panel"
                        title="Button"
                        initialOpen={false}
                    >
                        <PanelBody
                            className="__settings-panel"
                            title="Button text"
                            initialOpen={false}
                        >
                            <WPTTextControl
                                label={labelWithInfoBox("Text Size")}
                                styleName=".post_button/font-size"
                                responsiveHelperFunctions={responsiveHelperFunctions}
                                presets={"fontSize"}
                            />
                            <WPTTextControl
                                label={labelWithInfoBox("Text Weight")}
                                styleName=".post_button/font-weight"
                                responsiveHelperFunctions={responsiveHelperFunctions}
                                suffix=""
                                type="number"
                                presets={"fontWeight"}
                            />
                            <WPTSelector
                                label={labelWithInfoBox("Text decoration")}
                                styleName=".post_button/text-decoration"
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
                        </PanelBody>
                        <PanelBody
                            className="__settings-panel"
                            title="Button spacing"
                            initialOpen={false}
                        >
                            <WPTBoxControl
                                label={labelWithInfoBox("Padding")}
                                styleNames={[
                                    ".post_button/padding-top",
                                    ".post_button/padding-right",
                                    ".post_button/padding-bottom",
                                    ".post_button/padding-left",
                                ]}
                                responsiveHelperFunctions={responsiveHelperFunctions}
                                presets={"spacingSizes"}
                            />
                            <WPTBoxControl
                                label={labelWithInfoBox("Margin")}
                                styleNames={[
                                    ".post_button/margin-top",
                                    ".post_button/margin-right",
                                    ".post_button/margin-bottom",
                                    ".post_button/margin-left",
                                ]}
                                responsiveHelperFunctions={responsiveHelperFunctions}
                                presets={"spacingSizes"}
                            />
                            <WPTBoxControl
                                label={labelWithInfoBox("Border radius")}
                                styleNames={[
                                    ".post_button/border-top-right-radius",
                                    ".post_button/border-top-left-radius",
                                    ".post_button/border-bottom-right-radius",
                                    ".post_button/border-bottom-left-radius",
                                ]}
                                responsiveHelperFunctions={responsiveHelperFunctions}
                                corners={true}
                            />
                        </PanelBody>
                        <PanelBody
                            className="__settings-panel"
                            title="Button color"
                            initialOpen={false}
                        >
                            <WPTColor
                                label={labelWithInfoBox("Text Color")}
                                styleName=".post_button/color"
                                responsiveHelperFunctions={responsiveHelperFunctions}
                            />
                            <WPTColor
                                label={labelWithInfoBox("Background Color")}
                                styleName=".post_button/background-color"
                                responsiveHelperFunctions={responsiveHelperFunctions}
                            />
                            <WPTColor
                                label={labelWithInfoBox("Text Color")}
                                styleName=".post_button:hover/color"
                                responsiveHelperFunctions={responsiveHelperFunctions}
                            />
                            <WPTColor
                                label={labelWithInfoBox("Background Color")}
                                styleName=".post_button:hover/background-color"
                                responsiveHelperFunctions={responsiveHelperFunctions}
                            />
                        </PanelBody>
                    </PanelBody>

                    <PanelBody
                        className="__settings-panel"
                        title="Pagination"
                        initialOpen={false}
                    >
                        <WPTSelector
                            label={labelWithInfoBox("Justify content")}
                            styleName=".wpt-pagination/ul/justify-content"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            options={[
                                { label: "Center", value: "center" },
                                { label: "Start", value: "flex-start" },
                                { label: "End", value: "flex-end" },
                                { label: "Space betweeen", value: "space-between" },
                                { label: "Space around", value: "space-around" },
                            ]}
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("Gap")}
                            styleName=".wpt-pagination/ul/gap"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            suffix="rem"
                        />
                        <WPTBoxControl
                            label={labelWithInfoBox("Padding")}
                            styleNames={[
                                ".wpt-pagination/padding-top",
                                ".wpt-pagination/padding-right",
                                ".wpt-pagination/padding-bottom",
                                ".wpt-pagination/padding-left",
                            ]}
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            presets={"spacingSizes"}
                        />

                        <WPTBoxControl
                            label={labelWithInfoBox("Buttons Border radius")}
                            styleNames={[
                                ".wpt-pagination/li/border-top-right-radius",
                                ".wpt-pagination/li/border-top-left-radius",
                                ".wpt-pagination/li/border-bottom-right-radius",
                                ".wpt-pagination/li/border-bottom-left-radius",
                            ]}
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            corners={true}
                        />
                        <WPTBoxControl
                            label={labelWithInfoBox("Buttons Padding")}
                            styleNames={[
                                ".wpt-pagination/a/padding-top",
                                ".wpt-pagination/a/padding-right",
                                ".wpt-pagination/a/padding-bottom",
                                ".wpt-pagination/a/padding-left",
                            ]}
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            presets={"spacingSizes"}
                        />

                        <PanelBody
                            className="__settings-panel"
                            title="Text"
                            initialOpen={false}
                        >
                            <WPTTextControl
                                label={labelWithInfoBox("Text Size")}
                                styleName=".wpt-pagination/a/font-size"
                                responsiveHelperFunctions={responsiveHelperFunctions}
                                presets={"fontSize"}
                            />
                            <WPTTextControl
                                label={labelWithInfoBox("Text Weight")}
                                styleName=".wpt-pagination/a/font-weight"
                                responsiveHelperFunctions={responsiveHelperFunctions}
                                suffix=""
                                type="number"
                                presets={"fontWeight"}
                            />
                            <WPTSelector
                                label={labelWithInfoBox("Text decoration")}
                                styleName=".wpt-pagination/a/text-decoration"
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
                        </PanelBody>

                        <PanelBody
                            className="__settings-panel"
                            title="Buttons"
                            initialOpen={false}
                        >
                            <PanelBody
                                className="__settings-panel"
                                title="Next Prev Buttons"
                                initialOpen={false}
                            >
                                <WPTTextControl
                                    label={labelWithInfoBox("Height")}
                                    styleName=".wpt-pagination/li.next,li.prev/height"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                    suffix="px"
                                />
                                <WPTTextControl
                                    label={labelWithInfoBox("Width")}
                                    styleName=".wpt-pagination/li.next,li.prev/width"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                    suffix="px"
                                />
                                <WPTColor
                                    label={labelWithInfoBox("Background Color")}
                                    styleName=".wpt-pagination/li.next,li.prev/background-color"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                />
                                <WPTColor
                                    label={labelWithInfoBox("Text Color")}
                                    styleName=".wpt-pagination/li.next,li.prev/color"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                />

                                <WPTColor
                                    label={labelWithInfoBox("BG Color Hover")}
                                    styleName=".wpt-pagination/li.next:hover,li.prev:hover/background-color"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                />
                                <WPTColor
                                    label={labelWithInfoBox("Text Color Hover")}
                                    styleName=".wpt-pagination/li.next:hover,li.prev:hover/color"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                />
                            </PanelBody>
                            <PanelBody
                                className="__settings-panel"
                                title="Numbers"
                                initialOpen={false}
                            >
                                <WPTTextControl
                                    label={labelWithInfoBox("Height")}
                                    styleName=".wpt-pagination/li.num/height"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                    suffix="px"
                                />
                                <WPTTextControl
                                    label={labelWithInfoBox("Width")}
                                    styleName=".wpt-pagination/li.num/width"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                    suffix="px"
                                />
                                <WPTColor
                                    label={labelWithInfoBox("Background Color")}
                                    styleName=".wpt-pagination/li.num/background-color"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                />
                                <WPTColor
                                    label={labelWithInfoBox("Text Color")}
                                    styleName=".wpt-pagination/li.num/color"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                />

                                <WPTColor
                                    label={labelWithInfoBox("BG Color Hover")}
                                    styleName=".wpt-pagination/li.num:hover/background-color"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                />
                                <WPTColor
                                    label={labelWithInfoBox("Text Color Hover")}
                                    styleName=".wpt-pagination/li.num:hover/color"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                />
                            </PanelBody>
                            <PanelBody
                                className="__settings-panel"
                                title="Dots"
                                initialOpen={false}
                            >
                                <WPTTextControl
                                    label={labelWithInfoBox("Height")}
                                    styleName=".wpt-pagination/li.dots/height"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                    suffix="px"
                                />
                                <WPTTextControl
                                    label={labelWithInfoBox("Width")}
                                    styleName=".wpt-pagination/li.dots/width"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                    suffix="px"
                                />
                                <WPTColor
                                    label={labelWithInfoBox("Background Color")}
                                    styleName=".wpt-pagination/li.dots/background-color"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                />
                                <WPTColor
                                    label={labelWithInfoBox("Text Color")}
                                    styleName=".wpt-pagination/li.dots/color"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                />

                                <WPTColor
                                    label={labelWithInfoBox("BG Color Hover")}
                                    styleName=".wpt-pagination/li.dots:hover/background-color"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                />
                                <WPTColor
                                    label={labelWithInfoBox("Text Color Hover")}
                                    styleName=".wpt-pagination/li.dots:hover/color"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                />
                            </PanelBody>
                            <PanelBody
                                className="__settings-panel"
                                title="Active"
                                initialOpen={false}
                            >
                                <WPTColor
                                    label={labelWithInfoBox("Background Color")}
                                    styleName=".wpt-pagination/li.active/background-color"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                />
                                <WPTColor
                                    label={labelWithInfoBox("Text Color")}
                                    styleName=".wpt-pagination/li.active/color"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                />

                                <WPTColor
                                    label={labelWithInfoBox("BG Color Hover")}
                                    styleName=".wpt-pagination/li.active:hover/background-color"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                />
                                <WPTColor
                                    label={labelWithInfoBox("Text Color Hover")}
                                    styleName=".wpt-pagination/li.active:hover/color"
                                    responsiveHelperFunctions={responsiveHelperFunctions}
                                />
                            </PanelBody>
                        </PanelBody>
                    </PanelBody>

                    <PanelBody
                        className="__settings-panel"
                        title="Search bar"
                        initialOpen={false}
                    >
                        <WPTBoxControl
                            label={labelWithInfoBox("Padding")}
                            styleNames={[
                                ".wpt-search/padding-top",
                                ".wpt-search/padding-right",
                                ".wpt-search/padding-bottom",
                                ".wpt-search/padding-left",
                            ]}
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            presets={"spacingSizes"}
                        />
                        <WPTSelector
                            label={labelWithInfoBox("Justify content")}
                            styleName=".wpt-search/justify-content"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            options={[
                                { label: "Center", value: "center" },
                                { label: "Start", value: "flex-start" },
                                { label: "End", value: "flex-end" },
                                { label: "Space betweeen", value: "space-between" },
                                { label: "Space around", value: "space-around" },
                            ]}
                        />

                        <PanelBody
                            className="__settings-panel"
                            title="Text"
                            initialOpen={false}
                        >
                            <WPTTextControl
                                label={labelWithInfoBox("Text Size")}
                                styleName=".wpt-search/input/font-size"
                                responsiveHelperFunctions={responsiveHelperFunctions}
                                presets={"fontSize"}
                            />
                            <WPTTextControl
                                label={labelWithInfoBox("Text Weight")}
                                styleName=".wpt-search/input/font-weight"
                                responsiveHelperFunctions={responsiveHelperFunctions}
                                suffix=""
                                type="number"
                                presets={"fontWeight"}
                            />
                            <WPTSelector
                                label={labelWithInfoBox("Text decoration")}
                                styleName=".wpt-search/input/text-decoration"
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
                        </PanelBody>

                        <PanelBody
                            className="__settings-panel"
                            title="Input"
                            initialOpen={false}
                        >
                            <WPTTextControl
                                label={labelWithInfoBox("Width")}
                                styleName=".wpt-search/input/width"
                                responsiveHelperFunctions={responsiveHelperFunctions}
                            />
                            <WPTBoxControl
                                label={labelWithInfoBox("Input Padding")}
                                styleNames={[
                                    ".wpt-search/input/padding-top",
                                    ".wpt-search/input/padding-right",
                                    ".wpt-search/input/padding-bottom",
                                    ".wpt-search/input/padding-left",
                                ]}
                                responsiveHelperFunctions={responsiveHelperFunctions}
                                presets={"spacingSizes"}
                            />
                            <WPTBoxControl
                                label={labelWithInfoBox("Input border radius")}
                                styleNames={[
                                    ".wpt-search/input/border-top-right-radius",
                                    ".wpt-search/input/border-top-left-radius",
                                    ".wpt-search/input/border-bottom-right-radius",
                                    ".wpt-search/input/border-bottom-left-radius",
                                ]}
                                responsiveHelperFunctions={responsiveHelperFunctions}
                                corners={true}
                            />
                            <WPTBoxControl
                                label={labelWithInfoBox("Border Width", "The border width on the table's border", "Set to 0 to remove the border")}
                                styleNames={[
                                    ".wpt-search/input/border-top-width",
                                    ".wpt-search/input/border-right-width",
                                    ".wpt-search/input/border-bottom-width",
                                    ".wpt-search/input/border-left-width",
                                ]}
                                responsiveHelperFunctions={responsiveHelperFunctions}
                            />
                            <WPTSelector
                                label={labelWithInfoBox("Border style")}
                                styleName=".wpt-search/input/border-style"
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
                                styleName=".wpt-search/input/border-color"
                                responsiveHelperFunctions={responsiveHelperFunctions}
                            />
                        </PanelBody>
                        <PanelBody
                            className="__settings-panel"
                            title="Icon"
                            initialOpen={false}
                        >
                            <WPTTextControl
                                label={labelWithInfoBox("Size")}
                                styleName=".wpt-search/.submit-button/width"
                                responsiveHelperFunctions={responsiveHelperFunctions}
                            />
                        </PanelBody>
                    </PanelBody>

                    <WPTBoxControl
                        label={labelWithInfoBox("Padding")}
                        styleNames={[
                            "padding-top",
                            "padding-right",
                            "padding-bottom",
                            "padding-left",
                        ]}
                        responsiveHelperFunctions={responsiveHelperFunctions}
                        presets={"spacingSizes"}
                    />
                    <WPTBoxControl
                        label={labelWithInfoBox("Margin")}
                        styleNames={[
                            "margin-top",
                            "margin-right",
                            "margin-bottom",
                            "margin-left",
                        ]}
                        responsiveHelperFunctions={responsiveHelperFunctions}
                        presets={"spacingSizes"}
                    />
                    <WPTBoxControl
                        label={labelWithInfoBox("Border radius")}
                        styleNames={[
                            "border-top-right-radius",
                            "border-top-left-radius",
                            "border-bottom-right-radius",
                            "border-bottom-left-radius",
                        ]}
                        responsiveHelperFunctions={responsiveHelperFunctions}
                        corners={true}
                    />
                    <WPTColor
                        label={labelWithInfoBox("Background Color")}
                        styleName="background-color"
                        responsiveHelperFunctions={responsiveHelperFunctions}
                    />
                </PanelBody>
            </InspectorControls>
        </>
    );
}
