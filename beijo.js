// Beijo do casamento: Jadison (noiva, véu) e Ricardo (terno) de perfil, frente a frente.
// Gera assets/beijo.png com 2 quadros de 300x620 (escala do Jadison, k=.2): 0 = se aproximando (olhos abertos), 1 = beijo (olhos fechados).
// Uso: node jogo-apresentacao-iel/beijo.js
const path=require('path');
const sharp=require(path.join(__dirname,'..','site','node_modules','sharp'));
const W=300,H=620;
const hsh=(x,y)=>{const v=Math.sin(x*12.9898+y*78.233)*43758.5453;return v-Math.floor(v)};
const esc=(c,k)=>[0,1,2].map(i=>Math.max(0,Math.min(255,Math.round(c[i]*k))));
const mix=(a,b,k)=>[0,1,2].map(i=>Math.round(a[i]+(b[i]-a[i])*k));
const tex=(c,x,y,k=.05)=>esc(c,1+(hsh(x,y)-.5)*k);
function tela(){const d=Buffer.alloc(W*H*4);const t={d,
  set(x,y,c,a=255){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return;const i=(y*W+x)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=a},
  get(x,y){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return [0,0,0,0];const i=(y*W+x)*4;return [d[i],d[i+1],d[i+2],d[i+3]]},
  el(cx,cy,rx,ry,f){for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){const q=((x-cx)/rx)**2+((y-cy)/ry)**2;if(q<=1)f(x,y,q)}},
  ln(x0,y0,x1,y1,c,w=1){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*2||1;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;for(let a=0;a<w;a++)for(let b=0;b<w;b++)t.set(x+a-(w>>1),y+b-(w>>1),c)}},
  poli(P,f){const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);for(let y=Math.floor(Math.min(...ys));y<=Math.ceil(Math.max(...ys));y++)for(let x=Math.floor(Math.min(...xs));x<=Math.ceil(Math.max(...xs));x++)if(dentro(x+.5,y+.5,P))f(x,y)},
  contorno(cor,teste){const pts=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!t.get(x,y)[3])continue;if(teste&&!teste(x,y))continue;for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1]])if(!t.get(x+a,y+b)[3]){pts.push([x,y]);break}}pts.forEach(([x,y])=>t.set(x,y,cor))}};
  return t}
const dentro=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,yi]=P[i],[xj,yj]=P[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c}return c};
// membro (tubo) de A até B com larguras wa→wb
function tubo(t,A,B,wa,wb,f){const dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;for(let i=0;i<=L*2;i++){const k=i/(L*2),cx=A[0]+dx*k,cy=A[1]+dy*k,w=(wa+(wb-wa)*k)/2;for(let o=-w;o<=w;o+=.5)f(cx+nx*o,cy+ny*o,(o+w)/(2*w))}}
// matrizes 2D [a,b,c,d,e,f]: x'=a x + c y + e ; y'= b x + d y + f
const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const I=[1,0,0,1,0,0],tr=(x,y)=>[1,0,0,1,x,y],rot=g=>{const r=g*Math.PI/180;return [Math.cos(r),Math.sin(r),-Math.sin(r),Math.cos(r),0,0]};
const em=(px,py,m)=>mul(tr(px,py),mul(m,tr(-px,-py)));
const inv=m=>{const det=m[0]*m[3]-m[1]*m[2];return [m[3]/det,-m[1]/det,-m[2]/det,m[0]/det,(m[2]*m[5]-m[3]*m[4])/det,(m[1]*m[4]-m[0]*m[5])/det]};
const ap=(m,[x,y])=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
function compor(out,lay,m){const mi=inv(m);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const [sx,sy]=ap(mi,[x+.5,y+.5]),X=Math.floor(sx),Y=Math.floor(sy);if(X<0||Y<0||X>=W||Y>=H)continue;const si=(Y*W+X)*4,a=lay.d[si+3];if(!a)continue;const di=(y*W+x)*4,k=a/255;
  for(let c=0;c<3;c++)out.d[di+c]=Math.round(out.d[di+c]*(1-k)+lay.d[si+c]*k);out.d[di+3]=Math.max(out.d[di+3],a)}}

/* ======================= JADISON, de noiva, de perfil olhando para a direita ======================= */
const JP=[170,116,82],JC=[34,28,27],JL=[214,166,78],BR=[246,244,240],BRs=[214,210,206];
function jadSaia(){const t=tela();
  const S=[[80,368],[124,368],[134,430],[146,510],[156,598],[62,598],[20,600],[6,597],[26,566],[46,500],[64,430]];
  t.poli(S,(x,y)=>{let c=BR;const u=(x-20)/136;c=esc(c,1.02-.1*u);if(Math.abs(((x-100)*.8+(y-400)*.12)%16)<1.1&&y>390)c=BRs;if(y>590)c=BRs;t.set(x,y,tex(c,x,y,.03))});
  t.contorno([176,172,168]);return t}
function jadTronco(){const t=tela();
  // pescoço
  t.poli([[93,228],[89,294],[115,294],[119,232]],(x,y)=>t.set(x,y,tex(esc(JP,x<104?1:.88),x,y,.04)));
  // corpete branco (sem alça) e braço com buquê
  t.poli([[86,296],[78,306],[77,332],[80,362],[82,402],[122,402],[124,368],[128,336],[124,306],[114,296]],(x,y)=>{let c=esc(BR,1.02-.12*(x-78)/50);if(y>384&&y<392)c=[236,206,214];t.set(x,y,tex(c,x,y,.03))});
  for(let x=78;x<=126;x++){t.set(x,296+Math.round(Math.sin((x-78)/48*Math.PI)*-2),[200,196,192])}
  const pele=(x,y,u)=>t.set(x,y,tex(esc(JP,1.08-.25*u),x,y,.04));
  t.el(102,302,10,9,(x,y,q)=>pele(x,y,(x-92)/20));
  tubo(t,[102,304],[108,352],18,15,(x,y,u)=>pele(x,y,u));
  tubo(t,[108,352],[132,370],15,12,(x,y,u)=>pele(x,y,u));
  // buquê
  for(let k=0;k<14;k++)t.ln(136+k*.3,378,138+k*.6,404,[70,130,70]);
  for(let i=0;i<11;i++){const a=i/11*6.28,x=138+Math.cos(a)*7,y=372+Math.sin(a)*6;t.el(x,y,4,4,(xx,yy,q)=>t.set(xx,yy,q<.3?[255,240,246]:[[240,120,150],[252,252,248],[246,180,200]][i%3]))}
  t.el(138,372,4,4,(x,y)=>t.set(x,y,[230,90,120]));
  t.el(133,371,4.5,3.5,(x,y,q)=>t.set(x,y,q>.75?esc(JP,.5):tex(JP,x,y,.04)));
  return t}
function jadCabeca(beijando){const t=tela();
  const peleF=(x,y)=>{let k=1.06-.18*Math.max(0,Math.min(1,(138-x)/50));if(y>226)k*=.94;return tex(esc(JP,k),x,y,.04)};
  const ROSTO=[[100,150],[118,152],[128,160],[132,172],[133,181],[135,186],[137,192],[142,199],[145,203],[143,206],[139,207],[139,210],[140,212],[138,214],[139,217],[137,220],[134,222],[134,226],[133,231],[129,236],[120,239],[108,238],[98,232],[92,220],[88,200],[86,180],[90,162]];
  t.poli(ROSTO,(x,y)=>t.set(x,y,peleF(x,y)));
  t.contorno(esc(JP,.55),(x,y)=>x>110);
  // orelha e brinco
  t.el(98,199,6,9,(x,y,q)=>t.set(x,y,q>.7?esc(JP,.55):q<.3?esc(JP,.8):tex(JP,x,y,.04)));
  t.el(98,211,3,3,(x,y,q)=>{if(q>.4)t.set(x,y,q>.85?[150,154,162]:[220,222,228])});
  // olho e sobrancelha
  for(let x=117;x<=131;x++)for(let k=0;k<3;k++)t.set(x,182+Math.round(((x-124)/7)**2*1.5)+k-(x>126?1:0),k===0?[56,42,40]:[38,28,26]);
  if(beijando){for(let x=119;x<=130;x++){const y=191+Math.round(((x-124.5)/5.5)**2*-1.5);t.set(x,y,[24,16,16]);t.set(x,y+1,esc(JP,.8))}for(const x of[120,123,126])t.set(x,193,[24,16,16])}
  else{t.poli([[119,190],[124,187],[130,189],[128,193],[122,194]],(x,y)=>t.set(x,y,[238,234,228]));t.el(127,190.5,2,2.6,(x,y)=>t.set(x,y,[30,18,16]));t.set(126,189,[255,255,255]);for(let x=118;x<=130;x++)t.set(x,187+Math.round(((x-124)/6)**2*1.2),[24,16,16])}
  // óculos de perfil: lente vista de lado e a haste até a orelha
  for(let y=179;y<=197;y++)for(let x=128;x<=134;x++){const b=y===179||y===197||x===128||x===134;if(b)t.set(x,y,[16,16,20]);else t.set(x,y,mix(t.get(x,y),[150,180,230],.18),255)}
  t.ln(128,183,102,192,[16,16,20],2);
  // nariz e boca
  t.set(139,204,esc(JP,.45));t.set(140,204,esc(JP,.55));
  t.poli([[139,209],[140,212],[134,213],[133,211]],(x,y)=>t.set(x,y,[150,88,80]));t.poli([[138,214],[139,217],[136,220],[133,216]],(x,y)=>t.set(x,y,[168,98,88]));
  for(let x=131;x<=139;x++)t.set(x,213+(x<134?1:0),[96,48,44]);
  // cabelo cacheado: volume em cima e atrás, pontas loiras na nuca
  const cachos=[];for(let a=0;a<=26;a++){const ang=Math.PI*(.72+a/26*1.12),r=40+hsh(a,1)*5;cachos.push([100+Math.cos(ang)*r*1.08,182+Math.sin(ang)*r])}
  for(let i=0;i<30;i++)cachos.push([72+hsh(i,4)*48,138+hsh(i,9)*52]);
  for(const [x0,y0] of cachos){const r=7+hsh(x0,y0)*3;t.el(x0,y0,r,r*.92,(x,y,q)=>{if(x>118&&y>170)return;if(x>104&&y>188)return;if(x>92&&y>192&&x<106&&y<214)return;let c=y0>212?mix(JC,JL,.75):JC;if(q>.5&&q<.78&&((x+y)%3===0))c=esc(c,1.9);if(q>.92)c=esc(c,.6);t.set(x,y,tex(c,x,y,.1))})}
  // coroa de flores
  for(let i=0;i<9;i++){const ang=Math.PI*(1.12+i*.075),x=100+Math.cos(ang)*44,y=176+Math.sin(ang)*42;t.el(x,y,3.6,3.6,(xx,yy,q)=>t.set(xx,yy,q<.3?[255,246,200]:[[240,120,150],[252,252,248],[246,180,200]][i%3]))}
  return t}

/* ======================= RICARDO, de terno, de perfil olhando para a esquerda ======================= */
const RP=[146,96,66],RC=[24,20,20],TN=[28,28,34];
function ricCorpo(){const t=tela();
  // pernas e sapatos (calcanhar de trás levantado: na ponta do pé)
  const calca=(x,y,u)=>t.set(x,y,tex(esc(TN,1.12-.3*u),x,y,.05));
  tubo(t,[192,428],[182,588],30,24,calca);tubo(t,[222,428],[222,580],28,22,calca);
  t.poli([[150,592],[162,584],[196,584],[198,600],[150,600]],(x,y)=>t.set(x,y,y<588?[60,60,70]:y>597?[8,8,10]:[22,22,26]));
  t.poli([[204,574],[234,574],[238,584],[226,598],[204,598]],(x,y)=>t.set(x,y,x<214?[58,58,66]:[20,20,24]));
  // pescoço
  t.poli([[196,252],[194,300],[220,300],[220,248]],(x,y)=>t.set(x,y,tex(esc(RP,x<206?.92:.8),x,y,.04)));
  // paletó
  const PAL=[[184,292],[172,302],[166,322],[167,362],[171,410],[175,432],[238,432],[241,410],[243,362],[241,322],[233,298],[218,290]];
  t.poli(PAL,(x,y)=>{const u=(x-166)/77;t.set(x,y,tex(esc(TN,1.2-.36*u),x,y,.05))});
  t.contorno([8,8,12]);
  // camisa, gravata-borboleta, lapela, flor na lapela
  t.poli([[176,294],[190,291],[184,334],[172,312]],(x,y)=>t.set(x,y,tex([242,240,236],x,y,.03)));
  t.poli([[171,296],[180,300],[171,304]],(x,y)=>t.set(x,y,[14,14,18]));t.poli([[180,300],[186,296],[186,305]],(x,y)=>t.set(x,y,[14,14,18]));t.el(180,300,2,2,(x,y)=>t.set(x,y,[30,30,36]));
  for(let y=296;y<=372;y++)t.set(Math.round(188-(y-296)*.18),y,[60,60,70]);
  t.el(182,322,3,3,(x,y,q)=>t.set(x,y,q<.3?[255,240,200]:[240,120,150]));
  for(const y of[388,408])t.el(172,y,1.6,1.6,(x,y2)=>t.set(x,y2,[70,70,80]));
  // braço da frente abraçando a cintura do Jadison
  const manga=(x,y,u)=>t.set(x,y,tex(esc(TN,1.2-.4*u),x,y,.05));
  t.el(212,306,13,12,(x,y,q)=>manga(x,y,(x-199)/26));
  tubo(t,[212,308],[196,368],26,23,manga);tubo(t,[196,368],[150,384],23,20,manga);
  tubo(t,[152,384],[145,386],22,21,(x,y)=>t.set(x,y,[240,238,232]));
  t.el(138,387,8,6.5,(x,y,q)=>t.set(x,y,q>.75?esc(RP,.5):tex(esc(RP,1.04-.2*(y-381)/13),x,y,.04)));
  return t}
function ricCabeca(beijando){const t=tela();
  const peleF=(x,y)=>{let k=1.08-.2*Math.max(0,Math.min(1,(x-160)/60));if(y>250)k*=.94;return tex(esc(RP,k),x,y,.04)};
  const ROSTO=[[204,158],[184,162],[172,172],[168,184],[167,196],[164,200],[161,206],[155,214],[152,219],[155,222],[160,223],[160,227],[158,230],[160,233],[159,237],[162,240],[166,243],[166,248],[167,254],[172,261],[184,265],[198,262],[206,254],[212,244],[218,232],[222,214],[222,192],[216,172]];
  t.poli(ROSTO,(x,y)=>t.set(x,y,peleF(x,y)));
  t.contorno(esc(RP,.5),(x,y)=>x<190);
  // orelha
  t.el(208,216,7,10,(x,y,q)=>t.set(x,y,q>.7?esc(RP,.5):q<.3?esc(RP,.78):tex(esc(RP,.92),x,y,.04)));
  // cabelo preto curto
  t.el(198,196,30,40,(x,y,q)=>{const lim=x<180?176+(180-x)*-.4:x<200?176+(x-180)*.7:x<216?190+(x-200)*1.4:238;if(y>lim)return;let c=esc(RC,1+(hsh(x,y)-.5)*.6);if(((x*3+y*7)%11===0))c=[64,58,58];if(q>.93)c=[8,6,6];t.set(x,y,c)});
  for(let y=200;y<=238;y++)for(let x=214;x<=224;x++){const c=t.get(x,y);if(c[3]&&x>=214+Math.max(0,(y-226)*.6))t.set(x,y,mix(c,RC,.7))}
  // sobrancelha e olho
  for(let x=170;x<=186;x++)for(let k=0;k<3;k++)t.set(x,198+Math.round(((x-178)/8)**2*1.2)+k,k===0?[44,34,30]:[30,22,20]);
  if(beijando){for(let x=171;x<=183;x++){const y=206+Math.round(((x-177)/6)**2*-1.5);t.set(x,y,[20,14,14]);t.set(x,y+1,esc(RP,.8))}for(const x of[172,175,178])t.set(x,208,[20,14,14])}
  else{t.poli([[171,205],[176,202],[183,204],[180,209],[173,208]],(x,y)=>t.set(x,y,[236,232,226]));t.el(173,205.5,2,2.6,(x,y)=>t.set(x,y,[26,16,14]));t.set(174,204,[255,255,255]);for(let x=170;x<=183;x++)t.set(x,202+Math.round(((x-177)/7)**2*1.2),[20,14,14])}
  // nariz, boca, bigode fino e cavanhaque
  t.set(158,219,esc(RP,.42));t.set(157,219,esc(RP,.5));
  t.poli([[160,227],[158,230],[164,231],[165,228]],(x,y)=>t.set(x,y,[132,74,64]));t.poli([[160,233],[159,237],[163,238],[165,234]],(x,y)=>t.set(x,y,[146,84,72]));
  for(let x=158;x<=166;x++)t.set(x,232,[86,40,36]);
  for(let x=158;x<=170;x++){t.set(x,225,[34,24,22]);if(x>160)t.set(x,224,[48,36,32])}
  for(let y=242;y<=262;y++)for(let x=164;x<=182;x++){const c=t.get(x,y);if(c[3]&&x<=164+(y-242)*.9+6)t.set(x,y,mix(c,[34,24,22],.5+.25*hsh(x,y)))}
  return t}

/* ======================= montagem ======================= */
const LIP_J=[139,214],LIP_R=[160,232];
const mJsF=th=>mul(em(100,370,rot(th)),tr(0,-30)),mJcF=(th,phi)=>mul(mJsF(th),mul(tr(0,38),em(104,236,rot(phi)))),mRcF=psi=>mul(tr(0,14),em(206,262,rot(psi)));
function poses(){let melhor=null;
  for(let th=6;th<=14;th++)for(let phi=8;phi<=22;phi++)for(let psi=0;psi<=14;psi++){
    const lj=ap(mJcF(th,phi),LIP_J),lr=ap(mRcF(psi),LIP_R),dy=lj[1]-lr[1];
    const custo=(dy>0?dy*20:dy<-7?(-7-dy)*6:0)+Math.abs(dy+3)*.5+Math.abs(th-10)*.5+Math.abs(phi-15)*.4+Math.abs(psi-8)*.3;if(!melhor||custo<melhor.custo)melhor={custo,th,phi,psi,lj,lr}}
  return melhor}
(async()=>{
  const p=poses(),dx=Math.round(p.lj[0]-p.lr[0]+1.5),dy=Math.round(p.lj[1]-p.lr[1]);
  console.log('poses',JSON.stringify({th:p.th,phi:p.phi,psi:p.psi,dx,dy}));
  const out=Buffer.alloc(W*2*H*4);
  for(const q of[0,1]){const f=tela(),beij=q===1,afasta=beij?0:14,inclina=beij?1:.55;
    const mJs=mJsF(p.th*inclina),mJc=mJcF(p.th*inclina,p.phi*inclina);
    // véu: do alto da cabeça até o chão, atrás de tudo
    {const v=tela(),c0=ap(mJc,[92,142]),c1=ap(mJc,[72,170]);const V=[[c0[0],c0[1]],[c0[0]+6,c0[1]+8],[c1[0],c1[1]+30],[70,330],[60,470],[54,600],[2,600],[10,520],[24,380],[c1[0]-14,c1[1]+10]];
      v.poli(V,(x,y)=>v.set(x,y,(x+y)%5===0?[255,255,255]:[244,246,250],(x*3+y)%7===0?170:120));
      for(let i=0;i<V.length;i++){const a=V[i],b=V[(i+1)%V.length];v.ln(a[0],a[1],b[0],b[1],[226,230,238])}
      compor(f,v,I)}
    compor(f,jadSaia(),I);compor(f,jadTronco(),mJs);compor(f,jadCabeca(beij),mJc);
    const mR=tr(dx+afasta,dy),mRc=mul(mR,mRcF(p.psi*inclina));
    compor(f,ricCorpo(),mR);compor(f,ricCabeca(beij),mRc);
    // braço do Ricardo por cima do vestido (já está no corpo); nada mais a fazer
    for(let y=0;y<H;y++)f.d.copy(out,(y*W*2+q*W)*4,(y*W)*4,(y*W+W)*4)}
  await sharp(out,{raw:{width:W*2,height:H,channels:4}}).png().toFile(path.join(__dirname,'assets','beijo.png'));console.log('ok');
})();
