<?php
/**
 * Title: WPT Simple footer
 * Slug: wp-toolkit-theme/simple-footer
 * Categories: footer, wp-toolkit
 * Block Types: core/template-part/footer
 */
?>
<!-- wp:group {"metadata":{"name":"Footer"},"className":"footer","backgroundColor":"Theme-color3","layout":{"type":"flex","orientation":"vertical","justifyContent":"center"}} -->
<div class="wp-block-group footer has-theme-color-3-background-color has-background"><!-- wp:group {"metadata":{"name":"Content-width (Section)"},"style":{"spacing":{"blockGap":"var:preset|spacing|60"},"elements":{"link":{"color":{"text":"var:preset|color|background-color"}}}},"textColor":"background-color","layout":{"type":"flex","orientation":"vertical","justifyContent":"center"}} -->
<div class="wp-block-group has-background-color-color has-text-color has-link-color"><!-- wp:site-logo /-->

<!-- wp:navigation {"overlayMenu":"never"} /-->

<!-- wp:paragraph -->
<p>Address and contact</p>
<!-- /wp:paragraph -->

<!-- wp:separator {"className":"is-style-wide"} -->
<hr class="wp-block-separator has-alpha-channel-opacity is-style-wide"/>
<!-- /wp:separator -->

<!-- wp:group {"style":{"spacing":{"blockGap":"var:preset|spacing|0"}},"layout":{"type":"flex","flexWrap":"nowrap"}} -->
<div class="wp-block-group"><!-- wp:html {"metadata":{"name":"Copyright"}} -->
&#169;
<!-- /wp:html -->

<!-- wp:paragraph -->
<p>All Rights Reserved <?php echo date( 'Y' ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group --></div>
<!-- /wp:group --></div>
<!-- /wp:group -->