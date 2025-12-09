// dm.js

const API_BASE = "http://localhost:5000/api"; // cambia al puerto real

// Cambio de pestañas
document.querySelectorAll("nav button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.tab;
    document
      .querySelectorAll(".tab")
      .forEach((s) => s.classList.remove("active"));
    document.getElementById(`tab-${tab}`).classList.add("active");
  });
});

// -------- ARMAS --------
const formArma = document.getElementById("form-arma");
const tablaArmasBody = document.querySelector("#tabla-armas tbody");

async function cargarArmas() {
  const res = await fetch(`${API_BASE}/armas`);
  const armas = await res.json();
  tablaArmasBody.innerHTML = "";
  armas.forEach((arma) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${arma.idArma}</td>
      <td>${arma.tipoArma}</td>
      <td>${arma.dano}</td>
      <td>
        <button data-edit="${arma.idArma}">Editar</button>
        <button data-del="${arma.idArma}">Borrar</button>
      </td>
    `;
    tablaArmasBody.appendChild(tr);
  });
}

formArma.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(formArma);
  const id = fd.get("idArma");

  const data = {
    tipoArma: fd.get("tipoArma"),
    dano: fd.get("dano"),
    intentoAtaque: fd.get("intentoAtaque"),
    habilidades: fd.get("habilidades"),
    lore: fd.get("lore"),
  };

  if (id) {
    // UPDATE
    await fetch(`${API_BASE}/armas/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  } else {
    // CREATE
    await fetch(`${API_BASE}/armas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  }

  formArma.reset();
  await cargarArmas();
});

// manejar clics de editar / borrar
tablaArmasBody.addEventListener("click", async (e) => {
  const editId = e.target.dataset.edit;
  const delId = e.target.dataset.del;

  if (editId) {
    const res = await fetch(`${API_BASE}/armas/${editId}`);
    const arma = await res.json();
    formArma.idArma.value = arma.idArma;
    formArma.tipoArma.value = arma.tipoArma;
    formArma.dano.value = arma.dano;
    formArma.intentoAtaque.value = arma.intentoAtaque || "";
    formArma.habilidades.value = arma.habilidades || "";
    formArma.lore.value = arma.lore || "";
  }

  if (delId) {
    if (confirm("¿Eliminar arma?")) {
      await fetch(`${API_BASE}/armas/${delId}`, { method: "DELETE" });
      await cargarArmas();
    }
  }
});

// Carga inicial
cargarArmas();
