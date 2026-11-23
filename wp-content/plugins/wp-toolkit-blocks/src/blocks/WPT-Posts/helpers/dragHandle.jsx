import { dragHandle } from "@wordpress/icons";
import { useState } from "@wordpress/element";
import { Button, Icon } from "@wordpress/components";
import { colors } from "../../../js/InspectorControlsHelper";

function useDragHandle(attributes, setAttributes) {
    const { postStructure } = attributes;

    //Move the dragged row to the spot of the row it is hovering
    function moveInDragOrder(toKey) {
        if (draggedKey === null || draggedKey === toKey) {
            return;
        }

        //Find where the dragged row and the hovered row are in the list
        const newOrder = [...dragOrder];
        const fromIndex = newOrder.indexOf(draggedKey);
        const toIndex = newOrder.indexOf(toKey);

        //Take the dragged row out, and put it back in at the hovered row's spot
        newOrder.splice(fromIndex, 1);
        newOrder.splice(toIndex, 0, draggedKey);

        setDragOrder(newOrder);
    }

    //Save the live order as the new positions when the drag ends
    function saveDragOrder() {
        //Give every item a new position from 1 and up, in the new order
        const newStructure = structuredClone(postStructure);
        for (let i = 0; i < dragOrder.length; i++) {
            newStructure[dragOrder[i]].position = i + 1;
        }

        setAttributes({ postStructure: newStructure });

        //Reset the drag state
        setDraggedKey(null);
        setDragOrder(null);
    }

    //The key of the row being dragged, and the live order of the rows while dragging
    const [draggedKey, setDraggedKey] = useState(null);
    const [dragOrder, setDragOrder] = useState(null);

    //Make a list of the keys sorted by position
    const sortedKeys = Object.keys(postStructure);
    sortedKeys.sort(
        (a, b) => postStructure[a].position - postStructure[b].position,
    );

    //Build one row fore each part of the post structure
    const HTMLpostStructure = [];
    const keysToShow = dragOrder === null ? sortedKeys : dragOrder;
    for (const key of keysToShow) {
        const structure = postStructure[key];

        HTMLpostStructure.push(
            <div
                key={key}
                draggable="true"
                onDragStart={(e) => {
                    //Firefox & Safari needs setData set, or the drag won't start
                    e.dataTransfer.setData("text/plain", key);
                    //Delay visibility so browsers still have the dragged part follow
                    setTimeout(() => setDraggedKey(key), 0);
                    setDragOrder(sortedKeys);
                }}
                onDragEnter={() => moveInDragOrder(key)}
                onDragOver={(e) => e.preventDefault()}
                onDragEnd={() => saveDragOrder()}
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "4px 16px 4px 8px",
                    borderRadius: "4px",
                    border: `1px solid ${ colors.borderGray }`,
                    opacity: structure.visible ? "1" : "0.5",
                    visibility: draggedKey === key ? "hidden" : "visible",
                    cursor: draggedKey === key ? "grabbing" : "grab",
                }}
            >
                <Icon icon={dragHandle} size={16} />
                <Icon icon={structure.icon} size={16} />
                <span style={{ flexGrow: 1 }}>
                    {structure.nameInEditor}
                </span>

                {structure.link !== "allways" && (
                    <Button
                        style={{
                            height: "fit-content",
                            minWidth: "fit-content",
                            padding: "0",
                        }}
                        icon={structure.link ? "admin-links" : "editor-unlink"}
                        label="Link to post"
                        iconSize={16}
                        onClick={() => {
                            const newLink = structuredClone(postStructure);
                            newLink[key].link = ! postStructure[key].link;
                            setAttributes({ postStructure: newLink });
                        }}
                    />
                )}

                <Button
                    style={{
                        height: "fit-content",
                        minWidth: "fit-content",
                        padding: "0",
                    }}
                    icon={structure.visible ? "visibility" : "hidden"}
                    label="Show / hide"
                    iconSize={16}
                    onClick={() => {
                        const newVisible = structuredClone(postStructure);
                        newVisible[key].visible =
							! postStructure[key].visible;
                        setAttributes({ postStructure: newVisible });
                    }}
                />
            </div>,
        );
    }

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
            }}
        >
            { HTMLpostStructure }
        </div>
    );
}

export { useDragHandle };
