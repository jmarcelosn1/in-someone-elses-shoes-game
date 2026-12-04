// Desenha a sala de reunião (fase 1) em pixel art: assets/escritorio.png (fundo) e assets/escritorio-mesa.png
// (mesa por cima dos colegas sentados). Uso: node jogo-apresentacao-iel/sala-reuniao.js
const path=require('path');
const sharp=require(path.join(__dirname,'..','site','node_modules','sharp'));
const A=path.join(__dirname,'assets'),W=181,H=170;
const hsh=(x,y)=>{const v=Math.sin(x*12.9898+y*78.233)*43758.5453;return v-Math.floor(v)};
const esc=(c,k)=>c.map(v=>Math.max(0,Math.min(255,Math.round(v*k))));
const mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
function tela(){const d=Buffer.alloc(W*H*4);return {d,
  set(x,y,c,a=255){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;if(a<255){const k=a/255;d[i]=d[i]+(c[0]-d[i])*k;d[i+1]=d[i+1]+(c[1]-d[i+1])*k;d[i+2]=d[i+2]+(c[2]-d[i+2])*k;d[i+3]=Math.max(d[i+3],a)}else{d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}},
  get(x,y){const i=(y*W+x)*4;return [d[i],d[i+1],d[i+2],d[i+3]]}}}
const dentro=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,yi]=P[i],[xj,yj]=P[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c}return c};
function poli(t,P,f){const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++)for(let x=Math.floor(Math.min(...xs));x<=Math.max(...xs);x++)if(dentro(x+.5,y+.5,P))t.set(x,y,f(x,y))}
function ret(t,x0,y0,x1,y1,f){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)t.set(x,y,typeof f==='function'?f(x,y):f)}
function linha(t,x0,y0,x1,y1,c,a=255){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1;for(let i=0;i<=n;i++)t.set(x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,c,a)}
const tx=(c,x,y,k=.06)=>esc(c,1+(hsh(x,y)-.5)*k);
const BW=[26,18,154,84]; // parede do fundo: x0,y0,x1,y1

(async()=>{
  const t=tela();
  // teto
  poli(t,[[0,0],[W,0],[BW[2],BW[1]],[BW[0],BW[1]]],(x,y)=>tx([206,211,216],x,y,.04));
  for(let k=1;k<6;k++){const y=Math.round(BW[1]*k/6);linha(t,BW[0]*k/6,y,W-(W-BW[2])*k/6,y,[184,190,197])}
  for(const fx of[-.62,-.2,.2,.62]){linha(t,90+fx*90,0,90+fx*64,BW[1],[184,190,197])}
  for(const [y0,y1,s] of[[3,7,1],[11,14,.7]]){const a=90-48*s,b=90+48*s;poli(t,[[a-8,y0],[b+8,y0],[b,y1],[a,y1]],(x,y)=>y===y0?[255,255,250]:[236,240,232]);}
  // parede do fundo
  ret(t,BW[0],BW[1],BW[2],BW[3],(x,y)=>{let c=[180,189,198];if((x-BW[0])%22===0)c=esc(c,.94);if(y>BW[3]-4)c=esc(c,.86);return tx(c,x,y,.03)});
  // paredes laterais
  poli(t,[[0,0],[BW[0],BW[1]],[BW[0],BW[3]],[0,124]],(x,y)=>tx([158,168,180],x,y,.04));
  poli(t,[[W,0],[BW[2],BW[1]],[BW[2],BW[3]],[W,124]],(x,y)=>tx([150,160,173],x,y,.04));
  // janela com persianas (esquerda) e luz entrando
  poli(t,[[3,12],[22,22],[22,78],[3,98]],(x,y)=>{const s=Math.floor((y+x*.45)/3)%2;return s?[226,233,240]:[198,208,220]});
  linha(t,3,12,22,22,[90,98,110]);linha(t,3,98,22,78,[90,98,110]);linha(t,3,12,3,98,[90,98,110]);linha(t,22,22,22,78,[90,98,110]);
  {const P=[[22,26],[22,78],[96,96],[58,96]];const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);for(let y=26;y<=96;y++)for(let x=22;x<=96;x++)if(dentro(x+.5,y+.5,P)){const fx=Math.floor((y+x*.45)/3)%2;t.set(x,y,[255,248,226],fx?34:16)}}
  // quadro branco (direita) com rabiscos e planta no canto
  poli(t,[[158,24],[177,14],[177,70],[158,74]],(x,y)=>[238,240,242]);
  linha(t,158,24,177,14,[70,76,88]);linha(t,158,74,177,70,[70,76,88]);linha(t,158,24,158,74,[70,76,88]);linha(t,177,14,177,70,[70,76,88]);
  for(let i=0;i<5;i++)linha(t,161,30+i*8-i*.6,173,26+i*8-i*1.4,i%2?[60,110,200]:[200,60,60]);
  ret(t,161,90,173,104,(x,y)=>tx([150,92,60],x,y,.1));ret(t,160,89,174,90,[120,72,46]);
  for(let i=0;i<9;i++){const a=-1.6+i*.4;for(let r=0;r<16;r++){const x=167+Math.cos(a)*r*.9,y=88+Math.sin(a)*r*.75-r*.35;t.set(x,y,(r+i)%3?[64,140,72]:[42,104,52])}}
  // telão com o relatório
  const [sx0,sy0,sx1,sy1]=[50,24,130,64];
  ret(t,sx0-2,sy0-3,sx1+2,sy0-2,[60,64,72]);
  ret(t,sx0,sy0,sx1,sy1,(x,y)=>tx([238,240,242],x,y,.02));
  ret(t,sx0,sy0,sx1,sy0+6,[34,82,150]);
  for(let i=0;i<9;i++)ret(t,sx0+4+i*4,sy0+2,sx0+6+i*4,sy0+3,[236,240,248]);                    // "título"
  ret(t,sx1-22,sy0+2,sx1-4,sy0+3,[150,190,236]);
  const barras=[9,14,12,19,25,31];barras.forEach((h,i)=>{const x=sx0+8+i*10;ret(t,x,sy1-6-h,x+6,sy1-6,(xx,yy)=>xx===x?[40,140,80]:[60,180,100]);ret(t,x,sy1-6-h,x+6,sy1-6-h,[30,110,64])});
  linha(t,sx0+6,sy1-5,sx1-24,sy1-5,[120,126,136]);linha(t,sx0+6,sy0+9,sx0+6,sy1-5,[120,126,136]);
  for(let i=0;i<5;i++)linha(t,sx0+11+i*10,sy1-14-i*4-(i===4?6:0),sx0+21+i*10,sy1-18-i*4-(i===3?6:0),[230,120,40]);
  ret(t,sx1-20,sy0+12,sx1-4,sy0+14,[120,126,136]);ret(t,sx1-20,sy0+18,sx1-6,sy0+20,[160,166,176]);ret(t,sx1-20,sy0+24,sx1-8,sy0+26,[160,166,176]);
  for(let x=sx0;x<=sx1;x++){t.set(x,sy0,[90,96,108]);t.set(x,sy1,[90,96,108])}for(let y=sy0;y<=sy1;y++){t.set(sx0,y,[90,96,108]);t.set(sx1,y,[90,96,108])}
  // relógio e quadro na parede
  for(let a=0;a<6.3;a+=.05)for(let r=0;r<=5;r++)t.set(143+Math.cos(a)*r,32+Math.sin(a)*r,r>=5?[50,54,62]:[246,246,242]);
  linha(t,143,32,143,28.5,[30,30,34]);linha(t,143,32,145.5,33,[30,30,34]);
  ret(t,32,30,44,44,[70,58,46]);ret(t,33,31,43,43,(x,y)=>y<37?[120,170,220]:[90,150,90]);
  // cadeiras atrás da mesa
  for(const cx of[16,80,146,167]){ret(t,cx-8,74,cx+8,93,(x,y)=>{let c=[54,60,74];if(x===cx-8||x===cx+8||y===74)c=[34,38,48];else if(x<cx-4)c=[66,72,88];return tx(c,x,y,.05)})}
  // chão (carpete) com perspectiva
  poli(t,[[0,124],[BW[0],BW[3]],[BW[2],BW[3]],[W,124],[W,H],[0,H]],(x,y)=>{let c=[104,116,132];const u=(x-90)/(y-50+.01);if(Math.abs((u*14)%2)<.18)c=esc(c,.93);if((y-BW[3])%9===0)c=esc(c,.95);return tx(c,x,y,.08)});
  linha(t,BW[0],BW[3],BW[2],BW[3],[96,104,116]);
  await sharp(t.d,{raw:{width:W,height:H,channels:4}}).png().toFile(path.join(A,'escritorio.png'));
  // ===== mesa (camada por cima dos colegas) =====
  const m=tela();
  const top=[[4,96],[177,96],[181,108],[0,108]];
  poli(m,top,(x,y)=>{let c=[214,206,190];if(y===96)c=[236,230,216];if((x+y*3)%23===0)c=esc(c,.95);return tx(c,x,y,.04)});
  ret(m,0,109,180,114,(x,y)=>tx(y===109?[150,140,124]:[176,166,148],x,y,.05));
  for(let x=0;x<W;x++){m.set(x,95,[120,110,96]);m.set(x,115,[70,64,56])}
  // notebooks (tampa virada para nós), copos e papéis
  for(const cx of[16,80,146,167]){ret(m,cx-6,88,cx+6,97,(x,y)=>{let c=[150,156,166];if(x===cx-6||x===cx+6||y===88)c=[96,100,110];if(Math.abs(x-cx)<=1&&Math.abs(y-92)<=1)c=[200,204,212];return c});ret(m,cx-8,98,cx+8,100,[120,124,132])}
  for(const [cx,cy] of[[30,100],[62,101],[118,99],[132,102]]){ret(m,cx,cy-4,cx+3,cy,[246,246,242]);m.set(cx+1,cy-4,[120,80,50]);m.set(cx+2,cy-4,[120,80,50]);m.set(cx+4,cy-2,[200,200,196])}
  for(const [cx,cy,r] of[[44,103,.2],[100,102,-.15],[156,104,.1]])for(let y=-2;y<=2;y++)for(let x=-5;x<=5;x++){const X=cx+x+y*r*2,Y=cy+y;m.set(X,Y,Math.abs(y)===2||Math.abs(x)===5?[180,180,176]:[250,250,248]);if(y===0&&x>-4&&x<3)m.set(X,Y,[150,156,170])}
  await sharp(m.d,{raw:{width:W,height:H,channels:4}}).png().toFile(path.join(A,'escritorio-mesa.png'));
  console.log('ok');
})();
