const title = '碳基小模型的训练日志';
const essays = {url:'/essays/', name:'个人随笔', description:'日常见闻、兴趣与随想', image:'/sections/essays.webp', alt:'白龙娘在夕阳下写日记'};
const sections = [
  {url:'/tech/', name:'技术笔记', description:'编程语言、机器学习与开发实践', image:'/sections/tech.webp', alt:'白龙娘在海边的书桌前写代码'},
  {url:'/research/', name:'科研前沿', description:'生物信息学、组学分析与论文解读', image:'/sections/research.webp', alt:'白龙娘在显微镜旁阅读论文'},
  essays
];
const acg = {
  url:essays.url+'acg/', name:'ACG', parent:essays,
  description:'关于动画、漫画和游戏的随笔', image:'/sections/acg.webp', alt:'白龙娘在海边的暮色里玩掌机'
};

export const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');

function list(value) {
  return [...new Set([value].flat().filter(Boolean).map(String))];
}
function makePost(m) {
  const data = m.frontmatter;
  const slug = m.file.split(/[\\/]/).pop().slice(0,-3);
  const date = String(data.date).slice(0,10);
  const time = String(data.date).match(/[ T]([01]\d|2[0-3]):[0-5]\d:[0-5]\d/)?.[0].slice(1) || '00:00:00';
  const published = date+'T'+time+'+08:00';
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) &&
    new Date(date).toISOString().slice(0,10) === date;
  if (!validDate || !data.title?.trim()) throw Error('请检查标题或日期：'+m.file);
  if (!/^[\p{L}\p{N}_-]+$/u.test(slug)) throw Error('文件名请使用文字、数字、短横线或下划线：'+m.file);
  const url = '/' + date.replaceAll('-','/') + '/' + slug + '/';
  const text = m.rawContent().trim();
  const plain = text.replace(/!\[[^\]]*\]\([^)]*\)/g,'').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1')
    .replace(/^#+\s+/gm,'').replace(/[*_~\x60]/g,'').trim();
  const excerpt = data.description?.trim() || plain.split(/\r?\n/)[0].slice(0,130);
  const chinese = plain.match(/\p{Script=Han}/gu)?.length ?? 0;
  const words = plain.match(/[A-Za-z0-9]+/g)?.length ?? 0;
  const minutes = Number.isInteger(data.readingMinutes) && data.readingMinutes > 0
    ? data.readingMinutes : Math.max(1, Math.ceil(chinese/350 + words/210));
  const section = data.section ? sections.find(s=>s.name===data.section) : essays;
  if(!section) throw Error('未知栏目 '+data.section+'，请检查 '+m.file);
  const categories = list(data.categories).map(c=>c.toUpperCase()==='ACG' ? acg.name : c);
  if(categories.includes(acg.name) && section!==essays) {
    throw Error('ACG 是个人随笔的子分类。其他栏目可将 ACG 写入 tags。请检查 '+m.file);
  }
  return {
    ...data, date, published, url, text, excerpt, minutes, section, tags:list(data.tags), categories:list(categories),
    Content:m.Content, headings:m.getHeadings().filter(h=>h.depth===2 || h.depth===3)
  };
}

const posts = Object.values(import.meta.glob('../../source/_posts/*.md', {eager:true}))
  .filter(m => import.meta.env.DEV || !m.frontmatter.draft)
  .map(makePost)
  .sort((a,b)=>b.published.localeCompare(a.published) || a.url.localeCompare(b.url));

const translations = import.meta.glob('../../source/_translations/*/*.md', {eager:true});
const words = {
  '技术笔记':'Tech Notes','科研前沿':'Research','个人随笔':'Essays',
  '开发工具':'Dev Tools','编程语言':'Languages','机器学习':'Machine Learning','游戏开发':'Game Development',
  '生物信息学':'Bioinformatics','文献解读':'Paper Reviews','微生物学':'Microbiology','组学分析':'Omics',
  '日常':'Life','代谢':'Metabolism','单细胞转录组':'Single-cell RNA-seq','空间转录组':'Spatial transcriptomics'
};
const images = {
  '/tech/':['Programming, machine learning and development tools','The white dragon girl writing code by the sea'],
  '/research/':['Bioinformatics, omics and notes on research papers','The white dragon girl at a microscope'],
  '/essays/':['Everyday life, personal reflections and favorite stories','The white dragon girl writing in a journal at sunset'],
  '/essays/acg/':['Anime, comics and games','The white dragon girl playing a handheld game at dusk']
};

function edition(lang) {
  const zh=lang==='zh', base=zh?'/zh/':'/';
  const local=url=>base+url.slice(1);
  const term=key=>zh?key:(words[key] || key);
  function section(s) {
    const [description,alt]=images[s.url];
    return {...s,url:local(s.url),name:term(s.name),...(!zh && {description,alt})};
  }
  const menu=sections.map(section);
  const personal=menu[sections.indexOf(essays)];
  const games={...section(acg),parent:personal};
  const all=posts.map(p=>{
    const file=p.url.split('/').at(-2)+'.md';
    const m=translations['../../source/_translations/'+lang+'/'+file];
    const metadata=m?.frontmatter;
    const content=m && (import.meta.env.DEV || !metadata.draft) ? {
      title:metadata.title, excerpt:metadata.description || m.rawContent().trim().split('\n')[0],
      series:metadata.series || p.series, text:m.rawContent().trim(), Content:m.Content,
      headings:m.getHeadings().filter(h=>h.depth===2 || h.depth===3)
    } : {};
    return {...p,...content,url:local(p.url),section:menu[sections.indexOf(p.section)],
      categories:p.categories.map(term),tags:p.tags.map(term)};
  });
  function categoryUrl(s,c) {
    return c===games.name ? games.url : s.url+'?filter='+encodeURIComponent(c);
  }
  function categoriesIn(s) {
    const names=new Set(all.filter(p=>p.section===s).flatMap(p=>p.categories));
    if(s===personal) names.add(games.name);
    return [...names].map(name=>({name,url:categoryUrl(s,name)}));
  }
  return {lang,base,zh,term,sections:menu,acg:games,posts:all,categoryUrl,categoriesIn,
    title:zh?title:'A Small Carbon-Based Model’s Training Log'};
}
export const editions={en:edition('en'),zh:edition('zh')};
export const ui = lang => (en,zh) => lang==='zh' ? zh : en;
