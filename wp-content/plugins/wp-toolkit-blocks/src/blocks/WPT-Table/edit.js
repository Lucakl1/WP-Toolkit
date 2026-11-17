import "./editor.scss";

import { useBlockProps, InspectorControls, RichText } from "@wordpress/block-editor";
import { PanelBody, TextControl, ToggleControl } from "@wordpress/components";
import { useState, useEffect } from "@wordpress/element";
import { labelWithInfoBox, colors, cleanValue } from "../../js/InspectorControlsHelper";
import { ResponsiveStyleSettings, useResponsiveStyles } from "../../js/InspectorControlsResponsiveHelpers";
import { WPTColor, WPTTextControl, WPTSelector, WPTBoxControl } from "../../js/components/InspectorControlsStyleFields";
import { generateCSS } from "../../js/styleGenerator";
import { useSquaresButtons } from "./helpers/squareGrid";
import { useToolbar } from "./helpers/toolBar";

export default function Edit({ attributes, setAttributes, clientId }) {
    const blockName = "wpt-table";
    const { breakPoints, generatedCSS, rows, columns, headerRow, cells } = attributes;

    const { squaresButtons } = useSquaresButtons(attributes, setAttributes);

    //A getter and setter fore the current resposiv breakpoint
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
    //outcommended right now, maybe usefull later
    //const { getResponsiveStyle, setResponsiveStyle, hasOwnResponsiveStyle, resetResponsiveStyle } = responsiveHelperFunctions;

    const [seeTabel, setSeeTabel] = useState(false);
    const seeTabelCSS = `body [data-block="${clientId}"].wp-block{th,td{
                            border:1px dashed ${colors.admin} !important;
                            background: ${colors.adminSlightTransparent} !important;
                            min-width: 25px !important;
                            min-height: 25px !important;
                        }}`;

    /**
     * Saves the text of one cell. cells is stored as cells[column][row].
     * Copies the array instead of changing it, so WordPress sees a new value and re-renders.
     *
     * @param {number} column - The column index, starting at 0
     * @param {number} row    - The row index, starting at 0 (the header is row 0 when headerRow is on)
     * @param {string} value  - The new text from RichText
     */
    function updateCell(column, row, value) {
        // A copy of the whole table, so we don't change the old one
        const newCells = Array.isArray(cells) ? [...cells] : [];

        // Make sure every column up to the one we edit exists (e.g. typing in column 3 before column 0)
        for (let i = 0; i <= column; i++) {
            if (!newCells[i]) {
                newCells[i] = [];
            }
        }

        // A copy of the column we edit
        newCells[column] = [...newCells[column]];

        // Make sure every row up to the one we edit exists in this column
        for (let i = 0; i <= row; i++) {
            if (newCells[column][i] === undefined || newCells[column][i] === null) {
                newCells[column][i] = "";
            }
        }

        // Save the new text in the cell
        newCells[column][row] = value;

        setAttributes({ cells: newCells });
    }

    // The header uses row 0 in cells, so when it is shown the body starts at row 1
    const firstBodyRow = headerRow ? 1 : 0;

    return (
        <>
            <table {...useBlockProps()}>
                { headerRow && (
                    <thead>
                        <tr>
                            {Array.from({ length: columns }, (_, column) => (
                                <RichText
                                    key={column}
                                    tagName="th"
                                    value={ cells?.[column]?.[0] ?? ""}
                                    onChange={(value) => updateCell(column, 0, value)}
                                    allowedFormats={ [
                                        "core/bold",
                                        "core/italic",
                                        "core/link",
                                        "core/footnote",
                                        "core/text-color",
                                        "core/code",
                                        "core/image",
                                        "core/math",
                                        "core/strikethrough",
                                        "core/subscript",
                                        "core/superscript",
                                    ]}
                                />
                            ))}
                        </tr>
                    </thead>
                )}
                <tbody>
                    {Array.from({ length: headerRow ? rows - 1 : rows }, (_, row) => (
                        <tr key={row}>
                            {Array.from({ length: columns }, (__, column) => (
                                <RichText
                                    key={`${row},${column}`}
                                    tagName="td"
                                    value={ cells?.[column]?.[row + firstBodyRow] ?? ""}
                                    onChange={(value) => updateCell(column, row + firstBodyRow, value)}
                                    allowedFormats={ [
                                        "core/bold",
                                        "core/italic",
                                        "core/link",
                                        "core/footnote",
                                        "core/text-color",
                                        "core/code",
                                        "core/image",
                                        "core/math",
                                        "core/strikethrough",
                                        "core/subscript",
                                        "core/superscript",
                                    ]}
                                />
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
            <style>{ editorCSS }</style>
            { seeTabel && (<style>{ seeTabelCSS }</style>)}

            {/* The toolbar additions */}
            { useToolbar(squaresButtons) }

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
                    <p>{labelWithInfoBox("Tabel grid", "Filled squears is selected and is part of the tabel") }</p>
                    { squaresButtons(true) }

                    <div style={{ display: "flex", gap: "1rem" }}>
                        <TextControl
                            label={labelWithInfoBox("Columns", "Amount of columns can also be set above")}
                            type="number"
                            value={ columns }
                            onChange={(newValue) => {
                                newValue = cleanValue(newValue);
                                setAttributes({ columns: newValue });
                            }}
                        />
                        <TextControl
                            label={labelWithInfoBox("Rows", "Amount of rows can also be set above")}
                            type="number"
                            value={ rows }
                            onChange={(newValue) => {
                                newValue = cleanValue(newValue);
                                setAttributes({ rows: newValue });
                            }}
                        />
                    </div>

                    <ToggleControl
                        label={ labelWithInfoBox("First Row is header", "Weather or not the first row should be a header in the table", "The header will get a uniq html tag and able to style it differently")}
                        checked={ headerRow }
                        onChange={(newValue) =>
                            setAttributes({ headerRow: newValue })
                        }
                    />

                    <ToggleControl
                        label={ labelWithInfoBox("See tabel", "Gives a tempeary border on the table fore you to see")}
                        checked={ seeTabel }
                        onChange={(newValue) =>
                            setSeeTabel(newValue)
                        }
                    />
                </PanelBody>

                <PanelBody
                    className="__settings-panel"
                    title="Style"
                    initialOpen={false}
                >
                    { headerRow && (
                        <PanelBody
                            className="__settings-panel"
                            title="Header"
                            initialOpen={false}
                        >
                            <WPTTextControl
                                label={labelWithInfoBox("Text Size")}
                                styleName="thead/th/font-size"
                                responsiveHelperFunctions={responsiveHelperFunctions}
                                presets={"fontSize"}
                            />
                            <WPTTextControl
                                label={labelWithInfoBox("Text Weight")}
                                styleName="thead/th/font-weight"
                                responsiveHelperFunctions={responsiveHelperFunctions}
                                suffix=""
                                type="number"
                                presets={"fontWeight"}
                            />
                            <WPTSelector
                                label={labelWithInfoBox("Text Align")}
                                styleName="thead/th/text-align"
                                responsiveHelperFunctions={responsiveHelperFunctions}
                                options={[
                                    { label: "Center", value: "center" },
                                    { label: "Left", value: "left" },
                                    { label: "Right", value: "right" },
                                    { label: "Justify", value: "justify" },
                                ]}
                            />
                            <WPTColor
                                label={labelWithInfoBox("Text Color")}
                                styleName="thead/th/color"
                                responsiveHelperFunctions={responsiveHelperFunctions}
                            />
                            <WPTColor
                                label={labelWithInfoBox("Background Color")}
                                styleName="thead/background-color"
                                responsiveHelperFunctions={responsiveHelperFunctions}
                            />
                        </PanelBody>
                    )}

                    <PanelBody
                        className="__settings-panel"
                        title="Text"
                        initialOpen={false}
                    >
                        <WPTTextControl
                            label={labelWithInfoBox("Text Size")}
                            styleName="font-size"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            presets={"fontSize"}
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("Text Weight")}
                            styleName="font-weight"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            suffix=""
                            type="number"
                            presets={"fontWeight"}
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("Text Font")}
                            styleName="font-family"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            suffix=""
                            presets={"fontFamilies"}
                        />
                        <WPTSelector
                            label={labelWithInfoBox("Text Align")}
                            styleName="text-align"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            options={[
                                { label: "Center", value: "center" },
                                { label: "Left", value: "left" },
                                { label: "Right", value: "right" },
                                { label: "Justify", value: "justify" },
                            ]}
                        />
                        <WPTColor
                            label={labelWithInfoBox("Text Color")}
                            styleName="color"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                    </PanelBody>

                    <PanelBody
                        className="__settings-panel"
                        title="Border"
                        initialOpen={false}
                    >
                        <WPTBoxControl
                            label={labelWithInfoBox("Inner Border Width")}
                            styleNames={[
                                "th,td/--i-b-tw",
                                "th,td/--i-b-rw",
                                "th,td/--i-b-bw",
                                "th,td/--i-b-lw",
                            ]}
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                        <WPTBoxControl
                            label={labelWithInfoBox("Outer Border Width", "The border width on the table's border", "Set to 0 to remove the border")}
                            styleNames={[
                                "th,td/--o-b-tw",
                                "th,td/--o-b-rw",
                                "th,td/--o-b-bw",
                                "th,td/--o-b-lw",
                            ]}
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                        <WPTSelector
                            label={labelWithInfoBox("Border style")}
                            styleName="th,td/border-style"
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
                            styleName="th,td/border-color"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                    </PanelBody>

                    <PanelBody
                        className="__settings-panel"
                        title="Row & Column Colors"
                        initialOpen={false}
                    >
                        <WPTColor
                            label={labelWithInfoBox("Bg Color 2nd Row", "Add this to recolor every second background row", "Excluding the header")}
                            styleName="--second-row-bg-color"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                        <WPTColor
                            label={labelWithInfoBox("Text Color 2nd Row", "Add this to recolor every second text row", "Excluding the header")}
                            styleName="--second-row-color"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                        <WPTColor
                            label={labelWithInfoBox("Bg Color 2nd Column", "Add this to recolor every second background column", "Excluding the header")}
                            styleName="--second-column-bg-color"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                        <WPTColor
                            label={labelWithInfoBox("Text Color 2nd Column", "Add this to recolor every second text column", "Excluding the header")}
                            styleName="--second-column-color"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                    </PanelBody>

                    <PanelBody
                        className="__settings-panel"
                        title="Sizes"
                        initialOpen={false}
                    >
                        <WPTTextControl
                            label={labelWithInfoBox("Table Width")}
                            styleName="width"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                            suffix="%"
                        />
                        <WPTTextControl
                            label={labelWithInfoBox("Table Height")}
                            styleName="height"
                            responsiveHelperFunctions={responsiveHelperFunctions}
                        />
                        <div style={{ display: "grid", gridTemplateColumns: "5fr 4fr", gap: "1rem" }}>
                            <WPTTextControl
                                label={labelWithInfoBox("Cell Min-width")}
                                styleName="th,td/min-width"
                                responsiveHelperFunctions={responsiveHelperFunctions}
                            />
                            <WPTTextControl
                                label={labelWithInfoBox("Cell Width")}
                                styleName="th,td/width"
                                responsiveHelperFunctions={responsiveHelperFunctions}
                            />
                        </div>

                        <PanelBody
                            className="__settings-panel"
                            title="Indeviduel Column Width"
                            initialOpen={false}
                        >
                            {Array.from({ length: columns }, (_, column) => (
                                <WPTTextControl
                                    key={ column }
                                    label={ `Column ${column + 1}` }
                                    styleName={ `th:nth-child(${column + 1}),td:nth-child(${column + 1})/width` }
                                    responsiveHelperFunctions={ responsiveHelperFunctions }
                                />
                            ))}
                        </PanelBody>
                    </PanelBody>

                    <WPTColor
                        label={labelWithInfoBox("Background Color")}
                        styleName="background-color"
                        responsiveHelperFunctions={responsiveHelperFunctions}
                    />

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
                        label={labelWithInfoBox("Cell Padding", "Space to every border inside each cell")}
                        styleNames={[
                            "th,td/padding-top",
                            "th,td/padding-right",
                            "th,td/padding-bottom",
                            "th,td/padding-left",
                        ]}
                        responsiveHelperFunctions={responsiveHelperFunctions}
                        presets={"spacingSizes"}
                    />

                </PanelBody>
            </InspectorControls>
        </>
    );
}
