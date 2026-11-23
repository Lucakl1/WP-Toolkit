<?php
/**
 * Plugin Name:       WP-toolkit Blocks
 * Description:       A collection of blocks
 * Version:           1.0.0
 * Requires at least: 6.7
 * Requires PHP:      8.3
 * Author:            Luca E. Klæø
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 *
 * @package CreateBlock
 */

if ( ! defined( "ABSPATH" ) ) {
	exit; // Exit if accessed directly.
}

// Register all the blocks in the plugin
function wpt_blocks_init() {
    $block_dist_dir = __DIR__ . "/build/blocks/";
    if (file_exists($block_dist_dir)) {
        
        $block_json_files = glob($block_dist_dir . "*/block.json");

        foreach ($block_json_files as $filename) {
            register_block_type(dirname($filename));
        }
    }
}
add_action("init", "wpt_blocks_init" );

// Adds a category called wpt in the editor
add_filter( "block_categories_all", function($categories) {
    array_splice( $categories, 0, 0, [
        [
            "slug"  => "wpt",
            "title" => __( "WP-toolkit", "wpt" ),
            "icon"  => null,
        ],
    ]);

    return $categories;
});

/**
 * Adds a block"s CSS to the page and returns a class for it.
 * All the CSS is collected in one style handle ("wpt-blocks-css"), which WordPress prints as
 * <style id="wpt-blocks-css-inline-css">. Blocks with identical CSS share the same class.
 *
 * @param string $css Raw CSS, e.g. "color:red;@media(max-width:768px){color:blue;}"
 * @return string The generated CSS class name (e.g. "wpt-1"), or "" if there was no CSS
 */
function wpt_inline_block_css(string $css = ""): string {
    static $collectedClass = [];
    $css = trim(wp_strip_all_tags($css));

    if (empty($css)) {
        return "";
    }

    $key = md5($css);
    if (isset($collectedClass[$key])) {
        return $collectedClass[$key];
    }

    $class = wp_unique_id("wpt-");
    $collectedClass[$key] = $class;

    // A style handle without a file
    if (!wp_style_is("wpt-blocks-css", "registered")) {
        wp_register_style("wpt-blocks-css", false, [], null);
    }
    wp_add_inline_style("wpt-blocks-css", ".$class{" . $css . "}");
    wp_enqueue_style("wpt-blocks-css");

    return $class;
}

// Endpoint fore wpt-posts
add_action("rest_api_init", function () {
    register_rest_route("wpt/v1", "/wpt-posts", [
        "methods"             => "POST",
        "permission_callback" => "__return_true", // public, it only returns published posts
        "args" => [
            "page"     => ["type" => "integer", "default" => 1, "minimum" => 1],
            "search"   => ["type" => "string", "default" => ""],
            "key"      => ["type" => "string", "required" => true, "pattern" => "^wpt-post-[0-9]+$"],
            "settings" => ["type" => "string", "required" => true, "pattern" => "^[a-f0-9]{32}$"],
        ],
        "callback" => function (WP_REST_Request $request) {
            $dir = __DIR__ . "/build/blocks/wpt-posts/php/";
            require_once $dir . "query.php";
            require_once $dir . "helpers.php";

            // The settings are looked up server side, so the browser can only choose the page
            $attributes = wpt_post_get_settings($request["settings"]);
            if ($attributes === null) {
                return new WP_Error("wpt_settings_not_found", "Settings not found or expired", ["status" => 404]);
            }

            return [
                "html" => wpt_post_inner(
                    $attributes,
                    (int) $request["page"],
                    sanitize_key($request["key"]),
                    sanitize_text_field(wp_unslash($request["search"]))
                ),
            ];
        },
    ]);
});

// Menu Points
include_once __DIR__ . "/menu.php";