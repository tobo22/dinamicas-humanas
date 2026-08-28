const LEVELS = ["Nulo", "Poco", "Normal", "Bastante", "Total"];
const TRAITS = ["openness", "conscientiousness", "extraversion", "agreeableness", "neuroticism"];
const CHARACTERISTICS = [
    { id: "creative", name: "Creativo", info: "Genera ideas originales." },
    { id: "imaginative", name: "Imaginativo", info: "Representación mental activa." },
    { id: "curious", name: "Curioso", info: "Interés por aprender." },
    { id: "independent", name: "Independiente", info: "Prefiere autonomía." },
    { id: "reserved", name: "Reservado", info: "Mantiene cierta distancia social." },
    { id: "social", name: "Sociable", info: "Busca contacto interpersonal." },
    { id: "assertive", name: "Asertivo", info: "Expresa ideas directamente." },
    { id: "empathetic", name: "Empático", info: "Sensible a estados emocionales." },
    { id: "competitive", name: "Competitivo", info: "Busca superar a otros." },
    { id: "cooperative", name: "Cooperativo", info: "Prioriza el trabajo en equipo." },
    { id: "perfectionist", name: "Perfeccionista", info: "Atención extrema a errores." },
    { id: "impulsive", name: "Impulsivo", info: "Actúa sin pensar demasiado." },
    { id: "patient", name: "Paciente", info: "Tolera esperas." },
    { id: "impatient", name: "Impaciente", info: "Incomodidad ante demoras." },
    { id: "criticism", name: "Sensible a la crítica", info: "Afectado por juicios negativos." },
    { id: "approval", name: "Busca aprobación", info: "Valora la validación." },
    { id: "space", name: "Necesita espacio", info: "Requiere momentos a solas." },
    { id: "avoidConflict", name: "Evita confrontaciones", info: "Esquiva discusiones." },
    { id: "confrontational", name: "Confrontativo", info: "Aborda conflictos de frente." },
    { id: "analytical", name: "Analítico", info: "Descompone lógicamente situaciones." },
    { id: "intuitive", name: "Intuitivo", info: "Confía en impresiones." },
    { id: "spontaneous", name: "Espontáneo", info: "Poca planificación." },
    { id: "controlling", name: "Controlador", info: "Intenta dominar el entorno." },
    { id: "flexible", name: "Flexible", info: "Se adapta a cambios." },
    { id: "distrustful", name: "Desconfiado", info: "Cuestiona intenciones ajenas." },
    { id: "optimistic", name: "Optimista", info: "Anticipa lo positivo." },
    { id: "pessimistic", name: "Pesimista", info: "Anticipa lo negativo." },
    { id: "protective", name: "Protector", info: "Cuida a personas cercanas." },
    { id: "adventurous", name: "Aventurero", info: "Busca nuevas vivencias." },
    { id: "traditional", name: "Tradicional", info: "Valora la costumbre." },
    { id: "adaptable", name: "Adaptable", info: "Modifica su conducta al entorno." },
    { id: "persistent", name: "Persistente", info: "Persevera en objetivos." },
    { id: "emotional", name: "Emocional", info: "Expresión emocional viva." },
    { id: "rational", name: "Racional", info: "Prioriza el análisis y la lógica." },
    { id: "direct", name: "Directo", info: "Comunicación clara." },
    { id: "diplomatic", name: "Diplomático", info: "Mantiene la paz comunicativa." },
    { id: "jealous", name: "Celoso", info: "Alerta ante posibles amenazas." },
    { id: "humorous", name: "Bromista", info: "Utiliza el humor con frecuencia." },
    { id: "serious", name: "Serio", info: "Mantiene un trato sobrio." },
    { id: "leader", name: "Líder", info: "Toma iniciativa y coordina." },
    { id: "follower", name: "Seguidor", info: "Prefiere acatar directrices." },
    { id: "recognition", name: "Busca reconocimiento", info: "Desea notoriedad por sus logros." },
    { id: "tolerant", name: "Tolerante", info: "Acepta la diversidad de opiniones." }
];

let people = JSON.parse(localStorage.getItem("personaPeople") || "[]");
let editingId = null;
let selectedA = null;
let selectedB = null;
let currentSituation = "discussion";
let editingTraits = { openness: 2, conscientiousness: 2, extraversion: 2, agreeableness: 2, neuroticism: 2 };
let editingCharacteristics = {};

const peopleGrid = document.getElementById("peopleGrid");
const creator = document.getElementById("creator");
const personName = document.getElementById("personName");
const personAge = document.getElementById("personAge");
const inventoryList = document.getElementById("inventoryList");

/* CARGAR DESDE JSON INICIAL SI ESTÁ VACÍO */
if (people.length === 0) {
    fetch("scripts/personaje.json")
        .then(res => res.json())
        .then(data => {
            people = data;
            savePeople();
            renderPeople();
            renderInventory();
        })
        .catch(() => {});
}

/* NAVEGACIÓN */
document.querySelectorAll(".nav-button").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".nav-button").forEach(b => b.classList.remove("active"));
        button.classList.add("active");
        const view = button.dataset.view;
        document.getElementById("compareView").classList.toggle("hidden", view !== "compare");
        document.getElementById("peopleView").classList.toggle("hidden", view !== "people");
    });
});

/* NIVELES CREADOR */
document.querySelectorAll(".level-buttons").forEach(container => {
    const trait = container.dataset.level;
    LEVELS.forEach((level, index) => {
        const button = document.createElement("button");
        button.className = "level-button";
        if (index === 2) button.classList.add("active");
        button.textContent = level;
        button.addEventListener("click", () => {
            editingTraits[trait] = index;
            updateTraitUI(trait);
        });
        container.appendChild(button);
    });
});

function updateTraitUI(trait) {
    const row = document.querySelector(`.level-row[data-trait="${trait}"]`);
    const buttons = row.querySelectorAll(".level-button");
    buttons.forEach((b, idx) => b.classList.toggle("active", idx === editingTraits[trait]));
    row.querySelector(`[data-current="${trait}"]`).textContent = LEVELS[editingTraits[trait]];
}

function buildCharacteristics() {
    const grid = document.getElementById("characteristicGrid");
    grid.innerHTML = "";
    CHARACTERISTICS.forEach(c => {
        if (editingCharacteristics[c.id] === undefined) editingCharacteristics[c.id] = 0;
        const wrapper = document.createElement("div");
        wrapper.className = "characteristic";
        
        const name = document.createElement("div");
        name.className = "characteristic-name";
        name.innerHTML = `${c.name} <button class="info-button small-info" data-info-title="${c.name}" data-info="${c.info}">i</button>`;
        
        const levels = document.createElement("div");
        levels.className = "mini-levels";
        for (let i = 0; i < 5; i++) {
            const lvl = document.createElement("button");
            lvl.className = "mini-level";
            if (i === editingCharacteristics[c.id]) lvl.classList.add("active");
            lvl.title = LEVELS[i];
            lvl.addEventListener("click", () => {
                editingCharacteristics[c.id] = i;
                buildCharacteristics();
            });
            levels.appendChild(lvl);
        }
        wrapper.appendChild(name);
        wrapper.appendChild(levels);
        grid.appendChild(wrapper);
    });
    attachInfoButtons();
}

function attachInfoButtons() {
    document.querySelectorAll(".info-button").forEach(btn => {
        btn.onclick = e => {
            e.stopPropagation();
            document.querySelectorAll(".info-popup").forEach(p => p.remove());
            const popup = document.createElement("div");
            popup.className = "info-popup";
            popup.innerHTML = `<strong>${btn.dataset.infoTitle}</strong>${btn.dataset.info}`;
            document.body.appendChild(popup);
            const rect = btn.getBoundingClientRect();
            let left = Math.max(15, Math.min(rect.left, window.innerWidth - 335));
            let top = Math.max(15, Math.min(rect.bottom + 8, window.innerHeight - 150));
            popup.style.left = `${left}px`;
            popup.style.top = `${top}px`;
            setTimeout(() => {
                document.addEventListener("click", function close() {
                    popup.remove();
                    document.removeEventListener("click", close);
                }, { once: true });
            });
        };
    });
}

document.getElementById("newPersonButton").addEventListener("click", () => openCreator());

function openCreator(person = null) {
    creator.classList.remove("hidden");
    editingId = person ? person.id : null;
    document.getElementById("creatorTitle").textContent = person ? "Editar persona" : "Crear persona";
    personName.value = person ? person.name : "";
    personAge.value = person && person.age ? person.age : "";
    editingTraits = person ? { ...person.traits } : { openness: 2, conscientiousness: 2, extraversion: 2, agreeableness: 2, neuroticism: 2 };
    editingCharacteristics = person ? { ...person.characteristics } : {};
    document.querySelectorAll('input[name="attachment"]').forEach(inp => {
        inp.checked = inp.value === (person ? person.attachment : "Seguro");
    });
    TRAITS.forEach(updateTraitUI);
    buildCharacteristics();
    creator.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeCreator() {
    creator.classList.add("hidden");
    editingId = null;
}
document.getElementById("closeCreator").addEventListener("click", closeCreator);
document.getElementById("cancelPerson").addEventListener("click", closeCreator);

document.getElementById("savePerson").addEventListener("click", () => {
    const name = personName.value.trim();
    if (!name) return personName.focus();
    const age = parseInt(personAge.value) || null;
    const attachment = document.querySelector('input[name="attachment"]:checked').value;
    const person = {
        id: editingId || Date.now(),
        name,
        age,
        attachment,
        traits: { ...editingTraits },
        characteristics: { ...editingCharacteristics }
    };
    if (editingId) {
        const idx = people.findIndex(p => p.id === editingId);
        if (idx !== -1) people[idx] = person;
    } else {
        people.push(person);
    }
    savePeople();
    renderPeople();
    renderInventory();
    closeCreator();
});

function savePeople() {
    localStorage.setItem("personaPeople", JSON.stringify(people));
}

function renderPeople() {
    peopleGrid.innerHTML = "";
    if (people.length === 0) {
        peopleGrid.innerHTML = `<div class="empty">Todavía no creaste ninguna persona.<br><br>Creá una para empezar.</div>`;
        return;
    }
    people.forEach((person, index) => {
        const card = document.createElement("div");
        card.className = "person-card";
        card.draggable = true;
        const color = getPersonColor(person);
        const tags = getActiveCharacteristics(person).slice(0, 4).map(item => `<span class="person-tag">${item.name}</span>`).join("");
        const ageLabel = person.age ? ` (${person.age} años)` : "";
        card.innerHTML = `
            <div class="person-accent" style="background:${color}"></div>
            <div class="person-index">PERSONA ${String(index + 1).padStart(2,"0")}</div>
            <div class="person-name">${escapeHTML(person.name)}</div>
            <div class="person-attachment">Apego ${person.attachment}${ageLabel}</div>
            <div class="person-tags">${tags}</div>
            <div class="card-actions">
                <button class="card-action edit-card">✎</button>
                <button class="card-action delete-card">×</button>
            </div>
        `;
        card.addEventListener("dragstart", e => {
            e.dataTransfer.setData("personId", String(person.id));
            card.classList.add("dragging");
        });
        card.addEventListener("dragend", () => card.classList.remove("dragging"));
        card.addEventListener("click", () => openMobileSelector(person.id));
        
        card.querySelector(".edit-card").addEventListener("click", e => {
            e.stopPropagation();
            openCreator(person);
        });
        card.querySelector(".delete-card").addEventListener("click", e => {
            e.stopPropagation();
            deletePerson(person.id);
        });
        peopleGrid.appendChild(card);
    });
}

function deletePerson(id) {
    people = people.filter(p => p.id !== id);
    if (selectedA && selectedA.id === id) selectedA = null;
    if (selectedB && selectedB.id === id) selectedB = null;
    savePeople();
    renderPeople();
    renderInventory();
    renderSlots();
    updateResult();
}

function renderInventory() {
    inventoryList.innerHTML = "";
    if (people.length === 0) {
        inventoryList.innerHTML = `<span style="color:#555560; font-size:10px;">Creá personas desde la pestaña "Personas".</span>`;
        return;
    }
    people.forEach(person => {
        const item = document.createElement("div");
        item.className = "inventory-card";
        item.draggable = true;
        item.textContent = person.name;
        item.addEventListener("dragstart", e => e.dataTransfer.setData("personId", String(person.id)));
        item.addEventListener("click", () => openMobileSelector(person.id));
        inventoryList.appendChild(item);
    });
}

/* IMPORTAR Y EXPORTAR JSON */
document.getElementById("exportJSON").addEventListener("click", () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(people, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "personajes.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
});

document.getElementById("importJSON").addEventListener("click", () => {
    document.getElementById("importFile").click();
});

document.getElementById("importFile").addEventListener("change", e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(evt) {
        try {
            const imported = JSON.parse(evt.target.result);
            if (Array.isArray(imported)) {
                people = imported;
                savePeople();
                renderPeople();
                renderInventory();
            }
        } catch(err) {
            alert("El archivo subido no es un JSON válido.");
        }
    };
    reader.readAsText(file);
});

/* SELECCIÓN MÓVIL SIN ARRASTRAR */
function openMobileSelector(personId) {
    const person = people.find(p => p.id === personId);
    if (!person) return;
    
    const overlay = document.createElement("div");
    overlay.className = "mobile-selector-overlay";
    overlay.innerHTML = `
        <div class="mobile-selector-modal">
            <h3>${escapeHTML(person.name)}</h3>
            <p>¿En qué posición deseas colocar esta persona?</p>
            <div class="mobile-selector-options">
                <button class="mobile-selector-btn" id="selectForA">Asignar a Persona A</button>
                <button class="mobile-selector-btn" id="selectForB">Asignar a Persona B</button>
                <button class="mobile-selector-btn" style="background:transparent; border:none; color:var(--muted);" id="cancelMobile">Cancelar</button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);

    overlay.querySelector("#selectForA").onclick = () => {
        selectPerson("A", personId);
        overlay.remove();
    };
    overlay.querySelector("#selectForB").onclick = () => {
        selectPerson("B", personId);
        overlay.remove();
    };
    overlay.querySelector("#cancelMobile").onclick = () => overlay.remove();
    overlay.onclick = e => { if (e.target === overlay) overlay.remove(); };
}

/* DROP ZONES */
document.querySelectorAll(".drop-zone").forEach(zone => {
    zone.addEventListener("dragover", e => {
        e.preventDefault();
        zone.classList.add("drag-over");
    });
    zone.addEventListener("dragleave", () => zone.classList.remove("drag-over"));
    zone.addEventListener("drop", e => {
        e.preventDefault();
        zone.classList.remove("drag-over");
        const id = Number(e.dataTransfer.getData("personId"));
        selectPerson(zone.dataset.slot, id);
    });
});

function selectPerson(slot, id) {
    const person = people.find(p => p.id === id);
    if (!person) return;
    if (slot === "A") selectedA = person;
    if (slot === "B") selectedB = person;
    renderSlots();
    updateResult();
}

function renderSlots() {
    renderSlot("dropA", selectedA, "A");
    renderSlot("dropB", selectedB, "B");
}

function renderSlot(elementId, person, slot) {
    const el = document.getElementById(elementId);
    if (!person) {
        el.innerHTML = `
            <div class="placeholder">
                <strong>PERSONA ${slot}</strong>
                Arrastrá o tocá una persona
            </div>
        `;
        return;
    }
    const color = getPersonColor(person);
    const tags = getActiveCharacteristics(person).slice(0, 4).map(item => `<span class="person-tag">${item.name}</span>`).join("");
    const ageText = person.age ? ` • ${person.age} años` : "";
    el.innerHTML = `
        <div class="selected">
            <button class="selected-remove" data-slot="${slot}">×</button>
            <div class="selected-dot" style="background:${color}"></div>
            <h2>${escapeHTML(person.name)}</h2>
            <p>Apego ${person.attachment}${ageText}</p>
            <div class="selected-tags">${tags}</div>
        </div>
    `;
    el.querySelector(".selected-remove").addEventListener("click", e => {
        e.stopPropagation();
        if (slot === "A") selectedA = null;
        if (slot === "B") selectedB = null;
        renderSlots();
        updateResult();
    });
}

/* SITUACIONES */
document.querySelectorAll(".situation").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".situation").forEach(s => s.classList.remove("active"));
        btn.classList.add("active");
        currentSituation = btn.dataset.situation;
        updateResult();
    });
});

/* SIMULACIÓN CON IMPACTO DE EDAD */
function updateResult() {
    const result = document.getElementById("result");
    if (!selectedA || !selectedB) {
        result.classList.remove("visible");
        return;
    }

    const titleMap = {
        discussion: "Ante una discusión o desacuerdo",
        message: "Ante un mensaje dejado en visto",
        space: "Cuando una parte pide espacio",
        criticism: "Frente a una crítica o corrección",
        jealousy: "Ante una situación de duda o celos",
        failure: "Frente a una frustración o fracaso",
        change: "Ante un cambio imprevisto de planes",
        affection: "Ante demostraciones abiertas de afecto",
        team: "Al momento de cooperar y delegar tareas"
    };

    document.getElementById("resultTitle").textContent = `${selectedA.name} y ${selectedB.name}`;
    document.getElementById("resultSituation").textContent = titleMap[currentSituation] || "";
    document.getElementById("dotA").style.background = getPersonColor(selectedA);
    document.getElementById("dotB").style.background = getPersonColor(selectedB);
    document.getElementById("reactionNameA").textContent = selectedA.name;
    document.getElementById("reactionNameB").textContent = selectedB.name;

    const reactionsA = getReaction(selectedA, selectedB, currentSituation);
    const reactionsB = getReaction(selectedB, selectedA, currentSituation);
    const dynamic = generateDynamic(selectedA, selectedB, currentSituation);

    document.getElementById("reactionA").innerHTML = reactionsA.map(r => `<li>${r}</li>`).join("");
    document.getElementById("reactionB").innerHTML = reactionsB.map(r => `<li>${r}</li>`).join("");
    document.getElementById("dynamicText").textContent = dynamic.text;
    document.getElementById("tensionText").textContent = " " + dynamic.tension;

    result.classList.remove("visible");
    requestAnimationFrame(() => result.classList.add("visible"));
}

function getReaction(p, other, sit) {
    const r = [];
    const c = p.characteristics || {};
    const t = p.traits || {};
    const getC = id => c[id] || 0;

    // 1. Reacción por Apego
    const attachmentReactions = {
        discussion: { "Ansioso": "Teme que el conflicto ponga en riesgo el vínculo y busca resolverlo con urgencia.", "Evitativo": "Siente saturación emocional y tiende a retirarse o cerrar la conversación.", "Temeroso-evitativo": "Oscila entre la necesidad de hacerse escuchar y las ganas de aislarse.", "Seguro": "Aborda el desacuerdo con calma, priorizando el entendimiento mutuo." },
        message: { "Ansioso": "El silencio le genera hipervigilancia y especulaciones sobre un rechazo.", "Evitativo": "Interpreta el visto de forma neutral o como espacio personal.", "Temeroso-evitativo": "Interpreta la demora como confirmación de desinterés.", "Seguro": "Asume motivos cotidianos para la demora sin tomarlo personal." },
        space: { "Ansioso": "Siente la petición como una amenaza de abandono.", "Evitativo": "Acepta el espacio con alivio y reafirma su autosuficiencia.", "Temeroso-evitativo": "Acepta la distancia pero le genera resentimiento.", "Seguro": "Respeta la necesidad de pausa entendiendo que ayuda a la relación." },
        criticism: { "Ansioso": "Lleva la crítica al plano personal interpretándola como una falla en su valía.", "Evitativo": "Minimiza el comentario para no mostrar vulnerabilidad.", "Temeroso-evitativo": "Siente profunda herida emocional y reacciona de forma defensiva.", "Seguro": "Escucha el señalamiento separándolo de su autoconcepto." },
        jealousy: { "Ansioso": "Requiere reaseguros constantes para calmar la sospecha.", "Evitativo": "Ignora la emoción exteriormente pero marca distancia emocional.", "Temeroso-evitativo": "Siente desconfianza intensa y activa mecanismos de autoprotección.", "Seguro": "Expresa sus dudas de forma clara procurando no hacer acusaciones." },
        failure: { "Ansioso": "Busca contención externa inmediata para procesar la frustración.", "Evitativo": "Prefiere procesar el tropiezo en soledad.", "Temeroso-evitativo": "Tiende a culparse en exceso o a abandonar la tarea.", "Seguro": "Regula la frustración reconociendo el tropiezo como aprendizaje." },
        change: { "Ansioso": "La falta de previsibilidad le genera inquietud.", "Evitativo": "Se adapta con frialdad enfocándose solo en lo pragmático.", "Temeroso-evitativo": "Siente desconfianza ante el cambio.", "Seguro": "Fluye con la reorganización de planes con flexibilidad." },
        affection: { "Ansioso": "Recibe el afecto con intensidad pero requiere validación continua.", "Evitativo": "Siente cierta incomodidad ante la cercanía afectiva explícita.", "Temeroso-evitativo": "Desea la demostración pero le produce alarma la intimidad.", "Seguro": "Recibe y corresponde el afecto de manera natural." },
        team: { "Ansioso": "Monitorea constantemente si su trabajo satisface al grupo.", "Evitativo": "Prefiere trabajar de forma autónoma con partes independientes.", "Temeroso-evitativo": "Duda entre integrarse o mantenerse al margen por cautela.", "Seguro": "Facilita la cohesión y la colaboración fluida." }
    };

    if (attachmentReactions[sit] && attachmentReactions[sit][p.attachment]) {
        r.push(attachmentReactions[sit][p.attachment]);
    }

    // 2. Modulador por Edad
    if (p.age) {
        if (p.age < 21) {
            r.push("Por su etapa de desarrollo, sus reacciones tienden a manifestarse con mayor intensidad o reactividad inmediata.");
        } else if (p.age >= 50) {
            r.push("Su experiencia de vida le aporta perspectiva para matizar la urgencia del evento.");
        }
    }

    // 3. Características clave
    if (sit === "discussion") {
        if (getC("confrontational") >= 3) r.push("Aborda la diferencia de frente sin esquivar el choque.");
        if (getC("avoidConflict") >= 3) r.push("Aplica tácticas de apaciguamiento para no escalar la tensión.");
        if (getC("analytical") >= 3 || getC("rational") >= 3) r.push("Intenta desglosar la discusión en puntos lógicos.");
        if (getC("impulsive") >= 3) r.push("Puede reaccionar con acaloramiento en el calor del momento.");
    }

    if (sit === "message") {
        if (getC("impatient") >= 3) r.push("Revisa el teléfono recurrentemente esperando respuesta veloz.");
        if (getC("distrustful") >= 3) r.push("Asume que la demora oculta intenciones deliberadas.");
    }

    if (sit === "space" && getC("controlling") >= 3) {
        r.push("Intenta poner condiciones o plazos a la distancia solicitada.");
    }

    if (r.length < 2) {
        if (t.extraversion >= 3) r.push("Mantiene una actitud expresiva durante el evento.");
        else r.push("Mantiene una conducta medida y adaptable según el contexto.");
    }

    return r;
}

function generateDynamic(a, b, sit) {
    const ca = a.characteristics || {};
    const cb = b.characteristics || {};
    const hasA = id => (ca[id] || 0) >= 3;
    const hasB = id => (cb[id] || 0) >= 3;

    // Diferencia de edad como factor
    let ageGapText = "";
    if (a.age && b.age && Math.abs(a.age - b.age) >= 15) {
        const older = a.age > b.age ? a.name : b.name;
        ageGapText = ` Existe una diferencia generacional relevante donde ${older} puede adoptar un rol de mayor mentoría o expectativa de madurez.`;
    }

    if ((hasA("controlling") || hasA("leader")) && (hasB("controlling") || hasB("leader"))) {
        return {
            text: `${a.name} y ${b.name} poseen tendencias a dirigir y tomar el control.${ageGapText}`,
            tension: "Peligro de lucha de poder o imposición sobre quién define las reglas."
        };
    }

    if (a.attachment === "Ansioso" && b.attachment === "Evitativo") {
        return {
            text: `${a.name} reactiva su necesidad de cercanía mientras ${b.name} busca poner distancia.${ageGapText}`,
            tension: "Ciclo de persecución-distanciamiento."
        };
    }

    return {
        text: `La interacción entre ${a.name} y ${b.name} estará guiada por el cruce entre sus apegos y madurez.${ageGapText}`,
        tension: "Manejo divergente de las expectativas emocionales en la interacción."
    };
}

function getActiveCharacteristics(person) {
    const list = [];
    if (!person.characteristics) return list;
    CHARACTERISTICS.forEach(c => {
        const val = person.characteristics[c.id];
        if (val && val >= 3) list.push({ name: c.name, level: val });
    });
    return list;
}

function getPersonColor(person) {
    const map = {
        "Seguro": "#36d399",
        "Ansioso": "#ff5c70",
        "Evitativo": "#4da6ff",
        "Temeroso-evitativo": "#9b5cff"
    };
    return map[person.attachment] || "#9b5cff";
}

function escapeHTML(text) {
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

/* INICIALIZACIÓN */
renderPeople();
renderInventory();