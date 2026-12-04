// Remove figurantes dos cenários clonando pixels de outras partes da mesma arte.
// Uso: node jogo-apresentacao-iel/limpar-cenarios.js   (lê assets/original/*.png, grava assets/*.png)
const path=require('path');
const sharp=require(path.join(__dirname,'..','site','node_modules','sharp'));
const A=path.join(__dirname,'assets');
async function abrir(n){const {data,info}=await sharp(path.join(A,'original',n+'.png')).ensureAlpha().raw().toBuffer({resolveWithObject:true});return {d:data,W:info.width,H:info.height}}
function ops(img){
  const {d,W,H}=img,I=(x,y)=>(y*W+x)*4;
  const get=(x,y)=>{x=Math.max(0,Math.min(W-1,x));y=Math.max(0,Math.min(H-1,y));const i=I(x,y);return [d[i],d[i+1],d[i+2]]};
  const set=(x,y,c)=>{if(x<0||y<0||x>=W||y>=H)return;const i=I(x,y);d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255};
  const mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
  return {
    // copia retângulo (com espelho opcional) — "carimbo"
    copia(sx,sy,w,h,dx,dy,espelho=false){const buf=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)buf.push(get(sx+x,sy+y));for(let y=0;y<h;y++)for(let x=0;x<w;x++)set(dx+(espelho?w-1-x:x),dy+y,buf[y*w+x])},
    apagaH(x0,y0,x1,y1){for(let y=y0;y<=y1;y++){const a=get(x0-1,y),b=get(x1+1,y);for(let x=x0;x<=x1;x++)set(x,y,mix(a,b,(x-x0+1)/(x1-x0+2)))}},
    apagaV(x0,y0,x1,y1){for(let x=x0;x<=x1;x++){const a=get(x,y0-1),b=get(x,y1+1);for(let y=y0;y<=y1;y++)set(x,y,mix(a,b,(y-y0+1)/(y1-y0+2)))}},
    pinta(x0,y0,x1,y1,c){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)set(x,y,c)},
    get,set
  };
}
async function salvar(img,n){await sharp(img.d,{raw:{width:img.W,height:img.H,channels:4}}).png().toFile(path.join(A,n+'.png'));console.log(n,'ok')}

async function escritorio(){
  const img=await abrir('escritorio'),O=ops(img);
  O.apagaH(118,81,150,89);                        // mãos sobre a divisória
  O.copia(112,96,38,74,143,96);                   // homem da mesa à direita -> repete o cubículo vizinho
  O.copia(150,62,24,19,126,62);                   // cabeça (direita) sobre a divisória
  O.copia(20,62,20,26,40,62);                     // cabeça (esquerda) sobre a divisória
  O.copia(82,72,16,36,98,72);                     // mulher espiando no corredor
  O.copia(112,78,69,92,0,78,true);                // chefe -> cubículo espelhado
  O.apagaH(66,104,111,168);                       // carpete limpo no corredor
  O.apagaV(62,76,96,103);                         // placa "CARLOS" e restos do rosto
  await salvar(img,'escritorio');
}
// corredor redesenhado em pixel com a paleta e a perspectiva da arte original
async function corredor(){
  const ref=await abrir('corredor'),R0=ops(ref),W=ref.W,H=ref.H;
  const img={d:Buffer.alloc(W*H*4),W,H},O=ops(img);
  const pick=(x,y)=>R0.get(x,y),mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k)),esc=(c,k)=>c.map(v=>Math.round(v*k));
  const AZ=pick(12,120),AZe=esc(AZ,.7),AZc=mix(AZ,[255,255,255],.25),PAR=pick(60,20),TETO=pick(150,25),CHAO=pick(14,272),CHAOe=esc(CHAO,.9),RODA=esc(PAR,.6);
  const VX=149,VY=96,Z=4.5,LW=VX,RW=W-VX;
  // teto, paredes e armários coluna a coluna
  for(let x=0;x<W;x++){
    const esq=x<VX-LW/Z,dir=x>VX+RW/Z;
    if(!esq&&!dir)continue;
    const z=esq?LW/(VX-x):RW/(x-VX),z0=esq?LW/(VX-(x-1)):RW/((x+1)-VX);
    const yt=VY-VY/z,lt=VY-62/z,lb=VY+128/z,yb=VY+(H-VY)/z;
    for(let y=0;y<yt;y++)O.set(x,y,TETO);
    for(let y=Math.floor(yt);y<lt;y++)O.set(x,y,mix(PAR,TETO,.3));
    const seam=Math.floor(z*4.2)!==Math.floor(z0*4.2),u=(z*4.2)%1;
    for(let y=Math.floor(lt);y<lb;y++){let c=seam?AZe:AZ;const k=(y-lt)/(lb-lt);
      if(!seam){if(k<.03)c=AZc;for(let v=0;v<4;v++)if(Math.abs(k-(.06+v*.025))<.006)c=AZe;for(let v=0;v<4;v++)if(Math.abs(k-(.55+v*.025))<.006)c=AZe;if(u>.75&&u<.85&&k>.38&&k<.46)c=[200,210,222];if(Math.abs(k-.5)<.004)c=AZe}
      O.set(x,y,c)}
    for(let y=Math.floor(lb);y<yb;y++)O.set(x,y,RODA);
  }
  // teto central
  for(let y=0;y<VY-VY/Z;y++){const z=VY/(VY-y),xl=VX-LW/z,xr=VX+RW/z;for(let x=Math.floor(xl);x<=xr;x++)O.set(x,y,TETO)}
  for(const z of[1.3,1.9,2.9]){const y=Math.round(VY-VY/z),w=Math.round(70/z),h=Math.max(2,Math.round(8/z));O.pinta(VX-w/2-1,y-1,VX+w/2+1,y+h,esc(TETO,.8));O.pinta(VX-w/2,y,VX+w/2,y+h-1,[250,252,245])}
  for(let k=1;k<6;k++){const z=1+k*.6,y=Math.round(VY-VY/z);for(let x=Math.floor(VX-LW/z);x<VX+RW/z;x++)O.set(x,y,esc(TETO,.9))}
  // parede do fundo com porta dupla e SAÍDA
  const BL=Math.round(VX-LW/Z),BR=Math.round(VX+RW/Z),BT=Math.round(VY-VY/Z),BB=Math.round(VY+(H-VY)/Z);
  O.pinta(BL,BT,BR,BB,mix(PAR,[255,255,255],.1));
  const PORTA=pick(140,100);O.pinta(BL+8,BT+14,BR-8,BB,esc(PORTA,.8));O.pinta(BL+10,BT+16,VX-1,BB,PORTA);O.pinta(VX+1,BT+16,BR-10,BB,PORTA);
  O.pinta(BL+14,BT+20,BL+19,BT+34,[170,205,225]);O.pinta(BR-19,BT+20,BR-14,BT+34,[170,205,225]);O.pinta(VX-4,BT+38,VX-2,BT+41,[220,200,120]);O.pinta(VX+2,BT+38,VX+4,BT+41,[220,200,120]);
  O.pinta(VX-9,BT+4,VX+9,BT+10,[30,140,70]);O.pinta(VX-7,BT+6,VX+7,BT+8,[225,255,235]);
  // chão em perspectiva
  for(let y=BB;y<H;y++){const z=(H-VY)/(y-VY),xl=VX-LW/z,xr=VX+RW/z,fila=Math.floor(z*3)%2;
    for(let x=Math.floor(xl);x<=xr;x++){let c=fila?CHAO:CHAOe;const t=(x-VX)/(xr-xl)*z*6;if(Math.abs(t-Math.round(t))<.04*z)c=esc(CHAO,.82);O.set(x,y,c)}}
  for(const z of[1.3,1.9,2.9]){const yy=Math.round(VY+(H-VY)/z*.97),w=Math.round(50/z);for(let x=-w;x<=w;x++)O.set(VX+x,yy,mix(CHAO,[255,255,240],.35))}
  // mural de avisos da arte original
  O.copia(0,0,0,0,0,0);
  const mural=[];for(let y=48;y<122;y++)for(let x=256;x<289;x++)mural.push([x,y,pick(x,y)]);for(const [x,y,c] of mural)O.set(x,y,c);
  await salvar(img,'corredor');
}
async function quarto(){
  const img=await abrir('quarto'),O=ops(img);
  O.copia(0,6,74,78,127,6);                       // balão da "Marina" -> parede com pôsteres
  O.apagaV(127,84,202,98);
  // menino da cadeira: parede, mesa e chão refeitos
  O.apagaH(112,90,181,139);                       // parede atrás
  O.copia(78,136,34,16,108,136);O.copia(78,136,20,16,142,136); // tampo da mesa continua
  O.apagaH(96,152,181,213);                       // sombra embaixo da mesa / chão
  // cadeira vazia (o Ricardo vai sentar nela)
  const C=[34,38,52],Cc=[52,58,76],Ce=[18,20,28];
  O.pinta(138,118,170,160,C);O.pinta(140,120,168,122,Cc);O.pinta(138,118,138,160,Ce);O.pinta(170,118,170,160,Ce);
  O.pinta(130,160,176,168,C);O.pinta(130,160,176,161,Cc);O.pinta(130,168,176,169,Ce);
  O.pinta(151,170,155,192,[28,30,40]);O.pinta(130,192,176,195,[24,26,34]);
  for(const x of[130,152,174])O.pinta(x-2,196,x+2,199,[12,12,16]);
  await salvar(img,'quarto');
}
async function espelho(){
  const img=await abrir('espelho'),O=ops(img);
  // reflexo do menino -> vidro limpo com brilho
  const cx=149,cy=204,rx=56,ry=100;
  for(let y=cy-ry;y<=Math.min(img.H-1,cy+ry);y++)for(let x=cx-rx;x<=cx+rx;x++){
    const q=((x-cx)/rx)**2+((y-cy)/ry)**2;if(q>1)continue;
    const k=(y-(cy-ry))/(2*ry);let c=[Math.round(205-60*k),Math.round(232-50*k),Math.round(250-30*k)];
    const d=(x-cx)+(y-cy)*.6;if((d>-30&&d<-22)||(d>-14&&d<-10))c=c.map(v=>Math.min(255,v+25));
    O.set(x,y,c)}
  await salvar(img,'espelho');
}
(async()=>{await escritorio();await corredor();await quarto();await espelho()})();
