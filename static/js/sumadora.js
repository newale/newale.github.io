// Sumadora de cuatro bits para «¿Los computadores suman?».
//
// Toma dos dígitos decimales (0–9), los convierte a binario, los suma con uno
// de cuatro circuitos posibles y convierte el resultado de vuelta a decimal.
// Cada circuito describe su suma como una lista de pasos; cada paso revela
// algunas claves (`col0`, `acarreos`, `pulso2`…) y el dibujo muestra solo los
// valores ya revelados.
//
//   <figure class="sumadora" data-sumadora></figure>
(() => {
  const BITS = 4;
  const NOMBRE_COLUMNA = ["de los unos", "de los doses", "de los cuatros", "de los ochos"];
  const SUB = ["₀", "₁", "₂", "₃", "₄"];

  const aBits = (n, largo = BITS) => Array.from({ length: largo }, (_, i) => (n >> i) & 1);
  const binario = (bits) => bits.slice().reverse().join("");
  const nand = (a, b) => 1 - (a & b);

  // Descompone un número en potencias de dos: 6 → "4 + 2".
  const desglose = (bits) => {
    const pesos = bits.map((b, i) => (b ? 2 ** i : 0)).filter(Boolean).reverse();
    return pesos.length ? pesos.join(" + ") : "ninguna, todos los cables quedan en bajo";
  };

  // Un bit como LED. Sin revelar, un punto.
  const led = (v, visible = true, extra = "") =>
    visible
      ? `<span class="sum-bit${extra}" data-v="${v}">${v}</span>`
      : `<span class="sum-bit sum-bit-vacio${extra}">·</span>`;

  // ---------------------------------------------------------------------------
  // Celdas
  // ---------------------------------------------------------------------------

  // Sumador completo con XOR, AND y OR.
  const sumadorCompleto = (a, b, c) => {
    const x = a ^ b;
    const g = a & b;
    const t = x & c;
    return { a, b, c, x, s: x ^ c, g, t, co: g | t };
  };

  // El mismo sumador, hecho solo con nueve NAND.
  const PUERTAS_NAND = [
    { id: "n1", e: ["a", "b"], grupo: "x" },
    { id: "n2", e: ["a", "n1"], grupo: "x" },
    { id: "n3", e: ["b", "n1"], grupo: "x" },
    { id: "x", e: ["n2", "n3"], grupo: "x" },
    { id: "n5", e: ["x", "c"], grupo: "s" },
    { id: "n6", e: ["x", "n5"], grupo: "s" },
    { id: "n7", e: ["c", "n5"], grupo: "s" },
    { id: "s", e: ["n6", "n7"], grupo: "s" },
    { id: "co", e: ["n5", "n1"], grupo: "co" },
  ];
  const sumadorNand = (a, b, c) => {
    const v = { a, b, c };
    PUERTAS_NAND.forEach((p) => (v[p.id] = nand(v[p.e[0]], v[p.e[1]])));
    return { ...v, valores: v };
  };

  const cadena = (a, b, celda) => {
    const A = aBits(a);
    const B = aBits(b);
    const cols = [];
    let c = 0;
    for (let i = 0; i < BITS; i++) {
      const r = celda(A[i], B[i], c);
      cols.push(r);
      c = r.co;
    }
    return { A, B, cols, R: [...cols.map((r) => r.s), c] };
  };

  const textoAcarreo = (i, co) =>
    co
      ? i < BITS - 1
        ? ` <em>Me llevo uno</em>: el acarreo viaja a la columna ${NOMBRE_COLUMNA[i + 1]}.`
        : " Sobra un acarreo, y no hay otra columna: ocupa un quinto cable, el de los dieciséis."
      : "";

  // ---------------------------------------------------------------------------
  // Dibujos compartidos
  // ---------------------------------------------------------------------------

  // Fila de sumadores encadenados: el acarreo entra por la derecha y sale por
  // la izquierda. `cuerpo(i)` dibuja el interior de la columna i.
  const dibujarCadena = (d, visto, foco, claveCol, cuerpo) => {
    const piezas = [];
    piezas.push(acarreoEntre(0, 0, true));
    for (let i = 0; i < BITS; i++) {
      const r = d.cols[i];
      const lista = visto.has(claveCol(i));
      const activo = foco && foco.startsWith(`col${i}`);
      piezas.push(`
        <div class="sum-celda${activo ? " es-activa" : ""}${lista ? " es-lista" : ""}">
          <p class="sum-celda-peso">Bit ${i} · vale ${2 ** i}</p>
          <p class="sum-celda-entradas"><span>A ${led(r.a)}</span><span>B ${led(r.b)}</span></p>
          ${cuerpo(i, r)}
          <p class="sum-celda-salida">Suma ${led(r.s, lista || visto.has(`col${i}.s`))}</p>
        </div>`);
      piezas.push(acarreoEntre(i + 1, r.co, lista));
    }
    return `<div class="sum-cadena">${piezas.join("")}</div>`;
  };

  const acarreoEntre = (i, v, visible) => `
    <div class="sum-acarreo${visible && v ? " es-alto" : ""}" aria-label="Acarreo c${i}">
      <span class="sum-acarreo-nombre">c${SUB[i]}</span>
      ${led(v, visible)}
      <span class="sum-flecha" aria-hidden="true"></span>
    </div>`;

  const fila = (nombre, op, v, visible) => `
    <tr${visible && v ? ' class="es-alto"' : ""}><th scope="row">${nombre}</th><td>${op}</td><td>${led(v, visible)}</td></tr>`;

  // ---------------------------------------------------------------------------
  // Los cuatro circuitos
  // ---------------------------------------------------------------------------

  const CIRCUITOS = [
    {
      id: "encadenado",
      nombre: "Encadenado",
      descripcion:
        "Cuatro sumadores completos en fila, uno por bit. Cada uno espera el acarreo del anterior: es la suma del colegio, columna por columna.",
      costo: "20 compuertas (XOR, AND, OR) · el acarreo cruza 2 compuertas por columna: 8 en fila",
      simular: (a, b) => cadena(a, b, sumadorCompleto),
      claveR: (i) => (i < BITS ? `col${i}` : `col${BITS - 1}`),
      pasos: (d) =>
        d.cols.map((r, i) => ({
          ver: [`col${i}`],
          foco: `col${i}`,
          texto: `Columna ${NOMBRE_COLUMNA[i]}: entran A = ${r.a}, B = ${r.b} y un acarreo de ${r.c}. Las dos XOR dan la suma, <b>${r.s}</b>; la AND y la OR dan el acarreo, <b>${r.co}</b>.${textoAcarreo(i, r.co)}`,
        })),
      dibujar: (d, visto, foco) =>
        dibujarCadena(d, visto, foco, (i) => `col${i}`, (i, r) => {
          const v = visto.has(`col${i}`);
          return `<table class="sum-puertas">
            ${fila("XOR", "A ⊕ B = x", r.x, v)}
            ${fila("XOR", `x ⊕ c${SUB[i]}`, r.s, v)}
            ${fila("AND", "A · B", r.g, v)}
            ${fila("AND", `x · c${SUB[i]}`, r.t, v)}
            ${fila("OR", `acarreo c${SUB[i + 1]}`, r.co, v)}
          </table>`;
        }),
    },

    {
      id: "nand",
      nombre: "Solo NAND",
      descripcion:
        "El mismo encadenado, pero cada sumador está hecho con un solo tipo de pieza: nueve compuertas NAND. Con NAND se puede construir cualquier otra compuerta.",
      costo: "36 compuertas NAND, todas iguales · el acarreo cruza 2 NAND por columna: 8 en fila",
      simular: (a, b) => cadena(a, b, sumadorNand),
      claveR: (i) => (i < BITS ? `col${i}.s` : `col${BITS - 1}`),
      pasos: (d) =>
        d.cols.flatMap((r, i) => [
          {
            ver: [`col${i}.x`],
            foco: `col${i}.x`,
            texto: `Columna ${NOMBRE_COLUMNA[i]}: cuatro NAND combinan A = ${r.a} y B = ${r.b}. Entre las cuatro se comportan como una XOR: A ⊕ B = <b>${r.x}</b>.`,
          },
          {
            ver: [`col${i}.s`],
            foco: `col${i}.s`,
            texto: `Otras cuatro NAND mezclan ese ${r.x} con el acarreo que entra (${r.c}). Otra XOR, armada igual: suma = <b>${r.s}</b>.`,
          },
          {
            ver: [`col${i}`],
            foco: `col${i}`,
            texto: `Una novena NAND junta dos resultados intermedios y produce el acarreo: <b>${r.co}</b>.${textoAcarreo(i, r.co)}`,
          },
        ]),
      dibujar: (d, visto, foco) => {
        const cadenaHtml = dibujarCadena(d, visto, foco, (i) => `col${i}`, (i, r) => {
          const grupos = { x: `col${i}.x`, s: `col${i}.s`, co: `col${i}` };
          const puntos = PUERTAS_NAND.map((p) => {
            const v = visto.has(grupos[p.grupo]);
            return `<span class="sum-nand-punto${v ? " es-visto" : ""}" data-v="${v ? r.valores[p.id] : ""}"></span>`;
          }).join("");
          return `<div class="sum-nand-mini" aria-hidden="true">${puntos}</div><p class="sum-nand-cuenta">9 NAND</p>`;
        });

        // Detalle de la columna en foco (o la última revelada).
        let i = foco && foco.startsWith("col") ? Number(foco[3]) : -1;
        if (i < 0) for (let k = BITS - 1; k >= 0; k--) if (visto.has(`col${k}.x`)) { i = k; break; }
        if (i < 0) i = 0;
        const r = d.cols[i];
        const grupos = { x: `col${i}.x`, s: `col${i}.s`, co: `col${i}` };
        const nombre = { a: "A", b: "B", c: `c${SUB[i]}`, x: "A⊕B", s: "suma", co: "acarreo" };
        const etiqueta = (id) => nombre[id] || id;
        const titulos = { x: "Primera XOR", s: "Segunda XOR", co: "Acarreo" };
        const bloques = ["x", "s", "co"].map((g) => {
          const v = visto.has(grupos[g]);
          const puertas = PUERTAS_NAND.filter((p) => p.grupo === g)
            .map(
              (p) => `<li${v && r.valores[p.id] ? ' class="es-alto"' : ""}>
                <span class="sum-nand-op">NAND(${etiqueta(p.e[0])}, ${etiqueta(p.e[1])})</span>
                <span class="sum-nand-igual">→ ${etiqueta(p.id)}</span>
                ${led(r.valores[p.id], v)}
              </li>`
            )
            .join("");
          return `<div class="sum-nand-grupo"><p class="sum-rotulo">${titulos[g]}</p><ul>${puertas}</ul></div>`;
        });
        return `${cadenaHtml}
          <div class="sum-detalle">
            <p class="sum-rotulo">Dentro de la columna ${NOMBRE_COLUMNA[i]}</p>
            <div class="sum-nand-grupos">${bloques.join("")}</div>
          </div>`;
      },
    },

    {
      id: "anticipacion",
      nombre: "Anticipación de acarreo",
      descripcion:
        "En vez de esperar que el acarreo viaje columna por columna, un circuito aparte calcula todos los acarreos a la vez. Se gastan más compuertas para ganar tiempo.",
      costo: "26 compuertas · retardo fijo de 4 compuertas, todas las columnas trabajan al mismo tiempo",
      simular: (a, b) => {
        const A = aBits(a);
        const B = aBits(b);
        const G = A.map((x, i) => x & B[i]);
        const P = A.map((x, i) => x ^ B[i]);
        const c = [0];
        const formulas = [];
        for (let k = 1; k <= BITS; k++) {
          // c_k = G_{k-1} + P_{k-1}·G_{k-2} + … + P_{k-1}·…·P_0·c_0
          const terminos = [];
          for (let j = k - 1; j >= -1; j--) {
            const ps = [];
            for (let m = k - 1; m > j; m--) ps.push(m);
            const base = j >= 0 ? { n: `G${SUB[j]}`, v: G[j] } : { n: "c₀", v: 0 };
            const valor = ps.reduce((acc, m) => acc & P[m], base.v);
            terminos.push({ n: [...ps.map((m) => `P${SUB[m]}`), base.n].join("·"), v: valor });
          }
          c[k] = terminos.some((t) => t.v) ? 1 : 0;
          formulas.push({ k, terminos, v: c[k] });
        }
        const S = P.map((p, i) => p ^ c[i]);
        return { A, B, G, P, c, S, formulas, R: [...S, c[BITS]] };
      },
      claveR: (i) => (i < BITS ? "sumas" : "acarreos"),
      pasos: (d) => {
        const activos = d.formulas.filter((f) => f.v).map((f) => {
          const t = f.terminos.find((x) => x.v);
          return `c${SUB[f.k]} = 1 porque ${t.n} = 1`;
        });
        return [
          {
            ver: ["gp"],
            foco: "gp",
            texto: `Todas las columnas a la vez calculan dos señales. <b>G</b> (genera) = A · B: la columna produce un acarreo por sí sola. <b>P</b> (propaga) = A ⊕ B: la columna deja pasar un acarreo que le llegue. G = ${binario(d.G)}, P = ${binario(d.P)}.`,
          },
          {
            ver: ["acarreos"],
            foco: "acarreos",
            texto: `La unidad de anticipación calcula los cuatro acarreos al mismo tiempo, sin esperar a ninguna columna. ${
              activos.length ? activos.join("; ") + "." : "Ningún término vale 1: no hay acarreos."
            }`,
          },
          {
            ver: ["sumas"],
            foco: "sumas",
            texto: `Con los acarreos listos, cada columna hace S = P ⊕ c, otra vez todas a la vez: <b>${binario(d.S)}</b>${d.c[BITS] ? ", y el acarreo c₄ = 1 ocupa el quinto cable" : ""}.`,
          },
        ];
      },
      dibujar: (d, visto, foco) => {
        const gp = visto.has("gp");
        const ac = visto.has("acarreos");
        const su = visto.has("sumas");
        const col = (i) => `
          <div class="sum-cla-col">
            <p class="sum-celda-peso">Bit ${i}</p>
            <p class="sum-celda-entradas"><span>A ${led(d.A[i])}</span><span>B ${led(d.B[i])}</span></p>
            <p class="sum-cla-senal">G ${led(d.G[i], gp)}</p>
            <p class="sum-cla-senal">P ${led(d.P[i], gp)}</p>
          </div>`;
        const suma = (i) => `
          <div class="sum-cla-col">
            <p class="sum-cla-senal">P ⊕ c${SUB[i]}</p>
            <p class="sum-celda-salida">Suma ${led(d.S[i], su)}</p>
          </div>`;
        const orden = [3, 2, 1, 0];
        const formulas = d.formulas
          .map(
            (f) => `<li${ac && f.v ? ' class="es-alto"' : ""}>
              <span class="sum-cla-c">c${SUB[f.k]} =</span>
              <span class="sum-cla-terminos">${f.terminos
                .map((t) => `<span class="sum-termino${ac && t.v ? " es-alto" : ""}">${t.n}</span>`)
                .join(" + ")}</span>
              ${led(f.v, ac)}
            </li>`
          )
          .join("");
        return `<div class="sum-cla">
          <div class="sum-cla-fila${foco === "gp" ? " es-activa" : ""}">${orden.map(col).join("")}</div>
          <div class="sum-cla-unidad${foco === "acarreos" ? " es-activa" : ""}">
            <p class="sum-rotulo">Unidad de anticipación de acarreo</p>
            <ul>${formulas}</ul>
          </div>
          <div class="sum-cla-fila${foco === "sumas" ? " es-activa" : ""}">${orden.map(suma).join("")}</div>
        </div>`;
      },
    },

    {
      id: "serie",
      nombre: "En serie, con reloj",
      descripcion:
        "Un solo sumador completo y un biestable que recuerda el acarreo. Los bits salen de dos registros de a uno, en cada pulso del reloj. Se ahorran piezas y se paga en tiempo.",
      costo: "5 compuertas + 1 biestable + registros · 4 pulsos de reloj para una suma",
      simular: (a, b) => cadena(a, b, sumadorCompleto),
      claveR: (i) => (i < BITS ? `pulso${i}` : `pulso${BITS - 1}`),
      pasos: (d) =>
        d.cols.map((r, i) => ({
          ver: [`pulso${i}`],
          foco: `pulso${i}`,
          texto: `Pulso ${i + 1} del reloj: salen del registro A el bit ${r.a} y del registro B el bit ${r.b}; el biestable aporta el acarreo guardado (${r.c}). El único sumador da <b>${r.s}</b>, que entra al registro del resultado, y el biestable guarda <b>${r.co}</b> para el pulso siguiente.${
            i === BITS - 1 && r.co ? " Al final, ese acarreo se vuelca como quinto bit." : ""
          }`,
        })),
      dibujar: (d, visto, foco) => {
        let actual = -1;
        for (let i = 0; i < BITS; i++) if (visto.has(`pulso${i}`)) actual = i;
        const registro = (nombre, bits) => `
          <div class="sum-reg">
            <p class="sum-rotulo">${nombre}</p>
            <div class="sum-reg-celdas">${[3, 2, 1, 0]
              .map((i) => led(bits[i], true, i === actual ? " es-actual" : i < actual ? " es-usado" : ""))
              .join("")}</div>
          </div>`;
        const r = actual >= 0 ? d.cols[actual] : null;
        const guardado = actual >= 0 ? d.cols[actual].co : 0;
        const pulsos = Array.from({ length: BITS }, (_, i) => `<span class="sum-pulso${i <= actual ? " es-dado" : ""}"></span>`).join("");
        const resultado = [4, 3, 2, 1, 0]
          .map((i) => led(d.R[i], i < BITS ? i <= actual : actual === BITS - 1))
          .join("");
        return `<div class="sum-serie">
          <div class="sum-serie-regs">
            ${registro("Registro A", d.A)}
            ${registro("Registro B", d.B)}
          </div>
          <div class="sum-serie-centro">
            <div class="sum-serie-caja${foco ? " es-activa" : ""}">
              <p class="sum-rotulo">Sumador completo</p>
              <p class="sum-celda-entradas"><span>a ${led(r ? r.a : 0, !!r)}</span><span>b ${led(r ? r.b : 0, !!r)}</span><span>c ${led(r ? r.c : 0, !!r)}</span></p>
              <p class="sum-celda-entradas"><span>suma ${led(r ? r.s : 0, !!r)}</span><span>acarreo ${led(r ? r.co : 0, !!r)}</span></p>
            </div>
            <div class="sum-serie-caja">
              <p class="sum-rotulo">Biestable</p>
              <p class="sum-celda-entradas"><span>guarda ${led(guardado, actual >= 0)}</span></p>
            </div>
            <div class="sum-serie-caja">
              <p class="sum-rotulo">Reloj</p>
              <div class="sum-pulsos" aria-label="Pulso ${actual + 1} de ${BITS}">${pulsos}</div>
            </div>
          </div>
          <div class="sum-reg">
            <p class="sum-rotulo">Registro del resultado</p>
            <div class="sum-reg-celdas">${resultado}</div>
          </div>
        </div>`;
      },
    },
  ];

  // ---------------------------------------------------------------------------
  // Aplicación
  // ---------------------------------------------------------------------------

  const ESPERA = 1100;

  function montar(raiz, n) {
    const estado = { a: 2, b: 2, circuito: CIRCUITOS[0], paso: -1, reloj: null };

    const selector = (id, leyenda) => `
      <fieldset class="sum-digitos">
        <legend class="sum-rotulo">${leyenda}</legend>
        <div class="sum-digitos-botones">
          ${Array.from({ length: 10 }, (_, d) => `
            <label><input type="radio" name="sum-${n}-${id}" value="${d}"${d === estado[id] ? " checked" : ""}><span>${d}</span></label>`).join("")}
        </div>
      </fieldset>`;

    raiz.innerHTML = `
      <div class="sum-app">
        <div class="sum-entradas">
          ${selector("a", "Primer número")}
          <span class="sum-mas" aria-hidden="true">+</span>
          ${selector("b", "Segundo número")}
        </div>

        <div class="sum-circuitos" role="group" aria-label="Circuito">
          ${CIRCUITOS.map((c) => `<button type="button" class="sum-circuito-boton" data-circuito="${c.id}">${c.nombre}</button>`).join("")}
        </div>
        <p class="sum-descripcion"></p>
        <p class="sum-costo"></p>

        <div class="sum-controles">
          <button type="button" class="btn btn-primary" data-accion="sumar">Sumar</button>
          <button type="button" class="btn btn-secondary" data-accion="paso">Paso a paso</button>
          <button type="button" class="btn btn-ghost" data-accion="reiniciar">Reiniciar</button>
        </div>

        <div class="sum-conversiones"></div>
        <div class="sum-dibujo"></div>

        <div class="sum-desarrollo">
          <p class="sum-rotulo">Desarrollo</p>
          <ol class="sum-registro" aria-live="polite"></ol>
        </div>
      </div>
      <figcaption>Una sumadora de cuatro bits: alcanza para dos dígitos decimales, porque el resultado más grande, 9 + 9 = 18, cabe en cinco bits. El mismo cálculo, armado con cuatro circuitos distintos.</figcaption>`;

    const $ = (s) => raiz.querySelector(s);
    const botonSumar = $('[data-accion="sumar"]');
    const botonPaso = $('[data-accion="paso"]');

    let datos;
    let pasos;

    const preparar = () => {
      const { a, b, circuito } = estado;
      datos = circuito.simular(a, b);
      datos.a = a;
      datos.b = b;
      const A = aBits(a);
      const B = aBits(b);
      const R = aBits(a + b, BITS + 1);
      pasos = [
        {
          ver: ["convA"],
          foco: "convA",
          texto: `Primero, la conversión. El ${a} se escribe en potencias de dos: ${desglose(A)}. En los cuatro cables de A queda el patrón <code>${binario(A)}</code>.`,
        },
        {
          ver: ["convB"],
          foco: "convB",
          texto: `Lo mismo con el ${b}: ${desglose(B)}. En los cables de B queda <code>${binario(B)}</code>.`,
        },
        ...circuito.pasos(datos),
        {
          ver: ["convR"],
          foco: "convR",
          texto: `Para leer el resultado hay que convertir al revés: <code>${binario(R)}</code> = ${desglose(R).includes("+") ? `${desglose(R)} = ` : ""}<b>${a + b}</b>. ${a} + ${b} = ${a + b}.`,
        },
      ];
    };

    const filaConversion = (nombre, numero, bits, visible, foco, mostrarDecimal = true) => `
      <div class="sum-conv${foco ? " es-activa" : ""}">
        <p class="sum-conv-nombre">${nombre}</p>
        <p class="sum-conv-decimal">${mostrarDecimal ? numero : "?"}</p>
        <span class="sum-conv-flecha" aria-hidden="true">${nombre === "Resultado" ? "←" : "→"}</span>
        <div class="sum-conv-bits">
          ${bits
            .map((b, i) => ({ b, i }))
            .reverse()
            .map(({ b, i }) => `<span class="sum-conv-bit"><span class="sum-peso">${2 ** i}</span>${led(b, visible[i])}</span>`)
            .join("")}
        </div>
      </div>`;

    const dibujar = () => {
      const { a, b, circuito, paso } = estado;
      const visto = new Set();
      pasos.slice(0, paso + 1).forEach((p) => p.ver.forEach((k) => visto.add(k)));
      const foco = paso >= 0 ? pasos[paso].foco : null;

      raiz.querySelectorAll(".sum-circuito-boton").forEach((boton) =>
        boton.setAttribute("aria-pressed", String(boton.dataset.circuito === circuito.id))
      );
      $(".sum-descripcion").textContent = circuito.descripcion;
      $(".sum-costo").textContent = circuito.costo;

      const A = aBits(a);
      const B = aBits(b);
      const R = aBits(a + b, BITS + 1);
      const visibleR = R.map((_, i) => visto.has(circuito.claveR(i)));
      $(".sum-conversiones").innerHTML =
        filaConversion("A", a, A, A.map(() => visto.has("convA")), foco === "convA") +
        filaConversion("B", b, B, B.map(() => visto.has("convB")), foco === "convB") +
        filaConversion("Resultado", a + b, R, visibleR, foco === "convR", visto.has("convR"));

      $(".sum-dibujo").innerHTML = visto.has("convB")
        ? circuito.dibujar(datos, visto, foco)
        : `<p class="sum-espera">Los números todavía no llegan al circuito: primero hay que convertirlos a binario.</p>`;

      $(".sum-registro").innerHTML = paso < 0
        ? `<li class="sum-registro-vacio">Elige dos dígitos y un circuito, y aprieta <b>Sumar</b>.</li>`
        : pasos
            .slice(0, paso + 1)
            .map((p, i) => `<li${i === paso ? ' class="es-actual"' : ""}>${p.texto}</li>`)
            .join("");

      const alFinal = paso >= pasos.length - 1;
      botonSumar.textContent = estado.reloj ? "Pausa" : alFinal ? "Sumar de nuevo" : paso >= 0 ? "Seguir" : "Sumar";
      botonPaso.disabled = alFinal;
    };

    const detener = () => {
      clearInterval(estado.reloj);
      estado.reloj = null;
    };

    const avanzar = () => {
      if (estado.paso < pasos.length - 1) estado.paso++;
      if (estado.paso >= pasos.length - 1) detener();
      dibujar();
    };

    const reiniciar = () => {
      detener();
      estado.paso = -1;
      preparar();
      dibujar();
    };

    raiz.addEventListener("change", (e) => {
      const input = e.target.closest('input[type="radio"]');
      if (!input) return;
      estado[input.name.endsWith("-a") ? "a" : "b"] = Number(input.value);
      reiniciar();
    });

    raiz.addEventListener("click", (e) => {
      const circuito = e.target.closest("[data-circuito]");
      if (circuito) {
        estado.circuito = CIRCUITOS.find((c) => c.id === circuito.dataset.circuito);
        reiniciar();
        return;
      }
      const accion = e.target.closest("[data-accion]")?.dataset.accion;
      if (accion === "sumar") {
        if (estado.reloj) {
          detener();
          dibujar();
          return;
        }
        if (estado.paso >= pasos.length - 1) estado.paso = -1;
        avanzar();
        estado.reloj = setInterval(avanzar, ESPERA);
        dibujar();
      } else if (accion === "paso") {
        detener();
        avanzar();
      } else if (accion === "reiniciar") {
        reiniciar();
      }
    });

    preparar();
    dibujar();
  }

  document.querySelectorAll("[data-sumadora]").forEach(montar);
})();
