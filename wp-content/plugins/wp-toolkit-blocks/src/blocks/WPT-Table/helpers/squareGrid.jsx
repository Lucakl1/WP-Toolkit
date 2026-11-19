
import { useState } from "@wordpress/element";
import { colors } from "../../../js/InspectorControlsHelper";

/**
 * Gives a function that draws the clickable grid of squares used to pick the table size.
 *
 * @param {Object}   attributes    - The block attributes, uses rows and columns
 * @param {Function} setAttributes - The block's setAttributes, called when a square is clicked
 * @return {Object} { squaresButtons }
 */
function useSquaresButtons(attributes, setAttributes){
    const [hovered, setHovered] = useState(null);
    const { rows, columns } = attributes;

    function squaresButtons(addAllSquears = true) {
        //The max showable grid
        let maxRows = 10;
        let maxColumns = 10;

        const minRowsShown = 4;
        const minColumnsShown = 4;

        if (!addAllSquears) {
            maxRows = Math.min(Math.max(hovered?.rows ?? 0, rows, minRowsShown) + 1, maxRows);
            maxColumns = Math.min(Math.max(hovered?.columns ?? 0, columns, minColumnsShown) + 1, maxColumns);
        }

        const squares = [];
        for (let row = 1; row <= maxRows; row++) {
            for (let column = 1; column <= maxColumns; column++) {
                const isSelected = row <= rows && column <= columns;
                const isHoved = row <= hovered?.rows && column <= hovered?.columns;

                squares.push(
                    <button
                        key={`${row}-${column}`}
                        type="button"
                        aria-label={`${row} x ${column}`}
                        onMouseEnter={() => setHovered({ rows: row, columns: column })}
                        onMouseLeave={() => setHovered(null)}
                        onClick={() => {
                            setAttributes({ columns: column });
                            setAttributes({ rows: row });
                        }}
                        style={{ width: "100%", aspectRatio: "1/1", cursor: "pointer", padding: "1px", background: "none" }}
                    >
                        <div style={{
                            width: "100%",
                            height: "100%",
                            borderWidth: "1px",
                            borderColor: isHoved ? colors.admin : colors.borderGray,
                            background: isSelected ? colors.adminSlightTransparent : "#fff",
                        }}>

                        </div>
                    </button>,
                );
            }
        }

        const style = {
            display: "grid",
            gridTemplateColumns: `repeat(${maxColumns}, 1fr)`,
            marginBottom: !addAllSquears ? "0" : "16px",
            width: !addAllSquears ? `${maxColumns * 20}px` : "100%",
        };

        return (
            <div style={ style }>
                { squares }
            </div>
        );
    }
    return { squaresButtons };
}

export { useSquaresButtons };
