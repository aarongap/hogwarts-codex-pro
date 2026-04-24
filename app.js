const grid = document.getElementById('character-grid');
const searchInput = document.getElementById('search-input');
const filterBtns = document.querySelectorAll('.filter-btn');
const statsPanel = document.getElementById('stats-panel');
const modal = document.getElementById('modal');
const modalInfo = document.getElementById('modal-info');

let allCharacters = [];
let allSpells = [];
let currentFilter = 'all';

async function init() {
    try {
        // CARGA EN PARALELO (PRO)
        const [charRes, spellRes] = await Promise.all([
            fetch('https://hp-api.onrender.com/api/characters'),
            fetch('https://hp-api.onrender.com/api/spells')
        ]);

        const rawChars = await charRes.json();
        allCharacters = rawChars.filter(c => c.image); // Calidad visual
        allSpells = await spellRes.json();
        
        render(allCharacters);
        updateStats(allCharacters);
    } catch (e) {
        grid.innerHTML = `<p style="color:red">Error de conexión al Ministerio.</p>`;
    }
}

function updateStats(list) {
    const total = list.length;
    const humans = list.filter(c => c.species === 'human').length;
    statsPanel.innerHTML = `
        <div style="color:var(--gold); font-weight:bold; margin-bottom:5px">REGISTROS: ${total}</div>
        <div style="color:#888">Humanos: ${humans}</div>
        <div style="color:#888">Otros: ${total - humans}</div>
    `;
}

function render(list) {
    grid.innerHTML = list.map(c => `
        <div class="card" onclick="openFighterSheet('${c.id}')">
            <img src="${c.image}" alt="${c.name}">
            <div class="card-info">
                <h4 style="margin:0; font-family:Cinzel">${c.name}</h4>
                <small style="color:var(--gold)">${c.house || 'Sin Casa'}</small>
            </div>
        </div>
    `).join('');
}

// LÓGICA DE FILTRADO COMBINADO (Buscador + Botones)
function applyFilters() {
    const term = searchInput.value.toLowerCase();
    const filtered = allCharacters.filter(c => {
        const matchesSearch = c.name.toLowerCase().includes(term) || c.actor.toLowerCase().includes(term);
        const matchesHouse = currentFilter === 'all' || c.house === currentFilter;
        return matchesSearch && matchesHouse;
    });
    render(filtered);
}

searchInput.addEventListener('input', applyFilters);

filterBtns.forEach(btn => {
    btn.onclick = () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.house;
        applyFilters();
    };
});

// DATA MASHUP Y BARRAS DE PODER
window.openFighterSheet = (id) => {
    const c = allCharacters.find(item => item.id === id);
    const randomSpell = allSpells[Math.floor(Math.random() * allSpells.length)];
    
    // Atributos generados dinámicamente
    const power = c.hogwartsStaff ? 98 : (c.wizard ? 85 : 40);
    const wisdom = c.yearOfBirth ? Math.min(100, Math.abs(2026 - c.yearOfBirth)) : 75;

    modalInfo.innerHTML = `
        <img src="${c.image}" style="width:100%; border-radius:15px; border: 1px solid var(--gold)">
        <div class="details">
            <h1 style="font-family:Cinzel; color:var(--gold); margin: 0 0 20px 0">${c.name}</h1>
            
            <div class="stat-container">
                <label style="font-size:0.7rem; font-weight:bold">POTENCIAL MÁGICO</label>
                <div class="stat-bar"><div class="stat-fill" style="width:${power}%"></div></div>
            </div>
            
            <div class="stat-container">
                <label style="font-size:0.7rem; font-weight:bold">SABIDURÍA ACUMULADA</label>
                <div class="stat-bar"><div class="stat-fill" style="width:${wisdom}%"></div></div>
            </div>

            <div class="spell-badge">
                <small style="color:var(--accent); font-weight:bold">HECHIZO DE COMBATE:</small><br>
                <strong style="font-size:1.1rem">${randomSpell.name}</strong><br>
                <span style="font-size:0.85rem; color:#ccc">${randomSpell.description}</span>
            </div>

            <p style="margin-top:20px; color:#666; font-size:0.8rem">Ancestría: ${c.ancestry || 'Desconocida'} | Actor: ${c.actor}</p>
        </div>
    `;
    modal.style.display = 'block';
};

document.getElementById('close-modal').onclick = () => modal.style.display = 'none';
window.onclick = (e) => { if(e.target == modal) modal.style.display = 'none'; };

init();