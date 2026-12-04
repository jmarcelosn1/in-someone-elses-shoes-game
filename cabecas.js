// Cabeças de frente em pixel art (baseadas nas fotos), com todas as expressões desenhadas de verdade.
// Gera: assets/jadson-cabeca.png, assets/ricardo-cabeca.png, assets/ricardo-bone.png,
//       assets/rosto-jadson.png, assets/rosto-ricardo.png e assets/rostos.json
// Uso: node jogo-apresentacao-iel/cabecas.js
const path=require('path'),fs=require('fs');
const sharp=require(path.join(__dirname,'..','site','node_modules','sharp'));
const A=path.join(__dirname,'assets');
const hsh=(x,y)=>{const v=Math.sin(x*12.9898+y*78.233)*43758.5453;return v-Math.floor(v)};
const esc=(c,k)=>[0,1,2].map(i=>Math.max(0,Math.min(255,Math.round(c[i]*k))));
const mix=(a,b,k)=>[0,1,2].map(i=>Math.round(a[i]+(b[i]-a[i])*k));
function tela(W,H){const d=Buffer.alloc(W*H*4);const t={W,H,d,
  set(x,y,c,a=255){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;
    if(a<255){const k=a/255,b=d[i+3]/255;d[i]=Math.round(d[i]*(1-k)+c[0]*k);d[i+1]=Math.round(d[i+1]*(1-k)+c[1]*k);d[i+2]=Math.round(d[i+2]*(1-k)+c[2]*k);d[i+3]=Math.max(d[i+3],a)}
    else{d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}},
  get(x,y){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return [0,0,0,0];const i=(y*W+x)*4;return [d[i],d[i+1],d[i+2],d[i+3]]},
  el(cx,cy,rx,ry,f){for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){const q=((x-cx)/rx)**2+((y-cy)/ry)**2;if(q<=1)f(x,y,q)}},
  ln(x0,y0,x1,y1,c,w=1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*2||1;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;for(let a=0;a<w;a++)for(let b=0;b<w;b++)t.set(x+a-(w>>1),y+b-(w>>1),c)}},
  ret(x0,y0,x1,y1,c){for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)t.set(x,y,typeof c==='function'?c(x,y):c)},
  contorno(cor,teste){const pts=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!t.get(x,y)[3])continue;if(teste&&!teste(x,y))continue;for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1]])if(!t.get(x+a,y+b)[3]){pts.push([x,y]);break}}pts.forEach(([x,y])=>t.set(x,y,cor))}};
  return t}
const tex=(c,x,y,k=.05)=>esc(c,1+(hsh(x,y)-.5)*k);
async function salvar(t,n){await sharp(t.d,{raw:{width:t.W,height:t.H,channels:4}}).png().toFile(path.join(A,n+'.png'))}

/* ---------- peças comuns ---------- */
// olho amendoado: cx,cy centro; w largura; h altura; olhar dx (-1 esquerda, 0 frente, +1 direita), dy (baixo)
function olho(t,cx,cy,w,h,{dx=0,dy=0,abre=1,estado='aberto',iris=[70,42,30],pele,lado=1}){
  const LAS=[24,16,16];
  if(estado==='fechado'){for(let x=-w/2;x<=w/2;x++){const y=cy+Math.round(Math.abs(x)/(w/2)*1.2);t.set(cx+x,y,LAS);t.set(cx+x,y+1,esc(pele,.8))}return}
  if(estado==='feliz'){for(let x=-w/2;x<=w/2;x++){const y=cy-Math.round((1-(x/(w/2))**2)*2.2);t.set(cx+x,y,LAS);t.set(cx+x,y-1,LAS)}return}
  const hh=h*abre;
  for(let y=Math.floor(cy-h/2);y<=Math.ceil(cy+h/2);y++)for(let x=Math.floor(cx-w/2);x<=Math.ceil(cx+w/2);x++){
    const u=(x-cx)/(w/2),topo=cy-hh/2*(1-u*u*.6)+(1-abre)*h*.5*(1-u*u*.3),fundo=cy+h/2*(1-u*u*.7);
    if(y<topo||y>fundo)continue;
    let c=[238,234,228];const ix=cx+dx*w*.22,iy=cy+dy*1.2+.3,q=((x-ix)/(h*.62))**2+((y-iy)/(h*.62))**2;
    if(q<1)c=q<.38?[16,10,10]:iris;
    if(y<=topo+.9)c=esc(c,.82);
    t.set(x,y,c)}
  // brilho
  if(abre>.45)t.set(cx+dx*w*.22-1,cy-1+dy,[255,255,255]);
  // pálpebra de cima e cílios
  for(let x=Math.floor(cx-w/2-1);x<=Math.ceil(cx+w/2+1);x++){const u=(x-cx)/(w/2+1);const y=Math.round(cy-hh/2*(1-u*u*.6)+(1-abre)*h*.5*(1-u*u*.3))-1;t.set(x,y,LAS);if(Math.abs(u)<.85)t.set(x,y-1,esc(pele,.72))}
  t.set(cx+lado*(w/2+1),cy-hh/2+1,LAS);
  // pálpebra de baixo
  for(let x=Math.floor(cx-w/2+1);x<=Math.ceil(cx+w/2-1);x++){const u=(x-cx)/(w/2);t.set(x,Math.round(cy+h/2*(1-u*u*.7))+1,esc(pele,.78))}
}
function sobrancelha(t,x0,y0,x1,y1,esp,cor,curva=0){const n=Math.abs(x1-x0);for(let i=0;i<=n;i++){const k=i/n,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k-curva*Math.sin(Math.PI*k);const e=Math.max(1,Math.round(esp*(1-.35*k)));for(let j=0;j<e;j++)t.set(x,y+j,j===0?esc(cor,1.2):cor)}}
// boca: tipos neutro, sorriso, sorrisinho(lado), riso, bravo, triste, choro, fala
function boca(t,cx,cy,w,tipo,{lab=[150,88,80],den=[236,230,214],int=[66,22,24],pele,lado=1,aberta=0}={}){
  const LIN=esc(lab,.6),h=w/2;
  const curvaY=(x)=>{const u=(x-cx)/h;
    if(tipo==='sorriso'||tipo==='riso')return -u*u*3;
    if(tipo==='sorrisinho')return -Math.max(0,u*lado)*3.2;
    if(tipo==='triste'||tipo==='choro')return u*u*3;
    if(tipo==='bravo')return u*u*1.6;
    if(tipo==='leve')return -u*u*1.4;
    return u*u*.6};
  const ab=tipo==='riso'?6+aberta*2:tipo==='choro'?3+aberta:tipo==='bravo'&&aberta?3:aberta?2+aberta:0;
  for(let x=Math.floor(cx-h);x<=Math.ceil(cx+h);x++){const u=(x-cx)/h,y=Math.round(cy+curvaY(x)),g=Math.round(ab*(1-u*u));
    if(g>0){for(let k=0;k<g;k++){let c=int;if(k===0&&(tipo==='riso'||tipo==='sorriso'||tipo==='bravo'))c=den;if(tipo==='riso'&&k>=g-2&&Math.abs(u)<.45)c=[190,80,90];t.set(x,y+k,c)}t.set(x,y+g,LIN)}
    else t.set(x,y,LIN);
    // lábio de cima e de baixo
    if(Math.abs(u)<.92){t.set(x,y-1,esc(lab,.85));if(Math.abs(u)<.75)t.set(x,y-2,esc(lab,.95));t.set(x,y+Math.max(1,g+1),lab);if(Math.abs(u)<.8)t.set(x,y+Math.max(2,g+2),esc(lab,1.12));if(Math.abs(u)<.5)t.set(x,y+Math.max(3,g+3),esc(pele,.9))}}
}
function lagrimas(t,pts){for(const [x,y0,y1] of pts)for(let y=y0;y<=y1;y++){const xx=x+Math.round(Math.sin(y*.3)*.6);const c=t.get(xx,y);t.set(xx,y,mix(c,[170,215,255],.6));t.set(xx+1,y,mix(t.get(xx+1,y),[200,230,255],.35))}}
function gota(t,x,y){t.el(x,y+3,2.2,3,(a,b)=>t.set(a,b,[190,226,250]));t.set(x,y,[190,226,250]);t.set(x,y+1,[190,226,250]);t.set(x-1,y+3,[250,255,255]);t.ln(x-2,y+2,x-2,y+5,[110,150,180]);t.ln(x+2,y+2,x+2,y+5,[110,150,180])}

/* ===================== JADSON (canvas 190 x 600) ===================== */
const JP={pele:[170,116,82],cab:[34,28,27],loiro:[214,166,78]};
function jadson(exp,{cam=false,pisca=false,fala=false}={}){
  const t=tela(190,600),P=JP.pele,cx=89;
  const peleF=(x,y,q)=>{const u=(x-cx)/36;let k=1.06-.18*Math.max(0,Math.min(1,(u+1)/2))**1.3;k*=1-.14*Math.max(0,(Math.abs(u)-.68)/.32);if(y>116)k*=1-.07*Math.min(1,(y-116)/10);return tex(esc(P,k),x,y,.04)};
  // pontas loiras atrás (nuca), orelhas, rosto
  for(const s of[-1,1]){t.el(cx+s*31,118,3,2.2,(a,b)=>t.set(a,b,tex(esc(JP.loiro,.8),a,b,.12)));t.el(cx+s*27,122,2.4,1.8,(a,b)=>t.set(a,b,tex(JP.loiro,a,b,.12)))}
  for(const s of[-1,1])t.el(cx+s*36,90,5.5,9.5,(x,y,q)=>t.set(x,y,q>.7?esc(P,.62):peleF(x,y,q*.5)));
  const rx=y=>{const v=Math.abs((y-82)/48);let r=37*Math.pow(Math.max(0,1-Math.pow(v,2.5)),1/2.5);if(y>96)r*=1-.3*((y-96)/34)**2;return r};
  for(let y=36;y<=130;y++){const r=rx(y),cy=84;for(let x=Math.floor(cx-r);x<=Math.ceil(cx+r);x++){const q=((x-cx)/r)**2*.85+((y-cy)/46)**2*.4;if(y>=126&&Math.abs(x-cx)>r-2)continue;t.set(x,y,peleF(x,y,Math.min(1,Math.abs(x-cx)/r)))}}
  t.contorno(esc(P,.5),(x,y)=>y>74);
  // barba rala no queixo e buço
  for(let i=0;i<14;i++){const x=cx-7+hsh(i,3)*14,y=122+hsh(i,7)*5;t.set(x,y,esc(P,.7),150)}
  for(let i=0;i<14;i++){const x=cx-9+hsh(i,11)*18,y=104+hsh(i,13)*1.5;t.set(x,y,esc(P,.72),140)}
  // nariz
  for(let y=84;y<=96;y++)t.set(cx+2,y,esc(P,.88));
  t.el(cx,98,6.5,3.2,(x,y,q)=>t.set(x,y,q<.5?esc(P,1.08):P));t.set(cx-4,100,esc(P,.5));t.set(cx-3,100,esc(P,.6));t.set(cx+4,100,esc(P,.5));t.set(cx+3,100,esc(P,.6));
  for(let x=cx-5;x<=cx+5;x++)t.set(x,101,esc(P,.8));
  // cabelo cacheado (volume em cima, laterais baixas/degradê)
  const cachos=[];for(let a=0;a<=22;a++){const ang=Math.PI*(1.04+a/22*.92),r=40+hsh(a,1)*4;cachos.push([cx+Math.cos(ang)*r*1.05,58+Math.sin(ang)*r*.95])}
  for(let i=0;i<40;i++)cachos.push([cx-30+hsh(i,5)*60,18+hsh(i,9)*30]);
  for(const [x0,y0] of cachos){const r=6+hsh(x0,y0)*3.5;t.el(x0,y0,r,r*.9,(x,y,q)=>{if(y>54&&Math.abs(x-cx)<26)return;let c=JP.cab;if(q>.55&&q<.8&&((x+y)%3===0))c=[76,66,62];if(q>.92)c=[18,14,14];t.set(x,y,tex(c,x,y,.1))})}
  for(const s of[-1,1])for(let y=50;y<=82;y++)for(let x=0;x<6;x++){const xx=cx+s*(30+x);if(hsh(xx,y)>(y-50)/40)t.set(xx,y,esc(JP.cab,1.1))}
  // óculos: armação quadrada preta, lentes com reflexo azul
  const OC=[16,16,20],OL=[60,64,72];
  const lente=(x0,x1)=>{for(let y=69;y<=88;y++)for(let x=x0;x<=x1;x++){const c=t.get(x,y);if(y<=70||y>=87||x<=x0+1||x>=x1-1)t.set(x,y,(y===69||x===x0)?OL:OC);else t.set(x,y,mix(c,[150,180,230],.12))}};
  // sobrancelhas (antes da armação)
  const SB=[38,28,26];
  if(exp==='mau'){sobrancelha(t,60,62,83,67,3,SB);sobrancelha(t,118,62,95,67,3,SB)}
  else if(exp==='deboche'){sobrancelha(t,60,65,83,64,3,SB,1);sobrancelha(t,118,60,95,63,3,SB,2)}
  else if(exp==='arrependido'||exp==='triste'){sobrancelha(t,60,66,83,62,3,SB);sobrancelha(t,118,66,95,62,3,SB)}
  else{sobrancelha(t,60,64,83,63,3,SB,1);sobrancelha(t,118,64,95,63,3,SB,1)}
  // olhos
  const dx=cam?0:-1,olhar={dx,pele:P};
  let est='aberto',abre=1;
  if(pisca)est='fechado';else if(exp==='ri')est='feliz';else if(exp==='deboche')abre=.62;else if(exp==='mau')abre=.55;else if(exp==='sorri')abre=.8;else if(exp==='arrependido')abre=.8;
  olho(t,72,79,13,6,{...olhar,estado:est,abre,lado:-1,dy:exp==='arrependido'?1:0});olho(t,106,79,13,6,{...olhar,estado:est,abre,lado:1,dy:exp==='arrependido'?1:0});
  lente(57,85);lente(93,121);t.ret(85,73,93,75,OC);t.ret(86,73,92,73,OL);
  t.ln(57,73,52,76,OC,2);t.ln(121,73,126,76,OC,2);
  for(let k=0;k<6;k++){t.set(61+k,85-k,[230,240,255],140);t.set(97+k,85-k,[230,240,255],140)}
  // brincos de argola com espinhos
  for(const s of[-1,1]){const ex=cx+s*36,ey=101;t.el(ex,ey,2.6,2.6,(x,y,q)=>{if(q>.35)t.set(x,y,q>.8?[150,154,162]:[220,222,228])});t.set(ex+s*3,ey,[230,232,236]);t.set(ex,ey+3,[230,232,236]);t.set(ex-s*2,ey+2,[230,232,236])}
  // boca + piercing
  const tipo=exp==='ri'?'riso':exp==='mau'?'bravo':exp==='deboche'?'sorrisinho':exp==='sorri'?'sorriso':exp==='arrependido'?'neutro':'neutro';
  boca(t,cx,110,24,tipo,{pele:P,lado:1,aberta:fala?2:0});
  const py=exp==='ri'?119+(fala?2:0):114;t.el(cx+8,py,1.6,1.6,(x,y,q)=>t.set(x,y,q<.4?[120,124,132]:[226,228,234]));
  return t}

/* ===================== RICARDO (canvas 215 x 640) ===================== */
const RP={pele:[146,96,66],cab:[24,20,20]};
function ricardo(exp,{cam=false,pisca=false,fala=false,bone=false}={}){
  const t=tela(215,640),P=RP.pele,cx=108;
  if(bone){
    // boné preto de frente: copa em gomos, botão, faixa e aba com sombra na testa
    const BN=[34,34,40];
    t.el(cx,70,46,32,(x,y,q)=>{if(y>70)return;let c=BN;const ang=Math.atan2(x-cx,(70-y)*1.25);if(Math.abs(ang)<.03||Math.abs(Math.abs(ang)-.62)<.03)c=[18,18,22];if(ang<-.2&&y<58)c=esc(c,1.3);if(q>.9)c=[14,14,16];t.set(x,y,tex(c,x,y,.07))});
    t.el(cx,39,3.5,2,(x,y)=>t.set(x,y,[60,60,70]));
    t.ret(cx-44,66,cx+44,71,(x,y)=>tex(y===66?[58,58,66]:[28,28,32],x,y,.05));
    for(let x=cx-49;x<=cx+49;x++){const u=(x-cx)/49,y0=69+Math.round(u*u*2),h=Math.round(5+(1-u*u)*7);for(let k=0;k<=h;k++)t.set(x,y0+k,k<2?[70,70,80]:k===h?[10,10,12]:k>h-3?[16,16,20]:[30,30,36])}
    for(let y=80;y<=92;y++)for(let x=cx-37;x<=cx+37;x++){const u=(x-cx)/37,top=80+Math.round((1-u*u)*4);if(y>=top)t.set(x,y,[10,6,6],Math.round(70*(1-(y-top)/12)))}
    return t}
  const peleF=(x,y,q)=>{const u=(x-cx)/39;let k=1.07-.2*Math.max(0,Math.min(1,(u+1)/2))**1.3;k*=1-.14*Math.max(0,(Math.abs(u)-.7)/.3);if(y>150)k*=1-.07*Math.min(1,(y-150)/10);return tex(esc(P,k),x,y,.04)};
  for(const s of[-1,1])t.el(cx+s*39,114,6,11,(x,y,q)=>t.set(x,y,q>.7?esc(P,.6):peleF(x,y,q*.5)));
  const rx=y=>{const v=Math.abs((y-110)/57);let r=40*Math.pow(Math.max(0,1-Math.pow(v,2.4)),1/2.4);if(y>124)r*=1-.32*((y-124)/43)**2;return r};
  for(let y=58;y<=166;y++){const r=rx(y);for(let x=Math.floor(cx-r);x<=Math.ceil(cx+r);x++){if(y>=162&&Math.abs(x-cx)>r-2)continue;t.set(x,y,peleF(x,y,Math.abs(x-cx)/r))}}
  t.contorno(esc(P,.5),(x,y)=>y>92);
  // cabelo raspado (aparece sem o boné)
  // cabelo preto curto com volume em cima, entradas suaves e laterais baixas até a orelha
  t.el(cx,80,43,37,(x,y,q)=>{const dx=Math.abs(x-cx);let lim=72+Math.max(0,dx-10)*.12;if(dx>30)lim=Math.min(100,72+(dx-30)*2.6);if(y>lim)return;
    let c=esc(RP.cab,1+(hsh(x,y)-.5)*.5);if(((x*3+y*7)%11===0)&&y<lim-3)c=[64,58,58];if(x<cx-12&&y<62&&hsh(x,y)>.5)c=[70,64,64];if(q>.93)c=[10,8,8];if(y>=lim-1)c=[16,12,12];t.set(x,y,c)});
  for(let i=0;i<14;i++){const x=cx-34+i*5,y=44+Math.round(Math.abs(i-6.5)*1.2);t.set(x,y-1,[20,16,16]);t.set(x+1,y-2,[20,16,16])}
  // sobrancelhas
  const SB=[30,22,20];
  if(exp==='triste'||exp==='chora'||exp==='olha'){sobrancelha(t,84,96,102,93,3,SB);sobrancelha(t,132,96,114,93,3,SB)}
  else if(exp==='surpreso'){sobrancelha(t,84,91,102,90,3,SB,2);sobrancelha(t,132,91,114,90,3,SB,2)}
  else{sobrancelha(t,84,95,102,95,3,SB,1);sobrancelha(t,132,95,114,95,3,SB,1)}
  // olhos
  let est='aberto',abre=1,dy=0,dx=cam?0:-1;
  if(pisca)est='fechado';else if(exp==='feliz')abre=.75;else if(exp==='chora')abre=.6;else if(exp==='olha'){abre=.5;dy=2;dx=0}else if(exp==='aliviado')abre=.8;else if(exp==='surpreso')abre=1.15;
  olho(t,93,104,14,6.5,{dx,dy,abre,estado:est,pele:P,lado:-1});olho(t,123,104,14,6.5,{dx,dy,abre,estado:est,pele:P,lado:1});
  // nariz
  for(let y=108;y<=122;y++)t.set(cx+2,y,esc(P,.88));
  t.el(cx,124,7.5,3.6,(x,y,q)=>t.set(x,y,q<.5?esc(P,1.07):P));for(const s of[-1,1]){t.set(cx+s*4,126,esc(P,.48));t.set(cx+s*5,126,esc(P,.6))}
  for(let x=cx-6;x<=cx+6;x++)t.set(x,127,esc(P,.78));
  // boca
  const tipo=exp==='feliz'?'sorriso':exp==='aliviado'?'sorriso':exp==='chora'?'choro':exp==='triste'||exp==='olha'?'triste':exp==='surpreso'?'neutro':'neutro';
  boca(t,cx,140,26,tipo,{pele:P,aberta:fala?2:exp==='surpreso'?1:0,lab:[132,74,64]});
  // bigode fino e cavanhaque
  const BG=[34,24,22];for(let x=cx-14;x<=cx+14;x++){const u=(x-cx)/14;const y=134+Math.round(u*u*2);if(Math.abs(x-cx)>1){t.set(x,y,BG);if(Math.abs(u)<.8)t.set(x,y-1,esc(BG,1.4))}}
  for(let y=149;y<=161;y++)for(let x=cx-7;x<=cx+7;x++){const k=(y-149)/12;if(Math.abs(x-cx)<=7-k*3)t.set(x,y,mix(t.get(x,y),BG,.45+.25*hsh(x,y)))}
  for(let i=0;i<24;i++){const a=Math.PI*(.15+hsh(i,2)*.7),x=cx+Math.cos(a)*32,y=146+Math.sin(a)*14;if(t.get(x,y)[3])t.set(x,y,esc(P,.7),130)}
  // suor e lágrimas
  if(exp==='triste'||exp==='olha'||exp==='chora')gota(t,138,94);
  if(exp==='chora')lagrimas(t,[[88,108,146],[98,108,134],[118,108,136],[128,108,150]]);
  return t}


/* ===================== JENNE, a gestora (canvas 200 x 620), fiel à foto =====================
   cabelo comprido até o peito, repartido no meio, castanho-escuro em cima clareando até as pontas loiras (ombré),
   óculos grandes de armação fina rosada, pele morena clara, rosto arredondado */
const JN={pele:[220,174,140],esc:{lo:[72,54,44],claro:[104,80,62],esc:[50,37,31]},loi:{lo:[214,178,112],claro:[236,210,152],esc:[170,132,76]}};
function jenne(exp,{pisca=false,fala=false}={}){
  const t=tela(200,620),P=JN.pele,cx=100,fy=100,part=cx-5;
  // cor de um fio: listras finas na direção do cabelo e o ombré (escuro em cima, loiro nas pontas)
  const fio=(x,y,dir)=>{const w=dir==='v'?x+Math.sin(y*.08)*2.4:(x-part)*(1-(y-38)/70)+y*.12;const sv=Math.sin(w*1.2)+Math.sin(w*.45+1.3)*.6;const pick=pal=>sv>1.05?pal.claro:sv<-.95?pal.esc:pal.lo;
    const k=Math.max(0,Math.min(1,(y-118+(hsh(x,7)-.5)*18+Math.sin(x*.3)*5)/62));let c=mix(pick(JN.esc),pick(JN.loi),k);
    if(Math.abs(x-part)<1.6&&y<64)c=esc(JN.esc.esc,.85);return tex(c,x,y,.07)};
  // ===== cabelo de trás =====
  const larg=y=>y<fy?Math.sqrt(Math.max(0,1-((y-fy)/62)**2))*47:47+(y-fy)*.05;
  for(let y=38;y<=238;y++){const w=larg(y);for(let x=Math.round(cx-w);x<=Math.round(cx+w);x++){const dx=Math.abs(x-cx),fim=226+Math.round(Math.abs(Math.sin(x*.29))*8+hsh(x,9)*5)-Math.round(Math.max(0,dx-36)*.6);if(y>fim)continue;
    if(y>166&&dx<34)continue;let c=fio(x,y,'v');if(y>fy+30&&dx<30)c=esc(c,.55);if(y>fim-5)c=esc(c,.9);t.set(x,y,c)}}
  // ===== pescoço =====
  for(let y=136;y<=170;y++){const hw=11+Math.max(0,y-162)*.9;for(let x=Math.round(cx-hw);x<=Math.round(cx+hw);x++){const u=(x-cx+hw)/(2*hw);let c=esc(P,.94-.14*u);if(y<158)c=esc(c,.84);t.set(x,y,tex(c,x,y,.04))}}
  // ===== rosto arredondado =====
  const peleF=(x,y)=>{const u=(x-cx)/38;let k=1.07-.19*Math.max(0,Math.min(1,(u+1)/2))**1.3;k*=1-.12*Math.max(0,(Math.abs(u)-.72)/.28);if(y>fy+38)k*=.97;return tex(esc(P,k),x,y,.035)};
  const rx=y=>{const v=Math.abs((y-fy)/50);let r=38*Math.pow(Math.max(0,1-Math.pow(v,2.3)),1/2.3);if(y>fy+10)r*=1-.33*((y-fy-10)/40)**2;return r};
  for(const s of[-1,1])t.el(cx+s*37,fy+6,5,9,(x,y,q)=>t.set(x,y,q>.7?esc(P,.66):peleF(x,y)));
  for(let y=fy-50;y<=fy+50;y++){const r=rx(y);for(let x=Math.floor(cx-r);x<=Math.ceil(cx+r);x++)t.set(x,y,peleF(x,y))}
  t.contorno(esc(P,.6),(x,y)=>y>fy-6&&y<fy+56&&Math.abs(x-cx)<43);
  for(const s of[-1,1])t.el(cx+s*22,fy+18,6.5,3.6,(x,y,q)=>t.set(x,y,mix(t.get(x,y),[222,136,120],.18*(1-q))));
  // ===== sobrancelhas escuras e definidas, olhos castanhos com cílios =====
  const SB=[58,42,34];sobrancelha(t,cx-30,fy-10,cx-8,fy-12,3,SB,2.2);sobrancelha(t,cx+30,fy-10,cx+8,fy-12,3,SB,2.2);
  const est=pisca?'fechado':'aberto';
  for(const s of[-1,1]){olho(t,cx+s*16,fy-1,15,6.5,{estado:est,pele:P,lado:s,iris:[86,58,40]});
    if(!pisca){for(let x=-8;x<=8;x++){const u=x/8,y=fy-1-Math.round(3.4*(1-u*u*.6))-1;t.set(cx+s*16+x,y,[34,24,22])}t.set(cx+s*24,fy-5,[34,24,22]);t.set(cx+s*25,fy-6,[34,24,22])}}
  // ===== óculos grandes de armação fina rosada (cantos de fora levemente puxados para cima) =====
  const AR=[150,98,96],AL=[196,150,146];
  const lente=(x0,x1,fora)=>{for(let y=fy-11;y<=fy+9;y++)for(let x=x0;x<=x1;x++){const ex=x===x0||x===x1,ey=y===fy-11||y===fy+9;const cs=(x-x0<3||x1-x<3)&&(y-(fy-11)<3||fy+9-y<3);
      if(cs){const dx=Math.min(x-x0,x1-x),dy=Math.min(y-(fy-11),fy+9-y);if(dx+dy===2)t.set(x,y,AR);continue}if(ex||ey)t.set(x,y,y===fy-11?AR:ey?AL:AR);else t.set(x,y,mix(t.get(x,y),[232,226,236],.07))}
    t.set(fora,fy-12,AR);t.set(fora+(fora>cx?-1:1),fy-12,AR)};
  lente(cx-32,cx-4,cx-31);lente(cx+4,cx+32,cx+31);for(let x=cx-3;x<=cx+3;x++)t.set(x,fy-5,AR);
  t.ln(cx-32,fy-7,cx-38,fy-5,AR);t.ln(cx+32,fy-7,cx+38,fy-5,AR);
  for(let k=0;k<5;k++){t.set(cx-26+k,fy+6-k,[255,255,255],110);t.set(cx+9+k,fy+6-k,[255,255,255],110)}
  // ===== nariz e boca =====
  for(let y=fy+5;y<=fy+15;y++)t.set(cx+2,y,esc(P,.9));
  t.el(cx,fy+16,5,2.6,(x,y,q)=>t.set(x,y,q<.45?esc(P,1.06):P));t.set(cx-3,fy+18,esc(P,.58));t.set(cx+3,fy+18,esc(P,.54));for(let x=cx-3;x<=cx+3;x++)t.set(x,fy+20,esc(P,.84));
  boca(t,cx,fy+29,20,exp==='sorri'?'sorriso':'leve',{pele:P,lab:[184,102,98],lado:1,aberta:fala?2:0});
  for(let x=cx-6;x<=cx+6;x++)t.set(x,fy+32,mix(t.get(x,fy+32),[196,116,110],.4));
  // ===== cabelo da frente: repartido quase no meio, caindo dos dois lados do rosto até o peito =====
  t.el(cx,fy-32,44,31,(x,y,q)=>{const dx=x-part,lim=57+.026*dx*dx;if(y>Math.min(lim,fy-10)&&Math.abs(x-cx)<35)return;let c=fio(x,y,'h');if(q>.93)c=esc(c,.75);t.set(x,y,c)});
  for(const s of[-1,1])for(let y=62;y<=240;y++){const inner=y<fy+26?cx+s*(rx(Math.min(y,fy+40))-2):cx+s*Math.max(20,rx(Math.min(y,fy+48))-2-(y-fy-26)*.16);const outer=cx+s*(44+Math.min(6,(y-62)*.045));const fim=226+Math.round(Math.abs(Math.sin(y*.5+s))*6)+(s<0?6:0);
    const a=Math.min(inner,outer),b=Math.max(inner,outer);for(let x=Math.round(a);x<=Math.round(b);x++){const ponta=Math.round(fim-Math.abs(x-(a+b)/2)*.4);if(y>ponta)continue;let c=fio(x,y,'v');if(Math.abs(x-inner)<1.5)c=esc(c,.8);if(Math.abs(x-outer)<1.2)c=esc(c,.7);if(y>ponta-4)c=esc(c,.9);t.set(x,y,c)}}
  return t}

/* ===================== FILHOS: João Marcelo e Inácio Nicolas (corpo inteiro, canvas 170 x 500) ===================== */
const FIL={
  joao:{pele:[192,142,104],cab:[30,23,20],luz:[74,60,52],sb:[30,22,20],iris:[78,50,32],lab:[180,106,98],camisa:[72,76,82],gola:[56,59,64],calca:[46,56,84],estilo:'franja'},
  inacio:{pele:[230,184,154],cab:[46,34,28],luz:[104,82,66],sb:[42,30,24],iris:[58,44,36],lab:[204,122,118],camisa:[30,38,74],gola:[238,238,234],calca:[60,62,72],estilo:'cachos'}};
function filho(nome,{pisca=false}={}){
  const F=FIL[nome],t=tela(170,500),P=F.pele,cx=85;
  const sombra=(x,c,k0=1)=>{const u=(x-cx)/50;return esc(c,k0*(1.05-.2*Math.max(0,Math.min(1,(u+1)/2))**1.2))};
  // tênis
  for(const s of[-1,1])for(let y=470;y<=492;y++)for(let x=cx+s*17-15;x<=cx+s*17+15;x++){const u=(x-(cx+s*17))/15,top=470+Math.round(u*u*6);if(y<top)continue;let c=[238,238,236];if(y>=488)c=[160,160,168];else if(y===top)c=[200,200,206];if(y>476&&y<482&&Math.abs(u)<.4&&(x%3===0))c=[190,190,196];t.set(x,y,c)}
  // calça
  for(let y=318;y<=474;y++){const k=(y-318)/156;for(const s of[-1,1]){const c0=cx+s*(15+k*2),hw=15-k*3;for(let x=Math.round(c0-hw);x<=Math.round(c0+hw);x++){if(y>344&&s===-1&&x>cx-2)continue;if(y>344&&s===1&&x<cx+2)continue;let c=sombra(x,F.calca);if(Math.abs(x-c0)<1)c=esc(c,.85);if(Math.abs(x-(c0-s*hw))<1.5)c=esc(c,.75);if(y>466)c=esc(c,.8);t.set(x,y,tex(c,x,y,.06))}}}
  for(let y=318;y<=346;y++)for(let x=cx-30;x<=cx+30;x++)if(!t.get(x,y)[3])t.set(x,y,tex(sombra(x,F.calca),x,y,.06));
  // pescoço
  for(let y=136;y<=178;y++)for(let x=cx-11;x<=cx+11;x++)t.set(x,y,tex(esc(P,y<150?.8:.92),x,y,.04));
  // tronco (camiseta)
  for(let y=164;y<=332;y++){let hw=y<186?34+16*Math.sqrt(Math.max(0,1-((186-y)/22)**2)):50-(y-186)*.045;for(let x=Math.round(cx-hw);x<=Math.round(cx+hw);x++){let c=sombra(x,F.camisa);if(y>326)c=esc(c,.85);if(((x-cx)*3+y)%37===0&&y>220)c=esc(c,.92);t.set(x,y,tex(c,x,y,.05))}}
  // gola redonda
  for(let a=0;a<=Math.PI;a+=.01)for(let r=0;r<(nome==='inacio'?5:3);r++){const x=cx+Math.cos(a)*(14+r),y=170+Math.sin(a)*(7+r*.8);t.set(x,y,r===0&&nome!=='inacio'?esc(F.gola,.8):F.gola)}
  for(let y=164;y<=172;y++)for(let x=cx-13;x<=cx+13;x++){const q=((x-cx)/13)**2+((y-164)/8)**2;if(q<1&&t.get(x,y)[3]&&y>=166)t.set(x,y,esc(P,.84))}
  // braços: manga, antebraço e mão
  for(const s of[-1,1]){
    for(let y=172;y<=346;y++){const k=(y-172)/174,c0=cx+s*(52+k*3),hw=y<240?11:9-k*2;for(let x=Math.round(c0-hw);x<=Math.round(c0+hw);x++){let c;if(y<240){c=sombra(x,F.camisa,.96);if(y>234)c=esc(c,.82);if(Math.abs(x-(c0-s*hw))<1)c=esc(c,.72)}else{c=sombra(x,P,.98);if(Math.abs(x-(c0-s*hw))<1)c=esc(c,.8)}t.set(x,y,tex(c,x,y,.05))}}
    t.el(cx+s*56,350,8,11,(x,y,q)=>t.set(x,y,q>.75?esc(P,.75):sombra(x,P)))}
  // cabeça: orelhas e rosto
  const fy=nome==='joao'?92:90;
  const peleF=(x,y)=>{const u=(x-cx)/34;let k=1.07-.2*Math.max(0,Math.min(1,(u+1)/2))**1.3;k*=1-.14*Math.max(0,(Math.abs(u)-.7)/.3);return tex(esc(P,k),x,y,.04)};
  for(const s of[-1,1])t.el(cx+s*34,fy+8,5.5,10,(x,y,q)=>t.set(x,y,q>.7?esc(P,.62):peleF(x,y)));
  const R0=nome==='joao'?35:33,J0=nome==='joao'?.3:.4;
  const rx=y=>{const v=Math.abs((y-fy)/52);let r=R0*Math.pow(Math.max(0,1-Math.pow(v,2.4)),1/2.4);if(y>fy+12)r*=1-J0*((y-fy-12)/40)**2;return r};
  for(let y=fy-50;y<=fy+52;y++){const r=rx(y);for(let x=Math.floor(cx-r);x<=Math.ceil(cx+r);x++)t.set(x,y,peleF(x,y))}
  t.contorno(esc(P,.55),(x,y)=>y>fy-10&&y<fy+60&&Math.abs(x-cx)<44);
  // olhos e sobrancelhas
  const SB=F.sb,ey=fy+3;
  if(nome==='joao'){sobrancelha(t,cx-28,ey-9,cx-7,ey-10,4,SB,1.5);sobrancelha(t,cx+28,ey-9,cx+7,ey-10,4,SB,1.5)}
  else{sobrancelha(t,cx-29,ey-11,cx-7,ey-7,4,SB);sobrancelha(t,cx+29,ey-11,cx+7,ey-7,4,SB)}
  const est=pisca?'fechado':'aberto',abre=nome==='joao'?.74:.62;
  olho(t,cx-15,ey,13,6,{estado:est,abre,pele:P,lado:-1,iris:F.iris});olho(t,cx+15,ey,13,6,{estado:est,abre,pele:P,lado:1,iris:F.iris});
  // nariz
  const nw=nome==='joao'?8:6;for(let y=ey+3;y<=ey+17;y++)t.set(cx+2,y,esc(P,.88));
  t.el(cx,ey+19,nw,3.4,(x,y,q)=>t.set(x,y,q<.5?esc(P,1.07):P));for(const s of[-1,1]){t.set(cx+s*(nw-3),ey+21,esc(P,.5));t.set(cx+s*(nw-2),ey+21,esc(P,.62))}
  for(let x=cx-nw+2;x<=cx+nw-2;x++)t.set(x,ey+22,esc(P,.8));
  // boca
  boca(t,cx,ey+32,nome==='joao'?24:21,nome==='joao'?'sorriso':'sorrisinho',{pele:P,lab:F.lab,lado:1});
  if(nome==='joao')for(let x=cx-8;x<=cx+8;x++)t.set(x,ey+36,mix(t.get(x,ey+36),F.lab,.5));
  // cabelo
  // traço de mecha curva (para ondas e cachos)
  const mecha=(x0,y0,x1,y1,curva,w0,cor,luz)=>{const n=Math.max(8,Math.hypot(x1-x0,y1-y0)*2|0);for(let i=0;i<=n;i++){const k=i/n,x=x0+(x1-x0)*k+Math.sin(Math.PI*k)*curva,y=y0+(y1-y0)*k,w=Math.max(.6,w0*(1-k*.75));for(let a=-w;a<=w;a+=.5)t.set(x+a,y,a<-w+1.2&&luz?luz:cor)}};
  if(F.estilo==='franja'){
    // laterais curtas (degradê) acima da orelha
    for(const s of[-1,1])for(let y=fy-22;y<=fy+6;y++)for(let x=0;x<7;x++){const xx=cx+s*(29+x),c=t.get(xx,y);if(!c[3])continue;t.set(xx,y,mix(c,F.cab,Math.max(.12,.9-(y-fy+22)/30)))}
    // massa de cabelo com volume em cima
    t.el(cx-2,fy-30,42,32,(x,y,q)=>{if(y>fy-24&&Math.abs(x-cx)<31)return;if(Math.abs(x-cx)>=31&&y>fy-14)return;let c=esc(F.cab,1+(hsh(x,y)-.5)*.35);if(q>.94)c=esc(F.cab,.6);t.set(x,y,c)});
    for(let i=0;i<14;i++){const a=Math.PI*(1.08+i/13*.84),x=cx-2+Math.cos(a)*41,y=fy-30+Math.sin(a)*31;t.el(x,y,5+hsh(i,1)*3,4,(a2,b)=>t.set(a2,b,esc(F.cab,1+(hsh(a2,b)-.5)*.3)))}
    // ondas no topo
    for(let i=0;i<12;i++){const x=cx-30+i*5.5,y=fy-54+Math.abs(x-cx)*.3;mecha(x,y,x+6,y+14,3,1.2,F.luz,null)}
    // franja bagunçada: mechas grossas caindo na testa, mais compridas do lado esquerdo
    const L=[[-30,-6],[-22,-3],[-14,-1],[-6,2],[2,0],[10,-2],[18,-5],[25,-9]];
    L.forEach(([dx,dy],i)=>{const x0=cx+dx+4,y0=fy-36,x1=cx+dx-3+(i%3),y1=fy-17+dy+Math.round(hsh(i,6)*3);mecha(x0,y0,x1,y1,i%2?-3:-5,4.5,esc(F.cab,1+(hsh(i,2)-.5)*.3),F.luz)});
  }else{
    // laterais baixas (degradê) com a pele aparecendo
    for(const s of[-1,1])for(let y=fy-24;y<=fy+6;y++)for(let x=0;x<7;x++){const xx=cx+s*(28+x),c=t.get(xx,y);if(!c[3])continue;t.set(xx,y,mix(c,F.cab,Math.max(.1,.75-(y-fy+24)/34)))}
    // massa cacheada larga em cima
    t.el(cx,fy-32,44,30,(x,y,q)=>{if(y>fy-22&&Math.abs(x-cx)<30)return;if(Math.abs(x-cx)>=30&&y>fy-18)return;t.set(x,y,esc(F.cab,1+(hsh(x,y)-.5)*.3))});
    // contorno de cachos (silhueta fofa)
    for(let i=0;i<26;i++){const a=Math.PI*(1.02+i/25*.96),x=cx+Math.cos(a)*44,y=fy-32+Math.sin(a)*30;t.el(x,y,6+hsh(i,3)*2,5.5,(a2,b,q)=>t.set(a2,b,q>.85?esc(F.cab,.7):esc(F.cab,1+(hsh(a2,b)-.5)*.3)))}
    // franja cacheada até perto da sobrancelha
    for(let i=0;i<10;i++){const x=cx-28+i*6.2,y=fy-20+Math.round(hsh(i,5)*4)+(i%2)*2;t.el(x,y,4.5,4.5,(a2,b,q)=>t.set(a2,b,q>.8?esc(F.cab,.65):esc(F.cab,1+(hsh(a2,b)-.5)*.3)))}
    // textura de cachos: arcos claros em forma de C por todo o volume
    for(let i=0;i<70;i++){const x0=cx-40+hsh(i,11)*80,y0=fy-60+hsh(i,12)*42;if(!t.get(x0,y0)[3]||t.get(x0,y0)[0]>150)continue;const r=2.2+hsh(i,13)*1.6,a0=hsh(i,14)*6.3;for(let a=a0;a<a0+3.8;a+=.25){const x=x0+Math.cos(a)*r,y=y0+Math.sin(a)*r;const c=t.get(x,y);if(c[3]&&c[0]<150)t.set(x,y,a<a0+1.8?F.luz:esc(F.luz,.75))}}
    // fone de ouvido preto na orelha
    t.el(cx-35,fy+9,3.2,4.5,(x,y,q)=>t.set(x,y,q<.25?[70,72,80]:[16,16,20]));
  }
  return t}

/* ===================== saída ===================== */
async function faixa(nome,fn,reg,lista){const [rx,ry,rw,rh]=reg,n=lista.length,out=Buffer.alloc(rw*n*rh*4);
  lista.forEach(([nm,o],qi)=>{const t=fn(o);for(let y=0;y<rh;y++)for(let x=0;x<rw;x++){const si=((ry+y)*t.W+rx+x)*4,di=(y*rw*n+qi*rw+x)*4;t.d.copy(out,di,si,si+4)}});
  await sharp(out,{raw:{width:rw*n,height:rh,channels:4}}).png().toFile(path.join(A,nome+'.png'));return lista.map(l=>l[0])}
function quadros(exps,fn){const l=[];for(const e of exps)for(const cam of[false,true])for(const pisca of[false,true])for(const fala of[false,true])l.push([e+(cam?'-cam':'')+(pisca?'-pisca':'')+(fala?'-fala':''),()=>fn(e,{cam,pisca,fala})]);return l}
(async()=>{
  const info={};
  await salvar(jadson('deboche',{cam:true}),'jadson-cabeca');
  {const reg=[46,56,88,82],l=quadros(['deboche','ri','mau','arrependido','sorri'],jadson);const q=await faixa('rosto-jadson',f=>f(),reg,l.map(([n,f])=>[n,f]));info.jadson={regiao:reg,quadros:q}}
  await salvar(ricardo('triste',{cam:true}),'ricardo-cabeca');
  await salvar(ricardo('',{bone:true}),'ricardo-bone');
  {const reg=[62,86,92,84],l=quadros(['triste','chora','feliz','olha','aliviado','surpreso'],ricardo);const q=await faixa('rosto-ricardo',f=>f(),reg,l.map(([n,f])=>[n,f]));info.ricardo={regiao:reg,quadros:q}}
  await salvar(jenne('serio'),'gestor-cabeca');
  {const reg=[64,84,72,52],l=[['serio',{}],['serio-fala',{fala:true}],['serio-pisca',{pisca:true}],['serio-pisca-fala',{pisca:true,fala:true}]].map(([n,o])=>[n,()=>jenne('serio',o)]);const q=await faixa('rosto-gestor',f=>f(),reg,l);info.gestor={regiao:reg,quadros:q}}
  for(const n of['joao','inacio']){const a=filho(n),b=filho(n,{pisca:true}),out=Buffer.alloc(340*500*4);for(let y=0;y<500;y++){a.d.copy(out,(y*340)*4,(y*170)*4,(y*170+170)*4);b.d.copy(out,(y*340+170)*4,(y*170)*4,(y*170+170)*4)}
    await sharp(out,{raw:{width:340,height:500,channels:4}}).png().toFile(path.join(A,'filho-'+n+'.png'))}
  fs.writeFileSync(path.join(A,'rostos.json'),JSON.stringify(info));console.log(info.jadson.quadros.length,info.ricardo.quadros.length);
})();
