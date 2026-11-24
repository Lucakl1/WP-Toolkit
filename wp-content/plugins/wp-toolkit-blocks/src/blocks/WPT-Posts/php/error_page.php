<?php
if ( ! defined( "ABSPATH" ) ) {
	exit; // Exit if accessed directly.
}

ob_start();

//error template fore when the query can't find any posts that match
?>
<div class="Error">Sorry, we didn't find any matching posts ʕ•ᴥ•ʔ</div>
<?php

return ob_get_clean();