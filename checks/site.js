'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const root=path.resolve(__dirname,'../site/dist');
const site='https://libmelo.github.io';
const title='碳基小模型的训练日志';
for (const file of ['index.html','tags/index.html','categories/index.html','archives/index.html','404.html',
  'archives/2019/index.html','archives/2019/10/index.html','archives/2019/12/index.html',
  '2019/10/29/hello-world/index.html','2019/12/19/Dream/index.html']) {
  const html=fs.readFileSync(path.join(root,file),'utf8');
  assert(html.includes(title) && html.includes('rel="canonical" href="'+site+'/'),file);
  assert(!/yoursite\.com|clientSecret\s*:/.test(html));
  for(const [,url] of html.matchAll(/(?:src|href)="(\/[^"]*)"/g)){
    const p=new URL(url,site).pathname;
    assert(fs.statSync(path.join(root,p,p.endsWith('/')?'index.html':'')).size>0,url);
  }
}
for(const file of ['atom.xml','search.xml','sitemap-index.xml','pagefind/pagefind.js','dragon.webp','.nojekyll']){
  assert(fs.existsSync(path.join(root,file)),file);
}
console.log('Site checks passed');
