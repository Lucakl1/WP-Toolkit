/* ================================
   Mobile menu - places the close cross where the burger icon is
   ================================ */

document.addEventListener("DOMContentLoaded", function () {
    // Find every burger button on the page
    const burgers = document.querySelectorAll(".wp-block-navigation__responsive-container-open");
    burgers.forEach((burger) => {
        burger.addEventListener("click", function () {
            // Find the menu that belongs to this burger
            const menu = burger.parentElement.querySelector(".wp-block-navigation__responsive-container");
            if (!menu) {
                return;
            }

            // Measure where the burger is on the screen
            const rect = burger.getBoundingClientRect();
            const right = document.documentElement.clientWidth - rect.right;

            // Save the position as CSS variables, _header.scss uses them to place the cross
            menu.style.setProperty("--wpt-menu-close-top", rect.top + "px");
            menu.style.setProperty("--wpt-menu-close-right", right + "px");
        });
    });
});
