<?php
if ( ! defined( "ABSPATH" ) ) {
	exit; // Exit if accessed directly.
}
/**
 * PHP file to use when rendering the block type on the server to show on the front end.
 *
 * The following variables are exposed to the file:
 *     $attributes (array): The block attributes.
 *     $content (string): The block default content.
 *     $block (WP_Block): The block instance.
 *
 * @see https://github.com/WordPress/gutenberg/blob/trunk/docs/reference-guides/block-api/block-metadata.md#render
 */

$attributes = $attributes ?? [];
$css = $attributes["generatedCSS"] ?? "";
$tekst = $attributes["paragraph"] ?? "";

$class = "";
if (!empty($css) && function_exists("wpt_inline_block_css")) {
    $class = wpt_inline_block_css($css);
}

$block_props = get_block_wrapper_attributes([
    "class" => $class,
    "id" => "",
]);

?>
<p <?= $block_props ?>>
    <?php echo esc_html($tekst); ?>
</p>
