<?php
if ( ! defined( "ABSPATH" ) ) {
	exit; // Exit if accessed directly.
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
                $wp_version = wp_get_wp_version();
                $php_version_string = phpversion();
                $database_version_string = $wpdb->get_var("SELECT VERSION()");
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