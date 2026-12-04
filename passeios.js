// Cenários do epílogo (passeios e família): praia, parque, cinema e casa. 240 x 200 cada.
// Uso: node jogo-apresentacao-iel/passeios.js
const path=require('path');
const sharp=require(path.join(__dirname,'..','site','node_modules','sharp'));
const W=240,H=200;
const hsh=(x,y)=>{const v=Math.sin(x*12.9898+y*78.233)*43758.5453;return v-Math.floor(v)};
const esc=(c,k)=>c.map(v=>Math.max(0,Math.min(255,Math.round(v*k))));
const mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
function cena(){const d=Buffer.alloc(W*H*4);const t={d,
  set(x,y,c){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255},
  ret(x0,y0,x1,y1,f){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)t.set(x,y,typeof f==='function'?f(x,y):f)},
  disco(cx,cy,rx,ry,f){for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const q=((x-cx)/rx)**2+((y-cy)/ry)**2;if(q<=1)t.set(x,y,typeof f==='function'?f(x,y,q):f)}}};return t}
const salvar=(t,n)=>sharp(t.d,{raw:{width:W,height:H,channels:4}}).png().toFile(path.join(__dirname,'assets',n+'.png'));
(async()=>{
  /* praia ao pôr do sol */
  {const t=cena();
   t.ret(0,0,W-1,96,(x,y)=>mix([110,80,160],[255,170,120],y/96));
   t.disco(150,92,22,22,(x,y,q)=>q>.8?[255,190,120]:[255,224,150]);
   t.ret(0,92,W-1,130,(x,y)=>{let c=mix([70,90,170],[40,120,170],(y-92)/38);if(Math.abs(x-150)<24-(y-92)*.3&&(y%3===0))c=[255,200,140];if(hsh(x,y)>.97)c=esc(c,1.3);return c});
   for(let x=0;x<W;x++){const y=130+Math.round(Math.sin(x*.08)*2);for(let k=0;k<3;k++)t.set(x,y+k,k===0?[240,246,250]:[200,224,236])}
   t.ret(0,133,W-1,H-1,(x,y)=>esc([236,200,150],1+(hsh(x,y)-.5)*.12-(y-133)*.001));
   for(let i=0;i<8;i++){const x=20+i*30+hsh(i,1)*10,y=150+hsh(i,2)*40;t.disco(x,y,2,1,[210,170,120])}
   // coqueiro
   for(let y=60;y<150;y++){const x=26+Math.round((150-y)*.12);t.ret(x-2,y,x+2,y,[110,78,50])}
   for(let a=0;a<6;a++){const ang=Math.PI*(1.05+a*.18);for(let r=0;r<26;r++){const x=33+Math.cos(ang)*r,y=60+Math.sin(ang)*r*.6+r*r*.012;t.set(x,y,[40,110,60]);t.set(x,y+1,[30,90,50])}}
   await salvar(t,'praia')}
  /* parque com sorveteria */
  {const t=cena();
   t.ret(0,0,W-1,110,(x,y)=>mix([150,200,245],[210,236,250],y/110));
   for(let i=0;i<4;i++)t.disco(30+i*60,30+hsh(i,4)*14,14,6,[255,255,255]);
   for(let x=0;x<W;x++){const top=92+Math.round(Math.sin(x*.07)*5);for(let y=top;y<118;y++)t.set(x,y,esc([80,150,90],1+(hsh(x,y)-.5)*.2))}
   t.ret(0,116,W-1,H-1,(x,y)=>esc([126,186,100],1+(hsh(x,y)-.5)*.15));
   for(let y=130;y<H;y++){const a=Math.round(96-(y-130)*.5),b=Math.round(144+(y-130)*.5);t.ret(a,y,b,y,(x)=>esc([214,196,160],1+(hsh(x,y)-.5)*.1))}
   // banco
   t.ret(168,132,214,135,[150,100,60]);t.ret(168,138,214,141,[150,100,60]);t.ret(170,141,172,152,[60,60,66]);t.ret(210,141,212,152,[60,60,66]);
   // carrinho de sorvete
   t.ret(20,120,58,148,(x,y)=>y<124?[240,110,140]:[250,250,250]);t.ret(20,124,58,126,[240,110,140]);
   for(let i=0;i<4;i++)t.disco(26+i*9,116,3,3,[[255,200,220],[200,240,200],[255,240,180],[200,220,255]][i]);
   t.disco(26,151,4,4,[40,40,44]);t.disco(52,151,4,4,[40,40,44]);
   t.ret(18,104,60,106,[240,110,140]);for(let x=20;x<=58;x+=6)t.ret(x,106,x+2,110,[250,250,250]);
   // árvores
   for(const cx of[90,226]){t.ret(cx-2,80,cx+2,118,[100,74,52]);t.disco(cx,70,18,16,(x,y,q)=>esc(q>.7?[56,120,64]:[74,140,80],1+(hsh(x,y)-.5)*.2))}
   await salvar(t,'parque')}
  /* cinema */
  {const t=cena();
   t.ret(0,0,W-1,H-1,(x,y)=>esc([20,14,26],1+(hsh(x,y)-.5)*.1));
   t.ret(30,14,210,86,(x,y)=>mix([180,210,255],[120,160,230],(y-14)/72));
   for(let i=0;i<5;i++)t.disco(70+i*24,50+Math.sin(i)*8,10,10,(x,y,q)=>q>.8?[255,220,150]:[255,240,200]);
   t.ret(26,10,214,13,[90,20,30]);t.ret(26,86,214,90,[90,20,30]);
   for(let y=96;y<H;y+=26)for(let x=0;x<W;x+=22){t.ret(x+2,y,x+18,y+14,[120,24,34]);t.ret(x+2,y,x+18,y+2,[160,40,52]);t.ret(x+2,y+14,x+18,y+18,[70,14,20])}
   t.ret(0,94,W-1,96,[10,6,12]);
   await salvar(t,'cinema')}
  /* casa (sala de estar) */
  {const t=cena();
   t.ret(0,0,W-1,130,(x,y)=>esc([236,214,180],1+(hsh(x,y)-.5)*.04));
   for(let x=0;x<W;x+=30)t.ret(x,0,x,130,[224,200,166]);
   t.ret(0,130,W-1,H-1,(x,y)=>esc([170,120,80],1+((x+y*3)%24<2?-.1:0)+(hsh(x,y)-.5)*.06));
   // janela
   t.ret(150,20,214,80,[110,80,56]);t.ret(154,24,210,76,(x,y)=>mix([150,200,245],[220,240,255],(y-24)/52));t.ret(181,24,183,76,[110,80,56]);t.ret(154,49,210,51,[110,80,56]);
   // sofá
   t.ret(16,104,120,140,[90,110,150]);t.ret(16,96,120,108,[110,130,170]);t.ret(10,104,22,144,[80,100,140]);t.ret(114,104,126,144,[80,100,140]);
   // quadro de família e tapete
   t.ret(40,30,90,70,[120,84,56]);t.ret(44,34,86,66,(x,y)=>y<50?[160,200,240]:[120,180,110]);
   t.disco(120,170,90,20,(x,y,q)=>q>.85?[200,90,90]:[230,140,120]);
   // brinquedos
   t.disco(200,160,6,6,[240,80,80]);t.ret(30,160,40,168,[80,140,230]);t.ret(32,158,38,160,[250,210,80]);
   await salvar(t,'casa')}
  console.log('ok');
})();
