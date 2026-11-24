<?php
if ( ! defined( "ABSPATH" ) ) {
	exit; // Exit if accessed directly.
}

$attributes = $attributes ?? [];
$uniq_post_key = wp_unique_id("wpt-post-");

require_once __DIR__ . "/php/helpers.php";
require_once __DIR__ . "/php/query.php";

$css = $attributes["generatedCSS"] ?? "";
$class = "";
if (!empty($css) && function_exists("wpt_inline_block_css")) {
    $class = wpt_inline_block_css($css);
}

$wrapper_attributes = [
    "class" => $class,
    "id" => "",
];
$behaviors = $attributes["behaviors"] ?? [];

// The current page/post, used to leave it out of the results and fore relevant posts
// saved with the other settings so the REST route also knows it
if (is_singular()) {
    $attributes["currentPageID"] = get_queried_object_id();
}

// Only the settings key goes to the frontend, the settings themselves stay on the server
// needs this if either pagination or search has to fetch some other posts
$search_mode = $behaviors["searchMode"] ?? "noSearchBar";
$pagination_mode = $behaviors["paginationMode"] ?? "noPagination";
if ($pagination_mode !== "noPagination" || $search_mode !== "noSearchBar") {
    $wrapper_attributes["data-rest-url"] = rest_url("wpt/v1/wpt-posts");
    $wrapper_attributes["data-settings"] = wpt_post_store_settings($attributes);
    $wrapper_attributes["data-page-key"] = sanitize_text_field($uniq_post_key);

    //get_block_wrapper_attributes() drops booleans, so it has to be a string
    if (rest_sanitize_boolean($behaviors["paginationScroll"] ?? false)) {
        $wrapper_attributes["data-scroll-to-top"] = "true";
    }
}
$block_props = get_block_wrapper_attributes($wrapper_attributes);

$current_page = absint($_GET["$uniq_post_key"] ?? 1);
$curent_search = sanitize_text_field($_GET["$uniq_post_key-search"] ?? "");
$search_input_field = wpt_searchbar($uniq_post_key, $curent_search);


?>
<div <?= $block_props; ?>>
<?php if ($search_mode === "top" || $search_mode === "both") {
        echo $search_input_field;
    } ?>
    <div class="result">
        <?= wpt_post_inner($attributes, $current_page, $uniq_post_key, $curent_search); ?>
    </div>
    <?php if ($search_mode === "bottom" || $search_mode === "both") {
        echo $search_input_field;
    } ?>
</div>