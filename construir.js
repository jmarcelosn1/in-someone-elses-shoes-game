// Gera index.html com as imagens embutidas (arquivo único, funciona offline)
const fs=require('fs'),path=require('path');
let s=fs.readFileSync(path.join(__dirname,'jogo-fonte.html'),'utf8');
s=s.replace(/'assets\/([a-z-]+)\.png'/g,(m,n)=>`'data:image/png;base64,${fs.readFileSync(path.join(__dirname,'assets',n+'.png')).toString('base64')}'`);
// sons (mp3): embute como data URI
s=s.replace(/'assets\/sons\/([a-z-]+)\.mp3'/g,(m,n)=>`'data:audio/mpeg;base64,${fs.readFileSync(path.join(__dirname,'assets','sons',n+'.mp3')).toString('base64')}'`);
// vozes da ElevenLabs: desligadas (sotaque estrangeiro). Para voltar, troque para true.
const USAR_VOZES=false;
const vj=path.join(__dirname,'assets','vozes','vozes.json');
if(USAR_VOZES&&fs.existsSync(vj)){const mapa=JSON.parse(fs.readFileSync(vj,'utf8'));const ent=Object.entries(mapa).filter(([k,a])=>fs.existsSync(path.join(__dirname,'assets','vozes',a)))
  .map(([k,a])=>JSON.stringify(k)+':"data:audio/mpeg;base64,'+fs.readFileSync(path.join(__dirname,'assets','vozes',a)).toString('base64')+'"');
  s=s.replace('/*VOZES*/',ent.join(','));console.log('vozes embutidas:',ent.length)}
fs.writeFileSync(path.join(__dirname,'index.html'),s);
console.log('index.html',(s.length/1024|0)+'KB');
