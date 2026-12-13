/* AWEN Player Enhancements: queue panel, shuffle, repeat, better controls */
(() => {
  'use strict';
  if (window.AWENPlayerEnhance) return;
  let shuffle = false, repeat = 'off';
  let queuePanelOpen = false;

  function $(s) { return document.querySelector(s); }
  function notify(msg) {
    const t = $('#toast');
    if (t) { t.textContent = msg; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2500); }
  }

  function renderQueuePanel() {
    let panel = $('#awen-queue-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'awen-queue-panel';
      panel.className = 'awen-queue-panel hidden';
      panel.innerHTML = `<div class="awen-queue-header"><strong>Очередь</strong><button type="button" id="awen-queue-close" class="round-btn">✕</button></div><div class="awen-queue-controls"><button type="button" id="awen-shuffle" class="btn tiny">🔀 Shuffle</button><button type="button" id="awen-repeat" class="btn tiny">🔁 Repeat</button><button type="button" id="awen-clear-queue" class="btn tiny">Очистить</button></div><div id="awen-queue-list" class="awen-queue-list"></div>`;
      document.body.appendChild(panel);
      $('#awen-queue-close').onclick = () => toggleQueue(false);
      $('#awen-shuffle').onclick = toggleShuffle;
      $('#awen-repeat').onclick = cycleRepeat;
      $('#awen-clear-queue').onclick = () => { if (window.queue) window.queue = []; renderQueueList(); notify('Очередь очищена'); };
    }
    renderQueueList();
    updateButtons();
  }

  function renderQueueList() {
    const list = $('#awen-queue-list');
    if (!list || !window.queue) return;
    const q = window.queue || [];
    const pos = window.qpos || 0;
    list.innerHTML = q.map((id, i) => {
      const t = window.byId ? window.byId(id) : null;
      if (!t) return '';
      return `<div class="awen-q-item ${i === pos ? 'current' : ''}" data-qidx="${i}"><span class="awen-q-num">${i+1}</span><div class="awen-q-info"><div class="awen-q-title">${(t.title||'').replace(/</g,'')}</div><div class="awen-q-artist">${(t.artist||'').replace(/</g,'')}</div></div><button type="button" class="round-btn awen-q-play" data-playid="${id}">▶</button></div>`;
    }).join('') || '<div class="empty">Очередь пуста</div>';
  }

  function toggleQueue(open) {
    queuePanelOpen = open !== undefined ? open : !queuePanelOpen;
    const panel = $('#awen-queue-panel');
    if (panel) panel.classList.toggle('hidden', !queuePanelOpen);
    if (queuePanelOpen) renderQueueList();
  }

  function toggleShuffle() {
    shuffle = !shuffle;
    updateButtons();
    notify(shuffle ? 'Shuffle включён' : 'Shuffle выключен');
    if (shuffle && window.queue && window.qpos >= 0) {
      const upcoming = window.queue.slice(window.qpos + 1);
      for (let i = upcoming.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [upcoming[i], upcoming[j]] = [upcoming[j], upcoming[i]];
      }
      window.queue = [...window.queue.slice(0, window.qpos + 1), ...upcoming];
      renderQueueList();
    }
  }

  function cycleRepeat() {
    repeat = repeat === 'off' ? 'all' : repeat === 'all' ? 'one' : 'off';
    updateButtons();
    notify('Repeat: ' + repeat);
  }

  function updateButtons() {
    const sh = $('#awen-shuffle'); if (sh) sh.style.background = shuffle ? '#8651ea' : '';
    const rp = $('#awen-repeat'); if (rp) rp.textContent = repeat === 'one' ? '🔂 One' : repeat === 'all' ? '🔁 All' : '🔁 Repeat';
  }

  document.addEventListener('DOMContentLoaded', () => {
    const audio = document.querySelector('#audio');
    if (!audio) return;
    audio.addEventListener('ended', () => {
      if (repeat === 'one' && window.current) {
        audio.currentTime = 0;
        audio.play().catch(()=>{});
        return;
      }
      if (window.queue && window.queue.length > 1) {
        if (typeof window.stepTrack === 'function') window.stepTrack(1);
      } else if (repeat === 'all' && window.current && typeof window.playTrack === 'function') {
        window.playTrack(window.current.id);
      }
    });
  });

  function injectUI() {
    const player = document.querySelector('.player');
    if (!player || document.querySelector('#awen-open-queue')) return;
    const btn = document.createElement('button');
    btn.id = 'awen-open-queue';
    btn.className = 'round-btn';
    btn.title = 'Очередь';
    btn.innerHTML = '☰';
    btn.onclick = () => toggleQueue();
    const right = player.querySelector('.player-right') || player;
    right.prepend(btn);
    renderQueuePanel();
  }

  window.AWENPlayerEnhance = { toggleQueue, toggleShuffle, cycleRepeat, renderQueueList };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectUI);
  else injectUI();
  setInterval(() => { if (!document.querySelector('#awen-open-queue')) injectUI(); }, 2000);
})();
