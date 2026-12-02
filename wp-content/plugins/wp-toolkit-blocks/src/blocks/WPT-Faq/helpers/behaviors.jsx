import { SelectControl } from "@wordpress/components";
import { labelWithInfoBox } from "../../../js/InspectorControlsHelper";

function Behaviors(attributes, setAttributes) {
    const { behaviors } = attributes;

    const setBehavior = (property, value) => {
        setAttributes({ behaviors: { ...behaviors, [property]: value } });
    };

    const getBehavior = (property, defaultValue = "") => {
        const value = behaviors[property];
        if (value === undefined || value === null) {
            return defaultValue;
        }
        return value;
    };

    const openModeMap = {
        multiAccordion: [
            { label: "All closed", value: "allClosed" },
            { label: "First open", value: "firstOpen" },
            { label: "All open", value: "allOpen" },
        ],
        soloAccordion: [
            { label: "All closed", value: "allClosed" },
            { label: "First open", value: "firstOpen" },
        ],
        flatList: [{ label: "All open", value: "allOpen" }],
    };

    return (
        <>
            <SelectControl
                label={labelWithInfoBox("Heading type")}
                value={getBehavior("headingType", "h2")}
                onChange={(newValue) => {
                    setBehavior("headingType", newValue);
                }}
                options={[
                    { label: "H1", value: "h1" },
                    { label: "H2", value: "h2" },
                    { label: "H3", value: "h3" },
                    { label: "H4", value: "h4" },
                    { label: "H5", value: "h5" },
                ]}
            />
            <SelectControl
                label={labelWithInfoBox("Accordion mode options")}
                value={getBehavior("accordionModeOptions", "multiAccordion")}
                onChange={(newValue) => {
                    setBehavior("accordionModeOptions", newValue);
                }}
                options={[
                    { label: "Multi accordion", value: "multiAccordion" },
                    { label: "Solo accordion", value: "soloAccordion" },
                    { label: "Flat list", value: "flatList" },
                ]}
            />
            <SelectControl
                label={labelWithInfoBox("Open mode")}
                value={getBehavior("openMode", "allClosed")}
                onChange={(newValue) => {
                    setBehavior("openMode", newValue);
                }}
                options={openModeMap[getBehavior("accordionModeOptions", "multiAccordion")]}
            />
        </>
    );
}

export { Behaviors };
