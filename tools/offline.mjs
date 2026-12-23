import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('../dist/',import.meta.url));
const out=fileURLToPath(new URL('../build/',import.meta.url));
fs.mkdirSync(out,{recursive:true});
const read=file=>fs.readFileSync(path.join(dir,file),'utf8');
let html=read('index.html').replace(/<div class="editions">.*?<\/div>/,'').replace(/<noscript>.*?<\/noscript>/,'<noscript>Please enable JavaScript to view this offline menu.</noscript>');
let css=read('menu.css').replace(/url\(['"]?([\w-]+\.(woff|webp))['"]?\)/g,(m,file,ext)=>{
 const mime=ext==='woff'?'font/woff':'image/webp';
 return 'url("data:'+mime+';base64,'+fs.readFileSync(path.join(dir,file)).toString('base64')+'")';
});
let js=['menu.js','steamer.js','table.js'].map(read).join('\n').replaceAll('mudita:', 'mudita-offline:')
  .replaceAll('src="Hotel-Mudita-QR.png"','src="data:image/png;base64,'+fs.readFileSync(path.join(dir,'Hotel-Mudita-QR.png')).toString('base64')+'"');
html=html.replace('<link rel="stylesheet" href="menu.css">',()=>'<style>'+css+'</style>').replace(/<script src=".+?" defer><\/script>/g,'')
.replace('<title>','<title>Offline · ')
.replace('<meta charset="utf-8">',`<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'none'">`)
.replace('<footer><span>Hotel Mudita</span>','<footer><span>Hotel Mudita</span><b>◆</b>Offline menu')
.replace('</body>',()=>'<script>\n'+js+'\n</script>\n<!--\n'+read('type-licences.txt').replaceAll('--','—')+'\n-->\n</body>');
if(/<(script|link|img) [^>]*?(src|href)="(?!data:)/i.test(html))throw Error('external dependency');
fs.writeFileSync(path.join(out,'Hotel-Mudita-Offline.html'),html);
console.log('Embedded image and font count:',(css.match(/;base64/g)||[]).length);
new Function(js);
