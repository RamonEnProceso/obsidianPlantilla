// ================= CONFIG =================
// Nota donde están los checks y las notas (ruta sin .md)
const ARCHIVO = input?.archivo ?? "extesion/PlanDeEstudios_K";
// El Seminario Integrador es obligatorio SOLO para el título intermedio.
// false = no cuenta para el título de Ingeniero. Ponelo en true si lo querés contar.
const CONTAR_SEMINARIO = false;

// ================= PLAN 2023 =================
// Formato: [id, nombre, cursada, regularizadas[], aprobadas[]]
const RAW = [
  { titulo: "Primer nivel", materias: [
    ["SyPN", "Sistemas y Procesos de Negocio", "Anual 3Hs", [], []],
    ["AM1", "Análisis Matemático I", "Anual 5Hs", [], []],
    ["LyED", "Lógica y Estructuras Discretas", "Anual 3Hs", [], []],
    ["AyED", "Algoritmos y Estructuras de Datos", "Anual 5Hs", [], []],
    ["AdC", "Arquitectura de Computadoras", "Anual 4Hs", [], []],
    ["AGA", "Álgebra y Geometría Analítica", "Anual 5Hs", [], []],
    ["F1", "Física I", "Anual 5Hs", [], []],
    ["IngSoc", "Ingeniería y Sociedad", "2do Cuat. 4Hs", [], []],
  ]},
  { titulo: "Segundo nivel", materias: [
    ["ASI", "Análisis de Sistemas de Información", "Anual 6Hs", ["SyPN", "AyED"], []],
    ["AM2", "Análisis Matemático II", "Anual 5Hs", ["AM1", "AGA"], []],
    ["SySL", "Sintaxis y Semántica de los Lenguajes", "Anual 4Hs", ["LyED", "AyED"], []],
    ["PdP", "Paradigmas de Programación", "Anual 4Hs", ["LyED", "AyED"], []],
    ["IT1", "Inglés I", "Anual 2Hs", [], []],
    ["F2", "Física II", "Anual 5Hs", ["AM1", "F1"], []],
    ["SSOO", "Sistemas Operativos", "Cuat. 8Hs", ["AdC"], []],
    ["PyE", "Probabilidad y Estadística", "Cuat. 6Hs", ["AM1", "AGA"], []],
  ]},
  { titulo: "Tercer nivel", materias: [
    ["DSI", "Diseño de Sistemas de Información", "Anual 6Hs", ["ASI", "PdP"], ["IT1", "AyED", "SyPN"]],
    ["IT2", "Inglés II", "Anual 2Hs", ["IT1"], []],
    ["ECO", "Economía", "Cuat. 6Hs", [], ["AM1", "AGA"]],
    ["DdS", "Desarrollo de Software", "Cuat. 8Hs", ["PdP", "ASI"], ["LyED", "AyED"]],
    ["BD", "Base de Datos", "Cuat. 8Hs", ["SySL", "ASI"], ["LyED", "AyED"]],
    ["SI", "Seminario Integrador", "Cuat. 8Hs", ["ASI"], ["SyPN", "AyED", "SySL", "PdP"]],
    ["CD", "Comunicación de Datos", "Cuat. 8Hs", [], ["AdC", "F1"]],
    ["RD", "Redes de Datos", "Cuat. 8Hs", ["SSOO", "CD"], []],
  ]},
  { titulo: "Cuarto nivel", materias: [
    ["AdmSI", "Administración de Sistemas de Información", "Anual 6Hs", ["ECO", "DSI"], ["ASI"]],
    ["AN", "Análisis Numérico", "Cuat. 6Hs", ["AM2"], ["AM1", "AGA"]],
    ["IyCS", "Ingeniería y Calidad de Software", "Cuat. 6Hs", ["BD", "DdS", "DSI"], ["SySL", "PdP"]],
    ["Sim", "Simulación", "Cuat. 6Hs", ["PyE"], ["AM2"]],
    ["Leg", "Legislación", "Cuat. 4Hs", ["IngSoc"], []],
    ["IO", "Investigación Operativa", "Cuat. 8Hs", ["PyE", "AN"], []],
    ["TpA", "Tecnologías para la Automatización", "Cuat. 6Hs", ["F2", "AN"], ["AM2"]],
    ["CdD", "Ciencia de Datos", "Cuat. 6Hs", ["Sim"], ["PyE", "BD"]],
  ]},
  { titulo: "Quinto nivel", materias: [
    ["PF", "Proyecto Final", "Anual 6Hs", ["IyCS", "AdmSI", "RD"], ["IT2", "DdS", "DSI"]],
    ["IA", "Inteligencia Artificial", "Cuat. 6Hs", ["Sim"], ["PyE", "AN"]],
    ["GC", "Gestión Gerencial", "Cuat. 6Hs", ["Leg", "AdmSI"], ["ECO"]],
    ["SG", "Sistemas de Gestión", "Cuat. 6Hs", ["ECO", "IO"], ["DSI"]],
    ["SSI", "Seguridad en los Sistemas de Información", "Cuat. 6Hs", ["RD", "AdmSI"], ["DdS", "CD"]],
    ["PPS", "Práctica Profesional Supervisada", "200Hs reloj", ["IyCS", "AdmSI", "RD"], ["IT2", "DdS", "DSI"]],
  ]},
];

const niveles = RAW.map(n => ({
  titulo: n.titulo,
  materias: n.materias.map(([id, nombre, cursada, reg, apr]) => ({ id, nombre, cursada, reg, apr })),
}));

// ================= LEER EL ESTADO DESDE LA NOTA =================
const page = dv.page(ARCHIVO);
if (!page) {
  dv.paragraph(`❌ No encuentro la nota "${ARCHIVO}". Revisá la ruta.`);
  return;
}

const estado = {};
for (const t of page.file.tasks.values) {
  const m = t.text.match(/^\s*\**([A-Za-z0-9]+)/);
  if (!m) continue;
  const mNota = t.text.match(/nota\s*:*\s*(\d+(?:[.,]\d+)?)/i);
  const nota = mNota
    ? parseFloat(mNota[1].replace(",", "."))
    : (typeof t.nota === "number" ? t.nota : null);
  const marcadaReg = /\[regularizad[oa]\]/i.test(t.text);
  estado[m[1]] = { ok: t.completed, nota, regularizada: marcadaReg };
}

// ================= CÁLCULOS =================
// Ayudantes de estado (reciben ids como "AM1")
const aprobada = id => estado[id]?.ok === true;
const regularizada = id => estado[id]?.regularizada === true && !aprobada(id);
// Puede rendir = regularizada + TODAS sus correlativas (reg y apr) aprobadas
const puedeRendir = m => regularizada(m.id) && [...m.reg, ...m.apr].every(aprobada);

const todas = niveles.flatMap(n => n.materias);
const cuenta = m => CONTAR_SEMINARIO || m.id !== "SI";
const contables = todas.filter(cuenta);

const total = contables.length;
const aprobadas = contables.filter(m => estado[m.id]?.ok).length;
const pct = Math.round((aprobadas / total) * 100);

const notas = todas
  .filter(m => estado[m.id]?.ok && estado[m.id].nota !== null)
  .map(m => estado[m.id].nota);
const promedio = notas.length
  ? (notas.reduce((a, b) => a + b, 0) / notas.length).toFixed(2)
  : "–";

// ================= DIBUJAR =================
const root = dv.container.createDiv({ cls: "carrera" });

// --- barra de progreso ---
const head = root.createDiv({ cls: "carrera-progreso" });
head.createDiv({ cls: "carrera-titulo", text: "Ingeniería en Sistemas de Información" });

const barra = head.createDiv({ cls: "carrera-barra" });
const relleno = barra.createDiv({ cls: "carrera-relleno" });
relleno.style.width = pct + "%";
barra.createDiv({ cls: "carrera-pct", text: pct + "%" });

head.createDiv({
  cls: "carrera-sub",
  text: `${aprobadas} de ${total} materias aprobadas · Promedio ${promedio}`,
});

// --- planificador ---
const grid = root.createDiv({ cls: "carrera-grid" });

niveles.forEach((nivel, i) => {
  const col = grid.createDiv({ cls: "carrera-col" });
  col.createDiv({ cls: "carrera-nivel", text: `Nvl ${i + 1}` });

  for (const m of nivel.materias) {
    const ok = estado[m.id]?.ok;

    // el orden es la prioridad: aprobada > lista para rendir > regularizada
    let claseEstado = "";
    if (ok) claseEstado = " ok";
    else if (puedeRendir(m)) claseEstado = " rendir";
    else if (regularizada(m.id)) claseEstado = " reg";

    // las 2 últimas columnas abren el tooltip hacia la izquierda para no cortarse
    const card = col.createDiv({
      cls: "carrera-card" + claseEstado + (i >= 3 ? " der" : ""),
    });

    card.createDiv({ cls: "carrera-nombre", text: m.nombre });
    card.createDiv({ cls: "carrera-id", text: m.id });

    // tooltip con correlativas (solo aparece al pasar el mouse)
    const tip = card.createDiv({ cls: "carrera-tip" });
    if (!m.reg.length && !m.apr.length) tip.createDiv({ text: "Sin correlativas" });
    if (m.reg.length) tip.createDiv({ text: "Regularizadas: " + m.reg.join(", ") });
    if (m.apr.length) tip.createDiv({ text: "Aprobadas: " + m.apr.join(", ") });
    if (regularizada(m.id) && !puedeRendir(m)) {
      const faltan = [...m.reg, ...m.apr].filter(id => !aprobada(id));
      tip.createDiv({ text: "Para rendir te falta aprobar: " + faltan.join(", ") });
    }
  }
});