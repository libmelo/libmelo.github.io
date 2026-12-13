'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(__dirname,'../site/dist');
const site = 'https://libmelo.github.io';
const title = '碳基小模型的训练日志';
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const legacyTheme=fs.readFileSync(path.resolve(__dirname,'../themes/next/_config.yml'),'utf8');
assert(!/^[ \t]*client_secret:[ \t]*[^\s#]/m.test(legacyTheme), '旧主题中不应填写客户端密钥');

for (const file of ['index.html','tags/index.html','categories/index.html','archives/index.html','404.html',
  'archives/2019/index.html','archives/2019/10/index.html','archives/2019/12/index.html',
  '2019/10/29/hello-world/index.html','2019/12/19/Dream/index.html','atom.xml','search.xml','sitemap-index.xml',
  'pagefind/pagefind.js','dragon.webp','moonlight.webp','mark.svg','.nojekyll']){
  assert(fs.statSync(path.join(root,file)).size>0,file);
}
const files=fs.readdirSync(root,{recursive:true}).filter(file=>/\.(html|xml)$/.test(file));
for (const file of files) {
  const html=read(file);
  assert(!/yoursite\.com|clientSecret\s*:|client_secret\s*[:=]\s*["']?[\w-]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(html),file);
  if(!file.endsWith('.html')) continue;
  assert(html.includes(title) && html.includes('rel="canonical" href="'+site+'/'),file);
  assert(html.includes('id="theme"') && html.includes('id="find"'),file);
  assert(!html.includes('<b>草稿</b>'),file);
  for(const [,url] of html.matchAll(/\b(?:src|href|srcset|data-mermaid)="(\/(?!\/)[^"]*)"/g)){
    const p=decodeURIComponent(new URL(url,site).pathname);
    const target=path.join(root,p,p.endsWith('/')?'index.html':'');
    assert(fs.statSync(target).size>0,file+' → '+p);
  }
}
assert(read('index.html').includes('/moonlight.webp'));
assert(read('2019/10/29/hello-world/index.html').includes('href="#quick-start"'));
console.log('Site checks passed');
