import "./editor.scss";

import ServerSideRender from "@wordpress/server-side-render";
import { useBlockProps, InspectorControls } from "@wordpress/block-editor";
import { PanelBody, TextareaControl } from "@wordpress/components";
import { useState, useEffect } from "@wordpress/element";
import metadata from "./block.json";
import { labelWithInfoBox } from "../../js/InspectorControlsHelper";
import { ResponsiveStyleSettings, useResponsiveStyles } from "../../js/InspectorControlsResponsiveHelpers";
import { WPTTextControl, WPTColor, WPTSelector, WPTBoxControl } from "../../js/components/InspectorControlsStyleFields";
import { WPTMedia } from "../../js/components/InspectorControlsFields";
import { generateCSS } from "../../js/styleGenerator";

export default function Edit({ attributes, setAttributes, clientId }) {
    const blockName = "wpt-paragraph";
    const { paragraph, breakPoints, generatedCSS } = attributes;

    // A getter and setter for the current responsive breakpoint
    const [currentBreakpoint, setCurrentBreakpoint] = useState("desktop");

    //A list of the different breakpoints names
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
                    initialOpen={true}
                >
                    <TextareaControl
                        label={"Text"}
                        value={paragraph}
                        onChange={(value) => setAttributes({ paragraph: value })}
                    />

                    <WPTMedia
                        label={labelWithInfoBox("Image", "something here")}
                        blockPlacement={"image"}
                        attributes={attributes}
                        setAttributes={setAttributes}
                        showImage={true}
                    />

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

                    <WPTTextControl
                        label={labelWithInfoBox("font-weight", "something here")}
                        styleName=".texts/font-weight"
                        responsiveHelperFunctions={responsiveHelperFunctions}
                        suffix=""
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
