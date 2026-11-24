import { useState, useRef } from "@wordpress/element";
import { ToolbarGroup, ToolbarButton, Popover } from "@wordpress/components";
import { BlockControls } from "@wordpress/block-editor";

/**
 *
 * @param {Function} squaresButtons - The function the other helper have added
 * @return {JSX} JSX navbar
 */
function useToolbar(squaresButtons) {
    // Whether the grid window in the toolbar is open
    const [gridOpen, setGridOpen] = useState(false);

    // The toolbar button, so the window knows where to show up
    const [gridAnchor, setGridAnchor] = useState(null);

    // The timer that closes the window a little after the mouse leaves
    const closeTimer = useRef(null);

    function openGrid() {
        clearTimeout(closeTimer.current);
        setGridOpen(true);
    }
    function closeGridSoon() {
        clearTimeout(closeTimer.current);
        closeTimer.current = setTimeout(() => setGridOpen(false), 200);
    }

    return (
        <BlockControls>
            <ToolbarGroup>
                <ToolbarButton
                    ref={setGridAnchor}
                    icon="grid-view"
                    label="Table size"
                    isPressed={gridOpen}
                    onClick={openGrid}
                    onMouseEnter={openGrid}
                    onMouseLeave={closeGridSoon}
                />
                { gridOpen && (
                    <Popover
                        anchor={gridAnchor}
                        placement="bottom-start"
                        onClose={() => setGridOpen(false)}
                    >
                        <div
                            style={{ padding: "1rem" }}
                            onMouseEnter={openGrid}
                            onMouseLeave={closeGridSoon}
                        >
                            { squaresButtons(false) }
                        </div>
                    </Popover>
                ) }
            </ToolbarGroup>
        </BlockControls>
    );
}

export { useToolbar };
