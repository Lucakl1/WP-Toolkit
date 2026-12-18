<?php

add_action( "after_setup_theme", function () {
    add_theme_support("post-thumbnails");
    add_theme_support("title-tag");
    add_theme_support("editor-styles");
    add_editor_style("assets/css/editor-main.css");
    add_theme_support("responsive-embeds");
});

// Own pattern category, so all the theme's patterns are grouped together
add_action("init", function () {
    register_block_pattern_category("wp-toolkit", ["label" => "WP Toolkit"]);
});

// Only load CSS for core blocks that are actually used on the page
add_filter( "should_load_separate_core_block_assets", "__return_true" );

add_filter( "render_block", function ($block_content) {
    return str_replace("%%THEME_URI%%", get_template_directory_uri(), $block_content);
});

// Erstat %%THEME_URI%% i template-filer ved indlæsning fra disk.
// Dækker både frontend (render_block) og block-editor (get_block_template*).
add_filter( "get_block_template", function ($block_template) {
    if ($block_template && isset($block_template->content)) {
        $block_template->content = str_replace( "%%THEME_URI%%", get_template_directory_uri(), $block_template->content );
    }
    return $block_template;
});

// Remove the Post Content block's wrapper div, so the content sits directly in main
add_filter("render_block_core/post-content", function ($block_content) {
    $start = strpos($block_content, ">") + 1;
    $end = strrpos($block_content, "</div>");

    if ($end === false) {
        return $block_content;
    }

    return substr($block_content, $start, $end - $start);
});

// Theme templates
add_filter("get_block_templates", function ($block_templates) {
    $theme_uri = get_template_directory_uri();
    foreach ($block_templates as $template) {
        if (isset($template->content)) {
            $template->content = str_replace( "%%THEME_URI%%", $theme_uri, $template->content );
        }
    }
    return $block_templates;
});

// Theme script and styles
add_action("enqueue_block_assets", function () {
    $ver = wp_get_theme()->get("Version");

    //css
    wp_enqueue_style("wp-toolkit-main-css", get_template_directory_uri() . "/assets/css/main.css", [], $ver);
    //js
    wp_enqueue_script_module("wp-toolkit-main-js", get_template_directory_uri() . "/assets/js/main.js", [], $ver);
} );

// Remove WordPress's default presets (colors, gradients, font sizes, aspect ratios...)
// so their CSS variables aren't printed. The theme's own presets are kept.
add_filter("wp_theme_json_data_default", function ($theme_json) {
    $data = $theme_json->get_data();

    unset($data["settings"]["color"]["palette"]);
    unset($data["settings"]["color"]["gradients"]);
    unset($data["settings"]["color"]["duotone"]);
    unset($data["settings"]["typography"]["fontSizes"]);
    unset($data["settings"]["dimensions"]["aspectRatios"]);
    unset($data["settings"]["shadow"]["presets"]);

    return new WP_Theme_JSON_Data($data, "default");
});