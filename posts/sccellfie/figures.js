// Coordinates refer to the unmodified PDF figures. Only the viewing window changes.
(() => {
  const t=(en,zh)=>document.documentElement.lang==='en'?en:zh;
  const regions = {
    1: [
      [t('1a Task','1a 任务'), 0,0,948,934, t('Read the blue path downward from a metabolic task to reactions, enzymes and genes.','从蓝色路径往下读，依次是代谢任务、反应、酶和编码它的基因。')],
      [t('1c Scoring','1c 打分'), 0,934,1745,2048, t('Follow the four matrices from left to right. Each column is one cell. The rows change from genes to reactions to tasks.','看中间的四个矩阵。每列始终代表一个细胞，行从基因变成反应，最后变成任务。')],
      [t('1c Enzymes','1c 酶规则'), 310,1710,1475,2048, t('The pink enzyme needs both A and B. The blue enzyme needs C alone. Either enzyme can catalyze the reaction.','粉色复合物的两个亚基取较小值。粉色和蓝色两种酶可以互相替代，取较大值。')]
    ],
    2: [
      [t('2a Library','2a 任务库'), 0,0,535,589, t('Humans have 218 tasks and mice have 203. Colors identify the task categories.','人和小鼠数据库分别包含 218 项和 203 项任务。')],
      [t('2c Androstenedione','2c 雄烯二酮'), 0,602,461,1081, t('Look at the green violin on the far left. Theca cells score highly for making androstenedione from cholesterol.','看最左边绿色的卵泡膜细胞，再和同一小图里其他细胞类型对照。')],
      [t('2c Estradiol','2c 雌二醇'), 1119,1080,1575,1520, t('Look at the fourth column. Granulosa cells stand out for estradiol synthesis.','从左往右数第四列。颗粒细胞的高分与上一个任务中的分布不同。')]
    ],
    3: [
      [t('3c Organs','3c 器官'), 303,519,869,1177, t('On the right, the pancreas reaches 1 and the small intestine just over 0.6. Each bar uses the highest cell-type trimean in that organ.','看右列。胰腺的蓝绿色横条到达 1，小肠的灰色横条略超过 0.6。每个器官取组内三均值最高的细胞类型。')],
      [t('3d Cells','3d 细胞'), 454,1252,884,1563, t('Each dot is one cell. Compare the two labels inside the dashed circle with the numerous pale points outside.','每个点代表一个细胞。注意虚线圈内的两种细胞标签，以及圈外大量浅色的点。')]
    ],
    4: [
      [t('4c Heatmap','4c 热图'), 784,0,1800,733, t('Read row 15, L-kynurenine, across glandular secretory epithelium, luminal epithelium and stroma.','找到第 15 行的红字 L-kynurenine，沿同一行对照腺体分泌上皮、腔面上皮和基质细胞。')],
      [t('4d Tissue','4d 切片'), 0,744,745,1308, t('Find the glands, luminal surface and stroma, then compare their locations with panels 4e and 4g.','先认出腺体、腔面上皮和基质的位置，再对照 4e 和 4g。')],
      [t('4e Synthesis','4e 合成'), 1465,759,1800,1036, t('Blue-green spots show the kynurenine synthesis score. The scale runs from 0 to 4.','蓝绿色圆点表示每个测点的犬尿氨酸合成任务得分，右侧色标范围为 0 到 4。')],
      [t('4f Network','4f 网络'), 0,1311,1283,1673, t('The four networks cover four stages of the cycle. Arrow width encodes the predicted strength of communication.','这四幅网络图对应四个时期，箭头的粗细表示预测的通讯分数。')],
      [t('4g Colocalization','4g 共定位'), 1283,1311,1800,1673, t('Red indicates colocalization of the synthesis score and AHR expression. The scale runs from 0 to 1.','红色表示合成任务与 AHR 表达在邻域内的共定位分数，色标范围为 0 到 1。')]
    ],
    5: [
      [t('5b Tissue','5b 组织'), 0,355,919,1113, t('Compare the rows for Tn antigen synthesis and lactate production from glucose. The darkest squares fall in different phases.','对照 Tn 抗原合成与葡萄糖转化为乳酸两行。最深的格子分别落在增殖期和分泌期。')],
      [t('5b Tryptophan','5b 色氨酸'), 30,443,897,731, t('In the second row, tryptophan to kynurenine, the squares darken through the secretory phase.','第二行是色氨酸到犬尿氨酸的任务，分泌期一侧的方格逐渐加深。')],
      [t('5f Lactate','5f 乳酸'), 584,1263,832,1955, t('In the second violin, the secretory half on the right has a higher median than the proliferative half. The trend matches the tissue.','看第二把小提琴。右半边代表分泌期，中位线高于左侧增殖期，趋势与组织一致。')],
      [t('5f Tn antigen','5f Tn 抗原'), 1266,1313,1689,2048, t('In the last violin, the secretory half on the right has a higher median. The trend is reversed in the tissue in 5b.','看最右边一把小提琴。右半边分泌期的中位线更高，与 5b 中组织的方向相反。')]
    ],
    6: [
      [t('6a Differences','6a 组间差异'), 0,0,702,791, t('Each point compares groups for one task in a particular cell type. Look at its horizontal distance from zero.','看横轴离零的距离。每个点代表某一细胞类型中一项任务的组间差异。')],
      [t('6e Lesion','6e 病灶'), 0,1739,792,2048, t('The dashed outline marks a lesion. The next two panels estimate where M1 macrophages and luminal epithelial cells are found.','虚线圈出病灶。第二和第三幅显示估计的 M1 型巨噬细胞和腔面上皮分布。')],
      [t('6f Task scores','6f 任务分'), 799,1739,1637,2048, t('Compare the map of phenylalanine conversion on the right with the luminal epithelium in 6e.','把右侧苯丙氨酸转化任务的位置和 6e 的腔面上皮分布对照。')]
    ],
    7: [
      [t('7b Tissue labels','7b 组织注释'), 831,0,2041,806, t('Blue, orange and green distinguish malignant, normal and mixed spots.','蓝、橙、绿分别标记恶性、正常和两者混合的测点。')],
      [t('7f Gene set','7f 基因集'), 0,1451,644,2048, t('This score tracks genes associated with tumor development. Both this signature and the task scores come from the transcriptome.','这是肿瘤发生相关基因的表达特征分。它和代谢任务分都来自转录组。')],
      [t('7g Correlation','7g 相关性'), 652,1451,1341,2048, t('The correlation of 0.404 links N-formylanthranilate synthesis with the gene signature in 7f.','相关系数 0.404 对应的是 N-formylanthranilate 合成任务与 7f 中的基因集分数。')],
      [t('7h Colocalization','7h 共定位'), 1350,1451,2041,2048, t('Here the signals are L-kynurenine synthesis and AHR expression. Color encodes the product of the two high-spot fractions inside a fixed radius.','这里换成了 L-犬尿氨酸合成分和 AHR 表达。颜色反映固定半径内两种高值测点的比例之积。')]
    ]
  };
  const figures = document.querySelectorAll('.paper-fig');
  if (!figures.length || !window.HTMLDialogElement) return;
  const dialog = document.createElement('dialog');
  dialog.id = 'paper-zoom';
  dialog.setAttribute('aria-labelledby','paper-title');
  dialog.innerHTML = `
    <div class="paper-head">
      <strong id="paper-title"></strong>
      <button type="button" aria-label="${t('Zoom out','缩小')}" data-step="-1">−</button>
      <button type="button" aria-label="${t('Zoom in','放大')}" data-step="1">＋</button>
      <button type="button" class="paper-close" autofocus>${t('Close','关闭')}</button>
    </div>
    <div class="paper-picks" aria-label="${t('Choose a panel','选择分图')}" role="group"></div>
    <div class="paper-stage" tabindex="0" role="region" aria-label="${t('Figure viewer. Drag or use arrow keys to pan after zooming.','原图视窗，放大后可拖动或用方向键平移')}">
      <div><img draggable="false" alt="" /></div>
    </div>
    <p class="paper-guide" aria-live="polite"></p>`;
  document.body.append(dialog);
  const $ = s => dialog.querySelector(s);
  const stage = $('.paper-stage'), frame = stage.firstElementChild, photo = $('img');
  const picks = $('.paper-picks'), title = $('#paper-title'), guide = $('.paper-guide');
  let source, selection, choices, step, drag;
  function paint(reset = false) {
    if (!dialog.open) return;
    const [,x,y,right,bottom] = selection;
    const w = right-x, h = bottom-y;
    const u = reset ? .5 : (stage.scrollLeft + stage.clientWidth/2) / stage.scrollWidth;
    const v = reset ? .5 : (stage.scrollTop + stage.clientHeight/2) / stage.scrollHeight;
    const scale = Math.min((stage.clientWidth-2)/w, (stage.clientHeight-2)/h, 2) * Math.pow(1.5, step);
    frame.style.width = w*scale+'px';
    frame.style.height = h*scale+'px';
    photo.style.width = Number(source.getAttribute('width'))*scale+'px';
    photo.style.height = Number(source.getAttribute('height'))*scale+'px';
    photo.style.left = -x*scale+'px';
    photo.style.top = -y*scale+'px';
    stage.scrollLeft = u*stage.scrollWidth - stage.clientWidth/2;
    stage.scrollTop = v*stage.scrollHeight - stage.clientHeight/2;
    stage.classList.toggle('pannable',step>0);
    $('[data-step="-1"]').disabled = step===0;
    $('[data-step="1"]').disabled = step===5;
  }
  function fit() {
    if (!dialog.open) return;
    const [,x,y,right,bottom] = selection;
    const ratio = (right-x)/(bottom-y);
    const width = Math.min(1180, Math.max(645, (innerHeight-200)*ratio+58));
    dialog.style.setProperty('--figure-width',width+'px');
    dialog.style.removeProperty('height');
    const useful = Math.max(180, Math.min(stage.clientWidth/ratio, 2*(bottom-y))+22);
    if (stage.clientHeight > useful)
      dialog.style.height = Math.ceil(dialog.offsetHeight-stage.clientHeight+useful)+'px';
    paint(true);
  }
  function choose(index) {
    selection = choices[index];
    step = 0;
    guide.textContent = selection[5];
    photo.alt = index ? selection[0]+t('. ','。')+selection[5] : source.alt;
    [...picks.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
    fit();
  }
  function button(group, label, action) {
    const b = document.createElement('button');
    b.type='button';
    b.textContent=label;
    b.onclick=action;
    group.append(b);
    return b;
  }
  for (const figure of figures) {
    const n = figure.id.split('-')[1], img = figure.querySelector('img');
    const group = document.createElement('div');
    group.className='paper-picks';
    group.setAttribute('role','group');
    group.setAttribute('aria-label',t('Enlarge figure ','放大原图 ')+n);
    const caption=document.createElement('span');
    caption.textContent=t('Explore','放大看');
    group.append(caption);
    const open = index => {
      source=img;
      photo.src=img.currentSrc || img.src;
      title.textContent=t('Figure ','原图 ')+n;
      choices=[[t('Full figure','全图'),0,0,+img.getAttribute('width'),+img.getAttribute('height'),img.alt],...regions[n]];
      picks.replaceChildren();
      choices.forEach(([name],i)=>button(picks,name,()=>choose(i)));
      dialog.showModal();
      choose(index);
    };
    regions[n].forEach(([label],i)=>button(group,label,()=>open(i+1)).setAttribute('aria-haspopup','dialog'));
    figure.querySelector('figcaption').before(group);
    if(n==='4') {
      const start=document.getElementById('paper-opening');
      if(start){
        const duo = document.createElement('div');
        duo.className='paper-duo';
        for(const [k,label] of [[2,t('4e · Synthesis','4e　合成任务分')],[4,t('4g · AHR overlap','4g　与 AHR 的共定位')]]) {
          const [,x,y,x2,y2,desc]=regions[4][k];
          const a=document.createElement('a');
          a.href='#paper-4';
          a.setAttribute('aria-haspopup','dialog');
          a.setAttribute('aria-label',t('Enlarge panel ','放大图 ')+label+t('. ','。')+desc);
          a.addEventListener('click',e=>{ e.preventDefault(); open(k+1) });
          const windowBox=document.createElement('span'), part=new Image();
          windowBox.style.aspectRatio=(x2-x)+'/'+(y2-y);
          part.alt=desc;
          part.width=1800;
          part.height=1673;
          part.style.width=(1800/(x2-x)*100)+'%';
          part.style.left=(-x/(x2-x)*100)+'%';
          part.style.top=(-y/(y2-y)*100)+'%';
          part.src=img.src;
          windowBox.append(part);
          const text=document.createElement('b');
          text.textContent=label;
          a.append(windowBox,text);
          duo.append(a);
        }
        start.prepend(duo);
      }
    }
    img.setAttribute('aria-haspopup','dialog');
    img.addEventListener('click',e=>{ e.stopImmediatePropagation(); open(0) },{capture:true});
  }
  $('.paper-close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r = dialog.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)dialog.close();
  });
  function zoom(amount) {
    step=Math.min(5,Math.max(0,step+amount));
    paint();
  }
  for(const b of dialog.querySelectorAll('[data-step]'))b.onclick=()=>zoom(Number(b.dataset.step));
  dialog.addEventListener('keydown',e=>{
    if(e.ctrlKey || e.metaKey || e.altKey)return;
    if(['+','=','-'].includes(e.key)) {e.preventDefault();zoom(e.key==='-'?-1:1)}
  });
  stage.onpointerdown=e=>{
    if(!step || e.pointerType!=='mouse' || e.button!==0 || e.target===stage)return;
    stage.setPointerCapture(e.pointerId);
    drag=[e.clientX+stage.scrollLeft,e.clientY+stage.scrollTop];
  };
  stage.onpointermove=e=>{ if(drag)stage.scrollTo(drag[0]-e.clientX,drag[1]-e.clientY) };
  stage.onlostpointercapture=()=>{drag=null};
  window.addEventListener('resize',fit);
  document.addEventListener('astro:before-swap',()=>window.removeEventListener('resize',fit),{once:true});
})();
