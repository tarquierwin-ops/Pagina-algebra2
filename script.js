// Mostrar mensaje al enviar formulario
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("contactForm");
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        alert("¡Gracias por tu mensaje!");
        form.reset();
    });
});
