// Sets the answer's height to match whether the item is open or closed
function updateHeight(item) {
    const answer = item.querySelector(".faq-answer");
    if (item.classList.contains("open")) {
        answer.style.maxHeight = answer.scrollHeight + "px";
    } else {
        answer.style.maxHeight = "0px";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-accordion-mode]").forEach((el) => {
        switch (el.dataset.accordionMode) {
            case "multiAccordion":
                el.querySelectorAll(".faq-item").forEach((question) => {
                    // Give items that start open (set in php) their height
                    updateHeight(question);

                    question.addEventListener("click", () => {
                        question.classList.toggle("open");
                        updateHeight(question);
                    });
                });
                break;

            case "soloAccordion":
                el.querySelectorAll(".faq-item").forEach((question) => {
                    // Give items that start open (set in php) their height
                    updateHeight(question);

                    question.addEventListener("click", () => {
                        el.querySelectorAll(".faq-item.open").forEach((openItem) => {
                            if (openItem !== question) {
                                openItem.classList.remove("open");
                                updateHeight(openItem);
                            }
                        });
                        question.classList.toggle("open");
                        updateHeight(question);
                    });
                });
                break;

            case "flatList":
            //flat lists gets set in php
                break;
        }
    });
});
