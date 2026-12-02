<?php
if ( ! defined( "ABSPATH" ) ) {
	exit; // Exit if accessed directly.
}
/**
 * PHP file to use when rendering the block type on the server to show on the front end.
 *
 * The following variables are exposed to the file:
 *     $attributes (array): The block attributes.
 *     $content (string): The block default content.
 *     $block (WP_Block): The block instance.
 *
 * @see https://github.com/WordPress/gutenberg/blob/trunk/docs/reference-guides/block-api/block-metadata.md#render
 */

$attributes = $attributes ?? [];
$css = $attributes["generatedCSS"] ?? "";
$faqs = $attributes["faqs"] ?? [];
$behaviors = $attributes["behaviors"] ?? [];
$accordion_mode = $behaviors["accordionModeOptions"] ?? "multiAccordion";
$open_mode = $behaviors["openMode"] ?? "allClosed";
$heading_type = $behaviors["headingType"] ?? "h2";

// Build the FAQ structured data (JSON-LD) from the questions
$faq_schema = [
    "@context"   => "https://schema.org",
    "@type"      => "FAQPage",
    "mainEntity" => [],
];
foreach ($faqs as $faq) {
    $faq_schema["mainEntity"][] = [
        "@type"          => "Question",
        "name"           => $faq["question"] ?? "",
        "acceptedAnswer" => [
            "@type" => "Answer",
            "text"  => $faq["answer"] ?? "",
        ],
    ];
}

$class = "";
if (!empty($css) && function_exists("wpt_inline_block_css")) {
    $class = wpt_inline_block_css($css);
}

$block_props = get_block_wrapper_attributes([
    "class" => $class,
    "id" => "",
    "data-accordion-mode" => $accordion_mode,
]);

?>
<div <?= $block_props ?>>
    <script type="application/ld+json">
        <?php echo wp_json_encode($faq_schema); ?>
    </script>
    <?php foreach ($faqs as $index => $faq):
        $isOpen = false;

        if ($accordion_mode === "flatList") {
            $isOpen = true;
        }
        else {
            switch ($open_mode) {
                case "allOpen":
                    $isOpen = true;
                    break;
                case "firstOpen":
                    if ($index == 0) {
                        $isOpen = true;
                    }
                    break;
            }
        }
        ?>
        <div class="faq-item<?= $isOpen ? " open" : ""; ?>">
            <?= "<$heading_type class='faq-question'>" . $faq["question"] . "</$heading_type>" ?>
            <div class="faq-answer">
                <p class="faq-answer-text"><?= $faq["answer"]; ?></p>
            </div>
        </div>
    <?php endforeach; ?>
</div>
