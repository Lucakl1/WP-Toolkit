<?php
if ( ! defined( "ABSPATH" ) ) {
	exit; // Exit if accessed directly.
}

/**
 * Renders the posts and the pagination, used by both render.php and the REST route.
 *
 * @param   array  $attributes   The block attributes
 * @param   int    $current_page The page to show
 * @param   string $page_key     The query arg the page number is set on, e.g. "wpt-post-X", if empty value defaults to 1
 * @param   string $search       The search term fore relevance, e.g. "wpt-post-X-search", if empty value defaults to ""
 * @return  string               Empty string if there are no posts
 */
function wpt_post_inner(array $attributes, int $current_page = 1, string $page_key = "", string $search = "") :string {
    $behaviors = $attributes["behaviors"] ?? [];

    //----- Start query -----
    $query_args = [
        "post_type"           => !empty($behaviors["postType"]) ? $behaviors["postType"] : "post",
        "posts_per_page"      => (int) ($behaviors["totalPosts"] ?? 3),
        "post_status"         => "publish",
        "ignore_sticky_posts" => true,
        "orderby"             => ($behaviors["orderBy"] ?? "date"),
        "order"               => ($behaviors["order"] ?? "DESC"),
    ];

    //----- Removes current page/post -----
    $current_page_ID = (int) ($attributes["currentPageID"] ?? 0);
    if ($current_page_ID !== 0) {
        $query_args["post__not_in"] = [$current_page_ID];
    }

    //----- Pagination -----
    $pagination_mode = $behaviors["paginationMode"] ?? "noPagination";
    if ($pagination_mode !== "noPagination") {
        $query_args["paged"] = $current_page;
    }

    //----- Search -----
    $search_mode = $behaviors["searchMode"] ?? "noSearchBar";
    if ($search_mode !== "noSearchBar" && $search !== "") {
        $query_args["s"] = $search;
        $query_args["orderby"] = "relevance";
    }

    //----- Featured post -----
    // The featured post is the newest post with the "featured" category, 0 = no featured post
    // Featured gets removed when searching
    $featured_ID = 0;
    if (!empty(rest_sanitize_boolean($behaviors["featuredPost"])) && $search === "") {
        $featured_ids = (new WP_Query([
            "post_type"           => $query_args["post_type"],
            "post_status"         => "publish",
            "category_name"       => "featured",
            "post__not_in"        => $current_page_ID !== 0 ? [$current_page_ID] : [],
            "posts_per_page"      => 1,
            "ignore_sticky_posts" => true,
            "orderby"             => ($behaviors["orderBy"] ?? "date"),
            "order"               => ($behaviors["order"] ?? "DESC"),
            "fields"              => "ids",
        ]))->posts;

        if (!empty($featured_ids)) {
            $featured_ID = $featured_ids[0];
            // Leave it out of the normal posts so it isn't shown twice
            $query_args["post__not_in"][] = $featured_ID;
        }
    }

    // Only on page 1 = hide the featured post on the other pages
    $show_featured = $featured_ID !== 0;
    if (!empty(rest_sanitize_boolean($behaviors["featuredOnlyOnPageOne"])) && $current_page !== 1) {
        $show_featured = false;
    }

    //----- Categories -----
    $categories = $behaviors["categories"] ?? [];
    $fill_option = $behaviors["fillPostOption"] ?? "onlycategory(or)";

    // No categories picked = no category filter, just the newest posts
    if (!empty($categories)) {
        // Finds the posts that are in at least one of the picked categories
        $category_filter = [
            "taxonomy" => "category",
            "field"    => "slug",
            "terms"    => $categories,
            "operator" => "IN",
        ];

        if ($fill_option === "onlycategory(or)" || $fill_option === "onlycategory(and)") {
            // Only show posts from the categories, (and) = the post must be in all of them
            if ($fill_option === "onlycategory(and)") {
                $category_filter["operator"] = "AND";
            }
            $query_args["tax_query"] = [$category_filter];
        } else {
            // Fill modes: posts from the categories first, then other posts after them

            // Get the ids of all posts in the categories
            $category_args = $query_args;
            $category_args["fields"] = "ids";
            $category_args["posts_per_page"] = -1;
            $category_args["tax_query"] = [$category_filter];
            unset($category_args["paged"]);
            $category_ids = (new WP_Query($category_args))->posts;

            // Get the ids of the other posts
            $other_args = $query_args;
            $other_args["fields"] = "ids";
            $other_args["posts_per_page"] = -1;
            // Keeps the featured post (if any) left out as well
            $other_args["post__not_in"] = array_merge($category_ids, $query_args["post__not_in"] ?? []);
            unset($other_args["paged"]);

            $other_ids = [];
            if ($fill_option === "fillall") {
                // Fill all = every other post goes after the category posts
                $other_ids = (new WP_Query($other_args))->posts;
            } elseif ($fill_option === "filltofullpage") {
                // Fill min 1 page = only take enough other posts to fill the first page
                $missing = $query_args["posts_per_page"] - count($category_ids);
                if ($missing > 0) {
                    $other_args["posts_per_page"] = $missing;
                    $other_ids = (new WP_Query($other_args))->posts;
                }
            }
            // Put the category posts first, then the other posts
            $ids = array_merge($category_ids, $other_ids);
            // An empty post__in would show all posts, [0] matches nothing instead
            if (empty($ids)) {
                $ids = [0];
            }
            // The final query shows the posts in the order of the ids
            $query_args["post__in"] = $ids;
            $query_args["orderby"] = "post__in";
        }
    }

    //----- Relevant to the current page -----
    // When search isn't empty ignore relevant pages
    if (!empty($behaviors["relevantToCurrentPage"]) && $current_page_ID !== 0 && $search === "") {
        $query_args = wpt_post_sort_by_relevance($query_args, $current_page_ID, $categories);
    }

    //----- The final query request -----
    $query = new WP_Query($query_args);

    $max_pages = $query->max_num_pages;
    if ($pagination_mode !== "noPagination") {
        $pagination = wpt_get_pagination($current_page, $max_pages, $page_key, $behaviors["paginationNextText"] ?? "Next", $behaviors["paginationPrevText"] ?? "Prev");
    }

    //----- An error handler -----
    // Mostly used fore search when you are on a high number of pages and suddenly there isn't that amount of pages
    // ex: I am on page 4, then in search and now there is only 2 pages, it will get it as if it was on page 1
    // If there is no page one, send an error
    if (!$query->have_posts() && $current_page > 1) {
        return wpt_post_inner($attributes, 1, $page_key, $search);
    }
    if (!$query->have_posts() && !$show_featured) {
        return include __DIR__ . "/error_page.php";
    }

    // Sort the post parts by their position from the editor, keeps the keys
    $post_structure = $attributes["postStructure"] ?? [];
    uasort($post_structure, function ($a, $b) {
        return $a["position"] - $b["position"];
    });

    ob_start();
    // Also show the block if there only is a featured post
    if ($query->have_posts() || $show_featured) :
        if (($pagination_mode === "top" || $pagination_mode === "both") && $max_pages > 1) {
            echo $pagination;
        }
        ?>
        <div class="posts">
            <?php
            // Only the first image is loaded right away, the rest are lazy
            $lazy = false;

            // The featured post goes first
            if ($show_featured) {
                wpt_post_article($featured_ID, $post_structure, $behaviors, "wpt-featured", $lazy);
                $lazy = true;
            }
            ?>
            <?php while ( $query->have_posts() ) : $query->the_post();
                // Each post in here
                wpt_post_article(get_the_ID(), $post_structure, $behaviors, "", $lazy);
                $lazy = true;
            endwhile; ?>
        </div>
        <?php
        if(($pagination_mode === "bottom" || $pagination_mode === "both") && $max_pages > 1) {
            echo $pagination;
        }   
    endif;
    wp_reset_postdata();
    return ob_get_clean();
}

/**
 * Echoes one post as an <article>, with its parts in the order from the editor
 *
 * @param   int    $post_ID        The post id
 * @param   array  $post_structure The post parts, already sorted by position
 * @param   array  $behaviors      The block behaviors
 * @param   string $extra_class    Extra class on the article, e.g. "wpt-featured"
 * @param   bool   $lazy           (Optional) Lazy load the post image (Standard = true)
 * @return  void
 */
function wpt_post_article(int $post_ID, array $post_structure, array $behaviors, string $extra_class = "", bool $lazy = true) :void {
    $classes = trim("wpt-post-item$post_ID $extra_class");
    ?>
    <article class="<?= esc_attr($classes); ?>">
        <?php
        // Build each part of the post in the order from the editor
        foreach ($post_structure as $key => $part) {
            // Skip the parts that are hidden in the editor
            if (empty(rest_sanitize_boolean($part["visible"]))) continue;

            // Get the html fore this part
            $html = "";
            switch ($key) {
                case "image":
                    $html = wpt_post_image($post_ID, $lazy);
                    break;
                case "header":
                    $html = wpt_post_header($post_ID, $behaviors["heading"] ?? "h3");
                    break;
                case "author":
                    $html = wpt_post_author($post_ID);
                    break;
                case "date":
                    $html = wpt_post_date($post_ID, $behaviors["datePattern"] ?? "d M. Y", $behaviors["dateMode"] ?? "edited", $behaviors["datePrefixCreated"] ?? "Created at ", $behaviors["datePrefixEdited"] ?? "Edited at ");
                    break;
                case "category":
                    $html = wpt_post_categories($post_ID, (int) ($behaviors["categoriesAmount"] ?? 2), rest_sanitize_boolean($behaviors["categoriesShowUncategorized"] ?? false));
                    break;
                case "excerpt":
                    $html = wpt_post_excerpt($post_ID, $behaviors["excerptMode"] ?? "preferExcerpt", (int) ($behaviors["excerptLength"] ?? 30));
                    break;
                case "button":
                    $html = wpt_post_button($post_ID, $behaviors["buttonText"] ?? "Read more");
                    break;
            }

            // Wrap the part in a link to the post if link is on (the button is already a link)
            if ($part["link"] === true && $part["link"] !== "allways" && $html !== "") {
                $html = "<a href='" . esc_url(get_permalink($post_ID)) . "'>$html</a>";
            }

            echo $html;
        }
        ?>
    </article>
    <?php
}

/**
 * Sorts the posts by how relevant they are to the current page.
 * Points: keyword in the title = 3, keyword in the content = 1, in one of the picked categories = 2
 *
 * @param   array $query_args      The query args so far (post types, categories, fill mode...)
 * @param   int   $current_page_ID The page or post the block is on
 * @param   array $categories      The picked category slugs, can be empty
 * @return  array                  The query args, now showing the posts in order of relevance
 */
function wpt_post_sort_by_relevance(array $query_args, int $current_page_ID, array $categories) :array {
    // Get the keywords from the title and the start of the content of the current page
    $text = get_post_field("post_title", $current_page_ID) . " " . wp_trim_words(get_post_field("post_content", $current_page_ID), 50, "");
    // /[^\p{L}\p{N}]+/u = cut at one or more characters in a row that are NOT a letter (\p{L}) or a number (\p{N}),
    // so spaces and punctuation like - ! , . are removed. /u = UTF-8, so letters like æ ø å count as letters
    $words = preg_split("/[^\p{L}\p{N}]+/u", mb_strtolower($text), -1, PREG_SPLIT_NO_EMPTY);

    $keywords = [];
    foreach ($words as $word) {
        // Skip short words like "and", "the", "our"
        if (mb_strlen($word) < 4) continue;
        $keywords[] = $word;
    }
    $keywords = array_unique($keywords);
    if (empty($keywords)) return $query_args;

    // Get the posts to compare, max the 100 first so it stays fast
    $candidate_args = $query_args;
    $candidate_args["posts_per_page"] = 100;
    $candidate_args["no_found_rows"] = true;
    $candidate_args["update_post_meta_cache"] = false;
    unset($candidate_args["paged"]);
    $candidates = (new WP_Query($candidate_args))->posts;

    // Give each post points
    $scores = [];
    foreach ($candidates as $post) {
        // The page should not recommend itself
        if ($post->ID === $current_page_ID) continue;

        $title = mb_strtolower($post->post_title);
        $content = mb_strtolower(wp_strip_all_tags($post->post_content));

        $score = 0;
        foreach ($keywords as $keyword) {
            if (str_contains($title, $keyword)) $score += 3;
            if (str_contains($content, $keyword)) $score += 1;
        }

        // Bonus if the post is in one of the picked categories
        if (!empty($categories) && has_category($categories, $post)) {
            $score += 2;
        }

        $scores[$post->ID] = $score;
    }

    // Most points first, same points keep their order (newest first)
    arsort($scores);
    $ids = array_keys($scores);
    if (empty($ids)) $ids = [0];

    // The final query shows the posts in the order of the ids
    $query_args["post__in"] = $ids;
    $query_args["orderby"] = "post__in";
    return $query_args;
}