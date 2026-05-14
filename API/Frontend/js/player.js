/* =========================================================
   MatíasTube · player.js
   Página reproductora: carga video, comentarios y recomendados
   Endpoints usados:
     GET  /videos/{video_id}
     GET  /videos/{video_id}/comentarios
     POST /videos/{video_id}/comentarios
     GET  /videos/{video_id}/recomendados
   ========================================================= */

const API_BASE = 'http://localhost:8000';

// ── Obtener el ID del video desde la URL ────────────────
const params  = new URLSearchParams(window.location.search);
const videoId = params.get('id');

if (!videoId) {
  // Si no hay ID, redirigir al inicio
  location.href = 'index.html';
}

// ── Referencias al DOM ──────────────────────────────────
const videoPlayer              = document.getElementById('videoPlayer');
const videoTitle               = document.getElementById('videoTitle');
const videoBadge               = document.getElementById('videoBadge');
const videoIdLabel             = document.getElementById('videoId');
const commentsContainer        = document.getElementById('commentsContainer');
const commentInput             = document.getElementById('commentInput');
const submitComment            = document.getElementById('submitComment');
const recommendationsContainer = document.getElementById('recommendationsContainer');

// ── Cargar datos del video: GET /videos/{video_id} ──────
async function loadVideo() {
  try {
    const response = await fetch(`${API_BASE}/videos/${videoId}`);
    if (!response.ok) throw new Error(`Error ${response.status}`);
    const video = await response.json();

    // Actualizar título de la pestaña
    document.title = `${video.titulo} · MatíasTube`;

    // Reproducir
    videoPlayer.src = video.source;

    // Título
    videoTitle.textContent = video.titulo;

    // Badge público/privado
    videoBadge.textContent = video.es_publico ? 'Público' : 'Privado';
    videoBadge.className = `badge ${video.es_publico ? 'badge-public' : 'badge-private'}`;

    // ID
    videoIdLabel.textContent = `Video #${video.id}`;

  } catch (err) {
    videoTitle.textContent = 'No se pudo cargar el video.';
    console.error('loadVideo:', err);
  }
}

// ── Cargar comentarios: GET /videos/{video_id}/comentarios
async function loadComments() {
  commentsContainer.textContent = '';

  try {
    const response = await fetch(`${API_BASE}/videos/${videoId}/comentarios`);
    if (!response.ok) throw new Error(`Error ${response.status}`);
    const comments = await response.json();

    if (!Array.isArray(comments) || comments.length === 0) {
      const msg = document.createElement('p');
      msg.className = 'no-comments';
      msg.textContent = 'Aún no hay comentarios. ¡Sé el primero!';
      commentsContainer.appendChild(msg);
      return;
    }

    comments.forEach(comment => {
      commentsContainer.appendChild(buildCommentItem(comment));
    });

  } catch (err) {
    const errMsg = document.createElement('p');
    errMsg.className = 'no-comments';
    errMsg.textContent = 'No se pudieron cargar los comentarios.';
    commentsContainer.appendChild(errMsg);
    console.error('loadComments:', err);
  }
}

// ── Construir elemento de comentario (sin innerHTML) ────
function buildCommentItem(comment) {
  const item = document.createElement('div');
  item.className = 'comment-item';

  const texto = document.createElement('p');
  texto.textContent = comment.texto;

  const meta = document.createElement('span');
  meta.className = 'comment-id';
  meta.textContent = `Comentario #${comment.id}`;

  item.appendChild(texto);
  item.appendChild(meta);
  return item;
}

// ── Enviar comentario: POST /videos/{video_id}/comentarios
submitComment.addEventListener('click', async () => {
  const texto = commentInput.value.trim();
  if (!texto) return;

  submitComment.disabled = true;

  try {
    const response = await fetch(`${API_BASE}/videos/${videoId}/comentarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texto, video_id: parseInt(videoId) })
    });

    if (!response.ok) throw new Error(`Error ${response.status}`);

    const nuevoComentario = await response.json();
    commentInput.value = '';

    // Quitar el mensaje "sin comentarios" si existe
    const noComments = commentsContainer.querySelector('.no-comments');
    if (noComments) noComments.remove();

    // Insertar el nuevo comentario al tope
    const item = buildCommentItem(nuevoComentario);
    commentsContainer.insertBefore(item, commentsContainer.firstChild);

  } catch (err) {
    console.error('submitComment:', err);
  } finally {
    submitComment.disabled = false;
  }
});

// Permitir Ctrl+Enter para enviar comentario
commentInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.ctrlKey) {
    submitComment.click();
  }
});

// ── Cargar recomendados: GET /videos/{video_id}/recomendados
async function loadRecommendations() {
  recommendationsContainer.textContent = '';

  try {
    const response = await fetch(`${API_BASE}/videos/${videoId}/recomendados`);
    if (!response.ok) throw new Error(`Error ${response.status}`);
    const recoms = await response.json();

    if (!Array.isArray(recoms) || recoms.length === 0) {
      const msg = document.createElement('p');
      msg.className = 'no-comments';
      msg.textContent = 'No hay videos recomendados.';
      recommendationsContainer.appendChild(msg);
      return;
    }

    recoms.forEach((video, index) => {
      const card = buildRecCard(video, index);
      recommendationsContainer.appendChild(card);
    });

  } catch (err) {
    const errMsg = document.createElement('p');
    errMsg.className = 'no-comments';
    errMsg.textContent = 'No se pudieron cargar los recomendados.';
    recommendationsContainer.appendChild(errMsg);
    console.error('loadRecommendations:', err);
  }
}

// ── Construir tarjeta de recomendado (sin innerHTML) ────
function buildRecCard(video, index) {
  const card = document.createElement('div');
  card.className = 'rec-card';
  card.style.animationDelay = `${index * 0.06}s`;
  card.setAttribute('tabindex', '0');
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `Reproducir: ${video.titulo}`);

  const thumb = document.createElement('div');
  thumb.className = 'rec-thumb';
  thumb.textContent = '▶';

  const info = document.createElement('div');
  info.className = 'rec-info';

  const title = document.createElement('p');
  title.className = 'rec-title';
  title.textContent = video.titulo;

  const badge = document.createElement('span');
  badge.className = `rec-badge ${video.es_publico ? 'pub' : 'priv'}`;
  badge.textContent = video.es_publico ? 'Público' : 'Privado';

  info.appendChild(title);
  info.appendChild(badge);

  card.appendChild(thumb);
  card.appendChild(info);

  const goToVideo = () => {
    location.href = `player.html?id=${video.id}`;
  };

  card.addEventListener('click', goToVideo);
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') goToVideo();
  });

  return card;
}

// ── Inicializar todo ────────────────────────────────────
async function init() {
  await loadVideo();
  await loadComments();
  await loadRecommendations();
}

init();