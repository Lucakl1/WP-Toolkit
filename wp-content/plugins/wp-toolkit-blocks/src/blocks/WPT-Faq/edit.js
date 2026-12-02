import "./editor.scss";

import ServerSideRender from "@wordpress/server-side-render";
import { useBlockProps, InspectorControls } from "@wordpress/block-editor";
import { PanelBody, Button, TextControl, TextareaControl } from "@wordpress/components";
import { useState, useEffect } from "@wordpress/element";
import metadata from "./block.json";
import { labelWithInfoBox } from "../../js/InspectorControlsHelper";
import { ResponsiveStyleSettings, useResponsiveStyles } from "../../js/InspectorControlsResponsiveHelpers";
import { WPTColor, WPTBoxControl } from "../../js/components/InspectorControlsStyleFields";
import { generateCSS } from "../../js/styleGenerator";
import { Behaviors } from "./helpers/behaviors";
import { TextStyles, SpacingStyles, BorderStyles } from "../../js/components/InspectorControlsStyleGroups";

export default function Edit({ attributes, setAttributes, clientId }) {
    const blockName = "wpt-faq";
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
                        <PanelBody
                            key={index}
                            className="__settings-panel"
                            title={`Question ${index + 1}`}
                            initialOpen={false}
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
                                    updatedFaqs[index] = { ...updatedFaqs[index], answer: newValue };
                                    setAttributes({ faqs: updatedFaqs });
                                }}
                            />
                            <Button
                                isDestructive
                                onClick={() => {
                                    const newFaqs = [...faqs];
                                    newFaqs.splice(index, 1);
                                    setAttributes({ faqs: newFaqs });
                                }}
                                style={{ border: "1px solid #cc1818", marginTop: "-20px" }}
                            >
                                Remove question
                            </Button>
                        </PanelBody>
                    ))}
                    <Button
                        variant="primary"
                        onClick={() =>
                            setAttributes({ faqs: [...faqs, { question: "", answer: "" }] })
                        }
                        style={{ marginTop: "12px", width: "100%", justifyContent: "center" }}
                    >
                        Add question
                    </Button>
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
                    <PanelBody
                        className="__settings-panel"
                        title="Question"
                        initialOpen={false}
                    >
                        { TextStyles(".faq-item .faq-question/", responsiveHelperFunctions) }
                        { SpacingStyles(".faq-item .faq-question/", responsiveHelperFunctions) }
                        { BorderStyles(".faq-item .faq-question/", responsiveHelperFunctions) }
                    </PanelBody>

                    <PanelBody
                        className="__settings-panel"
                        title="Answer"
                        initialOpen={false}
                    >
                        { TextStyles(".faq-item .faq-answer/", responsiveHelperFunctions) }
                        { SpacingStyles(".faq-item .faq-answer-text/", responsiveHelperFunctions) }
                        { BorderStyles(".faq-item .faq-answer-text/", responsiveHelperFunctions) }
                    </PanelBody>

                    <PanelBody
                        className="__settings-panel"
                        title="Item"
                        initialOpen={false}
                    >
                        { SpacingStyles(".faq-item/", responsiveHelperFunctions) }
                        { BorderStyles(".faq-item/", responsiveHelperFunctions) }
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
