export const title = '碳基小模型的训练日志';
export const posts = Object.values(import.meta.glob('../../source/_posts/*.md', { eager: true })).map(m => {
  const slug = m.file.split('/').pop().slice(0,-3);
  const date = String(m.frontmatter.date).slice(0,10);
  const url = '/' + date.replaceAll('-','/') + '/' + slug + '/';
  return { ...m.frontmatter, date, url, Content:m.Content, text:m.rawContent().trim() };
}).sort((a,b)=>b.date.localeCompare(a.date));
export const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
