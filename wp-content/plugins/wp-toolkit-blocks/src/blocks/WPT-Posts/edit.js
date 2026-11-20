import "./editor.scss";

import ServerSideRender from "@wordpress/server-side-render";
import { useBlockProps, InspectorControls } from "@wordpress/block-editor";
import { PanelBody } from "@wordpress/components";
import { useState, useEffect } from "@wordpress/element";
import metadata from "./block.json";
import { labelWithInfoBox } from "../../js/InspectorControlsHelper";
import { ResponsiveStyleSettings, useResponsiveStyles } from "../../js/InspectorControlsResponsiveHelpers";
import { WPTTextControl, WPTColor, WPTSelector, WPTBoxControl } from "../../js/components/InspectorControlsStyleFields";
import { WPTMedia } from "../../js/components/InspectorControlsFields";
import { generateCSS } from "../../js/styleGenerator";
import { useDragHandle } from "./helpers/dragHandle";
import { Behaviors } from "./helpers/behaviors";

export default function Edit({ attributes, setAttributes, clientId }) {
    const blockName = "wpt-posts";
    const { breakPoints, generatedCSS } = attributes;

    //A getter and setter fore the current resposiv breakpoint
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
            </InspectorControls>
        </>
    );
}
