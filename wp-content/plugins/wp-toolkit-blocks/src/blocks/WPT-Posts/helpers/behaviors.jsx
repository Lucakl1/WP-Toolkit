import { PanelBody, TextControl, SelectControl, FormTokenField, ToggleControl } from "@wordpress/components";
import { labelWithInfoBox, cleanValue } from "../../../js/InspectorControlsHelper";
import { store as coreStore } from "@wordpress/core-data";
import { useSelect } from "@wordpress/data";

function Behaviors(attributes, setAttributes) {
    const { behaviors } = attributes;

    const setBehavior = (property, value) => {
        setAttributes({ behaviors: { ...behaviors, [property]: value } });
    };

    const getBehavior = (property, defaultValue = "") => {
        const value = behaviors[property];
        if (value === undefined || value === null) {
            return defaultValue;
        }
        return value;
    };

    /* A variable that returns array like [0: {label: name, value: slug}, 1: {label: name, value: slug}...] */
    const postTypeOptions = useSelect((select) => {
        const types = select(coreStore).getPostTypes({ per_page: -1 });

        if (!types) {
            return [];
        }
        return types
            .filter((type) => type.viewable && type.slug !== "attachment")
            .map((type) => ({
                label: type.labels?.singular_name || type.name,
                value: type.slug,
            }));
    }, []);

    /* A variable that returns array like [0: {label: name, value: slug}, 1: {label: name, value: slug}...] */
    const postTypeCategories = useSelect((select) => {
        const categories = select(coreStore).getEntityRecords("taxonomy", "category", { per_page: -1 });

        if (!categories) {
            return [];
        }
        return categories.map((category) => ({
            label: category.name,
            value: category.slug,
        }));
    }, []);

    return (
        <>
            <PanelBody
                className="__settings-panel"
                title="General"
                initialOpen={false}
            >
                <TextControl
                    label={labelWithInfoBox("Total posts", "How many post's should be shown", "if pagination is selected it counts pr. page")}
                    type="number"
                    placeholder={3}
                    value={getBehavior("totalPosts")}
                    onChange={(newValue) =>
                        setBehavior("totalPosts", newValue)
                    }
                    onBlur={(input) => {
                        const val = input.target.value;
                        setBehavior("totalPosts", cleanValue(val, 3));
                    }}
                />
                {/* Saved as slugs in behaviors.postType, but shown to the user as labels */}
                <FormTokenField
                    __experimentalExpandOnFocus
                    help={false}
                    label={labelWithInfoBox("Post types", "Which post types to show posts from", "Empty means 'post'")}
                    value={postTypeOptions
                        .filter((option) => getBehavior("postType", []).includes(option.value))
                        .map((option) => option.label)}
                    suggestions={postTypeOptions.map((option) => option.label)}
                    onChange={(labels) => {
                        // turn the picked labels back into slugs before saving
                        const postTypes = postTypeOptions
                            .filter((option) => labels.includes(option.label))
                            .map((option) => option.value);
                        setBehavior("postType", postTypes);
                    }}
                />
                <SelectControl
                    label={labelWithInfoBox("Pagination", "If and where to show the pagination")}
                    value={getBehavior("paginationMode", "noPagination")}
                    onChange={(newValue) => {
                        setBehavior("paginationMode", newValue);
                    }}
                    options={[
                        { label: "No pagination", value: "noPagination" },
                        { label: "Top", value: "top" },
                        { label: "Bottom", value: "bottom" },
                        { label: "Bottom and top", value: "both" },
                    ]}
                />
                <SelectControl
                    label={labelWithInfoBox("Search bar", "If and where to show the Search bar")}
                    value={getBehavior("searchMode", "noSearchBar")}
                    onChange={(newValue) => {
                        setBehavior("searchMode", newValue);
                    }}
                    options={[
                        { label: "No search bar", value: "noSearchBar" },
                        { label: "Top", value: "top" },
                        { label: "Bottom", value: "bottom" },
                        { label: "Bottom and top", value: "both" },
                    ]}
                />
                <ToggleControl
                    label={labelWithInfoBox("Prioritize relevant posts", "Uses the title and content of the current page to find relevant posts")}
                    checked={getBehavior("relevantToCurrentPage", false)}
                    onChange={(value) =>
                        setBehavior("relevantToCurrentPage", value)
                    }
                />
                <SelectControl
                    label={labelWithInfoBox("Order by", "How the standard order how the query should be")}
                    value={getBehavior("orderby", "date")}
                    onChange={(newValue) => {
                        setBehavior("orderby", newValue);
                    }}
                    options={[
                        { label: "None", value: "none" },
                        { label: "ID", value: "ID" },
                        { label: "Author", value: "author" },
                        { label: "Title", value: "title" },
                        { label: "Slug", value: "name" },
                        { label: "Type", value: "type" },
                        { label: "Date", value: "date" },
                        { label: "Modified", value: "modified" },
                        { label: "Random", value: "rand" },
                    ]}
                />
                <SelectControl
                    label={labelWithInfoBox("Order", "ASC --> (1, 2, 3; a, b, c)", "DESC --> (3, 2, 1; c, b, a)")}
                    value={getBehavior("order", "DESC")}
                    onChange={(newValue) => {
                        setBehavior("order", newValue);
                    }}
                    options={[
                        { label: "ASC", value: "ASC" },
                        { label: "DESC", value: "DESC" },
                    ]}
                />
            </PanelBody>
            {getBehavior("paginationMode", "noPagination") !== "noPagination" && (
                <PanelBody
                    className="__settings-panel"
                    title="Pagination"
                    initialOpen={false}
                >
                    <ToggleControl
                        label={labelWithInfoBox("Scroll to top", "When clicking on pagination, scroll to top of section?")}
                        checked={getBehavior("paginationScroll", false)}
                        onChange={(value) =>
                            setBehavior("paginationScroll", value)
                        }
                    />
                    <TextControl
                        label={labelWithInfoBox("Next post", "The text to show when wanting the next page in pagination")}
                        value={getBehavior("paginationNextText", "Next")}
                        placeholder="Next"
                        onChange={(newValue) => {
                            setBehavior("paginationNextText", newValue);
                        }}
                        onBlur={(input) => {
                            const val = input.target.value;
                            setBehavior("paginationNextText", cleanValue(val, "Next"));
                        }}
                    />
                    <TextControl
                        label={labelWithInfoBox("prev post", "The text to show when wanting the prev page in pagination")}
                        value={getBehavior("paginationPrevText", "Prev")}
                        placeholder="Prev"
                        onChange={(newValue) => {
                            setBehavior("paginationPrevText", newValue);
                        }}
                        onBlur={(input) => {
                            const val = input.target.value;
                            setBehavior("paginationPrevText", cleanValue(val, "Prev"));
                        }}
                    />
                </PanelBody>
            )}
            <PanelBody
                className="__settings-panel"
                title="Header"
                initialOpen={false}
            >
                <SelectControl
                    label={labelWithInfoBox("Heading html tag", "HTML tag the heading should have, to match the structure")}
                    value={getBehavior("heading", "h3")}
                    onChange={(newValue) => {
                        setBehavior("heading", newValue);
                    }}
                    options={[
                        { label: "H1", value: "h1" },
                        { label: "H2", value: "h2" },
                        { label: "H3", value: "h3" },
                        { label: "H4", value: "h4" },
                        { label: "H5", value: "h5" },
                        { label: "H6", value: "h6" },
                    ]}
                />
            </PanelBody>
            <PanelBody
                className="__settings-panel"
                title="Date"
                initialOpen={false}
            >
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                    {/* Php patterns fore you'r convenience https://www.php.net/manual/en/function.date.php */}
                    <TextControl
                        label={labelWithInfoBox("Date pattern", "The php pattern fore date objects", "Common patterns: 'd M. Y' | 'j. n. y' | 'j F, Y'")}
                        value={getBehavior("datePattern", "d M. Y")}
                        placeholder="d M. Y"
                        onChange={(newValue) => {
                            setBehavior("datePattern", newValue);
                        }}
                        onBlur={(input) => {
                            const val = input.target.value;
                            setBehavior("datePattern", cleanValue(val, "d M. Y"));
                        }}
                    />
                    <SelectControl
                        label={labelWithInfoBox("Date mode", "Edited uses the created if it hasn't been edited", "Created only takes the created date")}
                        value={getBehavior("dateMode", "edited")}
                        onChange={(newValue) => {
                            setBehavior("dateMode", newValue);
                        }}
                        options={[
                            { label: "Edited", value: "edited" },
                            { label: "Created", value: "created" },
                        ]}
                    />
                </div>
                <TextControl
                    label={labelWithInfoBox("Created date prefix", "Prefix to the created post date", "This value won't be trimmed fore exstra spaces")}
                    value={getBehavior("datePrefixCreated", "Created at ")}
                    placeholder="Created at "
                    onChange={(newValue) => {
                        setBehavior("datePrefixCreated", newValue);
                    }}
                    onBlur={(input) => {
                        const val = input.target.value;
                        setBehavior("datePrefixCreated", val);
                    }}
                />
                <TextControl
                    label={labelWithInfoBox("Edited date prefix", "Prefix to the edited post date", "This value won't be trimmed fore exstra spaces")}
                    value={getBehavior("datePrefixEdited", "Edited at ")}
                    placeholder="Edited at "
                    onChange={(newValue) => {
                        setBehavior("datePrefixEdited", newValue);
                    }}
                    onBlur={(input) => {
                        const val = input.target.value;
                        setBehavior("datePrefixEdited", val);
                    }}
                />
            </PanelBody>
            <PanelBody
                className="__settings-panel"
                title="Categories"
                initialOpen={false}
            >
                <TextControl
                    label={labelWithInfoBox("Shown amount of categories", "How many categories to show under each post")}
                    type="number"
                    placeholder={2}
                    value={getBehavior("categoriesAmount")}
                    onChange={(newValue) =>
                        setBehavior("categoriesAmount", newValue)
                    }
                    onBlur={(input) => {
                        const val = input.target.value;
                        setBehavior("categoriesAmount", cleanValue(val, 2));
                    }}
                />
                {/* Saved as slugs in behaviors.categories, but shown to the user as labels */}
                <FormTokenField
                    __experimentalExpandOnFocus
                    help={false}
                    label={labelWithInfoBox("Categories", "Which post category to show posts from", "Empty means all, categoris will be prioritised and come first")}
                    value={postTypeCategories
                        //gets the saved slugs and maps the names mathing from variable above
                        .filter((option) => getBehavior("categories", []).includes(option.value))
                        .map((option) => option.label)}
                    suggestions={postTypeCategories.map((option) => option.label)}
                    onChange={(labels) => {
                        // turn the picked labels back into slugs before saving
                        const categories = postTypeCategories
                            .filter((option) => labels.includes(option.label))
                            .map((option) => option.value);

                        setBehavior("categories", categories);
                    }}
                />
                <SelectControl
                    label={labelWithInfoBox("Fill post page", "Fill all = puts all valid post types", "Only category (or) = atleast one category must match | Only category (and) = all category must match")}
                    value={getBehavior("fillPostOption", "fillall")}
                    onChange={(newValue) => {
                        setBehavior("fillPostOption", newValue);
                    }}
                    options={[
                        { label: "Fill all", value: "fillall" },
                        { label: "Fill min 1 page", value: "filltofullpage" },
                        { label: "Only category (or)", value: "onlycategory(or)" },
                        { label: "Only category (and)", value: "onlycategory(and)" },
                    ]}
                />
                <ToggleControl
                    label={labelWithInfoBox("Show Uncategorized", "Show the 'Uncategorized' category")}
                    checked={getBehavior("categoriesShowUncategorized", false)}
                    onChange={(value) =>
                        setBehavior("categoriesShowUncategorized", value)
                    }
                />
            </PanelBody>
            <PanelBody
                className="__settings-panel"
                title="Excerpt"
                initialOpen={false}
            >
                <SelectControl
                    label={labelWithInfoBox("Excerpt mode")}
                    value={getBehavior("excerptMode", "preferExcerpt")}
                    onChange={(newValue) => {
                        setBehavior("excerptMode", newValue);
                    }}
                    options={[
                        { label: "Prefer Excerpt", value: "preferExcerpt" },
                        { label: "Only excerpt", value: "excerpt" },
                        { label: "Only content", value: "content" },
                    ]}
                />
                <TextControl
                    label={labelWithInfoBox("Excerpt length", "lenght counted in words")}
                    type="number"
                    placeholder={30}
                    value={getBehavior("excerptLength")}
                    onChange={(newValue) =>
                        setBehavior("excerptLength", newValue)
                    }
                    onBlur={(input) => {
                        const val = input.target.value;
                        setBehavior("excerptLength", cleanValue(val, 30));
                    }}
                />
            </PanelBody>
            <PanelBody
                className="__settings-panel"
                title="Button"
                initialOpen={false}
            >
                <TextControl
                    label={labelWithInfoBox("Button text")}
                    placeholder={"Read more"}
                    value={getBehavior("buttonText")}
                    onChange={(newValue) =>
                        setBehavior("buttonText", newValue)
                    }
                    onBlur={(input) => {
                        const val = input.target.value;
                        setBehavior("buttonText", cleanValue(val, "Read more"));
                    }}
                />
            </PanelBody>
            <PanelBody
                className="__settings-panel"
                title="Featured post"
                initialOpen={false}
            >
                <ToggleControl
                    label={labelWithInfoBox("Show a featured post", "The featured post is the post with the 'featured' category", "it adds a post on top of the other posts")}
                    checked={getBehavior("featuredPost", false)}
                    onChange={(value) =>
                        setBehavior("featuredPost", value)
                    }
                />
                <ToggleControl
                    label={labelWithInfoBox("Only show on page 1", "Show only the featured post on page 1")}
                    checked={getBehavior("featuredOnlyOnPageOne", false)}
                    onChange={(value) =>
                        setBehavior("featuredOnlyOnPageOne", value)
                    }
                />
            </PanelBody>
        </>
    );
}

export { Behaviors };
