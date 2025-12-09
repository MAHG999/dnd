// player.js

const API_BASE = "http://localhost:5000/api";

// Navegación entre pasos
function showStep(n) {
  document.querySelectorAll(".step").forEach((s) => s.classList.remove("active"));
  document.getElementById(`step-${n}`).classList.add("active");
}

// Botones de navegación
document.getElementById("to-step-2").onclick = () => showStep(2);
document.getElementById("to-step-3").onclick = () => showStep(3);
document.getElementById("back-1").onclick = () => showStep(1);
document.getElementById("back-2").onclick = () => showStep(2);

// Cargar catálogos (razas, clases, armas, hechizos)
async function cargarCatalogos() {
  const [razasRes, clasesRes, armasRes, hechizosRes] = await Promise.all([
    fetch(`${API_BASE}/razas`),
    fetch(`${API_BASE}/clases`),
    fetch(`${API_BASE}/armas`),
    fetch(`${API_BASE}/hechizos`)
  ]);

  const [razas, clases, armas, hechizos] = await Promise.all([
    razasRes.json(),
    clasesRes.json(),
    armasRes.json(),
    hechizosRes.json()
  ]);

  const selRaza = document.getElementById("sel-raza");
  razas.forEach(r => {
    const op = document.createElement("option");
    op.value = r.idRaza;
    op.textContent = r.nombreRaza;
    selRaza.appendChild(op);
  });

  const selClase = document.getElementById("sel-clase");
  clases.forEach(c => {
    const op = document.createElement("option");
    op.value = c.idClase;
    op.textContent = c.nombreClase;
    selClase.appendChild(op);
  });

  const selArmas = document.getElementById("sel-armas");
  armas.forEach(a => {
    const op = document.createElement("option");
    op.value = a.idArma;
    op.textContent = `${a.tipoArma} (${a.dano})`;
    selArmas.appendChild(op);
  });

  const selHechizos = document.getElementById("sel-hechizos");
  hechizos.forEach(h => {
    const op = document.createElement("option");
    op.value = h.idHechizo;
    op.textContent = `${h.nombreHechizo} (Nv ${h.nivelHechizo})`;
    selHechizos.appendChild(op);
  });
}

// Guardar personaje completo
document.getElementById("save-personaje").onclick = async () => {
  const formBasico = new FormData(document.getElementById("form-basico"));
  const formCar = new FormData(document.getElementById("form-caracteristicas"));

  // 1. Crear registro de Caracteristicas
  const carData = {
    fuerza: Number(formCar.get("fuerza")),
    destreza: Number(formCar.get("destreza")),
    constitucion: Number(formCar.get("constitucion")),
    inteligencia: Number(formCar.get("inteligencia")),
    sabiduria: Number(formCar.get("sabiduria")),
    carisma: Number(formCar.get("carisma")),
  };

  const resCar = await fetch(`${API_BASE}/caracteristicas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(carData),
  });
  const nuevaCar = await resCar.json();

  // 2. Crear hoja de personaje
  const pjData = {
    nombrePersonaje: formBasico.get("nombrePersonaje"),
    idRaza: Number(formBasico.get("idRaza")),
    idClase: Number(formBasico.get("idClase")),
    nivel: Number(formBasico.get("nivel")),
    alineamiento: formBasico.get("alineamiento"),
    // campos mínimos; luego puedes agregar trasfondo, etc.
    puntosGolpe: 10,   // placeholder
    ca: 10,            // placeholder
    iniciativa: 0,
    velocidad: 30,
    dadoGolpe: "1d10",
    idCaracteristicas: nuevaCar.idCaracteristicas
  };

  const resPj = await fetch(`${API_BASE}/personajes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(pjData),
  });
  const nuevoPj = await resPj.json();

  // 3. Vincular armas (tabla PersonajeArma)
  const selArmas = document.getElementById("sel-armas");
  const armasSeleccionadas = Array.from(selArmas.selectedOptions).map(
    (op) => Number(op.value)
  );

  for (const idArma of armasSeleccionadas) {
    await fetch(`${API_BASE}/personajes/${nuevoPj.idPersonaje}/armas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idArma }),
    });
  }

  // 4. Vincular hechizos (tabla PersonajeHechizo)
  const selHechizos = document.getElementById("sel-hechizos");
  const hechizosSeleccionados = Array.from(selHechizos.selectedOptions).map(
    (op) => Number(op.value)
  );

  for (const idHechizo of hechizosSeleccionados) {
    await fetch(`${API_BASE}/personajes/${nuevoPj.idPersonaje}/hechizos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idHechizo }),
    });
  }

  alert("Personaje creado correctamente 🎲");
  // Aquí puedes redirigir a una vista de hoja final del personaje
};

cargarCatalogos();
