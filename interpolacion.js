function fmt(n) {
    return Number.isInteger(n) ? n : n.toFixed(4);
}

function interpolar(x0, y0, x1, y1, x) {
    const pasos = [];

    pasos.push(`Paso 1: Identificamos los puntos: (x₀, y₀) = (${x0}, ${y0}), (x₁, y₁) = (${x1}, ${y1}), y el valor a interpolar x = ${x}.`);

    const pendiente = (y1 - y0) / (x1 - x0);
    pasos.push(`Paso 2: Calculamos la pendiente: (y₁ - y₀) / (x₁ - x₀) = (${y1} - ${y0}) / (${x1} - ${x0}) = ${fmt(pendiente)}.`);

    const diferenciaX = x - x0;
    pasos.push(`Paso 3: Calculamos la diferencia (x - x₀): ${x} - ${x0} = ${fmt(diferenciaX)}.`);

    const incrementoY = pendiente * diferenciaX;
    pasos.push(`Paso 4: Multiplicamos pendiente × diferencia: ${fmt(pendiente)} × ${fmt(diferenciaX)} = ${fmt(incrementoY)}.`);

    const y = y0 + incrementoY;
    pasos.push(`Paso 5: Sumamos a y₀: ${y0} + ${fmt(incrementoY)} = ${fmt(y)}.`);

    return { pasos, resultado: y };
}

document.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("resolver");
    const pasosEl = document.getElementById("pasos");
    const finalEl = document.getElementById("final");

    btn.addEventListener("click", () => {
        const x0 = parseFloat(document.getElementById("x0").value);
        const y0 = parseFloat(document.getElementById("y0").value);
        const x1 = parseFloat(document.getElementById("x1").value);
        const y1 = parseFloat(document.getElementById("y1").value);
        const x = parseFloat(document.getElementById("x").value);

        if ([x0, y0, x1, y1, x].some(v => isNaN(v))) {
            pasosEl.innerHTML = "<div class='paso'>Por favor ingresa todos los valores.</div>";
            finalEl.textContent = "";
            return;
        }

        const { pasos, resultado } = interpolar(x0, y0, x1, y1, x);

        pasosEl.innerHTML = "";
        pasos.forEach(p => {
            const div = document.createElement("div");
            div.className = "paso";
            div.textContent = p;
            pasosEl.appendChild(div);
        });

        finalEl.textContent = `Resultado interpolado: y = ${fmt(resultado)}`;
    });
});
