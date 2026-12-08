
document.addEventListener("DOMContentLoaded", function () {

    console.log("CozyCraft & SweetSlice homepage loaded!");

    const storeLinks = document.querySelectorAll(
        ".store-content a"
    );

    storeLinks.forEach(link => {

        link.addEventListener("click", function () {

            console.log("Opening store:", link.textContent.trim());

        });

    });

});
