/* AWEN Extra: Lyrics panel, M3U export, Speed dial, legal download hint */
(() => {
  'use strict';
  function $(s){return document.querySelector(s);}
  function notify(m){const t=$('#toast');if(t){t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2500);}}

  function showLyrics(track){
    let panel=$('#awen-lyrics-panel');
    if(!panel){
      panel=document.createElement('div');
      panel.id='awen-lyrics-panel';
      panel.className='awen-queue-panel';
      panel.style.left='12px';
      panel.style.right='auto';
      panel.innerHTML=`<div class="awen-queue-header"><strong>Текст</strong><button class="round-btn" id="lyrics-close">✕</button></div><div id="lyrics-content" style="padding:14px;overflow:auto;font-size:13px;line-height:1.6"></div>`;
      document.body.appendChild(panel);
      $('#lyrics-close').onclick=()=>panel.classList.add('hidden');
    }
    const content=$('#lyrics-content');
    if(!track){content.innerHTML='Выбери трек';return;}
    content.innerHTML=`<p><strong>${track.title}</strong><br>${track.artist}</p><p class="muted">Синхронизированные тексты пока не подключены.<br><a href="https://www.google.com/search?q=${encodeURIComponent(track.artist+' '+track.title+' lyrics')}" target="_blank" rel="noopener">Найти текст</a></p><p class="muted" style="font-size:11px">В будущем можно добавить LRC или ручной ввод через куратора.</p>`;
    panel.classList.remove('hidden');
  }

  function exportM3U(){
    if(!window.queue || !window.queue.length){notify('Очередь пуста');return;}
    let m3u='#EXTM3U\n';
    for(const id of window.queue){
      const t=window.byId&&window.byId(id);
      if(!t)continue;
      const url=t.audio_url&&t.audio_url.startsWith('https')?t.audio_url:'';
      if(url)m3u+=`#EXTINF:${t.duration||0},${t.artist} - ${t.title}\n${url}\n`;
    }
    const blob=new Blob([m3u],{type:'audio/x-mpegurl'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download='awen-queue.m3u';
    a.click();
    notify('M3U скачан');
  }

  const SPEED_KEY='awen-speed-dial-v1';
  function getSpeed(){try{return JSON.parse(localStorage.getItem(SPEED_KEY)||'[]');}catch{return [];}}
  function saveSpeed(arr){try{localStorage.setItem(SPEED_KEY,JSON.stringify(arr));}catch{}}

  function inject(){
    const player=$('.player');
    if(player && !document.querySelector('#awen-lyrics-btn')){
      const lbtn=document.createElement('button');
      lbtn.id='awen-lyrics-btn';
      lbtn.className='round-btn';
      lbtn.title='Текст';
      lbtn.innerHTML='📄';
      lbtn.onclick=()=>showLyrics(window.current);
      const right=player.querySelector('.player-right')||player;
      right.prepend(lbtn);
    }
    if(player && !document.querySelector('#awen-m3u-btn')){
      const mbtn=document.createElement('button');
      mbtn.id='awen-m3u-btn';
      mbtn.className='round-btn';
      mbtn.title='Экспорт M3U';
      mbtn.innerHTML='💾';
      mbtn.onclick=exportM3U;
      const right=player.querySelector('.player-right')||player;
      right.prepend(mbtn);
    }
  }

  window.AWENExtra={showLyrics,exportM3U,getSpeed,saveSpeed};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',inject);
  else inject();
  setInterval(()=>{if(!document.querySelector('#awen-lyrics-btn'))inject();},3000);
})();
