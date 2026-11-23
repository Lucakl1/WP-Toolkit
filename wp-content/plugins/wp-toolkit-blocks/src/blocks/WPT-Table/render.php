<?php
if ( ! defined( "ABSPATH" ) ) {
	exit; // Exit if accessed directly.
}

$attributes = $attributes ?? [];
$css = $attributes["generatedCSS"] ?? "";
$rows = max(0, (int) ($attributes["rows"] ?? 0));
$columns = max(0, (int) ($attributes["columns"] ?? 0));
$headerRow = $attributes["headerRow"] ?? true;
$cells = $attributes["cells"] ?? [];

if ($rows === 0 || $columns === 0) {
    return;
}

$class = "";
if (!empty($css) && function_exists("wpt_inline_block_css")) {
    $class = wpt_inline_block_css($css);
}

$block_props = get_block_wrapper_attributes([
    "class" => $class,
    "id" => "",
]);

?>
<table <?= $block_props ?>>
    <?php if ($headerRow) : ?>
        <thead>
            <tr>
                <?php for ($column = 0; $column < $columns; $column++) : ?>
                    <th><?= esc_html($cells[$column][0] ?? "") ?></th>
                <?php endfor; ?>
            </tr>
        </thead>
    <?php endif; ?>
    <tbody>
        <?php // The header row counts as one of the rows, so the body starts at row 2 when it is shown ?>
        <?php for ($row = $headerRow ? 1 : 0; $row < $rows; $row++) : ?>
            <tr>
                <?php for ($column = 0; $column < $columns; $column++) : ?>
                    <td><?= esc_html($cells[$column][$row] ?? "") ?></td>
                <?php endfor; ?>
            </tr>
        <?php endfor; ?>
    </tbody>
</table>
