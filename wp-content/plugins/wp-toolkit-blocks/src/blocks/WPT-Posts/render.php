<?php
$attributes = $attributes ?? [];
$current_page = 1;
$uniq_post_key = wp_unique_id("wpt-post-");
$behaviors = $attributes["behaviors"] ?? [];

$css = $attributes["generatedCSS"] ?? "";
$class = "";
if (!empty($css) && function_exists("wpt_inline_block_css")) {
    $class = wpt_inline_block_css($css);
}

$block_props = get_block_wrapper_attributes([
    "class" => $class,
    "id" => "",
]);

$query_args = [
    "posts_per_page"      => (int) ($behaviors["totalPosts"] ?? 3),
    "post_status"         => "publish",
    "ignore_sticky_posts" => true,
    "orderby" => "date",
    "order" => "DESC",
];

$query = new WP_Query($query_args);

if (!$query->have_posts()) {
    return "error";
}

?>
<div <?= $block_props; ?>>
    <?php
    if ( $query->have_posts() ) : ?>
        <div class="posts">
            <?php while ( $query->have_posts() ) : $query->the_post();
                $post_ID = get_the_ID();
            ?>
                <article class="wpt-post-item-<?= $post_ID ?>">
                    <?php // ----- Image ----- ?>
                    <?php if (has_post_thumbnail()): ?>
                        <picture class="wpt-post-img">
                            <?php
                                // Strip the width/height attributes WordPress adds automatically
                                echo preg_replace('/\s(width|height)="[^"]*"/', "", get_the_post_thumbnail($post_ID, "medium_large", [
                                    "loading" => "lazy",
                                    "alt" => get_the_title($post_ID),
                                    "title" => get_the_title($post_ID),
                                ]));
                            ?>
                        </picture>
                    <?php endif; ?>

                    <?php // ----- Title ----- ?>
                    <h2 class="wpt-post-title">
                        <?php
                            echo the_title();
                        ?>
                    </h2>

                    <?php // ----- Excerpt ----- ?>
                    <p class="cphd-blog-viewer-excerpt"><?php
                        echo has_excerpt($post_ID) ? get_the_excerpt($post_ID) : get_the_content(null, false, $post_ID);
                    ?></p>

                </article>
            <?php endwhile; ?>
        </div>
    <?php
    endif;
    ?>
</div>