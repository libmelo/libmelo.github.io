'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(__dirname,'../site/dist');
const site = 'https://libmelo.github.io';
const titles = {en:'A Small Carbon-Based Model’s Training Log','zh-CN':'碳基小模型的训练日志'};
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const legacyTheme=fs.readFileSync(path.resolve(__dirname,'../themes/next/_config.yml'),'utf8');
assert(!/^[ \t]*client_secret:[ \t]*[^\s#]/m.test(legacyTheme), '旧主题中不应填写客户端密钥');

for (const file of ['index.html','tags/index.html','categories/index.html','archives/index.html','404.html',
  'tech/index.html','research/index.html','essays/index.html','essays/acg/index.html','about/index.html',
  'archives/2019/index.html','archives/2019/10/index.html','archives/2019/12/index.html',
  '2019/10/29/hello-world/index.html','2019/12/19/Dream/index.html','atom.xml','search.xml','sitemap-index.xml',
  'pagefind/pagefind.js','dragon.webp','moonlight.webp','mark.svg','.nojekyll']){
  assert(fs.statSync(path.join(root,file)).size>0,file);
}
const {languages}=JSON.parse(read('pagefind/pagefind-entry.json'));
assert(languages.en?.page_count>0 && languages.en.page_count===languages['zh-cn']?.page_count,'中英文搜索索引不一致');
for(const {hash} of Object.values(languages)){
  const meta='pagefind/pagefind.'+hash+'.pf_meta';
  assert(fs.existsSync(path.join(root,meta)) && fs.statSync(path.join(root,meta)).size>0,'搜索入口引用的索引不存在 '+meta);
}
const files=fs.readdirSync(root,{recursive:true}).filter(file=>/\.(html|xml)$/.test(file));
for (const file of files) {
  const html=read(file);
  assert(!/yoursite\.com|clientSecret\s*:|client_secret\s*[:=]\s*["']?[\w-]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(html),file);
  if(!file.endsWith('.html')) continue;
  const lang=file.startsWith('zh'+path.sep)?'zh-CN':'en';
  assert(html.includes('<html lang="'+lang+'"'),file);
  assert(html.includes(titles[lang]) && html.includes('rel="canonical" href="'+site+'/'),file);
  assert(html.includes('id="theme"') && html.includes('id="find"'),file);
  assert(!/<b>(草稿|Draft)<\/b>/.test(html),file);
  for(const key of ['id="music"','id="language"','hreflang="zh-CN"','hreflang="en"','hreflang="x-default"']) assert(html.includes(key),file+' '+key);
  const players = html.match(/data-tracks="([^"]+)"/);
  assert(players,file);
  for(const track of JSON.parse(players[1].replaceAll('&quot;','"').replaceAll('&#34;','"'))){
    for(const url of [track.audio,track.art,track.lyrics,track.lyricsEn].filter(Boolean)){
      if(url.startsWith('/')) assert(fs.statSync(path.join(root,url)).size>0,file+' '+url);
    }
  }
  for(const [,url] of html.matchAll(/\b(?:src|href|srcset|data-mermaid)="(\/(?!\/)[^"]*)"/g)){
    const p=decodeURIComponent(new URL(url,site).pathname);
    const target=path.join(root,p,p.endsWith('/')?'index.html':'');
    assert(fs.statSync(target).size>0,file+' → '+p);
  }
}
const home=read('index.html');
assert(!/\/404(?:\.html|\/)?<\/loc>/.test(read('sitemap-0.xml')),'错误页不应出现在站点地图中');
assert(home.includes('/moonlight.webp'));
const nav=home.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/)[1];
assert.deepEqual([...nav.matchAll(/<a class="navlink"[^>]*href="([^"]+)"/g)].map(m=>m[1]),
  ['/tech/','/research/','/essays/','/about/']);
assert(!home.includes('data-filter="ACG"'));
assert(read('essays/index.html').includes('href="/essays/acg/"'));
assert(read('essays/acg/index.html').includes('href="/essays/"'));
for (const [section,slug] of [['tech','/2019/10/29/hello-world/'],['essays','/2019/12/19/Dream/']]){
  assert(read(section+'/index.html').includes('href="'+slug+'"'));
  assert(!read('essays/acg/index.html').includes('href="'+slug+'"'));
}
assert(read('2019/10/29/hello-world/index.html').includes('href="#quick-start"'));
for (const locale of ['','zh/']) {
  const prefix='/'+locale;
  assert.deepEqual([...read(locale+'index.html').matchAll(/<a class="navlink"[^>]*href="([^"]+)"/g)].map(m=>m[1]),
    ['tech/','research/','essays/','about/'].map(path=>prefix+path));
  for(const file of ['atom.xml','search.xml','research/index.html','index.html','archives/index.html']){
    assert(read(locale+file).includes(prefix+'2026/12/13/sccellfie/'),locale+file);
  }
}
console.log('Site checks passed');
