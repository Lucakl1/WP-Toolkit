# How to use wpt_post_inner()
The php function takes 4 inputs, but only $attributes is required. \
``` php
wpt_post_inner($attributes, $current_page, $page_key, $search)
```
helpers.php and error_page.php are also required, since they have functions and a template \
that are used in the function

## $attributes
(required) \
A collection of every setting/behavior you want the query to have \
It should be written as an associative array like this $attributes["behaviors"][(setting)] = value \
You can see the options along with their standard values [below](#fore-attributes)

## $current_page
(Second argument) (Optional (gives page 1 if not set)) \
Takes the page you want to show. \
Usually this is used for the pagination \
If the page has no posts (e.g. after a search), it falls back to page 1

## $page_key
(Third argument) (Optional) \
Takes a uniq key fore that particular section, in WordPress you can use the function "wp_unique_id()" \
Used in the pagination links as a query string \
Also used in the JS, the section has an attribute called "data-page-key" set with the key

## $search
(Fourth argument) (Optional) \
Takes a text that you want the query to search fore in the posts \
Only used if "searchMode" isn't "noSearchBar"

### Fore $attributes
```jsonc
"currentPageID": 0,                         // Int: The page/post the block is on, it is left out of the results (set in render.php)
"postStructure": { ... },                   // Object: Which parts of a post to show, their order and if they link to the post (see block.json)
"behaviors": {
    "totalPosts": 3,                        // Int: Number of posts (per page if pagination is on)
    "postType": ["post"],                   // String[]: Post type slugs, empty means "post"
    "paginationMode": "noPagination",       // Enum: "noPagination", "top", "bottom", "both"
    "paginationScroll": false,              // Bool: On pagination click scroll up (used in the JS)
    "paginationNextText": "Next",           // String: Text on the next page link
    "paginationPrevText": "Prev",           // String: Text on the prev page link
    "searchMode": "noSearchBar",            // Enum: "noSearchBar", "top", "bottom", "both"
    "relevantToCurrentPage": false,         // Bool: Sort posts by how relevant they are to currentPageID (skipped when searching)
    "heading": "h3",                        // Enum: "h1" - "h6"
    "datePattern": "d M. Y",                // Date Pattern fore php: https://www.php.net/manual/en/function.date.php
    "dateMode": "edited",                   // Enum: "edited", "created"
    "datePrefixCreated": "Created at ",     // String: Text before the created date
    "datePrefixEdited": "Edited at ",       // String: Text before the edited date
    "categories": [],                       // String[]: Category slugs, empty means all
    "categoriesAmount": 2,                  // Int: Amount of categories to show on each post
    "categoriesShowUncategorized": false,   // Bool: Show the "Uncategorized" category
    "fillPostOption": "onlycategory(or)",   // Enum: "onlycategory(or)", "onlycategory(and)", "filltofullpage", "fillall"
    "excerptMode": "preferExcerpt",         // Enum: "preferExcerpt", "excerpt", "content"
    "excerptLength": 30,                    // Int: Amount of words in the excerpt
    "buttonText": "Read more",              // String: Text on the read more button
    "featuredPost": false,                  // Bool: Show the newest post with the "featured" category first
    "featuredOnlyOnPageOne": false          // Bool: Only show the featured post on page one
}
```
