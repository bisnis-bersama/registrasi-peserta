/* Shared Evenhub event branding runtime.
   Reads the currently selected event settings from Firestore and applies them
   consistently to operational pages without changing page-specific workflows. */
(function () {
  const config = {
    apiKey: "AIzaSyCqbU5GLYNYN5cp8kg8VhBYGa68tZ7ztfc",
    authDomain: "evenhub-indonesia.firebaseapp.com",
    projectId: "evenhub-indonesia",
    storageBucket: "evenhub-indonesia.firebasestorage.app",
    messagingSenderId: "1050371321105",
    appId: "1:1050371321105:web:216747942185736626f0b0"
  };
  const loadScript = src => new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = src; el.onload = resolve; el.onerror = reject;
    document.head.appendChild(el);
  });
  function textReplace(root, replacements) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      let value = node.nodeValue;
      if (!value || !value.trim()) return;
      for (const [pattern, replacement] of replacements) value = value.replace(pattern, replacement);
      if (value !== node.nodeValue) node.nodeValue = value;
    });
  }
  function apply(data) {
    if (!data) return;
    window.EVENHUB_EVENT_SETTINGS = data;
    const eventName = String(data.judul || data.judulAcara || '').trim();
    const organizer = String(data.namaPenyelenggara || data.penyelenggara || '').trim();
    const brand = organizer || eventName || 'Penyelenggara Acara';
    if (eventName) {
      const oldTitle = document.title || '';
      const suffix = oldTitle.includes('|') ? oldTitle.split('|').slice(0, -1).join('|').trim() : oldTitle.replace(/\s*[—-]\s*(DPD TESPOIN|TESPOIN).*$/i, '').trim();
      document.title = (suffix && !/DPD TESPOIN|TESPOIN MAJALENGKA/i.test(suffix) ? suffix + ' | ' : '') + eventName;
    }
    const replacements = [
      [/DPD TESPOIN MAJALENGKA/gi, brand],
      [/DPD TESPOIN Majalengka/g, brand],
      [/TESPOIN MAJALENGKA/gi, brand],
      [/TESPOIN Majalengka/g, brand],
      [/ROADSHOW TESPOIN/gi, eventName || brand],
      [/ROADSHOW DPW JABAR/gi, eventName || brand],
      [/ROADSHOW/gi, eventName || 'ACARA'],
      [/MAJALENGKA/gi, (data.lokasiNama || data.namaLokasi || '').trim() || brand]
    ];
    textReplace(document.body, replacements);
    document.querySelectorAll('[data-event-field]').forEach(el => {
      const key = el.getAttribute('data-event-field');
      if (data[key] !== undefined) el.textContent = String(data[key]);
    });
    const color = String(data.warnaTema || '').trim();
    if (/^#[0-9a-f]{6}$/i.test(color)) {
      document.documentElement.style.setProperty('--yellow', color);
      document.documentElement.style.setProperty('--yellow2', color);
      document.documentElement.style.setProperty('--primary', color);
    }
    // Shared identity strip for internal pages; the public landing page has its own hero.
    if (!/index\.html$/i.test(location.pathname) && !document.getElementById('evenhubEventIdentity')) {
      const bar = document.createElement('div');
      bar.id = 'evenhubEventIdentity';
      bar.style.cssText = 'display:flex;align-items:center;gap:12px;padding:10px 16px;background:#111827;color:#fff;font:600 13px/1.35 system-ui,sans-serif;position:relative;z-index:5;';
      if (data.logoUrl && /^https?:\/\//i.test(data.logoUrl)) {
        const img = document.createElement('img');
        img.src = data.logoUrl; img.alt = 'Logo acara';
        img.style.cssText = 'width:38px;height:38px;object-fit:contain;border-radius:8px;background:#fff;padding:3px;';
        bar.appendChild(img);
      }
      const info = document.createElement('div');
      const title = document.createElement('div');
      title.textContent = eventName || 'Event Manager';
      title.style.cssText = 'font-size:14px;font-weight:800;';
      info.appendChild(title);
      const sub = document.createElement('div');
      sub.textContent = brand;
      sub.style.cssText = 'opacity:.8;font-size:11px;font-weight:500;';
      info.appendChild(sub); bar.appendChild(info);
      document.body.insertBefore(bar, document.body.firstChild);
    }
    document.querySelectorAll('[data-event-logo]').forEach(el => {
      if (data.logoUrl) { el.src = data.logoUrl; el.style.display = ''; }
    });
  }
  async function start() {
    try {
      if (!window.firebase) {
        await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
        await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js');
      } else if (!firebase.firestore) {
        await loadScript('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js');
      }
      if (!firebase.apps.length) firebase.initializeApp(config);
      const db = firebase.firestore();
      const [settingsSnap, activeSnap] = await Promise.all([
        db.collection('pengaturan').doc('acara').get(),
        db.collection('app_config').doc('activeEvent').get().catch(() => null)
      ]);
      if (!settingsSnap.exists) return;
      const settings = settingsSnap.data() || {};
      if (activeSnap && activeSnap.exists && activeSnap.data().eventId) settings.eventId = activeSnap.data().eventId;
      apply(settings);
    } catch (error) {
      console.warn('Identitas acara dinamis belum dapat dimuat:', error);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();
