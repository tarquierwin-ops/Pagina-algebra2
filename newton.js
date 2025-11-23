// newton.js

function fmt(n) {
    if (Number.isInteger(n)) return String(n);
    const t = Number(n.toFixed(6));
    return String(t);
}

// Tabla de diferencias divididas: devuelve matriz y encabezados
function diferenciasDivididas(puntos) {
    const n = puntos.length;
    const tabla = Array.from({ length: n }, () => Array(n).fill(null));

    for (let i = 0; i < n; i++) tabla[i][0] = puntos[i][1];

    for (let j = 1; j < n; j++) {
        for (let i = 0; i < n - j; i++) {
            const num = tabla[i + 1][j - 1] - tabla[i][j - 1];
            const den = puntos[i + j][0] - puntos[i][0];
            tabla[i][j] = num / den;
        }
    }

    return tabla;
}

// Construir polinomio en forma de Newton y pasos
function construirPolinomioNewton(puntos) {
    const pasos = [];
    const n = puntos.length;
    const tabla = diferenciasDivididas(puntos);

    // Encabezados de columnas f[x0], f[x0,x1], ...
    const headers = [];
    for (let j = 0; j < n; j++) {
        const idxs = Array.from({ length: j + 1 }, (_, k) => `x${k}`).join(",");
        headers.push(j === 0 ? "f[x0]" : `f[${Array.from({ length: j + 1 }, (_, k) => `x${k}`).join(",")}]`);
    }

    pasos.push("Paso 1: Construimos la tabla de diferencias divididas:");

    // Crear tabla HTML
    let tablaHTML = "<table class='tabla-newton'><tr>";
    tablaHTML += "<th>i</th>";
    headers.forEach(h => tablaHTML += `<th>${h}</th>`);
    tablaHTML += "</tr>";

    for (let i = 0; i < n; i++) {
        tablaHTML += `<tr><td>${i}</td>`;
        for (let j = 0; j < n; j++) {
            const v = tabla[i][j];
            tablaHTML += `<td>${v !== null ? fmt(v) : ""}</td>`;
        }
        tablaHTML += "</tr>";
    }
    tablaHTML += "</table>";
    pasos.push(tablaHTML);

    // Coeficientes a_k = tabla[0][k]
    const coef = [];
    for (let k = 0; k < n; k++) coef.push(tabla[0][k]);

    // Construcción simbólica y pasos
    let Psimbolico = `P(x) = ${fmt(coef[0])}`;
    pasos.push(`Paso 2: Primer término:<br> \\(a_0 = f[x_0] = ${fmt(coef[0])}\\).`);

    for (let k = 1; k < n; k++) {
        const ak = coef[k];
        const factores = Array.from({ length: k }, (_, t) => `(x - ${puntos[t][0]})`);
        const factorSimb = factores.join("");
        pasos.push(`Paso ${k + 2}: Coeficiente <br>\\(a_${k} = f[x_0,\\dots,x_${k}] = ${fmt(ak)}\\).`);
        pasos.push(`Producto de factores:<br> ${factores.join(" · ")}`);
        Psimbolico += ` + ${fmt(ak)}·${factorSimb}`;
        pasos.push(`Término ${k}:<br> \\(${fmt(ak)} · ${factores.join(" · ")}\\).`);
    }

    pasos.push(`Polinomio en forma de Newton:<br> ${Psimbolico}`);

    return { pasos, Psimbolico, coef };
}

// Evaluar el polinomio de Newton en un x (usa coeficientes y nodos)
function evaluarNewton(coef, puntos, xEval) {
    const pasos = [];
    const n = coef.length;
    let acumulado = coef[0];
    pasos.push(`Inicio: P(${xEval}) = a0 = ${fmt(coef[0])}`);

    let producto = 1;
    for (let k = 1; k < n; k++) {
        producto *= (xEval - puntos[k - 1][0]);
        const termino = coef[k] * producto;
        pasos.push(`k=${k}: Término = a${k} · producto = ${fmt(coef[k])} × ${fmt(producto)} = ${fmt(termino)}`);
        acumulado += termino;
    }

    pasos.push(`Suma final: P(${xEval}) = ${fmt(acumulado)}`);
    return { pasos, valor: acumulado };
}

document.addEventListener("DOMContentLoaded", () => {
    const btnConstruir = document.getElementById("construir");
    const btnEvaluar = document.getElementById("evaluar");
    const pasosEl = document.getElementById("pasos");
    const polinomioEl = document.getElementById("polinomio");
    const evalPasosEl = document.getElementById("evalPasos");
    const evalResultadoEl = document.getElementById("evalResultado");

    let coef = null;
    let puntos = null;

    btnConstruir.addEventListener("click", () => {
        const puntosTexto = document.getElementById("puntos").value.trim().split("\n");
        puntos = puntosTexto
            .map(linea => linea.split(",").map(Number))
            .filter(arr => arr.length === 2 && !arr.some(isNaN));

        if (!puntos || puntos.length < 2) {
            pasosEl.innerHTML = "<div class='paso'>Por favor, ingresa al menos dos puntos válidos.</div>";
            polinomioEl.textContent = "";
            btnEvaluar.disabled = true;
            evalPasosEl.innerHTML = "";
            evalResultadoEl.textContent = "";
            return;
        }

        const { pasos, Psimbolico, coef: c } = construirPolinomioNewton(puntos);
        coef = c;

        pasosEl.innerHTML = "";
        pasos.forEach(p => {
            const div = document.createElement("div");
            div.className = "paso";
            div.innerHTML = p; // para tabla y fórmulas
            pasosEl.appendChild(div);
        });

        polinomioEl.innerHTML = `Polinomio: ${Psimbolico}`;
        btnEvaluar.disabled = false;

        // Re-render MathJax si está cargado
        if (window.MathJax && window.MathJax.typesetPromise) {
            window.MathJax.typesetPromise();
        }
    });

    btnEvaluar.addEventListener("click", () => {
        if (!coef || !puntos) return;
        const xEval = parseFloat(document.getElementById("xEval").value);
        if (isNaN(xEval)) {
            evalPasosEl.innerHTML = "<div class='paso'>Ingresa un valor numérico para x.</div>";
            evalResultadoEl.textContent = "";
            return;
        }

        const { pasos, valor } = evaluarNewton(coef, puntos, xEval);

        evalPasosEl.innerHTML = "";
        pasos.forEach(p => {
            const div = document.createElement("div");
            div.className = "paso";
            div.textContent = p;
            evalPasosEl.appendChild(div);
        });

        evalResultadoEl.textContent = `Resultado: P(${fmt(xEval)}) = ${fmt(valor)}`;
    });
});
