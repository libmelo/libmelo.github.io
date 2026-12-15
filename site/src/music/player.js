const root = document.querySelector('#music');
if (root && !root.dataset.ready) setup(root);

function parseLyrics(text) {
  const lines = [];
  const offset = Number(text.match(/\[offset:([+-]?\d+)\]/i)?.[1] || 0) / 1000;
  const stamp = /\[(\d+):(\d{1,2}(?:\.\d+)?)\]/g;
  for (const row of text.split(/\r?\n/)) {
    const words = row.replace(stamp,'').trim();
    if (!words) continue;
    for (const [,m,s] of row.matchAll(stamp)) {
      lines.push({time: Math.max(0, Number(m)*60 + Number(s) - offset), words});
    }
  }
  return lines.sort((a,b)=>a.time-b.time);
}

function clock(t) {
  return [Math.floor(t/60), Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':');
}

function setup(player) {
  const $ = selector => player.querySelector(selector);
  const all = selector => [...player.querySelectorAll(selector)];
  const tracks = JSON.parse(player.dataset.tracks);
  if (!tracks.length) return;
  const audio = $('audio'), panel = $('#mu-panel'), dock = $('.mu-open');
  const volume = $('.mu-tail input'), seek = $('.mu-seek input');
  const lyrics = $('#mu-verses'), line = $('.mu-line'), list = $('#mu-list');
  const notice = $('.mu-notice'), mute = $('[data-act=mute]'), mode = $('[data-act=mode]');
  const zh = () => document.documentElement.lang.startsWith('zh');
  const t = (en,cn) => zh() ? cn : en;
  const title = item => t(item.titleEn || item.title,item.title);
  const options = new URLSearchParams(location.search);
  const saved = key => { try { return localStorage.getItem('music-'+key); } catch { return null; } };
  function remember(key,value) {
    try { localStorage.setItem('music-'+key, String(value)); } catch {}
  }
  let index = 0, repeat = 0, playRequest = 0, pending = 0;
  let view = 'main', active = -1, verses = [], lyricRequest;
  const track = () => tracks[index];
  const duration = () => Number.isFinite(audio.duration) && audio.duration>0 ? audio.duration : track().duration;
  const label = (button, text) => {
    button.title = text;
    button.setAttribute('aria-label',text);
  };
  const fill = input => input.style.setProperty('--fill', 100*Number(input.value)/Number(input.max)+'%');

  function localize() {
    player.setAttribute('aria-label',t('Music player','音乐播放器'));
    panel.setAttribute('aria-label',t('Playback controls','播放控制'));
    $('.mu-skins').setAttribute('aria-label',t('Player style','播放器样式'));
    $('[data-style=vinyl] span').textContent=t('Vinyl','黑胶');
    $('[data-style=mini] span').textContent=t('Mini','迷你');
    label($('[data-act=fold]'),t('Minimize player','收起播放器'));
    label($('[data-act=previous]'),t('Previous track','上一首'));
    label($('[data-act=next]'),t('Next track','下一首'));
    label($('[data-act=list]'),t('Playlist','播放列表'));
    list.setAttribute('aria-label',t('Playlist','播放列表'));
    seek.setAttribute('aria-label',t('Playback position','播放进度'));
    volume.setAttribute('aria-label',t('Volume','音量'));
    lyrics.setAttribute('aria-label',t('Synced lyrics. Select a line to jump to it.','同步歌词，点击跳到对应时间'));
    line.title=t('Show synced lyrics','显示同步歌词');
    $('.mu-tail [data-act=verse]').textContent=t('Lyrics','歌词');
    for(const b of all('[data-pick]')) b.querySelector('strong').textContent=title(tracks[Number(b.dataset.pick)]);
    notice.textContent=t('Unable to play this track. Retry or choose another.','这首曲子暂时无法播放，请重试或切换曲目。');
    syncVolume();
    syncMode();
    playing(!audio.paused);
    trackLabels();
    readLyrics();
  }
  function trackLabels() {
    const item=track();
    $('[data-track]').textContent=title(item);
    $('[data-sub]').textContent=t(item.instrument ? 'Seaside Notes · '+item.instrument : item.subtitle,item.subtitle);
    label(dock,t('Open player · ','展开音乐播放器 · ')+title(item));
  }
  function skin(name) {
    player.dataset.skin = name==='mini' ? 'mini' : 'vinyl';
    for(const b of all('[data-style]')) b.setAttribute('aria-pressed',String(b.dataset.style===player.dataset.skin));
    centerVerse();
  }
  function expand(open, focus=false) {
    panel.hidden = !open;
    dock.hidden = open;
    dock.setAttribute('aria-expanded',String(open));
    if (open) {
      centerVerse();
      if (focus) $('[data-act=fold]').focus({preventScroll:true});
    } else if (focus) dock.focus({preventScroll:true});
  }
  function renderView(name) {
    view = name;
    lyrics.hidden = name!=='lyrics';
    list.hidden = name!=='list';
    line.hidden = name!=='main';
    for (const b of all('[data-act=verse]')) b.setAttribute('aria-expanded',String(!lyrics.hidden));
    $('[data-act=list]').setAttribute('aria-expanded',String(!list.hidden));
    centerVerse();
  }
  function centerVerse() {
    const current = lyrics.children[active];
    if (current && !lyrics.hidden && !panel.hidden) {
      lyrics.scrollTop = current.offsetTop - (lyrics.clientHeight-current.offsetHeight)/2;
    }
  }
  function syncTime() {
    const now = audio.hasAttribute('src') ? audio.currentTime : pending;
    seek.max = String(duration());
    seek.value = String(now);
    fill(seek);
    $('[data-now]').textContent = clock(now);
    $('[data-total]').textContent = clock(duration());
    seek.setAttribute('aria-valuetext', clock(now)+' / '+clock(duration()));
    const next = verses.findLastIndex(v=>v.time<=now+.03);
    if (next===active) return;
    lyrics.children[active]?.removeAttribute('aria-current');
    active = next;
    lyrics.children[active]?.setAttribute('aria-current','true');
    line.textContent = verses[active]?.words || t('Intro','前奏');
    centerVerse();
  }
  async function readLyrics() {
    lyricRequest?.abort();
    lyricRequest = new AbortController();
    const {signal} = lyricRequest;
    verses = [];
    active = -1;
    lyrics.replaceChildren();
    line.textContent = t('Loading lyrics…','读取歌词中…');
    try {
      const src=t(track().lyricsEn || track().lyrics,track().lyrics);
      if (src) {
        const response = await fetch(src,{signal});
        if (response.ok) {
          const parsed = parseLyrics(await response.text());
          if (signal.aborted) return;
          verses = parsed;
        }
      }
    } catch { if (signal.aborted) return; }
    if (signal.aborted) return;
    for (const v of verses) {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.time = String(v.time);
      b.textContent = v.words;
      lyrics.append(b);
    }
    line.textContent = verses.length ? t('Intro','前奏') : t('No synced lyrics','暂无同步歌词');
    if (!verses.length) lyrics.textContent = line.textContent;
    syncTime();
  }

  function syncVolume() {
    const muted = audio.muted || !audio.volume;
    player.toggleAttribute('data-muted',muted);
    label(mute,muted?t('Unmute','取消静音'):t('Mute','静音'));
    volume.value = String(Math.round(audio.volume*100));
    volume.setAttribute('aria-valuetext',volume.value+'%');
    fill(volume);
  }
  function syncMode() {
    player.dataset.repeat = ['all','one','shuffle'][repeat];
    const modes=t(['Repeat all','Repeat one','Shuffle'],['列表循环','单曲循环','随机播放']);
    label(mode,modes[repeat]+t('. Switch to ','，点击切换为')+modes[(repeat+1)%3]);
  }
  function playing(value) {
    player.toggleAttribute('data-playing',value);
    label($('[data-act=play]'),value?t('Pause','暂停'):t('Play','播放'));
  }
  function failed() {
    playing(false);
    notice.hidden = false;
    label(dock,notice.textContent);
  }
  async function start() {
    const id = ++playRequest;
    if (!notice.hidden) trackLabels();
    notice.hidden = true;
    if (!audio.hasAttribute('src') || audio.error) {
      audio.src = track().audio;
      if (pending>0) audio.currentTime = pending;
    }
    try { await audio.play(); }
    catch (error) {
      if (error.name!=='AbortError' && id===playRequest) failed();
    }
  }
  function toggle() {
    if (audio.paused) start();
    else { playRequest++; audio.pause(); }
  }
  function change(i, autoplay=true) {
    if (audio.hasAttribute('src')) {
      playRequest++;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    pending = 0;
    index = (i+tracks.length)%tracks.length;
    const item = track();
    player.style.setProperty('--sleeve','url("'+item.art+'")');
    player.style.setProperty('--crop',item.position || 'center');
    trackLabels();
    for (const el of all('[data-pick]')) {
      if (Number(el.dataset.pick)===index) el.setAttribute('aria-current','true');
      else el.removeAttribute('aria-current');
    }
    if (autoplay) readLyrics();
    syncTime();
    if (autoplay) start();
  }
  function step(direction) {
    const count = repeat===2 && tracks.length>1 ? 1+Math.floor(Math.random()*(tracks.length-1)) : 1;
    change(index+direction*count);
  }
  function jump(seconds) {
    pending = Math.min(duration(),Math.max(0,seconds));
    if (audio.hasAttribute('src')) audio.currentTime = pending;
    syncTime();
  }

  audio.addEventListener('loadedmetadata',syncTime);
  audio.addEventListener('timeupdate',syncTime);
  audio.addEventListener('play',()=>playing(true));
  audio.addEventListener('pause',()=>playing(false));
  audio.addEventListener('error',()=>{ if(audio.hasAttribute('src')) failed(); });
  audio.addEventListener('ended',()=>{
    if (repeat===1) { jump(0); start(); }
    else step(1);
  });
  seek.addEventListener('input',()=>jump(Number(seek.value)));
  volume.addEventListener('input',()=>{
    audio.volume = Number(volume.value)/100;
    audio.muted = false;
    remember('volume',audio.volume);
    remember('muted',false);
    syncVolume();
  });
  player.addEventListener('click', e=>{
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.style) {
      skin(b.dataset.style);
      remember('skin',b.dataset.style);
    } else if (b.dataset.pick!==undefined) {
      const i=Number(b.dataset.pick);
      if (i===index) toggle(); else change(i);
    } else if (b.dataset.time!==undefined) {
      jump(Number(b.dataset.time));
      if (audio.paused) start();
    } else switch (b.dataset.act) {
      case 'open': expand(true,!e.detail); break;
      case 'fold': expand(false,!e.detail); break;
      case 'play': toggle(); break;
      case 'previous': step(-1); break;
      case 'next': step(1); break;
      case 'list': renderView(view==='list'?'main':'list'); break;
      case 'verse':
        renderView(view==='lyrics'?'main':'lyrics');
        if (b===line && !e.detail) (lyrics.children[active] || $('.mu-tail [data-act=verse]')).focus({preventScroll:true});
        break;
      case 'mode':
        repeat=(repeat+1)%3;
        syncMode();
        remember('repeat',repeat);
        break;
      case 'mute':
        if (!audio.volume) {
          audio.volume=.4;
          audio.muted=false;
          remember('volume',audio.volume);
        } else audio.muted=!audio.muted;
        remember('muted',audio.muted);
        syncVolume();
        break;
    }
  });
  document.addEventListener('keydown',event=>{
    if (event.key!=='Escape' || panel.hidden || document.querySelector('dialog[open],:popover-open')) return;
    expand(false,true);
  });
  document.addEventListener('pointerdown',event=>{
    if (!panel.hidden && !player.contains(event.target)) expand(false);
  });
  // Only page scrolling dismisses the panel. The lyrics and playlist scroll independently.
  document.addEventListener('scroll',()=>{
    if (!panel.hidden) expand(false);
  },{passive:true});
  let language=document.documentElement.lang;
  document.addEventListener('astro:after-swap',()=>{
    expand(false);
    if (language!==document.documentElement.lang) {
      language=document.documentElement.lang;
      localize();
    }
  });
  const level = Number(saved('volume') ?? .4);
  audio.volume = level>=0 && level<=1 ? level : .4;
  audio.muted = saved('muted')==='true';
  repeat = [0,1,2].includes(Number(saved('repeat'))) ? Number(saved('repeat')) : 0;
  player.dataset.ready = 'true';
  player.hidden = false;
  skin(options.get('player') || saved('skin'));
  change(0,false);
  localize();
  expand(false);
}
