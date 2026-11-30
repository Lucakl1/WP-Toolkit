import "./editor.scss";

import ServerSideRender from "@wordpress/server-side-render";
import { useBlockProps, InspectorControls } from "@wordpress/block-editor";
import { PanelBody, Button, TextControl, TextareaControl } from "@wordpress/components";
import { useState, useEffect } from "@wordpress/element";
import metadata from "./block.json";
import { ResponsiveStyleSettings, useResponsiveStyles } from "../../js/InspectorControlsResponsiveHelpers";
import { WPTTextControl, WPTColor, WPTSelector, WPTBoxControl } from "../../js/components/InspectorControlsStyleFields";
import { generateCSS } from "../../js/styleGenerator";
import { Behaviors } from "./helpers/behaviors";

export default function Edit({ attributes, setAttributes, clientId }) {
    const blockName = "wpt-paragraph";
    const { breakPoints, generatedCSS, faqs } = attributes;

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
                    {faqs.map((faq, index) => (
                        <div
                            key={index}
                            style={index === 0 ? null : { marginTop: "20px", paddingTop: "20px", borderTop: "1px solid #000" }}
                        >
                            <TextControl
                                label={`Question ${index + 1}`}
                                value={faq.question}
                                onChange={(newValue) => {
                                    const updatedFaqs = [...faqs];
                                    updatedFaqs[index] = { ...updatedFaqs[index], question: newValue };
                                    setAttributes({ faqs: updatedFaqs });
                                }}
                            />
                            <TextareaControl
                                label={`Answer ${index + 1}`}
                                value={faq.answer}
                                onChange={(newValue) => {
                                    const updatedFaqs = [...faqs];
                                    updatedFaqs[index] = { ...updatedFaqs[index], answear: newValue };
                                    setAttributes({ faqs: updatedFaqs });
                                }}
                            />
                            <Button
                                isDestructive
                                onClick={() => {
                                    const newFaqs = faqs.splice(index, 1);
                                    setAttributes({ faqs: newFaqs });
                                }}
                                style={{ marginTop: "5px", border: "1px solid #cc1818" }}
                            >
                                Remove question
                            </Button>
                        </div>
                    ))}
                    <Button
                        onClick={setAttributes({ faqs: [...faqs, { question: "", answer: "" }] })}
                    >
                        Add question
                    </Button>
                </PanelBody>

                <PanelBody
                    className="__settings-panel"
                    title="Behavoir"
                    initialOpen={true}
                >
                    { Behaviors(attributes, setAttributes) }
                </PanelBody>
            </InspectorControls>
        </>
    );
}
