// Cenário do casamento (epílogo): jardim ao entardecer, arco de flores e corredor. Gera assets/casamento.png
// Uso: node jogo-apresentacao-iel/casamento.js
const path=require('path');
const sharp=require(path.join(__dirname,'..','site','node_modules','sharp'));
const W=240,H=200,d=Buffer.alloc(W*H*4);
const hsh=(x,y)=>{const v=Math.sin(x*12.9898+y*78.233)*43758.5453;return v-Math.floor(v)};
const esc=(c,k)=>c.map(v=>Math.max(0,Math.min(255,Math.round(v*k))));
const mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
const set=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255};
const disco=(cx,cy,r,f)=>{for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){const q=((x-cx)**2+(y-cy)**2)/(r*r);if(q<=1)set(x,y,f(x,y,q))}};
// céu de fim de tarde
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=y/112;set(x,y,k<.55?mix([166,198,236],[252,206,190],k/.55):mix([252,206,190],[255,226,170],(k-.55)/.45))}
disco(190,70,16,(x,y,q)=>q>.8?[255,236,190]:[255,246,214]);
for(let i=0;i<5;i++){const cx=30+i*48,cy=24+hsh(i,1)*20;for(let j=0;j<4;j++)disco(cx+j*8,cy+Math.sin(j)*2,7-j%2*2,()=>[255,240,238])}
// árvores e cerca viva ao fundo
for(let x=0;x<W;x++){const top=96+Math.round(Math.sin(x*.15)*4+Math.sin(x*.05)*6);for(let y=top;y<126;y++)set(x,y,esc([70,128,78],1+(hsh(x,y)-.5)*.2-(y-top)*.004))}
for(const cx of[14,52,196,232]){for(let y=60;y<110;y++)for(let x=cx-3;x<=cx+3;x++)set(x,y,[96,70,50]);disco(cx,56,20,(x,y,q)=>esc(q>.75?[56,108,64]:[74,134,80],1+(hsh(x,y)-.5)*.25))}
// grama
for(let y=118;y<H;y++)for(let x=0;x<W;x++)set(x,y,esc([120,172,94],1+(hsh(x,y)-.5)*.18+(y-118)*.002));
// tapete branco do corredor (perspectiva) com pétalas
for(let y=124;y<H;y++){const k=(y-124)/(H-124),a=Math.round(110-k*34),b=Math.round(130+k*34);for(let x=a;x<=b;x++){let c=[246,244,240];if(x===a||x===b)c=[214,206,200];if(hsh(x,y)>.965)c=hsh(y,x)>.5?[240,150,176]:[250,200,214];set(x,y,c)}}
// arco de flores
const AX=120,AR=42,AY=78;
for(const s of[-1,1])for(let y=AY;y<=150;y++)for(let x=-3;x<=3;x++)set(AX+s*AR+x,y,esc([236,228,214],x<0?1.04:.9));
for(let a=Math.PI;a<=Math.PI*2+.001;a+=.004)for(let r=-3;r<=3;r++)set(AX+Math.cos(a)*(AR+r),AY+Math.sin(a)*(AR+r),esc([236,228,214],r<0?1.04:.9));
const pontos=[];for(let a=Math.PI;a<=Math.PI*2;a+=.09)pontos.push([AX+Math.cos(a)*AR,AY+Math.sin(a)*AR]);for(const s of[-1,1])for(let y=AY;y<=146;y+=9)pontos.push([AX+s*AR,y]);
pontos.forEach(([x,y],i)=>{disco(x+(hsh(i,2)-.5)*4,y+(hsh(i,3)-.5)*4,5,(a,b,q)=>esc([74,134,80],q>.7?.8:1));const c=[[240,120,150],[252,252,248],[246,180,200],[220,70,90]][i%4];disco(x+(hsh(i,5)-.5)*5,y+(hsh(i,6)-.5)*5,3,(a,b,q)=>q<.3?esc(c,1.12):c)});
// vasos de flores nas laterais do altar
for(const cx of[66,174]){for(let y=134;y<150;y++)for(let x=cx-5;x<=cx+5;x++)set(x,y,y<137?[214,206,196]:[190,180,168]);for(let i=0;i<7;i++)disco(cx-6+i*2,128-(i%3)*3,3,()=>[[240,120,150],[252,252,248],[246,180,200]][i%3])}
sharp(d,{raw:{width:W,height:H,channels:4}}).png().toFile(path.join(__dirname,'assets','casamento.png')).then(()=>console.log('ok'));
