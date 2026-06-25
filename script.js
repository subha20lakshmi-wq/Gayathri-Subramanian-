/* =============================================
   DANCE ARTIST PORTFOLIO — script.js
   Interactivity & Upload Functionality
   ============================================= */

'use strict';

// =============================================
// GLOBAL STATE & ACCESS CONFIG
// =============================================
let state = {
  isAdmin: false,
  passcode: 'gayathri2026'
};

// =============================================
// ADMIN ACCESS CONTROL LOGIC
// =============================================
function checkAdminStatus() {
  const saved = localStorage.getItem('isAdminLoggedIn');
  if (saved === 'true') {
    state.isAdmin = true;
    document.body.classList.add('admin-mode');
  } else {
    state.isAdmin = false;
    document.body.classList.remove('admin-mode');
  }
}

function openAdminModal(event) {
  if (event) event.preventDefault();
  const modal = document.getElementById('adminModal');
  if (modal) {
    modal.classList.add('active');
    const input = document.getElementById('adminPasscode');
    if (input) {
      input.value = '';
      input.focus();
    }
  }
}

function closeAdminModal() {
  const modal = document.getElementById('adminModal');
  if (modal) {
    modal.classList.remove('active');
    const input = document.getElementById('adminPasscode');
    if (input) input.value = '';
  }
}

function togglePasscodeVisibility() {
  const input = document.getElementById('adminPasscode');
  const btn = document.querySelector('.admin-toggle-pwd');
  if (input) {
    if (input.type === 'password') {
      input.type = 'text';
      btn.textContent = '🔒';
    } else {
      input.type = 'password';
      btn.textContent = '👁️';
    }
  }
}

function handleAdminKeyPress(event) {
  if (event.key === 'Enter') {
    tryAdminUnlock();
  }
}

function tryAdminUnlock() {
  const input = document.getElementById('adminPasscode');
  const passcode = input ? input.value.trim().toLowerCase() : '';
  if (passcode === state.passcode) {
    state.isAdmin = true;
    localStorage.setItem('isAdminLoggedIn', 'true');
    document.body.classList.add('admin-mode');
    updateEditableFields();
    closeAdminModal();
    renderEvents();
    renderVideos();
    renderPhotos();
    showToast('🔓 Admin Mode Active. Editing unlocked.');
  } else {
    showToast('❌ Incorrect passcode. Please try again.');
    if (input) {
      input.value = '';
      input.focus();
    }
  }
}

function exitAdminMode() {
  state.isAdmin = false;
  localStorage.removeItem('isAdminLoggedIn');
  document.body.classList.remove('admin-mode');
  updateEditableFields();
  renderEvents();
  renderVideos();
  renderPhotos();
  showToast('🔒 Logged out. Website is in read-only mode.');
}

// =============================================
// NAVBAR SCROLL & ACTIVE LINK
// =============================================
const navbar    = document.getElementById('navbar');
const navLinks  = document.querySelectorAll('.nav-link');
const hamburger = document.getElementById('hamburger');
const navMenu   = document.getElementById('navLinks');

window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
  highlightActiveSection();
});

hamburger.addEventListener('click', () => {
  navMenu.classList.toggle('open');
});

// Close mobile menu on link click
navMenu.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => navMenu.classList.remove('open'));
});

function highlightActiveSection() {
  const sections = document.querySelectorAll('section[id]');
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 120;
    if (window.scrollY >= sectionTop) {
      current = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === '#' + current) {
      link.classList.add('active');
    }
  });
}

// =============================================
// FOOTER YEAR
// =============================================
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// =============================================
// SCROLL REVEAL ANIMATION
// =============================================
const fadeElements = document.querySelectorAll(
  '.section-header, .timeline-card, .award-card, .event-card, .about-grid, .video-card, .contact-grid'
);

fadeElements.forEach(el => el.classList.add('fade-in'));

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, 100);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

fadeElements.forEach(el => revealObserver.observe(el));

// Staggered card animations
const staggeredCards = document.querySelectorAll(
  '.award-card, .timeline-item, .event-card, .video-card'
);

staggeredCards.forEach((card, index) => {
  card.classList.add('fade-in');
  card.style.transitionDelay = `${(index % 4) * 80}ms`;
});

const cardObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      cardObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.05 });

staggeredCards.forEach(card => cardObserver.observe(card));

// =============================================
// PERSISTENT STORAGE (INDEXEDDB) FOR FILES
// =============================================
const dbName = 'DancePortfolioDB';
const storeName = 'mediaStore';

function getDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName, 1);
    request.onupgradeneeded = function(e) {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(storeName)) {
        db.createObjectStore(storeName);
      }
    };
    request.onsuccess = function(e) {
      resolve(e.target.result);
    };
    request.onerror = function(e) {
      reject(e.target.error);
    };
  });
}

async function saveMedia(key, val) {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(val, key);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.error('IndexedDB save failed:', e);
  }
}

async function getMedia(key) {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.error('IndexedDB read failed:', e);
    return null;
  }
}

async function deleteMedia(key) {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(key);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.error('IndexedDB delete failed:', e);
  }
}

// =============================================
// HERO PROFILE PHOTO UPLOAD
// =============================================
function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function previewHeroImage(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  const dataUrl = await fileToDataUrl(file);
  await saveMedia('profile_photo', dataUrl);
  displayProfilePhoto(dataUrl);
}

function displayProfilePhoto(file) {
  const preview = document.getElementById('heroImgPreview');
  const label   = document.querySelector('#heroPhotoUpload .upload-label');
  const fallback = document.getElementById('heroImgFallback');
  if (!preview) return;
  
  const url = typeof file === 'string' ? file : URL.createObjectURL(file);
  preview.src = url;
  preview.style.display = 'block';
  if (label) label.style.display = 'none';
  if (fallback) fallback.style.display = 'none';
}

// =============================================
// ABOUT PHOTO UPLOAD
// =============================================
async function previewAboutImage(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  const dataUrl = await fileToDataUrl(file);
  await saveMedia('about_photo', dataUrl);
  displayAboutPhoto(dataUrl);
}

function displayAboutPhoto(file) {
  const preview = document.getElementById('aboutImgPreview');
  const label   = document.querySelector('#aboutPhotoUpload .upload-label');
  const removeBtn = document.getElementById('btnRemoveAboutPhoto');
  const toggleBtn = document.getElementById('btnToggleAdjust');
  const fallback = document.getElementById('aboutImgFallback');
  if (!preview) return;
  
  const url = typeof file === 'string' ? file : URL.createObjectURL(file);
  preview.src = url;
  preview.style.display = 'block';
  if (label) label.style.display = 'none';
  if (fallback) fallback.style.display = 'none';
  
  // Icons are hidden by default, shown on hover
  if (removeBtn) removeBtn.style.display = 'none';
  if (toggleBtn) toggleBtn.style.display = 'none';
  
  // load saved position
  const savedPos = localStorage.getItem('about_photo_pos');
  if (savedPos) {
    document.getElementById('aboutImgPos').value = savedPos;
    preview.style.objectPosition = '50% ' + savedPos + '%';
  } else {
    preview.style.objectPosition = '50% 50%';
  }
}

async function removeAboutPhoto() {
  if (confirm('Remove this photo?')) {
    await deleteMedia('about_photo');
    localStorage.removeItem('about_photo_pos');
    const preview = document.getElementById('aboutImgPreview');
    const label   = document.querySelector('#aboutPhotoUpload .upload-label');
    const removeBtn = document.getElementById('btnRemoveAboutPhoto');
    const toggleBtn = document.getElementById('btnToggleAdjust');
    const adjustPanel = document.getElementById('aboutImgAdjust');
    const fallback = document.getElementById('aboutImgFallback');
    if (preview) {
      preview.src = '';
      preview.style.display = 'none';
    }
    if (label && state.isAdmin) label.style.display = 'flex';
    if (fallback) fallback.style.display = 'block';
    if (removeBtn) removeBtn.style.display = 'none';
    if (toggleBtn) toggleBtn.style.display = 'none';
    if (adjustPanel) adjustPanel.style.display = 'none';
    showToast('🗑️ Photo removed');
  }
}

function saveAboutPhotoPos(val) {
  localStorage.setItem('about_photo_pos', val);
}

function toggleAdjustPanel() {
  const panel = document.getElementById('aboutImgAdjust');
  if (panel) {
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
  }
}

// Show icons only on hover for About Photo (restricted to Admin Mode)
const aboutUploadArea = document.getElementById('aboutPhotoUpload');
if (aboutUploadArea) {
  aboutUploadArea.addEventListener('mouseenter', () => {
    if (!state.isAdmin) return;
    const preview = document.getElementById('aboutImgPreview');
    if (preview && preview.style.display === 'block') {
      document.getElementById('btnRemoveAboutPhoto').style.display = 'block';
      document.getElementById('btnToggleAdjust').style.display = 'block';
    }
  });
  aboutUploadArea.addEventListener('mouseleave', () => {
    if (!state.isAdmin) return;
    document.getElementById('btnRemoveAboutPhoto').style.display = 'none';
    document.getElementById('btnToggleAdjust').style.display = 'none';
    const panel = document.getElementById('aboutImgAdjust');
    if (panel) panel.style.display = 'none';
  });
}

// =============================================
// DYNAMIC PHOTO GALLERY & LIGHTBOX MANAGEMENT
// =============================================
let photosList = []; // { title, src, key }
let _pendingPhotoFile = null;
let galleryImages = []; // store all image URLs for lightbox
let currentLightboxIndex = 0;

// When user picks a photo via the drop zone
function handlePhotoFileSelect(event) {
  const file = event.target.files[0];
  if (!file) return;
  _pendingPhotoFile = file;
  document.getElementById('photoFileName').textContent = '✅ ' + file.name;
}

// Add photo to gallery
async function addGalleryPhoto() {
  const title = document.getElementById('photoTitle').value.trim();

  if (!title) { showToast('⚠️ Please enter a Photo Title'); return; }
  if (!_pendingPhotoFile) { showToast('⚠️ Please select a photo file'); return; }

  const idx = photosList.length;
  const key = 'dyn_photo_' + Date.now() + '_' + idx;
  await saveMedia(key, _pendingPhotoFile);

  const entry = {
    title,
    src: URL.createObjectURL(_pendingPhotoFile),
    key: key
  };

  photosList.push(entry);
  savePhotosMeta();
  renderPhotos();
  clearPhotoForm();
  showToast('✅ Photo added!');
}

function savePhotosMeta() {
  const meta = photosList.map(p => ({ title: p.title, key: p.key }));
  localStorage.setItem('dyn_photos_meta', JSON.stringify(meta));
}

async function deletePhoto(idx, event) {
  if (event) event.stopPropagation();
  if (!confirm('Delete this photo?')) return;

  const p = photosList[idx];
  if (p.key) await deleteMedia(p.key);

  photosList.splice(idx, 1);
  savePhotosMeta();
  renderPhotos();
  showToast('🗑️ Photo deleted');
}

function renderPhotos() {
  const grid = document.getElementById('galleryGrid');
  const empty = document.getElementById('galleryEmptyState');
  if (!grid) return;

  grid.innerHTML = '';
  if (photosList.length === 0) {
    if (empty) empty.style.display = 'block';
    return;
  }
  if (empty) empty.style.display = 'none';

  galleryImages = [];

  photosList.forEach((p, idx) => {
    galleryImages.push(p.src);

    const card = document.createElement('div');
    card.className = 'dyn-photo-card';
    card.onclick = () => openLightbox(idx);

    const img = document.createElement('img');
    img.className = 'gallery-img-item';
    img.src = p.src;
    img.alt = p.title;
    card.appendChild(img);

    const title = document.createElement('div');
    title.className = 'dyn-photo-title';
    title.textContent = p.title;
    card.appendChild(title);

    const delBtn = document.createElement('button');
    delBtn.className = 'dyn-photo-del';
    delBtn.innerHTML = '✕';
    delBtn.title = 'Delete Photo';
    delBtn.onclick = (e) => deletePhoto(idx, e);
    card.appendChild(delBtn);

    grid.appendChild(card);
  });
}

function clearPhotoForm() {
  document.getElementById('photoTitle').value = '';
  document.getElementById('photoFileName').textContent = 'Click to select JPG / PNG / WEBP';
  document.getElementById('photoFileInput').value = '';
  _pendingPhotoFile = null;
}

async function initPhotos() {
  const raw = localStorage.getItem('dyn_photos_meta');
  if (!raw) return;
  try {
    const meta = JSON.parse(raw);
    photosList = [];
    for (const m of meta) {
      const blob = await getMedia(m.key);
      if (blob) {
        photosList.push({
          title: m.title,
          src: URL.createObjectURL(blob),
          key: m.key
        });
      }
    }
    renderPhotos();
  } catch(e) {
    console.error('Failed to load saved photos:', e);
  }
}

// =============================================
// LIGHTBOX
// =============================================
function openLightbox(index) {
  if (!galleryImages.length) return;
  currentLightboxIndex = index;
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  if (!lb || !lbImg) return;
  lbImg.src = galleryImages[currentLightboxIndex] || '';
  lb.classList.add('active');
  lb.style.display = 'flex';
}

function closeLightbox() {
  const lb = document.getElementById('lightbox');
  if (lb) { lb.classList.remove('active'); lb.style.display = 'none'; }
}

function changeSlide(direction, event) {
  if (event) event.stopPropagation();
  if (!galleryImages.length) return;
  currentLightboxIndex = (currentLightboxIndex + direction + galleryImages.length) % galleryImages.length;
  const lbImg = document.getElementById('lightboxImg');
  if (lbImg) lbImg.src = galleryImages[currentLightboxIndex];
}

// Close lightbox on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowRight') changeSlide(1, null);
  if (e.key === 'ArrowLeft')  changeSlide(-1, null);
});

// =============================================
// DYNAMIC VIDEO MANAGEMENT
// =============================================
let videosList = []; // { title, type: 'file'|'youtube', src }
let _pendingVideoFile = null; // temporarily hold chosen File object

// Toggle between file upload and YouTube input
function toggleVideoSource() {
  const isFile = document.getElementById('vidSourceFile').checked;
  document.getElementById('vidFileGroup').style.display = isFile ? 'block' : 'none';
  document.getElementById('vidYTGroup').style.display  = isFile ? 'none'  : 'block';
}

// When user picks a file via the drop zone
function handleVideoFileSelect(event) {
  const file = event.target.files[0];
  if (!file) return;
  _pendingVideoFile = file;
  document.getElementById('vidFileName').textContent = '✅ ' + file.name;
}

// Extract YouTube video ID from any URL format
function extractYouTubeId(url) {
  const patterns = [
    /(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

// Add video to list (file upload only)
async function addVideo() {
  const title = document.getElementById('vidTitle').value.trim();

  if (!title) { showToast('⚠️ Please enter a Video Title'); return; }
  if (!_pendingVideoFile) { showToast('⚠️ Please select a video file'); return; }

  const idx = videosList.length;
  await saveMedia('dyn_video_' + idx, _pendingVideoFile);

  const entry = {
    title,
    type: 'file',
    src:  URL.createObjectURL(_pendingVideoFile),
    key:  'dyn_video_' + idx
  };

  videosList.push(entry);
  saveVideosMeta();
  renderVideos();
  clearVideoForm();
  showToast('✅ Video added!');
}

// Save metadata (title + type + yt-id or key) to localStorage
function saveVideosMeta() {
  const meta = videosList.map(v => ({ title: v.title, type: v.type, src: v.type === 'youtube' ? v.src : v.key }));
  localStorage.setItem('dyn_videos_meta', JSON.stringify(meta));
}

// Delete a video
async function deleteVideo(idx) {
  if (!confirm('Delete this video?')) return;
  const v = videosList[idx];
  if (v.type === 'file' && v.key) await deleteMedia(v.key);
  videosList.splice(idx, 1);
  saveVideosMeta();
  renderVideos();
  showToast('🗑️ Video deleted');
}

// Render the video grid
function renderVideos() {
  const grid  = document.getElementById('videosGrid');
  const empty = document.getElementById('videosEmptyState');
  if (!grid) return;

  grid.innerHTML = '';
  if (videosList.length === 0) {
    if (empty) empty.style.display = 'block';
    return;
  }
  if (empty) empty.style.display = 'none';

  videosList.forEach((v, idx) => {
    const card = document.createElement('div');
    card.className = 'dyn-video-card';

    // Title bar
    const titleBar = document.createElement('div');
    titleBar.className = 'dyn-video-title';
    titleBar.textContent = v.title;
    card.appendChild(titleBar);

    // Media element
    if (v.type === 'youtube') {
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube.com/embed/${v.src}`;
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      card.appendChild(iframe);
    } else {
      const vid = document.createElement('video');
      vid.src = v.src;
      vid.controls = true;
      card.appendChild(vid);
    }

    // Delete button (appears on hover via CSS)
    const delBtn = document.createElement('button');
    delBtn.className = 'dyn-video-del';
    delBtn.textContent = '✕ Delete';
    delBtn.onclick = () => deleteVideo(idx);
    card.appendChild(delBtn);

    grid.appendChild(card);
  });
}

// Clear video add form
function clearVideoForm() {
  document.getElementById('vidTitle').value = '';
  document.getElementById('vidYTInput').value = '';
  document.getElementById('vidFileName').textContent = 'Click to select MP4 / MOV / AVI';
  document.getElementById('vidFileInput').value = '';
  document.getElementById('vidSourceFile').checked = true;
  toggleVideoSource();
  _pendingVideoFile = null;
}

// Init: load saved videos from localStorage + IndexedDB
async function initVideos() {
  const raw = localStorage.getItem('dyn_videos_meta');
  if (!raw) return;
  try {
    const meta = JSON.parse(raw);
    for (const m of meta) {
      const entry = { title: m.title, type: m.type, src: m.src, key: m.src };
      if (m.type === 'file') {
        const blob = await getMedia(m.src);
        if (blob) entry.src = URL.createObjectURL(blob);
        else continue; // skip if blob gone
      }
      videosList.push(entry);
    }
    renderVideos();
  } catch(e) {
    console.error('Failed to load saved videos:', e);
  }
}

// Trigger YouTube embed on Enter key (kept for any legacy inputs)
document.querySelectorAll('.yt-link-input').forEach((input, index) => {
  input.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
      const frameId = `ytFrame${index + 1}`;
      loadYouTube(this, frameId);
    }
  });
});

// Legacy loadYouTube kept in case referenced elsewhere
function loadYouTube(input, frameId) {
  const url   = input.value.trim();
  const frame = document.getElementById(frameId);
  if (!url || !frame) return;
  const vtId = extractYouTubeId(url);
  if (vtId) {
    frame.src = `https://www.youtube.com/embed/${vtId}`;
    frame.style.display = 'block';
  } else {
    showToast('⚠️ Please enter a valid YouTube URL');
  }
}

// =============================================
// TOAST NOTIFICATION
// =============================================
function showToast(message) {
  let toast = document.getElementById('toastNotif');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toastNotif';
    toast.style.cssText = `
      position: fixed;
      bottom: 30px; left: 50%;
      transform: translateX(-50%) translateY(80px);
      background: #1a1a35;
      border: 1px solid rgba(201,168,76,0.4);
      color: #f5f0e8;
      padding: 14px 28px;
      border-radius: 50px;
      font-size: 0.9rem;
      z-index: 9999;
      transition: transform 0.4s ease, opacity 0.4s ease;
      opacity: 0;
      box-shadow: 0 8px 40px rgba(0,0,0,0.6);
    `;
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  });

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(80px)';
  }, 3000);
}

// =============================================
// EDITABLE TEXT FIELDS (click-to-edit inline)
// =============================================
const editableIds = [
  'dancerName', 'dancerStyle', 'dancerDesc',
  'statYears', 'statShows', 'statAwards',
  'aboutHeading', 'aboutPara1', 'aboutPara2', 'aboutPara3',
  'tag1','tag2','tag3','tag4','tag5',
  'contactEmail', 'contactPhone', 'contactCity',
  'footerName', 'footerArtistName',
  'socialInsta', 'socialYT', 'socialFB'
];

// Helper to update cursor/attributes of editable fields based on admin state
function updateEditableFields() {
  editableIds.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    if (state.isAdmin) {
      el.style.cursor = 'text';
      el.title = 'Double-click to edit';
    } else {
      el.style.cursor = 'default';
      el.removeAttribute('title');
      el.contentEditable = 'false';
      el.style.outline = 'none';
      el.style.padding = '';
    }
  });
}

// Make text elements editable on double-click (restricted to Admin Mode)
editableIds.forEach(id => {
  const el = document.getElementById(id);
  if (!el) return;

  el.addEventListener('dblclick', function() {
    if (!state.isAdmin) return;
    this.contentEditable = 'true';
    this.style.outline   = '2px dashed rgba(201,168,76,0.6)';
    this.style.borderRadius = '4px';
    this.style.padding   = '2px 6px';
    this.focus();
  });

  el.addEventListener('blur', function() {
    if (!state.isAdmin) return;
    this.contentEditable = 'false';
    this.style.outline   = 'none';
    this.style.padding   = '';
    localStorage.setItem('text_' + id, this.innerHTML);
  });

  el.addEventListener('keydown', function(e) {
    if (!state.isAdmin) return;
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      this.blur();
    }
  });
});

// =============================================
// SMOOTH PARALLAX ON HERO SHAPES
// =============================================
window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;
  const shapes  = document.querySelectorAll('.shape');
  shapes.forEach((shape, i) => {
    const speed = 0.04 + i * 0.02;
    shape.style.transform = `translateY(${scrollY * speed}px)`;
  });
});

// =============================================
// ANIMATE NUMBERS (counters)
// =============================================
function animateCounter(el, endVal, suffix = '') {
  const duration = 1800;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed  = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);
    const val      = Math.floor(eased * endVal);
    el.textContent = val + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

// Observe hero stats to trigger counter animation
const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      statsObserver.disconnect();
    }
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) statsObserver.observe(heroStats);

// =============================================
// DYNAMIC EVENT MANAGEMENT
// =============================================
let eventsList = [];

// Load events from localStorage on init
function initEvents() {
  const stored = localStorage.getItem('dance_events');
  if (stored) {
    try {
      eventsList = JSON.parse(stored);
      renderEvents();
    } catch(e) {
      eventsList = [];
    }
  }
}

function saveEvents() {
  localStorage.setItem('dance_events', JSON.stringify(eventsList));
}

function renderEvents() {
  const listEl = document.getElementById('eventsList');
  const emptyState = document.getElementById('eventsEmptyState');
  
  if (!listEl) return;

  // Clear current list
  listEl.innerHTML = '';

  if (eventsList.length === 0) {
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';

  eventsList.forEach((ev, idx) => {
    const card = document.createElement('div');
    const isPast = ev.type === 'completed';
    card.className = `event-card ${isPast ? 'past-event' : ''}`;
    card.style.position = 'relative';

    // Badge styling class mapping
    let badgeClass = 'upcoming-badge';
    let badgeLabel = 'Upcoming';
    if (ev.type === 'workshop') { badgeClass = 'workshop-badge'; badgeLabel = 'Workshop'; }
    else if (ev.type === 'festival') { badgeClass = 'festival-badge'; badgeLabel = 'Festival'; }
    else if (ev.type === 'completed') { badgeClass = 'past-badge'; badgeLabel = 'Completed'; }

    card.innerHTML = `
      <button class="event-delete-btn" onclick="deleteEvent(${idx})">✕ Delete</button>
      <div class="event-date-block ${isPast ? 'past-block' : ''}">
        <span class="event-day">${ev.day.toString().padStart(2, '0')}</span>
        <span class="event-month">${ev.month}</span>
        <span class="event-year-tag">${ev.year}</span>
      </div>
      <div class="event-details">
        <span class="event-badge ${badgeClass}">${badgeLabel}</span>
        <h4 class="event-title">${ev.title}</h4>
        <p class="event-venue">📍 ${ev.venue}</p>
        ${ev.time ? `<p class="event-time">🕗 Time: ${ev.time}</p>` : ''}
        ${ev.desc ? `<p class="event-desc">${ev.desc}</p>` : ''}
      </div>
    `;

    listEl.appendChild(card);
  });
}

function addEvent() {
  const title = document.getElementById('evTitle').value.trim();
  const type = document.getElementById('evType').value;
  const day = parseInt(document.getElementById('evDay').value, 10);
  const month = document.getElementById('evMonth').value;
  const year = parseInt(document.getElementById('evYear').value, 10);
  const venue = document.getElementById('evVenue').value.trim();
  const time = document.getElementById('evTime').value.trim();
  const desc = document.getElementById('evDesc').value.trim();

  // Validation
  if (!title) { showToast('⚠️ Please enter an Event Title'); return; }
  if (!day || day < 1 || day > 31) { showToast('⚠️ Please enter a valid Day (1-31)'); return; }
  if (!year || year < 2020 || year > 2040) { showToast('⚠️ Please enter a valid Year'); return; }
  if (!venue) { showToast('⚠️ Please enter a Venue & Location'); return; }

  const newEvent = {
    title,
    type,
    day,
    month,
    year,
    venue,
    time,
    desc
  };

  eventsList.push(newEvent);
  saveEvents();
  renderEvents();
  clearEventForm();
  showToast('✅ Event added successfully!');
}

function deleteEvent(index) {
  if (confirm('Are you sure you want to delete this event?')) {
    eventsList.splice(index, 1);
    saveEvents();
    renderEvents();
    showToast('🗑️ Event deleted');
  }
}

function clearEventForm() {
  document.getElementById('evTitle').value = '';
  document.getElementById('evType').value = 'upcoming';
  document.getElementById('evDay').value = '';
  document.getElementById('evMonth').value = 'JAN';
  document.getElementById('evYear').value = '2026';
  document.getElementById('evVenue').value = '';
  document.getElementById('evTime').value = '';
  document.getElementById('evDesc').value = '';
}

// =============================================
// PERSISTENT DATA LOADING ON PAGE LOAD
// =============================================
async function loadSavedMedia() {
  try {
    const profile = await getMedia('profile_photo');
    if (profile) displayProfilePhoto(profile);

    const about = await getMedia('about_photo');
    if (about) displayAboutPhoto(about);
  } catch (e) {
    console.error('Failed to load saved media:', e);
  }
}

function loadSavedTexts() {
  // Load editable texts
  editableIds.forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    const saved = localStorage.getItem('text_' + id);
    if (saved !== null) {
      el.innerHTML = saved;
    }
  });
}

// =============================================
// INIT: Show welcome toast & load events
// =============================================
window.addEventListener('load', async () => {
  checkAdminStatus();
  initEvents();
  await initVideos();
  await initPhotos();
  loadSavedTexts();
  await loadSavedMedia();
  setTimeout(() => {
    if (state.isAdmin) {
      showToast('💡 Double-click any text to edit it directly!');
    }
  }, 1500);
});
