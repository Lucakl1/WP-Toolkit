import { TextControl } from "@wordpress/components";
import { labelWithInfoBox, cleanValue } from "../../../js/InspectorControlsHelper";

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

    return (
        <TextControl
            label={labelWithInfoBox("Total posts", "How many post's should be shown", "if pagination is selected it counts pr. page")}
            type="number"
            placeholder={3}
            value={getBehavior("totalPosts")}
            onChange={(newValue) =>
                setBehavior("totalPosts", newValue)
            }
            onBlur={(input) => {
                const val = input.target.value;
                setBehavior("totalPosts", cleanValue(val, 3));
            }}
        />
    );
}

export { Behaviors };
