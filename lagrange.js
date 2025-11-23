function fmt(n) {
    return Number.isInteger(n) ? n : n.toFixed(4);
}

function construirPolinomio(puntos) {
    const pasos = [];
    const n = puntos.length;
    let formula = "P(x) = ";
    const coeficientes = [];

    for (let i = 0; i < n; i++) {
        let LiSimbolico = [];
        for (let j = 0; j < n; j++) {
            if (j !== i) {
                LiSimbolico.push(`(x - ${puntos[j][0]})/( ${puntos[i][0]} - ${puntos[j][0]} )`);
            }
        }
        pasos.push(`L${i}(x) = ${LiSimbolico.join(" · ")}`);
        formula += `${puntos[i][1]}·L${i}(x)${i < n - 1 ? " + " : ""}`;
        coeficientes.push({ yi: puntos[i][1], xi: puntos[i][0], index: i });
    }

    pasos.push(`Polinomio: ${formula}`);
    return { pasos, formula, coeficientes };
}

function evaluarPolinomio(puntos, xEval) {
    const pasos = [];
    const n = puntos.length;
    let resultado = 0;

    for (let i = 0; i < n; i++) {
        let Li = 1;
        for (let j = 0; j < n; j++) {
            if (j !== i) {
                Li *= (xEval - puntos[j][0]) / (puntos[i][0] - puntos[j][0]);
            }
        }
        const contrib = puntos[i][1] * Li;
        pasos.push(` y${i} · L${i}(${xEval}) = ${puntos[i][1]} × ${fmt(Li)} = ${fmt(contrib)}`);
        resultado += contrib;
    }

    pasos.push(`Suma final: P(${xEval}) = ${fmt(resultado)}`);
    return { pasos, resultado };
}

document.addEventListener("DOMContentLoaded", () => {
    const btnConstruir = document.getElementById("construir");
    const btnEvaluar = document.getElementById("evaluar");
    const pasosEl = document.getElementById("pasos");
    const polinomioEl = document.getElementById("polinomio");
    const evalPasosEl = document.getElementById("evalPasos");
    const evalResultadoEl = document.getElementById("evalResultado");

    let puntos = null;

    btnConstruir.addEventListener("click", () => {
        const puntosTexto = document.getElementById("puntos").value.trim().split("\n");
        puntos = puntosTexto.map(linea => linea.split(",").map(Number)).filter(arr => arr.length === 2 && !arr.some(isNaN));

        if (puntos.length < 2) {
            pasosEl.innerHTML = "<div class='paso'>Por favor ingresa al menos dos puntos válidos.</div>";
            polinomioEl.textContent = "";
            btnEvaluar.disabled = true;
            return;
        }

        const { pasos, formula } = construirPolinomio(puntos);

        pasosEl.innerHTML = "";
        pasos.forEach(p => {
            const div = document.createElement("div");
            div.className = "paso";
            div.textContent = p;
            pasosEl.appendChild(div);
        });

        polinomioEl.textContent = formula;
        btnEvaluar.disabled = false;

        if (window.MathJax && window.MathJax.typesetPromise) {
            window.MathJax.typesetPromise();
        }
    });

    btnEvaluar.addEventListener("click", () => {
        if (!puntos) return;
        const xEval = parseFloat(document.getElementById("xEval").value);
        if (isNaN(xEval)) {
            evalPasosEl.innerHTML = "<div class='paso'>Ingresa un valor numérico para x.</div>";
            evalResultadoEl.textContent = "";
            return;
        }

        const { pasos, resultado } = evaluarPolinomio(puntos, xEval);

        evalPasosEl.innerHTML = "";
        pasos.forEach(p => {
            const div = document.createElement("div");
            div.className = "paso";
            div.textContent = p;
            evalPasosEl.appendChild(div);
        });

        evalResultadoEl.textContent = `Resultado: P(${fmt(xEval)}) = ${fmt(resultado)}`;
    });
});
