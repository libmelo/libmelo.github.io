const prose = document.querySelector('.prose');
const toc = document.querySelector('.toc details');
const progress = document.querySelector('#reading');
const links = [...document.querySelectorAll('.toc a')];
const sections = links.map(link=>document.getElementById(decodeURIComponent(link.hash.slice(1))));
if(toc){
  const narrow = matchMedia('(max-width: 980px)');
  toc.open = !narrow.matches;
  narrow.onchange = () => {toc.open = !narrow.matches};
}
let active = -1;
function track() {
  const end=document.documentElement.scrollHeight-innerHeight;
  progress.value = end>0 ? Math.min(100,100*scrollY/end) : 100;
  let current = sections.findLastIndex(h=>h && h.getBoundingClientRect().top<=115);
  if(end>0 && progress.value>=99.9)current=sections.length-1;
  if(active!==current){
    links[active]?.removeAttribute('aria-current');
    links[current]?.setAttribute('aria-current','location');
    active=current;
  }
}
window.addEventListener('scroll',track,{passive:true});
window.addEventListener('resize',track);
new ResizeObserver(track).observe(prose);
track();

const zoom = document.querySelector('#zoom');
zoom.onclick = event=>{ if(event.target===zoom || event.target.tagName==='IMG')zoom.close() };
for(const img of document.querySelectorAll('article img')){
  if(img.closest('a')) continue;
  img.tabIndex=0;
  img.setAttribute('role','button');
  img.setAttribute('aria-label','放大'+(img.alt || '图片'));
  img.onclick=()=>{
    const target=zoom.querySelector('img');
    target.src=img.currentSrc || img.src;
    target.alt=img.alt;
    zoom.showModal();
  };
  img.onkeydown=event=>{
    if(event.key==='Enter'||event.key===' '){event.preventDefault();img.click()}
  };
}
for(const pre of prose.querySelectorAll('pre')){
  const code = pre.querySelector('code');
  if(!code || code.classList.contains('language-mermaid') || pre.dataset.language==='mermaid') continue;
  const block=document.createElement('div');
  block.className='snippet';
  pre.before(block);
  const tools=document.createElement('div');
  tools.textContent=pre.dataset.language || 'text';
  const copy=document.createElement('button');
  copy.textContent='复制代码';
  copy.setAttribute('aria-live','polite');
  copy.onclick=async()=>{
    try {await navigator.clipboard.writeText(code.textContent);copy.textContent='已复制'}
    catch {const range=document.createRange();range.selectNodeContents(code);getSelection().removeAllRanges();getSelection().addRange(range);copy.textContent='已选中，请手动复制'}
    setTimeout(()=>copy.textContent='复制代码',2000);
  };
  tools.append(copy);
  block.append(tools,pre);
}

const diagrams = [...prose.querySelectorAll('pre code.language-mermaid, pre[data-language="mermaid"] code')];
if(diagrams.length){
  const loader = document.createElement('script');
  loader.src = prose.dataset.mermaid;
  loader.onload=async()=>{
    const api=window.mermaid;
    api.initialize({startOnLoad:false,securityLevel:'strict',theme:'neutral'});
    for(const [i,code] of diagrams.entries()){
      try{
        const {svg} = await api.render('flow'+i,code.textContent);
        const figure=document.createElement('figure');
        figure.className='diagram';
        figure.innerHTML=svg;
        code.closest('pre').replaceWith(figure);
      }catch{code.closest('pre').title='图表语法有误，显示源代码'}
    }
  };
  document.head.append(loader);
}
