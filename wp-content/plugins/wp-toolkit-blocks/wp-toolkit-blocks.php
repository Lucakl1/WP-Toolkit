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
 * Adds a block's CSS to the page and returns a class for it.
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


//Menu Points
function wpt_register_custom_menus() {
    add_menu_page(
        "WP-toolkit-plugin",         // Page <title>
        "WP-toolkit",                // Menu text shown on sidebar
        "manage_options",            // Capability
        "wpt-settings",              // Unique parent slug
        "wpt_render_function",       // Callback function
        "dashicons-admin-generic",   // Dashicon icon
        100                          // Position
    );

    add_submenu_page(
        "wpt-settings",                 // Parent slug (matches add_menu_page slug)
        "Server info",                  // 2. Browser tab / page <title>
        "Server info",                  // 3. Submenu label in sidebar
        "manage_options",               // 4. Capability
        "wpt-info-settings",            // 5. Submenu slug
        "wpt_render_settings"           // 6. Callback function
    );
}
add_action( "admin_menu", "wpt_register_custom_menus" );

function wpt_render_function() {
    if ( ! current_user_can("manage_options")) {
        return;
    }
    ?>
    <div class="wrap">
        <h1><?php echo esc_html(get_admin_page_title()); ?></h1>
        <?php 
            $path = __DIR__ . "/build/blocks/";
            if (!file_exists($path)) { ?> 
                <div>
                    <h2>No blocks found</h2>
                    <p>Try and build the blocks useing "npm run build" </p>
                </div> 
                <?php 
                return;
            }
        ?>

        <div>
            <h2>Detected blocks</h2>
            <?php
                $listOfBlocks = array_diff(scandir($path), array("..", "."));
                forEach ($listOfBlocks as $block) :
                    $metadata = wp_json_file_decode($path . $block . "/block.json", array("associative" => true));
                    $version = $metadata["version"] ?? "1.0.0";
                    $icon = $metadata["icon"] ?? "block-default";
                    ?>
                    <p>
                        <?php
                        if (str_starts_with(trim($icon), "<svg" )) {
                            echo $icon;
                        } else { ?>
                            <span class="dashicons dashicons-<?= $icon ?>"></span>
                        <?php }
                        ?>
                        <strong><?= $block; ?> </strong> - v<?= $version ?>
                    </p>
                <?php endforeach; 
            ?>
        </div>
    </div>
    <?php
}

function wpt_render_settings() {
    if ( ! current_user_can('manage_options')) {
        return;
    }
    ?>
    <div class="wrap">
        <h1><?php echo esc_html(get_admin_page_title()); ?></h1>
        <div>
            <?php
                global $wpdb;
                $database_version_string = $wpdb->get_var("SELECT VERSION()");
                $php_version_string = phpversion();
                $wp_version = wp_get_wp_version();
                $os_version = php_uname();
            ?>

            <p><strong>WordPress version:</strong> <?= $wp_version ?></p>
            <p><strong>PHP version:</strong> <?= $php_version_string; ?></p>
            <p><strong>Database version:</strong> <?= $database_version_string; ?></p>
            <p><strong>OS version:</strong> <?= $os_version; ?></p>
        </div>
    </div>
    <?php
}