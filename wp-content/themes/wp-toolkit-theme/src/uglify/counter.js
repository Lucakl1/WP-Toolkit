document.addEventListener("DOMContentLoaded", function() {
    document.querySelectorAll(".counter-section h1, .counter-section h2, .counter-section h3, .counter-section h4").forEach((heading) => {
        const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
        const textNodes = [];
        const n = walker.nextNode();
        while (n) {
            textNodes.push(n);
        }

        textNodes.forEach((textNode) => {
            const text = textNode.textContent;
            const match = text.match(/(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?)/);
            if (!match) {
                return;
            }

            const raw = match[1];
            const normalized = raw.replace(/\./g, "").replace(",", ".");
            const target = parseFloat(normalized);
            if (!target) {
                return;
            }

            const isDecimal = raw.includes(",");
            const before = text.slice(0, match.index);
            const after = text.slice(match.index + raw.length);

            const span = document.createElement("span");
            span.className = "js-counter";
            span.dataset.target = target;
            span.dataset.decimal = isDecimal;
            span.textContent = raw;

            const frag = document.createDocumentFragment();
            if (before) {
                frag.appendChild(document.createTextNode(before));
            }
            frag.appendChild(span);
            if (after) {
                frag.appendChild(document.createTextNode(after));
            }
            textNode.parentNode.replaceChild(frag, textNode);
        });

        const spans = heading.querySelectorAll(".js-counter");
        if (!spans.length) {
            return;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) {
                    return;
                }
                observer.disconnect();
                spans.forEach((span) => {
                    const target = parseFloat(span.dataset.target);
                    const isDecimal = span.dataset.decimal === "true";
                    const duration = 1800;
                    const start = performance.now();
                    span.textContent = "0";
                    function tick(now) {
                        const p = Math.min((now - start) / duration, 1);
                        const eased = 1 - Math.pow(1 - p, 3);
                        const value = eased * target;
                        span.textContent = isDecimal
                            ? value.toFixed(1).replace(".", ",")
                            : Math.round(value).toLocaleString("da-DK");
                        if (p < 1) {
                            requestAnimationFrame(tick);
                        }
                    }
                    requestAnimationFrame(tick);
                });
            });
        }, { threshold: 0.5 });
        observer.observe(heading);
    });
});
