// Give changed local scripts and styles new URLs, including on GitHub Pages.
const fs = require('node:fs');
const {createHash} = require('node:crypto');
process.chdir(__dirname);
const html = fs.readFileSync('index.html','utf8');
const revised = html.replace(/(src|href)="([\w./-]+\.(?:js|css))(?:\?v=[a-f0-9]+)?"/g, (_,attr,file) => {
  const version = createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0,12);
  return `${attr}="${file}?v=${version}"`;
});
if (html !== revised) fs.writeFileSync('index.html', revised);
