export const title = '碳基小模型的训练日志';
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
  const minutes = Math.max(1, Math.ceil(chinese/350 + words/210));
  return {
    ...data, date, published, url, text, excerpt, minutes, tags:list(data.tags), categories:list(data.categories),
    Content:m.Content, headings:m.getHeadings().filter(h=>h.depth===2 || h.depth===3)
  };
}

export const posts = Object.values(import.meta.glob('../../source/_posts/*.md', {eager:true}))
  .filter(m => import.meta.env.DEV || !m.frontmatter.draft)
  .map(makePost)
  .sort((a,b)=>b.published.localeCompare(a.published) || a.url.localeCompare(b.url));
