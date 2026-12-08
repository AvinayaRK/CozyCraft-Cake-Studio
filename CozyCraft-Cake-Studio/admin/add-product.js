const productForm = document.getElementById("productForm");

productForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const product = {
        store_type: document.getElementById("store_type").value,
        product_name: document.getElementById("product_name").value.trim(),
        price: Number(document.getElementById("price").value),
        description: document.getElementById("description").value.trim(),
        image_url: document.getElementById("image_url").value.trim()
    };

    const message = document.getElementById("message");

    try {

        const response = await fetch(
            "http://127.0.0.1:3000/api/admin/products",
            {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(product)
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Unable to add product");
        }

        message.textContent = "Product added successfully! 🎉";
        message.style.color = "green";

        productForm.reset();

    } catch (error) {

        message.textContent = error.message;
        message.style.color = "red";

        console.log(error);

    }

});