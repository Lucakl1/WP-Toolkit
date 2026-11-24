document.addEventListener("DOMContentLoaded", function () {
    // Only blocks with pagination get the data-settings key from render.php
    const modules = document.querySelectorAll(".wp-block-wpt-posts[data-settings]");

    /**
     * @param {Object} module The block wrapper elm
     */
    function findAndSetSearch(module){
        module.querySelectorAll("form.wpt-search").forEach((form) => {
            const input = form.querySelector(".search-input");
            let timeout;

            function sendSearchRequest() {
                clearTimeout(timeout);

                const pageKey = module.dataset.pageKey;
                const newSearch = input.value;
                const params = new URLSearchParams(window.location.search);

                if (newSearch === "") {
                    params.delete(`${pageKey}-search`);
                } else {
                    params.set(`${pageKey}-search`, newSearch);
                }

                window.history.pushState({}, "", window.location.pathname + "?" + params);

                requestDataAndSetHTML(module);
            }

            form.addEventListener("submit", (e) => {
                e.preventDefault();
                sendSearchRequest();
            });
            input.addEventListener("input", () => {
                clearTimeout(timeout);
                timeout = setTimeout(sendSearchRequest, 1000);
            });
        });
    }

    /**
     * @param {Object} module The block wrapper elm
     */
    function findAndSetLinks(module){
        module.querySelectorAll(".wpt-pagination a").forEach((link) => {
            link.addEventListener("click", function (e) {
                e.preventDefault();

                const pageKey = module.dataset.pageKey;
                const newPage = new URL(link.href).searchParams.get(pageKey);
                const params = new URLSearchParams(window.location.search);
                params.set(pageKey, newPage);
                window.history.pushState({}, "", window.location.pathname + "?" + params);

                requestDataAndSetHTML(module);
            });
        });
    }

    /**
     * @param {Object} module The block wrapper elm
     */
    function requestDataAndSetHTML(module) {
        module.classList.add("loading");
        const pageKey = module.dataset.pageKey;
        const params = new URLSearchParams(window.location.search);
        const newPage = Number(params.get(pageKey)) || 1 ;
        const newSearch = params.get(`${pageKey}-search`) || "";

        if(module.dataset.scrollToTop) {
            module.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        fetch(module.dataset.restUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                page: newPage,
                search: newSearch,
                key: module.dataset.pageKey,
                settings: module.dataset.settings,
            }),
        }).then((response) => {
            if (!response.ok) {
                throw new Error(response.status);
            }
            return response.json();
        }).then((data) => {
            module.querySelector(".result").innerHTML = data.html;
            findAndSetLinks(module);
        })
            // e.g. the settings expired on a cached page, the url is already updated so a reload shows the right page
            .catch(() => window.location.reload())
            .finally(() => module.classList.remove("loading"));
    }

    modules.forEach((module) => {
        findAndSetLinks(module);
        findAndSetSearch(module);
    });

    window.addEventListener("popstate", () => {
        modules.forEach((module) => {
            requestDataAndSetHTML(module);
        });
    });
});
