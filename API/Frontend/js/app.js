/* =========================================================
   MatíasTube · app.js
   Página principal: carga lista de videos desde el backend
   Endpoint base: GET /videos/
   ========================================================= */

const API_BASE = 'http://localhost:8000';

// ── Referencias al DOM ──────────────────────────────────
const videoGrid    = document.getElementById('video-grid');
const emptyMessage = document.getElementById('emptyMessage');
const searchInput  = document.getElementById('searchInput');
const searchBtn    = document.getElementById('searchBtn');
const catChips     = document.querySelectorAll('.cat-chip');

// Estado local
let allVideos    = [];
let activeFilter = 'all';
let searchTerm   = '';

// ── Cargar videos desde el backend: GET /videos/ ────────
async function loadVideos() {
  showSkeletons();
  try {
    const response = await fetch(`${API_BASE}/videos/`);
    if (!response.ok) throw new Error(`Error ${response.status}`);
    const data = await response.json();
    allVideos = Array.isArray(data) ? data : [];
    renderVideos();
  } catch (err) {
    videoGrid.textContent = '';
    showEmpty('No se pudo conectar con el servidor. Verifica que el backend esté corriendo.');
    console.error('loadVideos:', err);
  }
}

// ── Renderizar tarjetas según filtro activo y búsqueda ──
function renderVideos() {
  const filtered = allVideos.filter(video => {
    const matchesFilter =
      activeFilter === 'all' ||
      (activeFilter === 'public'  &&  video.es_publico) ||
      (activeFilter === 'private' && !video.es_publico);

    const matchesSearch =
      searchTerm === '' ||
      video.titulo.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  videoGrid.textContent = '';

  if (filtered.length === 0) {
    showEmpty('No se encontraron videos con esos criterios.');
    return;
  }

  hideEmpty();
  filtered.forEach((video, index) => {
    videoGrid.appendChild(buildVideoCard(video, index));
  });
}

// ── Construir tarjeta (con portada) ─────────────────────
function buildVideoCard(video, index) {
  const card = document.createElement('article');
  card.className = 'video-card';
  card.style.animationDelay = `${index * 0.04}s`;
  card.setAttribute('tabindex', '0');
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `Reproducir: ${video.titulo}`);

  // ── Portada ──
  const thumb = document.createElement('div');
  thumb.className = 'card-thumb';

  if (video.portada) {
    const img = document.createElement('img');
    img.src = video.portada;
    img.alt = video.titulo;
    img.className = 'card-cover';
    thumb.appendChild(img);
  } else {
    const thumbIcon = document.createElement('div');
    thumbIcon.className = 'card-thumb-icon';
    thumbIcon.textContent = '▶';
    thumb.appendChild(thumbIcon);
  }

  const body = document.createElement('div');
  body.className = 'card-body';

  const title = document.createElement('h3');
  title.className = 'card-title';
  title.textContent = video.titulo;

  const footer = document.createElement('div');
  footer.className = 'card-footer';

  const badge = document.createElement('span');
  badge.className = `badge ${video.es_publico ? 'badge-public' : 'badge-private'}`;
  badge.textContent = video.es_publico ? 'Público' : 'Privado';

  const idLabel = document.createElement('span');
  idLabel.className = 'card-id';
  idLabel.textContent = `#${video.id}`;

  footer.appendChild(badge);
  footer.appendChild(idLabel);
  body.appendChild(title);
  body.appendChild(footer);
  card.appendChild(thumb);
  card.appendChild(body);

  const goToPlayer = () => { location.href = `player.html?id=${video.id}`; };
  card.addEventListener('click', goToPlayer);
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') goToPlayer();
  });

  return card;
}

// ── Skeletons de carga ──────────────────────────────────
function showSkeletons() {
  videoGrid.textContent = '';
  hideEmpty();
  for (let i = 0; i < 8; i++) {
    const sk = document.createElement('div');
    sk.className = 'video-card';
    sk.style.pointerEvents = 'none';

    const skThumb = document.createElement('div');
    skThumb.className = 'card-thumb skeleton';

    const skBody = document.createElement('div');
    skBody.className = 'card-body';

    const skT1 = document.createElement('div');
    skT1.className = 'skeleton';
    skT1.style.cssText = 'height:13px; border-radius:4px; margin-bottom:8px;';

    const skT2 = document.createElement('div');
    skT2.className = 'skeleton';
    skT2.style.cssText = 'height:13px; width:55%; border-radius:4px;';

    skBody.appendChild(skT1);
    skBody.appendChild(skT2);
    sk.appendChild(skThumb);
    sk.appendChild(skBody);
    videoGrid.appendChild(sk);
  }
}

function showEmpty(msg) {
  emptyMessage.textContent = msg;
  emptyMessage.hidden = false;
}

function hideEmpty() {
  emptyMessage.hidden = true;
}

// ── Búsqueda ────────────────────────────────────────────
searchInput.addEventListener('input', () => {
  searchTerm = searchInput.value.trim();
  renderVideos();
});

searchBtn.addEventListener('click', () => {
  searchTerm = searchInput.value.trim();
  renderVideos();
});

// ── Categorías / Artistas ───────────────────────────────
catChips.forEach(chip => {
  chip.addEventListener('click', async () => {
    catChips.forEach(c => c.classList.remove('active'));
    chip.classList.add('active');

    const artista = chip.dataset.artista;
    if (artista) {
      // Llamada al backend para filtrar por artista
      showSkeletons();
      try {
        const response = await fetch(`${API_BASE}/videos/artista/${artista}`);
        if (!response.ok) throw new Error(`Error ${response.status}`);
        const data = await response.json();
        allVideos = Array.isArray(data) ? data : [];
        renderVideos();
      } catch (err) {
        showEmpty('No se pudo cargar videos de ese artista.');
        console.error('filtrar por artista:', err);
      }
    } else {
      // Filtros normales (all, public, private)
      activeFilter = chip.dataset.filter || 'all';
      renderVideos();
    }
  });
});

// ── Inicio ──────────────────────────────────────────────
loadVideos();
