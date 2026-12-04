// Retoque do quarto: redesenha o tampo da mesa (teclado, mousepad, mouse, caneca) e a frente da mesa
// onde ficou borrado depois de apagar a pessoa do fundo original. Uso: node jogo-apresentacao-iel/retoque-quarto.js
const path=require('path');
const sharp=require(path.join(__dirname,'..','site','node_modules','sharp'));
const F=path.join(__dirname,'assets','quarto.png');
const hsh=(x,y)=>{const v=Math.sin(x*12.9898+y*78.233)*43758.5453;return v-Math.floor(v)};
const esc=(c,k)=>c.map(v=>Math.max(0,Math.min(255,Math.round(v*k))));
const mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
(async()=>{
  const {data:d,info}=await sharp(F).ensureAlpha().raw().toBuffer({resolveWithObject:true});const W=info.width,H=info.height;
  const set=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255};
  const tx=(c,x,y,k=.06)=>esc(c,1+(hsh(x,y)-.5)*k);
  // luz da tela: mais forte perto do monitor (x~75), apagando para a direita
  const luz=x=>Math.max(0,1-Math.abs(x-78)/70);
  // tampo da mesa (y 134..150), do teclado até a cadeira
  const get=(x,y)=>{const i=(y*W+x)*4;return [d[i],d[i+1],d[i+2]]};
  for(let y=136;y<=150;y++)for(let x=56;x<=132;x++){const k=luz(x);let c=mix([34,40,64],[74,98,136],k*.7);if(y<138)c=esc(c,.85);if((x+y*2)%19===0)c=esc(c,.94);if(x<62)c=mix(get(x,y),c,(x-55)/7);set(x,y,tx(c,x,y))}
  // borda da frente do tampo
  for(let x=56;x<=132;x++){set(x,151,[22,28,52]);set(x,152,[14,18,36]);set(x,150,mix([46,56,84],[90,112,150],luz(x)*.5))}
  // teclado com teclas iluminadas pela tela
  for(let y=138;y<=146;y++)for(let x=62;x<=100;x++){let c=[22,30,52];if(y>138&&y<146&&x>62&&x<100&&(x%3!==0)&&(y%2===0))c=mix([40,80,130],[90,150,210],luz(x));if(y===138||y===146||x===62||x===100)c=[12,16,30];set(x,y,c)}
  for(let x=63;x<=99;x++)set(x,147,[10,14,26]);
  // mousepad e mouse
  for(let y=139;y<=147;y++)for(let x=106;x<=122;x++)set(x,y,(y===139||y===147||x===106||x===122)?[16,20,36]:tx([30,36,60],x,y,.08));
  for(let y=141;y<=145;y++)for(let x=113;x<=117;x++){const q=((x-115)/2.6)**2+((y-143)/2.4)**2;if(q<=1)set(x,y,q<.4?[150,176,210]:[70,84,110])}
  set(115,141,[200,220,240]);
  // caneca
  for(let y=131;y<=139;y++)for(let x=125;x<=131;x++)set(x,y,y===131?[200,206,220]:x<127?[150,160,184]:[110,118,140]);
  for(let y=133;y<=137;y++){set(132,y,[110,118,140]);set(133,y,y===133||y===137?[110,118,140]:[30,36,58])}
  // frente da mesa com gavetas (x 98..128, y 153..204)
  for(let y=153;y<=204;y++)for(let x=98;x<=128;x++){let c=[18,22,42];if(x===98||x===128)c=[10,12,26];if((y-153)%17===0)c=[10,12,26];if(Math.abs(x-113)<=3&&(y-153)%17===8)c=[70,84,120];set(x,y,tx(c,x,y,.08))}
  await sharp(d,{raw:{width:W,height:H,channels:4}}).png().toFile(F+'.tmp');
  require('fs').renameSync(F+'.tmp',F);console.log('ok');
})();
