import { MediaUpload, MediaUploadCheck } from "@wordpress/block-editor";
import { Button } from "@wordpress/components";
import { useSelect } from "@wordpress/data";

function WPTMedia({ label, blockPlacement, attributes, setAttributes, allowedTypes = ["image"], showImage = false }) {
    const ALLOWED_MEDIA_TYPES = allowedTypes;

    function saveMediaId(mediaId) {
        const keys = blockPlacement.split("/");
        const lastKey = keys.pop();

        // Only one key - just save it directly
        if (keys.length === 0) {
            setAttributes({ [lastKey]: mediaId });
            return;
        }

        // The first key is the attribute name in block.json
        const attributeName = keys.shift();
        const newValue = { ...attributes[attributeName] };

        // "walk" down the "tree", copying each level
        let current = newValue;
        for (const key of keys) {
            current[key] = { ...current[key] };
            current = current[key];
        }
        current[lastKey] = mediaId;

        setAttributes({ [attributeName]: newValue });
    }

    function getMediaId() {
        const keys = blockPlacement.split("/");

        // "walk" down the "tree", stop safely if a level is missing
        let value = attributes;
        for (const key of keys) {
            value = value?.[key];
        }

        // No image selected yet
        if (value === undefined || value === null) {
            return "";
        }
        return value;
    }

    const mediaId = getMediaId();

    const media = useSelect(
        (select) => {
            if (!mediaId) {
                return null;
            }
            return select("core").getMedia(mediaId);
        },
        [mediaId],
    );

    return (
        <div style={{ marginBottom: "1rem" }}>
            <p>{ label }</p>
            <MediaUploadCheck>
                <MediaUpload
                    onSelect={(newMedia) => saveMediaId(newMedia.id) }
                    featuredImageFlow={ true }
                    allowedTypes={ ALLOWED_MEDIA_TYPES }
                    render={({ open }) => (
                        <>
                            {showImage && media && (
                                <img src={ media.source_url } alt={ media.alt_text } />
                            )}

                            <Button onClick={ open }>Open Media Library</Button>
                        </>
                    )}
                />
            </MediaUploadCheck>
        </div>
    );
}

export { WPTMedia };
