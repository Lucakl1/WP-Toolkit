<?php
if ( ! defined( "ABSPATH" ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Saves the block settings server side, so the frontend only gets a key and can"t change them.
 * The key is a hash of the settings, so the same block always gets the same key
 * and the transient is only written the first time.
 *
 * @param array $attributes The block attributes
 * @return string The key the frontend sends back to fetch another page
 */
function wpt_post_store_settings(array $attributes): string
{
    unset($attributes["generatedCSS"]); // not needed to fetch posts
    unset($attributes["responsiveStyles"]); // not needed to fetch posts
    unset($attributes["breakPoints"]); // not needed to fetch posts
    $key = md5(wp_json_encode($attributes));

    if (get_transient("wpt_post_$key") === false) {
        set_transient("wpt_post_$key", $attributes, MONTH_IN_SECONDS);
    }
    return $key;
}

/**
 * Gets the block settings saved by wpt_post_store_settings()
 *
 * @param string $key The key from the frontend
 * @return array|null Null if the key is unknown or expired
 */
function wpt_post_get_settings(string $key): ?array
{
    $settings = get_transient("wpt_post_$key");
    return is_array($settings) ? $settings : null;
}

/**
 * Build the pagination, keeping the first page, the last page and the pages
 * around the current one, with "..." in the gaps. E.g. 1 ... 5 6 7 ... 12
 *
 * @param int    $current_page          The current page
 * @param int    $max_pages             The total number of pages
 * @param string $page_key              The query arg the page number is set on, e.g. "wpt-post-1"
 * @param string $paginationNextText    (Optional) Pagination text fore Next page (Standard = "Next")
 * @param string $paginationPrevText    (Optional) Pagination text fore prev page (Standard = "Prev")
 *
 * @return string The <li> elements for the pages
 */
function wpt_get_pagination(int $current_page, int $max_pages, string $page_key, string $paginationNextText = "Next", string $paginationPrevText = "Prev") : string {
    $last_shown = 0;

    ob_start(); ?>
    <nav class="wpt-pagination" aria-label="Pagination">
        <ul>
            <?php //Prev option
            if ($current_page > 1) : ?>
                <li class="prev"><a href="<?= esc_url(add_query_arg($page_key, $current_page - 1)) ?>" aria-label="<?= esc_html($paginationPrevText) ?>"><?= esc_html($paginationPrevText) ?></a></li>
            <?php endif; ?>

            <?php //Middle lists
            for ($page = 1; $page <= $max_pages; $page++) :
                if ($page > 1 && $page < $max_pages && abs($page - $current_page) > 1) {
                    continue;
                }
                if ($page - $last_shown > 1) : ?>
                    <li class="dots"><span>...</span></li>
                <?php endif;

                $page_link = esc_url(add_query_arg($page_key, $page));
                if ($page == $current_page) : ?>
                    <li class="num active"><a href="<?= $page_link ?>" aria-current="page"><?= $page ?></a></li>
                <?php else : ?>
                    <li class="num"><a href="<?= $page_link ?>"><?= $page ?></a></li>
                <?php endif;

                $last_shown = $page;
            endfor; ?>

            <?php //Next option
            if ($current_page < $max_pages) : ?>
                <li class="next"><a href="<?= esc_url(add_query_arg($page_key, $current_page + 1)) ?>" aria-label="<?= esc_html($paginationNextText) ?>"><?= esc_html($paginationNextText) ?></a></li>
            <?php endif; ?>
        </ul>
    </nav>
    <?php
    return ob_get_clean();
}

/**
 * Builds the searchbar
 *
 * @param string   $uniq_post_key   The current page
 * @param string   $value           A string preset as the search value
 *
 * @return string A form with with a search input and button
 */
function wpt_searchbar(string $uniq_post_key, string $value) : string {
    $searchIcon = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><path d='M25.97 12.99c-.04 2.91-.87 5.47-2.5 7.68l7.93 7.87c.79.79.79 2.08 0 2.87s-2.08.79-2.87 0l-7.87-7.93c-5.71 4.28-13.81 3.11-18.09-2.61C.87 18.6-.03 15.83 0 12.99 0 5.81 5.81 0 12.99 0s12.99 5.81 12.99 12.99m-12.99 8.99c4.97 0 8.99-4.03 8.99-8.99S17.95 4 12.99 4 4 8.02 4 12.99s4.03 8.99 8.99 8.99'/></svg>";

    ob_start(); ?>
    <form class="wpt-search" role="search">
        <input placeholder="Search" name="<?= $uniq_post_key ?>-search" id="<?= $uniq_post_key ?>-search" type="search" class="search-input" value="<?= esc_attr($value) ?>">
        <button class="submit-button" type="submit" aria-label="Search"><?= $searchIcon ?></button>
    </form>
    <?php 
    return ob_get_clean();
}

/**
 * Returns the post thumbnail inside a picture tag, without width/height attributes
 *
 * @param int  $post_ID The post id
 * @param bool $lazy    (Optional) Lazy load the image, false fore the first image so it loads right away (Standard = true)
 * @return string Empty if the post has no thumbnail
 */
function wpt_post_image(int $post_ID, bool $lazy = true) : string {
    ob_start();
    if (has_post_thumbnail($post_ID)): ?>
        <picture class="post-img wp-block-image"> <?=
            // Strip the width/height attributes WordPress adds automatically
            preg_replace('/\s(width|height)="[^"]*"/', "", get_the_post_thumbnail($post_ID, "medium_large", [
                "loading" => $lazy ? "lazy" : "eager",
                "alt" => get_the_title($post_ID),
                "title" => get_the_title($post_ID),
            ])); ?>
        </picture>
    <?php endif; 
    return ob_get_clean();
}

/**
 * Returns the post title in a heading tag
 *
 * @param int    $post_ID    The post id
 * @param string $header_tag h1 - h6, falls back to h3 if not valid
 * @return string
 */
function wpt_post_header(int $post_ID, string $header_tag) : string {
    // Only allow real heading tags, fall back to h3
    $allowed_tags = ["h1", "h2", "h3", "h4", "h5", "h6"];
    if (!in_array($header_tag, $allowed_tags)) {
        $header_tag = "h3";
    }

    $title = esc_html(get_the_title($post_ID));
    return "<$header_tag class='post_header wp-block-heading'>$title</$header_tag>";
}

/**
 * Returns the display name of the post author
 *
 * @param int $post_ID The post id
 * @return string
 */
function wpt_post_author(int $post_ID) : string {
    $author_ID = get_post_field("post_author", $post_ID);
    $author = esc_html(get_the_author_meta("display_name", $author_ID));

    return "<span class='post_author'>$author</span>";
}

/**
 * Returns date matching the pattern and mode
 * Find date format here: https://www.php.net/manual/en/function.date.php
 *
 * @param int       $post_ID              The post id
 * @param string    $format               The php date pattern, e.g. "j. F Y"
 * @param string    $date_mode            edited | created
 * @param string    $date_prefix_created  (Optional) Prefix fore the created date (Standard = "")
 * @param string    $date_prefix_edited   (Optional) Prefix fore the last edited date (Standard = "")
 * @return string
 */
function wpt_post_date(int $post_ID, string $format, string $date_mode, string $date_prefix_created = "", string $date_prefix_edited = "") : string {
    $date = $date_mode === "edited" ? $date_prefix_edited . get_the_modified_date($format, $post_ID) : $date_prefix_created . get_the_date($format, $post_ID);
    $date = esc_html($date);

    return "<span class='post_date'>$date</span>";
}

/**
 * Returns the post categories, each in its own span, inside one wrapper span
 * Also ignores the "featured" category
 *
 * @param int $post_ID                  The post id
 * @param int $max_amount_of_categories Stop after this many categories
 * @param bool $show_uncategorized      (Optional) Ignores the "Uncategorized" category (Standard = false)
 * @return string
 */
function wpt_post_categories(int $post_ID, int $max_amount_of_categories, bool $show_uncategorized = false) : string {
    $categories = get_the_category($post_ID);
    $shown = 0;

    $html = "<span class='post_category'>";
    for ($i = 0; $i < count($categories); $i++) {
        // Stop when the max is reached
        if ($shown >= $max_amount_of_categories) break;

        // Skip the featured category
        if ($categories[$i]->slug === "featured") continue;

        // Skip the Uncategorized category if it is marked to be skipped
        if (!$show_uncategorized && $categories[$i]->slug === "uncategorized") continue;

        $name = esc_html($categories[$i]->name);
        $slug = esc_attr($categories[$i]->slug);
        $html .= "<span class='$slug'>$name</span>";
        $shown++;
    }
    $html .= "</span>";
    return $html;
}

/**
 * Returns the post excerpt or the start of the content, cut to an amount of words
 *
 * @param int    $post_ID         The post id
 * @param string $mode            excerpt | content | preferExcerpt
 * @param int    $amount_of_words (Optional) How many words to show (Standard = 30)
 * @return string
 */
function wpt_post_excerpt(int $post_ID, string $mode, int $amount_of_words = 30) : string {
    $text = "";
    if ($mode === "excerpt") {
        $text = get_post_field("post_excerpt", $post_ID);
    } elseif ($mode === "content") {
        $text = strip_shortcodes(get_post_field("post_content", $post_ID));
    } else {
        $excerpt = get_post_field("post_excerpt", $post_ID);
        $content = strip_shortcodes(get_post_field("post_content", $post_ID));

        $text = $excerpt === "" ? $content : $excerpt;
    }

    // Removes HTML and cuts the text to the amount of words, adds "…" if cut
    $text = esc_html(wp_trim_words($text, $amount_of_words));

    return "<p class='post_excerpt wp-block-paragraph'>$text</p>";
}

/**
 * Returns a read more link to the post, styled as a button
 *
 * @param int    $post_ID The post id
 * @param string $text    (Optional) The text shown on the button (Standard = Read more)
 * @return string
 */
function wpt_post_button(int $post_ID, string $text = "Read more") : string {
    $link = esc_url(get_permalink($post_ID));
    // The label tells screen readers which post the link goes to, e.g. "Read more: Test13"
    $label = esc_attr($text . ": " . get_the_title($post_ID));
    $text = esc_html($text);

    return "<a class='post_button wp-element-button' href='$link' aria-label='$label'>$text</a>";
}