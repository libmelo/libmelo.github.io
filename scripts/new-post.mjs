import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const [slug,...words]=process.argv.slice(2);
if(!slug || !/^[\p{L}\p{N}_-]+$/u.test(slug) || /^(con|prn|aux|nul|com\d|lpt\d)$/i.test(slug)){
  console.error('用法：npm run new -- summer-notes "夏日笔记"');
  process.exit(1);
}
const title=words.join(' ').trim() || slug;
const now=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai',dateStyle:'short',timeStyle:'medium'}).format(new Date());
const template=readFileSync(new URL('../scaffolds/post.md',import.meta.url),'utf8');
const output=fileURLToPath(new URL('../source/_posts/'+slug+'.md',import.meta.url));
const text=template.replace('{{ date }}',now).replace('{{ title }}',()=>JSON.stringify(title));
try {
  writeFileSync(output,text,{flag:'wx'});
  console.log('已创建本地草稿 '+output+'\n请填写栏目 section 和子分类 categories。运行 npm run dev 预览，准备发布时将 draft 改为 false。');
}catch(error){
  if(error.code!=='EEXIST') throw error;
  console.error('同名文章已存在，已保留原文件。请换一个文件名。');
  process.exit(1);
}
