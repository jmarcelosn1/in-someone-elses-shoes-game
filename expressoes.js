// Expressões fiéis ao desenho original: em vez de pintar por cima, deforma os pixels do próprio rosto
// (pálpebra desce, canto da boca sobe/desce, boca abre empurrando o lábio de baixo).
// Uso: node jogo-apresentacao-iel/expressoes.js
const path=require('path'),fs=require('fs');
const sharp=require(path.join(__dirname,'..','site','node_modules','sharp'));
const A=path.join(__dirname,'assets');

async function abrir(n){const {data,info}=await sharp(path.join(A,n+'.png')).ensureAlpha().raw().toBuffer({resolveWithObject:true});return {d:data,W:info.width,H:info.height}}
const hsh=(x,y)=>{const v=Math.sin(x*12.9898+y*78.233)*43758.5453;return v-Math.floor(v)};

function Img(base){
  const W=base.W,H=base.H;let d=Buffer.from(base.d);
  const I=(x,y)=>(y*W+x)*4;
  const o={W,H,
    get:(x,y,buf=d)=>{x=Math.max(0,Math.min(W-1,Math.round(x)));y=Math.max(0,Math.min(H-1,Math.round(y)));const i=I(x,y);return [buf[i],buf[i+1],buf[i+2],buf[i+3]]},
    set:(x,y,c)=>{if(x<0||y<0||x>=W||y>=H)return;const i=I(x,y);d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=c[3]??255},
    snap:()=>Buffer.from(d),
    // cópia de pixels: dst(x,y)=src(fx(x,y)) lendo de um retrato do estado atual
    mapa(x0,x1,y0,y1,f){const s=Buffer.from(d);for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const r=f(x,y);if(!r)continue;const c=o.get(r[0],r[1],s);o.set(x,y,c)}},
    buf:()=>d};
  return o;
}
const mix=(a,b,k)=>a.map((v,i)=>i<3?Math.round(v+(b[i]-v)*k):v);
const esc=(c,k)=>c.map((v,i)=>i<3?Math.max(0,Math.min(255,Math.round(v*k))):v);

// pálpebra superior desce (fração f) — usa a própria faixa escura da pálpebra do desenho
function piscar(im,e,f){const s0=Buffer.from(im.buf()),cx=(e.x0+e.x1)/2,hw=(e.x1-e.x0)/2+1;
  for(let x=e.x0;x<=e.x1;x++){const u=(x-cx)/hw,s=Math.round(f*(e.eb-e.lb)*(1-.35*u*u));if(s<=0)continue;
    for(let y=e.lt;y<=e.lb+s;y++){
      if(y<e.lt+s){const sy=e.pele[(y-e.lt)%e.pele.length];im.set(x,y,esc(im.get(x,sy,s0),1-.12*(y-e.lt)/Math.max(1,s)))}
      else im.set(x,y,im.get(x,y-s,s0))}}
}
// pálpebra de baixo sobe n px (sorriso / olho apertado)
function subirBaixo(im,e,n){im.mapa(e.x0,e.x1,e.eb-n+1,e.eb+3,(x,y)=>[x,y+n])}
// deformação vertical suave: conteúdo da coluna x sobe c(x) px perto da linha ym (some com o raio R)
function curva(im,x0,x1,ym,R,c){im.mapa(x0,x1,ym-R,ym+R,(x,y)=>{const w=Math.max(0,1-Math.abs(y-ym)/R);const dy=c(x)*Math.min(1,w*1.6);return [x,y+dy]})}
// abre a boca: empurra o que está abaixo da linha da boca para baixo e preenche com o interior escuro
function abrir_(im,x0,x1,yl,G,{boca=[38,14,16],dente=null,cerrado=false,alcance=9}={}){const s0=Buffer.from(im.buf()),cx=(x0+x1)/2,hw=(x1-x0)/2+1,gap={};
  for(let x=x0;x<=x1;x++){const u=(x-cx)/hw,g=Math.round(G*Math.sqrt(Math.max(0,1-u*u)));gap[x]=g;if(g<=0)continue;
    for(let y=yl+alcance+g;y>yl+g;y--){const t=(y-yl-g)/alcance,sh=Math.round(g*(1-Math.max(0,t-.5)*2));im.set(x,y,im.get(x,y-sh,s0))}
    for(let k=1;k<=g;k++){let c=esc(boca,1+(k===g?.25:0)+(Math.abs(u)>.7?-.15:0));
      if(dente&&k===1&&Math.abs(u)<.78)c=dente;
      if(cerrado&&g>=3&&(k===1||k===g)&&Math.abs(u)<.85)c=dente||[226,220,206];
      if(cerrado&&g>=3&&k>1&&k<g)c=[60,40,40];
      im.set(x,yl+k,[...c.slice(0,3),255])}}
  return gap}
// tapa uma área por interpolação horizontal (com leve textura)
function apagaH(im,x0,x1,y0,y1){const s0=Buffer.from(im.buf());for(let y=y0;y<=y1;y++){const a=im.get(x0-1,y,s0),b=im.get(x1+1,y,s0);for(let x=x0;x<=x1;x++){const k=(x-x0+1)/(x1-x0+2);im.set(x,y,esc(mix(a,b,k),1+(hsh(x,y)-.5)*.05))}}}
// olhar para a câmera: desloca a íris (com o brilho) para o meio do olho, girando a linha dentro da abertura do olho
function olharCamera(im,ol){const L=p=>(p[0]+p[1]+p[2])/3,s0=Buffer.from(im.buf());
  let sx=0,n=0,a=1e9,b=-1;
  for(let y=ol.y0;y<=ol.y1;y++)for(let x=ol.x0;x<=ol.x1;x++){const p=im.get(x,y,s0),l=L(p);if(l<58){sx+=x;n++}if(l>130||l<58){a=Math.min(a,x);b=Math.max(b,x)}}
  if(!n)return;const dx=Math.round((a+b)/2-sx/n)+(ol.ajuste||0);if(!dx)return;
  for(let y=ol.y0;y<=ol.y1;y++){let l0=-1,l1=-1;for(let x=ol.x0;x<=ol.x1;x++){const v=L(im.get(x,y,s0));if(v>130||v<58){if(l0<0)l0=x;l1=x}}
    if(l0<0||l1-l0<3)continue;const w=l1-l0+1,row=[];for(let x=l0;x<=l1;x++)row.push(im.get(x,y,s0));
    for(let i=0;i<w;i++)im.set(l0+((i+dx)%w+w)%w,y,row[i])}}
// vira o rosto para a câmera: traz olhos, nariz e boca para o meio do rosto (some nas bordas)
function virarRosto(im,x0,x1,y0,y1,amp){im.mapa(x0,x1,y0,y1,(x,y)=>{const u=(x-x0)/(x1-x0),wy=Math.min(1,(y-y0)/8,(y1-y)/8);const d=amp*Math.sin(Math.PI*u)*Math.max(0,wy);return [x-d,y]})}
// íris bem marcada olhando para frente (lê bem pequeno)
function irisFrente(im,ol){const L=p=>(p[0]+p[1]+p[2])/3,cx=Math.round((ol.x0+ol.x1)/2),cy=Math.round((ol.y0+ol.y1)/2)+1,r=ol.r||3;
  for(let y=ol.y0+1;y<=ol.y1-1;y++)for(let x=ol.x0+1;x<=ol.x1-1;x++){const p=im.get(x,y),l=L(p);if(l>95||(l<70&&Math.abs(x-cx)>r))im.set(x,y,l<70&&(y===ol.y0+1)?p:[236,232,224,255])}
  for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++){const q=((x-cx)/r)**2+((y-cy)/(r+.5))**2;if(q>1)continue;const p=im.get(x,y);if(L(p)<60||L(p)>120)im.set(x,y,q<.35?[8,6,10,255]:[34,22,20,255])}
  im.set(cx-1,cy-1,[250,250,250,255]);im.set(cx-1,cy-2,[230,230,230,255])}
// lágrima translúcida escorrendo
function lagrima(im,x,y0,y1,fase=0){for(let y=y0;y<=y1;y++){const xx=x+Math.round(Math.sin((y+fase)*.25)*.6);for(const [dx,k] of [[0,.55],[1,.35]]){const c=im.get(xx+dx,y);im.set(xx+dx,y,mix(c,[175,220,255,255],k))}}
  const c=im.get(x,y1+1);im.set(x,y1+1,mix(c,[215,240,255,255],.7));im.set(x+1,y1+1,mix(im.get(x+1,y1+1),[175,220,255,255],.5))}
function brilhoMolhado(im,x0,x1,y){for(let x=x0;x<=x1;x++)im.set(x,y,mix(im.get(x,y),[175,220,255,255],.35))}

async function faixa(nome,base,reg,quadros){
  const [rx,ry,rw,rh]=reg,saida=Buffer.alloc(rw*quadros.length*rh*4);
  quadros.forEach(([n,fn],qi)=>{const im=Img(base);fn(im);const d=im.buf();
    for(let y=0;y<rh;y++)for(let x=0;x<rw;x++){const si=((ry+y)*base.W+rx+x)*4,di=(y*rw*quadros.length+qi*rw+x)*4;d.copy(saida,di,si,si+4)}});
  await sharp(saida,{raw:{width:rw*quadros.length,height:rh,channels:4}}).png().toFile(path.join(A,nome+'.png'));
  return quadros.map(q=>q[0])}

(async()=>{
  const info={};
  /* ===== JADSON ===== */
  {const base=await abrir('jadson'),reg=[30,54,78,64];
   const OE={x0:42,x1:56,lt:73,lb:74,eb:80,pele:[71,72]},OD={x0:77,x1:96,lt:73,lb:75,eb:80,pele:[71,72]};
   // argola do lábio: guarda os pixels de metal para recolocar depois de mexer a boca
   const RX0=72,RX1=82,RY0=104,RY1=113,arg=[];
   {const im=Img(base);for(let y=RY0;y<=RY1;y++)for(let x=RX0;x<=RX1;x++){const [r,g,b,a]=im.get(x,y);const sat=Math.max(r,g,b)-Math.min(r,g,b);if(a>200&&(sat<26||(r+g+b)/3>150))arg.push([x,y,[r,g,b,255]])}}
   const semArgola=im=>{for(let y=RY0;y<=RY1;y++){const a=im.get(RX0-1,y),b=im.get(RX1+1,y);for(const [x,yy] of arg)if(yy===y)im.set(x,y,esc(mix(a,b,(x-RX0+1)/(RX1-RX0+2)),1+(hsh(x,y)-.5)*.05))}};
   const comArgola=(im,dy)=>{for(const [x,y,c] of arg)im.set(x,y+dy,c)};
   const BOCA={x0:58,x1:88,yl:106,cx:72};
   const olhos=(im,f)=>{piscar(im,OE,f);piscar(im,OD,f)};
   const sobrancelhas=(im,d)=>{ // d>0: ponta de dentro desce (bravo); d<0: sobe (alegre)
     im.mapa(40,60,58,68,(x,y)=>[x,y-Math.round(d*Math.max(0,(x-41)/17))]);
     im.mapa(70,99,58,68,(x,y)=>[x,y-Math.round(d*Math.max(0,(98-x)/27))])};
   const exprs={
     deboche:(im,fala)=>{if(!fala)return;semArgola(im);const g=abrir_(im,61,82,BOCA.yl,2);comArgola(im,g[76]||0)},
     ri:(im,fala)=>{semArgola(im);sobrancelhas(im,-1);piscar(im,OE,.45);piscar(im,OD,.45);subirBaixo(im,OE,1);subirBaixo(im,OD,1);
       curva(im,54,92,104,7,x=>{const u=(x-72)/19;return Math.round(2.6*u*u)-1});
       const g=abrir_(im,59,86,BOCA.yl,fala?5:3,{dente:[232,226,210]});comArgola(im,(g[76]||0)+1)},
     mau:(im,fala)=>{semArgola(im);sobrancelhas(im,3);piscar(im,OE,.32);piscar(im,OD,.32);
       curva(im,54,92,104,6,x=>x>76?-Math.round((x-76)/5):x<62?-1:0);
       const g=fala?abrir_(im,60,84,BOCA.yl,4,{cerrado:true,dente:[226,220,206]}):{};comArgola(im,g[76]||0)}};
   const CAM=[{x0:43,x1:57,y0:75,y1:80},{x0:78,x1:97,y0:76,y1:80}];
   const quadros=[];
   for(const e of['deboche','ri','mau'])for(const cam of[false,true])for(const pisca of[false,true])for(const fala of[false,true])
     quadros.push([e+(cam?'-cam':'')+(pisca?'-pisca':'')+(fala?'-fala':''),im=>{if(cam)CAM.forEach(o=>olharCamera(im,o));exprs[e](im,fala);if(pisca)olhos(im,1)}]);
   const q=await faixa('rosto-jadson',base,reg,quadros);info.jadson={regiao:reg,W:base.W,H:base.H,quadros:q}}
  /* ===== RICARDO ===== */
  {const base=await abrir('ricardo-sb'),reg=[24,68,92,90];
   const OE={x0:35,x1:53,lt:95,lb:97,eb:105,pele:[91,92,93]},OD={x0:77,x1:101,lt:95,lb:97,eb:105,pele:[91,92,93]};
   const BOCA={x0:46,x1:77,yl:146,cx:61};
   const olhos=(im,f)=>{piscar(im,OE,f);piscar(im,OD,f)};
   const exprs={
     triste:(im,fala)=>{if(fala)abrir_(im,51,72,BOCA.yl,2)},
     chora:(im,fala)=>{
       im.mapa(30,58,74,92,(x,y)=>[x,y+Math.round(1.5*Math.max(0,(x-31)/24))]);  // sobrancelha mais arqueada (sofrimento)
       im.mapa(66,106,74,92,(x,y)=>[x,y+Math.round(1.5*Math.max(0,(105-x)/36))]);
       piscar(im,OE,.3);piscar(im,OD,.3);subirBaixo(im,OE,1);subirBaixo(im,OD,1);
       curva(im,42,82,145,7,x=>{const u=(x-61)/20;return -Math.round(2.4*u*u)});
       abrir_(im,50,73,BOCA.yl,fala?4:2,{boca:[44,14,18]});
       brilhoMolhado(im,36,52,104);brilhoMolhado(im,79,100,104);
       lagrima(im,38,106,138);lagrima(im,49,107,122,3);lagrima(im,98,106,140,5);lagrima(im,82,107,118,1)},
     aliviado:(im,fala)=>{
       apagaH(im,96,105,120,133);                                                     // sem a gota de suor
       im.mapa(28,58,72,93,(x,y)=>[x,y-Math.round(3.5*Math.max(0,(x-30)/25))+1]);   // sobrancelha relaxa
       im.mapa(66,108,72,93,(x,y)=>[x,y-Math.round(3.5*Math.max(0,(105-x)/35))+1]);
       subirBaixo(im,OE,1);subirBaixo(im,OD,1);
       curva(im,42,82,138,6,x=>{const u=(x-61)/20;return Math.round(2*u*u)});        // bigode acompanha
       curva(im,44,80,145,5,x=>{const u=(x-61)/17;return Math.round(4.2*u*u)-1});   // cantos da boca sobem: sorriso contido
       {const LB=[70,30,30,255];for(const [x,y] of[[46,142],[45,141],[77,142],[78,141]])im.set(x,y,LB);for(let x=52;x<=70;x++){const p=im.get(x,149);im.set(x,149,mix(p,[200,150,120,255],.25))}}
       if(fala)abrir_(im,52,70,BOCA.yl,2)},
     olha:(im,fala)=>{piscar(im,OE,.55);piscar(im,OD,.55);if(fala)abrir_(im,51,72,BOCA.yl,2)},
     feliz:(im,fala)=>{
       // sorriso natural: cantos para cima, só uma faixinha de dente no meio, olhos normais
       apagaH(im,96,105,120,133);
       im.mapa(28,58,72,93,(x,y)=>[x,y-Math.round(3.5*Math.max(0,(x-30)/25))+1]);
       im.mapa(66,108,72,93,(x,y)=>[x,y-Math.round(3.5*Math.max(0,(105-x)/35))+1]);
       subirBaixo(im,OE,1);subirBaixo(im,OD,1);
       curva(im,42,82,138,6,x=>{const u=(x-61)/20;return Math.round(2.4*u*u)});
       curva(im,44,80,145,5,x=>{const u=(x-61)/17;return Math.round(5*u*u)-1});
       {const LB=[70,30,30,255];for(const [x,y] of[[46,141],[45,140],[77,141],[78,140]])im.set(x,y,LB)}
       abrir_(im,53,69,147,fala?3:2,{dente:[226,220,206],boca:[60,22,24]});
       for(let x=52;x<=70;x++){const p=im.get(x,151);im.set(x,151,mix(p,[200,150,120,255],.22))}}};
   const CAM=[{x0:36,x1:53,y0:98,y1:105},{x0:78,x1:101,y0:98,y1:105}];
   const quadros=[];
   for(const e of['triste','chora','feliz','olha','aliviado'])for(const cam of[false,true])for(const pisca of[false,true])for(const fala of[false,true])
     quadros.push([e+(cam?'-cam':'')+(pisca?'-pisca':'')+(fala?'-fala':''),im=>{if(cam){virarRosto(im,26,114,72,156,4);CAM.forEach(o=>{olharCamera(im,{...o,x0:o.x0+3,x1:o.x1+3});irisFrente(im,{...o,x0:o.x0+3,x1:o.x1+3,r:3})})}exprs[e](im,fala);if(pisca)olhos(im,1)}]);
   const q=await faixa('rosto-ricardo',base,reg,quadros);info.ricardo={regiao:reg,W:base.W,H:base.H,quadros:q}}
  fs.writeFileSync(path.join(A,'rostos.json'),JSON.stringify(info));console.log('ok');
})();
