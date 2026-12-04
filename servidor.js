// Servidor local simples para testar o jogo: node servidor.js  →  http://localhost:5178
const http=require('http'),fs=require('fs'),path=require('path');
const tipos={'.html':'text/html; charset=utf-8','.png':'image/png','.js':'text/javascript'};
http.createServer((q,r)=>{let f=decodeURIComponent(q.url.split('?')[0]);if(f==='/')f='/index.html';const p=path.join(__dirname,f);
  if(!p.startsWith(__dirname)||!fs.existsSync(p)){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':tipos[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(r)}).listen(5178);
