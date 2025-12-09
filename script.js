const fileInput = document.getElementById("excelFile");
const fileNameSpan = document.getElementById("fileName");

fileInput.addEventListener("change", handleFile, false);

function handleFile(evt) {
  const file = evt.target.files[0];
  if (!file) return;

  fileNameSpan.textContent = file.name;

  const reader = new FileReader();
  reader.onload = function (e) {
    const data = new Uint8Array(e.target.result);
    const workbook = XLSX.read(data, { type: "array" });

    // Usamos específicamente la hoja "Hoja 10"
    const sheet =
      workbook.Sheets["Hoja 10"] ||
      workbook.Sheets[workbook.SheetNames[workbook.SheetNames.length - 1]];

    if (!sheet) {
      alert("No se encontró la hoja 'Hoja 10' en el Excel.");
      return;
    }

    const personaje = parseHoja10(sheet);
    fillDashboard(personaje);
  };

  reader.readAsArrayBuffer(file);
}

// Leer valor de una celda por dirección (ej: "B1")
function v(sheet, addr) {
  const cell = sheet[addr];
  return cell ? cell.v : "";
}

// Convierte número a "+3" / "-1" / "0"
function formatSigned(num) {
  if (num === "" || num === null || typeof num === "undefined") return "";
  const n = Number(num);
  if (Number.isNaN(n)) return num;
  if (n > 0) return "+" + n;
  return String(n);
}

// Construir objeto personaje a partir de "Hoja 10" de tu archivo
function parseHoja10(sheet) {
  const pj = {};

  // Nombre
  pj.Nombre = v(sheet, "B1") || "Absalón Darkblade";

  // Clase y nivel -> "Paladín 10"
  const clase = v(sheet, "B2") || "";
  const nivel = v(sheet, "C2") || "";
  pj.ClaseNivel = `${clase} ${nivel}`.trim();

  // Info general
  pj.Raza = v(sheet, "B4");
  pj.Alineamiento = v(sheet, "B5");
  pj.Experiencia = v(sheet, "B6");
  pj.Inspiracion = v(sheet, "B7");
  pj.Competencia = formatSigned(v(sheet, "B8")); // ya viene como 4

  // CA e intento
  pj.CA_Base = v(sheet, "E2");
  pj.CA_Total = v(sheet, "F2");
  pj.IntentoAtaque = formatSigned(v(sheet, "H2"));

  // Características (valores finales en C10–C15)
  pj.Fuerza = v(sheet, "C10");
  pj.Destreza = v(sheet, "C11");
  pj.Constitucion = v(sheet, "C12");
  pj.Inteligencia = v(sheet, "C13");
  pj.Sabiduria = v(sheet, "C14");
  pj.Carisma = v(sheet, "C15");

  // Tiradas de salvación (valores calculados en C18–C23)
  pj.TS_Fuerza = formatSigned(v(sheet, "C18"));
  pj.TS_Destreza = formatSigned(v(sheet, "C19"));
  pj.TS_Constitucion = formatSigned(v(sheet, "C20"));
  pj.TS_Inteligencia = formatSigned(v(sheet, "C21"));
  pj.TS_Sabiduria = formatSigned(v(sheet, "C22"));
  pj.TS_Carisma = formatSigned(v(sheet, "C23"));

  // Habilidades: nombres en A26–A43, valores finales en C26–C43
  pj.Acrobacias = formatSigned(v(sheet, "C26"));
  pj.Atletismo = formatSigned(v(sheet, "C27"));
  pj.Arcano = formatSigned(v(sheet, "C28"));
  pj["Engaño"] = formatSigned(v(sheet, "C29"));
  pj.Historia = formatSigned(v(sheet, "C30"));
  pj.Interpretacion = formatSigned(v(sheet, "C31"));
  pj.Intimidacion = formatSigned(v(sheet, "C32"));
  pj.Investigacion = formatSigned(v(sheet, "C33"));
  pj.JuegoDeManos = formatSigned(v(sheet, "C34"));
  pj.Medicina = formatSigned(v(sheet, "C35"));
  pj.Naturaleza = formatSigned(v(sheet, "C36"));
  pj.Percepcion = formatSigned(v(sheet, "C37"));
  pj.Perspicasia = formatSigned(v(sheet, "C38"));
  pj.Persuasion = formatSigned(v(sheet, "C39"));
  pj.Religion = formatSigned(v(sheet, "C40"));
  pj.Sigilo = formatSigned(v(sheet, "C41"));
  pj.Supervivencia = formatSigned(v(sheet, "C42"));
  pj.TratoAnimales = formatSigned(v(sheet, "C43"));

  // Armas en Hoja 10 (nombre en A52–A54, el resto lo dejamos simple)
  pj.Arma1_Nombre = v(sheet, "A52");
  pj.Arma2_Nombre = v(sheet, "A53");
  pj.Arma3_Nombre = v(sheet, "A54");

  // Si quieres, puedes mapear también datos de la hoja "Armas" en el futuro.
  // De momento dejamos bono/daño/detalles en blanco o manual.
  pj.Arma1_Bono = v(sheet, "B52");
  pj.Arma1_Danio = v(sheet, "C52");
  pj.Arma1_Detalles = "";

  pj.Arma2_Bono = v(sheet, "B53")
  pj.Arma2_Danio =v(sheet, "C53");
  pj.Arma2_Detalles = "";

  pj.Arma3_Bono = v(sheet, "C54");
  pj.Arma3_Danio = v(sheet, "C54");
  pj.Arma3_Detalles = "";

  // Conjuros: por ahora vacíos (se pueden enganchar a otras hojas luego)
  pj.Conjuro1 = "";
  pj.Conjuro2 = "";
  pj.Conjuro3 = "";
  pj.Conjuro4 = "";
  pj.Conjuro5 = "";

  return pj;
}

// Poner datos en el HTML
function fillDashboard(personaje) {
  // Nombre en el título
  if (personaje.Nombre) {
    document.getElementById("nombre-personaje").textContent = personaje.Nombre;
  }

  // Rellenar cualquier elemento con data-field="Clave"
  const els = document.querySelectorAll("[data-field]");
  els.forEach((el) => {
    const key = el.getAttribute("data-field");
    if (Object.prototype.hasOwnProperty.call(personaje, key)) {
      el.textContent = personaje[key];
    } else {
      el.textContent = "";
    }
  });
}
