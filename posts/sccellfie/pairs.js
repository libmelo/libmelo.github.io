// A self-contained illustration of pairwise_concordance on a single fixed neighborhood.
(() => {
  const t=(en,zh)=>document.documentElement.lang==='en'?en:zh;
  const host=document.getElementById('pair-lab');
  if(!host || host.shadowRoot) return;
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`
<style>
:host{display:block;margin:1.25em 0 1.5em;letter-spacing:0;line-height:1.55;font-size:15px}
*{box-sizing:border-box}
section{border:1px solid var(--rule);border-radius:16px;padding:clamp(11px,3vw,20px);background:var(--surface)}
header,.options{display:flex;align-items:center;flex-wrap:wrap;gap:7px}
header{justify-content:space-between}
strong{font-size:17px}
small,p{font-size:14px;color:var(--muted)}
p{margin:7px 0 11px}
button{font:inherit;font-size:14px;cursor:pointer;padding:5px 11px;background:var(--page-bg);color:var(--ink);border:1px solid var(--rule);border-radius:9px;min-height:38px}
button:hover,button:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.options [aria-pressed=true]{background:var(--link);color:var(--surface);border-color:var(--link)}
.grid{display:grid;grid-template-columns:minmax(56px,1.4fr) repeat(4,minmax(29px,1fr));align-items:center;gap:5px;text-align:center;margin:16px 0}
.grid b{font-size:13px;color:var(--muted)}
.grid span{text-align:left;font-size:14px}
.grid button{padding:0;min-width:0;font-weight:bold;color:var(--muted)}
.grid [aria-pressed=true]{background:#09685f;color:white;border-color:#09685f}
.grid [data-row="1"][aria-pressed=true]{background:#425fa2;border-color:#425fa2}
.result{border-top:1px solid var(--rule);padding-top:15px;display:grid;grid-template-columns:160px minmax(0,1fr);gap:24px;align-items:center}
.matrix{display:grid;grid-template-columns:repeat(5,1fr);gap:3px;text-align:center;font-size:13px;line-height:1;color:var(--muted)}
.matrix span{display:flex;align-items:center;justify-content:center;aspect-ratio:1}
.tile{border-radius:5px;background:var(--pale)}
.tile.on{background:#a13d42;color:white}
output{display:block;font-variant-numeric:tabular-nums}
output b{display:block;color:var(--link);font-size:24px;line-height:1.5}
output span{display:block;margin:5px 0 0}
.result p{margin:6px 0 0}
@media(max-width:570px){
 .result{grid-template-columns:122px 1fr;gap:12px}
 .grid span,.options button,.result,.result p,small,p{font-size:13px}
 .options button{padding:5px 8px}
 .result output b{font-size:19px}
 .grid{gap:4px}
 .matrix{font-size:12px}
}
@media(max-width:370px){
 .result{grid-template-columns:1fr;gap:4px}
 .matrix{width:138px;margin:auto}
 output b{display:block;white-space:nowrap}
}
</style>
<section aria-label="${t('Colocalization across four spots','四个测点的空间共定位计算示例')}">
 <header><strong>${t('Four spots, sixteen pairs','四个测点，十六种配对')}</strong><small>${t('Example data','假设数据')}</small></header>
 <p>${t('Choose Full overlap to move receptor expression, or tap individual cells in the grid to change which spots exceed each threshold.','点「完全重合」交换受体的位置，也可以逐格改变高于阈值的测点。')}</p>
 <div class="options"><button type="button">${t('No overlap','完全错开')}</button><button type="button">${t('Full overlap','完全重合')}</button><button type="button">${t('Partial overlap','部分重合')}</button></div>
 <div class="grid" role="group" aria-label="${t('Select spots above the synthesis and receptor expression thresholds','指定合成任务分和受体表达高于阈值的测点')}">
  <span>${t('Spot','测点')}</span><b>A</b><b>B</b><b>C</b><b>D</b>
 </div>
 <div class="result">
  <div class="matrix" aria-hidden="true"></div>
  <div><output aria-live="polite"></output>
  <p>${t('Rows are senders and columns are receivers. Red squares mark pairs that meet both conditions, including pairs on the diagonal.','行是发送方，列是接收方。红格表示满足两个条件的配对，包含对角线。')}</p></div>
 </div>
</section>`;
  const dots=['A','B','C','D'];
  const grid=root.querySelector('.grid'), matrix=root.querySelector('.matrix');
  const buttons=[...root.querySelectorAll('.options button')];
  const examples=['11000011','11001100','11000110'];
  let active=examples[0].split('').map(Number);
  const fields=[];
  for(const [row,label] of [t('Synthesis','合成分'),'AHR'].entries()){
    const name=document.createElement('span');
    name.textContent=label;
    grid.append(name);
    for(const [i,dot] of dots.entries()){
      const k=row*4+i;
      const button=document.createElement('button');
      button.type='button';
      button.dataset.row=row;
      button.setAttribute('aria-label',t('Spot '+dot+' '+label+' above threshold',dot+' 点'+label+'高于阈值'));
      button.onclick=()=>{active[k]=1-active[k];update()};
      grid.append(button);
      fields.push(button);
    }
  }
  const output=root.querySelector('output');
  const span=(content,style='')=>{
    const el=document.createElement('span');
    el.className=style;
    el.textContent=content;
    matrix.append(el);
  };
  function update(){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',active.join('')===examples[i]));
    fields.forEach((b,k)=>{
      b.textContent=active[k]?t('High','高'):'–';
      b.setAttribute('aria-pressed',!!active[k]);
    });
    matrix.replaceChildren();
    span('↘');
    dots.forEach(d=>span(d));
    let pairs=0, shared=0;
    for(let i=0;i<4;i++){
      span(dots[i]);
      for(let j=0;j<4;j++){
        const on=active[i] && active[4+j];
        pairs+=on;
        if(i===j)shared+=on;
        span(on?'✓':'',on?'tile on':'tile');
      }
    }
    output.innerHTML='<small>'+t('Neighborhood colocalization','邻域共定位分数')+'</small><b>'+pairs+' / 16 = '+pairs/16+'</b><span>'+t('Spots high for both signals: '+shared,'同一测点两项都高的有 '+shared+' 个')+'</span>';
  }
  buttons.forEach((b,i)=>b.onclick=()=>{active=examples[i].split('').map(Number);update()});
  update();
})();
