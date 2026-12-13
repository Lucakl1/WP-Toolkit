import "./editor.scss";

import ServerSideRender from "@wordpress/server-side-render";
import { useBlockProps, InspectorControls } from "@wordpress/block-editor";
import { PanelBody, TextareaControl } from "@wordpress/components";
import metadata from "./block.json";
import { labelWithInfoBox } from "../../js/InspectorControlsHelper";
import { ResponsiveStyleSettings, useResponsiveStyles, useStyleBreakpointLoader } from "../../js/InspectorControlsResponsiveHelpers";
import { WPTTextControl, WPTColor, WPTSelector, WPTBoxControl } from "../../js/components/InspectorControlsStyleFields";

export default function Edit({ attributes, setAttributes, clientId }) {
    const blockName = "wpt-paragraph";

    //Helper functions fore the breakpoint and the generated css
    const { breakPoints, currentBreakpoint, setCurrentBreakpoint, responsiveness, editorCSS } = useStyleBreakpointLoader(attributes, setAttributes, clientId);
    //Importing helper functions fore responsive styles
    const responsiveHelperFunctions = useResponsiveStyles(attributes, setAttributes, currentBreakpoint, responsiveness);

    const { paragraph } = attributes;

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

                {/* Your specifik block Settings or bahavoirs */}
                <PanelBody
                    className="__settings-panel"
                    title="Settings"
                    initialOpen={true}
                >
                    <TextareaControl
                        label={"Text"}
                        value={paragraph}
                        onChange={(value) => setAttributes({ paragraph: value })}
                    />
                </PanelBody>

                {/* Your specifik block styles */}
                <PanelBody
                    className="__settings-panel"
                    title="Style"
                    initialOpen={false}
                >
                    <WPTBoxControl
                        label={labelWithInfoBox("padding", "something here")}
                        styleNames={[
                            "padding-top",
                            "padding-right",
                            "padding-bottom",
                            "padding-left",
                        ]}
                        responsiveHelperFunctions={responsiveHelperFunctions}
                    />

                    <WPTTextControl
                        label={labelWithInfoBox("font-size", "something here")}
                        styleName="font-size"
                        responsiveHelperFunctions={responsiveHelperFunctions}
                        suffix="em"
                    />

                    <WPTColor
                        label={labelWithInfoBox("color", "something here")}
                        styleName="color"
                        responsiveHelperFunctions={responsiveHelperFunctions}
                    />

                    <WPTSelector
                        label={labelWithInfoBox("display", "something here")}
                        styleName="display"
                        responsiveHelperFunctions={responsiveHelperFunctions}
                        options={[
                            { label: "Flex", value: "flex" },
                            { label: "Grid", value: "grid" },
                            { label: "Block", value: "block" },
                        ]}
                    />
                </PanelBody>
            </InspectorControls>
        </>
    );
}
