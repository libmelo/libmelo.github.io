'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const site = 'https://libmelo.github.io';
const root = path.resolve(__dirname, '../public');

function read(file) {
  const content = fs.readFileSync(path.join(root, file), 'utf8');
  assert(content.trim(), file + ' is empty');
  assert(!/yoursite\.com|clientSecret\s*:/.test(content), file + ' contains stale configuration');
  return content;
}

const pages = ['index.html', 'archives/index.html', 'categories/index.html',
  'tags/index.html', '404.html', '2019/10/29/hello-world/index.html',
  '2019/12/19/Dream/index.html'];
for (const file of pages) {
  const html = read(file);
  assert(html.includes('<link rel="canonical" href="' + site + '/'), file + ' has wrong canonical host');
  for (const [, url] of html.matchAll(/(?:href|src)="(\/[^/"][^"]*|\/)"/g)) {
    const target = decodeURIComponent(new URL(url, site).pathname);
    const local = path.join(root, target, target.endsWith('/') ? 'index.html' : '');
    assert(fs.statSync(local).size > 0, file + ' links to an empty file ' + url);
  }
}
assert(read('404.html').includes('href="/">返回首页</a>'));
for (const file of ['search.xml', 'atom.xml', 'css/main.css']) read(file);
console.log('Site checks passed');
