// Monta os corpos em camadas para animação. Do desenho original fica só a cabeça (rosto fiel);
// camiseta, braços, jeans e tênis são desenhados do zero em pixel art. Uso: node jogo-apresentacao-iel/corpos.js
const path=require('path'),fs=require('fs');
const sharp=require(path.join(__dirname,'..','site','node_modules','sharp'));
const A=path.join(__dirname,'assets');
async function abrir(n){const {data,info}=await sharp(path.join(A,n+'.png')).ensureAlpha().raw().toBuffer({resolveWithObject:true});return {d:data,W:info.width,H:info.height}}
function tela(W,H){return {d:Buffer.alloc(W*H*4),W,H}}
function T(img){const {d,W,H}=img,I=(x,y)=>(y*W+x)*4;
  return {W,H,
    set:(x,y,c,a=255)=>{x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=W||y>=H)return;const i=I(x,y);d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=a},
    get:(x,y)=>{if(x<0||y<0||x>=W||y>=H)return [0,0,0,0];const i=I(x,y);return [d[i],d[i+1],d[i+2],d[i+3]]},
    del:(x,y)=>{if(x<0||y<0||x>=W||y>=H)return;d[I(x,y)+3]=0}}}
const hsh=(x,y)=>{const v=Math.sin(x*12.9898+y*78.233)*43758.5453;return v-Math.floor(v)};
const esc=(c,k)=>[0,1,2].map(i=>Math.max(0,Math.min(255,Math.round(c[i]*k))));
const mix=(a,b,k)=>[0,1,2].map(i=>Math.round(a[i]+(b[i]-a[i])*k));
const tex=(c,x,y,f=.1)=>esc(c,(1+(hsh(x,y)-.5)*f)*(y%2?.96:1));
const lerp=(a,b,k)=>a+(b-a)*k;
const CONT=[16,18,28];
async function salvar(img,n){await sharp(img.d,{raw:{width:img.W,height:img.H,channels:4}}).png().toFile(path.join(A,n+'.png'))}

/* ---------- jeans ---------- */
function perna(t,{cxT,cxA,cxK=null,y0,ya,yk=null,wT,wK,wC=null,wA,J,lado,social=false}){
  // perna humana: coxa afinando até o joelho, panturrilha, tornozelo fino; joelhos levemente para dentro
  yk=yk??Math.round(y0+(ya-y0)*.5);cxK=cxK??(cxT+cxA)/2;wC=wC??wK+3;
  const cxAt=y=>{if(y<=yk){const k=(y-y0)/(yk-y0);return lerp(cxT,cxK,k)}const k=(y-yk)/(ya-yk);return lerp(cxK,cxA,k)};
  const wAt=y=>{if(y<=yk){const k=(y-y0)/(yk-y0);return lerp(wT,wK,Math.pow(k,1.25))+(k<.25?Math.sin(k/.25*Math.PI)*1.5:0)}
    const k=(y-yk)/(ya-yk);return k<.32?lerp(wK,wC,Math.sin(k/.32*Math.PI/2)):lerp(wC,wA,Math.pow((k-.32)/.68,.9))};
  for(let y=y0;y<=ya;y++){const w=wAt(y),k=(y-y0)/(ya-y0),cx=cxAt(y)+(y>yk&&y<yk+(ya-yk)*.5?-lado*.0:0);
    const panturrilha=y>yk?Math.max(0,Math.sin(Math.min(1,(y-yk)/((ya-yk)*.55))*Math.PI))*1.5:0;
    const xl=Math.round(cx-w/2-(lado<0?panturrilha:0)),xr=Math.round(cx+w/2+(lado>0?panturrilha:0));
    for(let x=xl;x<=xr;x++){const u=(x-xl)/(xr-xl||1);let c=J;
      if(u<.14)c=esc(J,1.2);else if(u<.3)c=esc(J,1.08);else if(u>.82)c=esc(J,.72);else if(u>.66)c=esc(J,.86);
      const us=lado<0?u:1-u;if(!social&&Math.abs(us-.1)<.03&&y%2)c=mix(c,[150,125,70],.35);if(social&&Math.abs(u-.5)<.035)c=esc(c,.82); // costura / vinco
      if(!social){const ek=((u-.5)/.3)**2+((y-yk)/7)**2;if(ek<1)c=esc(c,1+.11*(1-ek))}                                // joelho
      if(Math.abs(y-yk+5)<.6&&u>.35&&u<.62)c=esc(c,.84);if(Math.abs(y-yk-6)<.6&&u>.4&&u<.66)c=esc(c,.84); // dobrinhas
      if(!social&&y<yk-6&&y>y0+10){const d=(x-xl)-(y-y0)*.35*(lado<0?1:-1)-(lado<0?w*.5:w*.5);if(Math.abs(d%8)<.8&&u>.3&&u<.8&&y<y0+(yk-y0)*.55)c=esc(c,1.1)} // desbotado
      const fundo=ya-y;if(fundo<14&&fundo>2&&(fundo+Math.round(Math.sin(x*.5)*1.2))%5===0)c=esc(c,.78);  // amontoado no tornozelo
      if(fundo<=2)c=esc(J,.66);
      if((x+y)%4===0)c=esc(c,1.04);
      t.set(x,y,tex(c,x,y))}
    t.set(xl,y,CONT);t.set(xr,y,CONT);t.set(xl+1,y,esc(J,.9))}
}
function tenis(t,cx,y,w,cor,frente=-1){
  const h=18;
  for(let k=0;k<h;k++){const ww=w+Math.round(Math.min(k,8)*1.5),off=Math.round(frente*Math.min(k,10)*.55),x0=Math.round(cx-ww/2+off),x1=x0+ww;
    const corte=k>=h-3?(k-(h-4)):0;
    for(let x=x0+corte;x<=x1-corte;x++){const u=(x-x0)/ww,frenteU=frente<0?1-u:u;let c=cor;
      if(k<3)c=esc(cor,.75);
      else if(k<12){if(frenteU>.62&&k>7)c=esc(cor,1.35);else if(u<.2)c=esc(cor,1.15);else if(u>.8)c=esc(cor,.8);
        if(k>2&&k<9&&Math.abs(u-.5)<.22&&(k%2===0)&&((x-x0)%4<2))c=[226,226,230];}                  // cadarço
      else if(k===12)c=esc(cor,.6);
      else {c=[234,232,224];if(k===h-1)c=[150,148,140];else if(k===h-2)c=[196,194,186];if(frenteU>.85)c=esc(c,.92)}
      t.set(x,y+k,tex(c,x,y+k,.06))}
    t.set(x0+corte,y+k,[10,10,14]);t.set(x1-corte,y+k,[10,10,14])}
  for(let x=Math.round(cx-w/2+1);x<Math.round(cx+w/2);x++)t.set(x,y,[10,10,14]);
}
function quadril(t,{y0,y1,xl,xr,cx,J,social=false}){
  for(let y=y0;y<=y1;y++){const a=xl(y),b=xr(y);
    for(let x=a;x<=b;x++){const u=x<cx?(x-a)/Math.max(1,cx-a):(x-cx)/Math.max(1,b-cx);let c=J;
      if(u<.14)c=esc(J,1.2);else if(u<.3)c=esc(J,1.08);else if(u>.82)c=esc(J,.72);else if(u>.66)c=esc(J,.86);
      if(y-y0<6)c=esc(c,y-y0===0?1.15:.88);                                                       // cós
      for(const px of[a+7,cx-20,cx+18,b-9])if(x>=px&&x<=px+2&&y-y0<7)c=esc(J,1.25);               // passantes
      const fy=y-y0-6,fx=x-cx;if(fy>0&&y<y1-12&&(fx===0||fx===1))c=esc(J,.72);                    // braguilha
      if(!social&&fy>0&&y<y1-12&&fx===4&&y%2)c=mix(c,[150,125,70],.4);
      const bolE=(x-a)-(fy*1.4),bolD=(b-x)-(fy*1.4);if(fy>3&&fy<20&&(Math.abs(bolE-16)<1||Math.abs(bolD-16)<1))c=esc(c,.7); // bolsos
      if(!social&&fy===4&&(x===a+18||x===b-18))c=[200,170,90];                                            // rebite
      if((x+y)%4===0)c=esc(c,1.04);
      t.set(x,y,tex(c,x,y))}
    t.set(a,y,CONT);t.set(b,y,CONT)}
  for(let y=y1-12;y<=y1;y++){const r=(y-(y1-12))*.9;for(let x=Math.round(cx-r);x<=Math.round(cx+r);x++)t.del(x,y)}
}
function sentado(t,qy,lados,J,peY,corT){
  for(const {cx,w,lado} of lados){const kneeY=qy+34,R=w*.5;
    // canela primeiro (fica atrás do joelho, na sombra do assento)
    perna(t,{cxT:cx+lado*3,cxA:cx+lado*5,y0:kneeY-10,ya:peY,wT:w*.72,wK:w*.7,wA:w*.62,J:esc(J,.8),lado});
    for(let y=kneeY-6;y<kneeY+12;y++){const xx0=Math.round(cx+lado*3-w*.36),xx1=Math.round(cx+lado*3+w*.36);for(let x=xx0+1;x<xx1;x++){const c=t.get(x,y);if(c[3])t.set(x,y,esc(c,.62+.38*(y-kneeY+6)/18))}}
    tenis(t,cx+lado*5,peY,Math.round(w*.6),corT,-1);
    // coxa vindo na direção de quem olha: curta, topo iluminado, joelho arredondado
    for(let y=qy-8;y<=kneeY+R*.55;y++){const k=(y-qy+8)/(kneeY-qy+8),xc=cx+lado*Math.min(1,k)*3;let ww=w+Math.min(1,k)*4;
      if(y>kneeY-R*.45){const dy=(y-(kneeY-R*.45))/(R),q=Math.max(0,1-dy*dy);ww=ww*Math.sqrt(q)}
      if(ww<2)continue;const xl=Math.round(xc-ww/2),xr=Math.round(xc+ww/2);
      for(let x=xl;x<=xr;x++){const u=(x-xl)/(xr-xl||1);let c=esc(J,k<.5?1.24:k<.85?1.1:.92);
        if(u<.16)c=esc(c,1.1);else if(u>.8)c=esc(c,.74);else if(u>.64)c=esc(c,.88);
        const kd=((x-xc)/(w*.26))**2+((y-(kneeY-2))/6)**2;if(kd<1)c=esc(c,1+.14*(1-kd));
        if(k<.5&&Math.abs((x-xl)-(w*.5)+(y-qy)*.6*lado)<1)c=esc(c,.86);                         // vinco da coxa
        if((x+y)%4===0)c=esc(c,1.04);t.set(x,y,tex(c,x,y))}
      t.set(xl,y,CONT);t.set(xr,y,CONT)}}
}
function braco(t,{x0,y0,x1,y1,wT,wE,wW,pele,lado}){
  // lado=-1: braço do lado esquerdo da tela (a parte de dentro fica à direita); luz vem da esquerda
  const OUT=esc(pele,.38),top=y0-14,yE=Math.round(y0+(y1-y0)*.48);
  const cxAt=y=>lerp(x0,x1,Math.max(0,Math.min(1,(y-y0)/(y1-y0))));
  const wAt=y=>{if(y<=yE){const k=Math.max(0,(y-y0)/(yE-y0));return lerp(wT,wE,k)+Math.sin(Math.PI*Math.min(1,k*1.4))*1.5}
    const k=(y-yE)/(y1-yE);return lerp(wE+2,wW,Math.pow(k,.8))+(k<.35?Math.sin(k/.35*Math.PI)*2:0)};
  const linhas=[];
  for(let y=top;y<=y1;y++){const w=wAt(Math.max(y,y0)),cx=cxAt(y),xl=Math.round(cx-w/2),xr=Math.round(cx+w/2);linhas.push([y,xl,xr]);
    for(let x=xl;x<=xr;x++){const u=(x-xl)/(xr-xl||1);let c=pele;
      if(u<.14)c=esc(pele,1.2);else if(u<.3)c=esc(pele,1.08);else if(u>.8)c=esc(pele,.7);else if(u>.62)c=esc(pele,.85);
      if(Math.abs(y-yE)<=1&&(lado<0?u>.55&&u<.85:u>.15&&u<.45))c=esc(pele,.68);                   // dobra do cotovelo
      if(y>yE+4&&y<yE+30&&(lado<0?u<.3:u>.7)&&(y%3===0))c=esc(c,1.06);                            // músculo do antebraço
      t.set(x,y,tex(c,x,y,.08))}
    t.set(xl,y,OUT);t.set(xr,y,OUT)}
  // mão: dorso + polegar do lado de dentro + dedos separados
  const hH=Math.round(wW*1.55),wM=wW+5,cx=x1;
  for(let k=0;k<=hH;k++){const y=y1+k,f=k/hH;let w=f<.45?lerp(wW,wM,f/.45):wM*Math.sqrt(Math.max(0,1-((f-.45)/.58)**2));
    const xl=Math.round(cx-w/2+lado*-1*f*1.5),xr=Math.round(cx+w/2+lado*-1*f*1.5);if(xr-xl<2)continue;
    for(let x=xl;x<=xr;x++){const u=(x-xl)/(xr-xl||1);let c=pele;
      if(u<.18)c=esc(pele,1.15);else if(u>.78)c=esc(pele,.72);
      if(f>.25&&f<.32)c=esc(c,.9);                                                                  // nós dos dedos
      if(f>.42){const dx=x-xl;const sep=Math.max(3,Math.round(w/4));if(dx>1&&dx<xr-xl-1&&dx%sep===0)c=esc(pele,.55)}   // vãos dos dedos
      t.set(x,y,tex(c,x,y,.07))}
    t.set(xl,y,OUT);t.set(xr,y,OUT)}
  for(let x=Math.round(cx-wM*.35);x<=Math.round(cx+wM*.35);x++)t.set(x,y1+hH+1,OUT);
  // polegar
  const px=Math.round(cx+lado*-1*(wM/2)),py=y1+Math.round(hH*.2);
  for(let dy=-3;dy<=Math.round(hH*.42);dy++)for(let dx=-3;dx<=3;dx++){const q=(dx*dx)/9+((dy-hH*.2)/(hH*.3))**2;if(q>1)continue;const x=px+dx+lado*-1*1,y=py+dy;
    let c=pele;if(dx*-lado<-1)c=esc(pele,.78);if(q>.75)c=OUT;t.set(x,y,tex(c,x,y,.07))}
  // pulso
  for(let x=Math.round(cx-wW/2)+1;x<Math.round(cx+wW/2);x++)t.set(x,y1,esc(pele,.82));
}


/* ---------- camiseta desenhada do zero (vista de frente) ---------- */
const dentro=(x,y,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,yi]=P[i],[xj,yj]=P[j];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))c=!c}return c};
const dSeg=(x,y,[ax,ay],[bx,by])=>{const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));return Math.hypot(x-ax-t*dx,y-ay-t*dy)};
function camisa(t,c){
  const {P,cor,col,mangaE,mangaD,hem,hemM,ombroE,ombroD,barriga}=c;
  const ys=P.map(p=>p[1]),xs=P.map(p=>p[0]),Y0=Math.min(...ys),Y1=Math.max(...ys)+3,X0=Math.min(...xs),X1=Math.max(...xs);
  const ycol=x=>col.y-col.d*((x-col.cx)/col.r)**2;
  const lado=(y)=>{let a=X1,b=X0;for(let x=X0;x<=X1;x++)if(dentro(x+.5,y+.5,P)){a=Math.min(a,x);b=Math.max(b,x)}return [a,b]};
  const pts=[];
  for(let y=Y0;y<=Y1;y++){
    for(let x=X0;x<=X1;x++){if(!dentro(x+.5,y+.5,P))continue;pts.push([x,y]);
      const inE=!c.semManga&&x<lerp(mangaE.in[0][0],mangaE.in[1][0],Math.max(0,Math.min(1,(y-mangaE.in[0][1])/(mangaE.in[1][1]-mangaE.in[0][1]))))&&y>ombroE[1]-6;
      const inD=!c.semManga&&x>lerp(mangaD.in[0][0],mangaD.in[1][0],Math.max(0,Math.min(1,(y-mangaD.in[0][1])/(mangaD.in[1][1]-mangaD.in[0][1]))))&&y>ombroD[1]-6;
      let k=1;
      if(inE||inD){const m=inE?mangaE:mangaD,[a,b]=[inE?X0:m.in[1][0],inE?m.in[1][0]:X1];
        const u=(x-(inE?lado(y)[0]:m.in[0][0]))/Math.max(1,(inE?m.in[0][0]:lado(y)[1])-(inE?lado(y)[0]:m.in[0][0]));
        k=inE?(u<.25?1.16:u<.6?1.04:.84):(u<.3?.95:u<.7?.86:.72);
        const hb=m.hem-y;if(hb>=0&&hb<=3)k*=.72;else if(hb===4)k*=1.08;
        if(dSeg(x,y,m.in[0],m.in[1])<.8)k*=.7;}
      else{const [a,b]=lado(y),u=(x-a)/Math.max(1,b-a),kv=(y-Y0)/(hem-Y0);
        k=1.08-.26*u-.08*kv;if(u<.06)k*=1.06;if(u>.94)k*=.86;
        // peito
        
        // barriga (Jadson)
        if(barriga){const by=barriga.y-barriga.d*((x-col.cx)/barriga.r)**2;if(y>=by&&y<=by+2&&Math.abs(x-col.cx)<barriga.r*.95)k*=.82;else if(y>=by-6&&y<by-2&&Math.abs(x-col.cx)<barriga.r*.8)k*=1.05}
        // vincos saindo das axilas
        for(const [m,s] of[[mangaE,1],[mangaD,-1]]){const [ax,ay]=m.in[0];for(let i=0;i<3;i++){const L=[[ax+s*2,ay+6+i*7],[ax+s*(16+i*5),ay+16+i*9]];if(dSeg(x,y,L[0],L[1])<.55)k*=.84}}
        // barra
        const hb=hem+Math.round(hemM*Math.sin(Math.PI*u))-y;if(hb<=2)k*=hb<=0?.6:.76;else if(hb===3)k*=1.06;}
      // gola: ribana na frente e o avesso escuro atrás do pescoço
      const yc=ycol(x);if(Math.abs(x-col.cx)<=col.r+3){if(y>=yc&&y<=yc+4)k*=(x%2?.78:.86)*(y===yc+4?.8:1);else if(y<yc)k*=.45}
      // costuras do ombro e da cava
      if(dSeg(x,y,[col.cx-col.r-1,ycol(col.cx-col.r)+1],ombroE)<.6||dSeg(x,y,[col.cx+col.r+1,ycol(col.cx+col.r)+1],ombroD)<.6)k*=.8;
      if(!c.semManga&&(dSeg(x,y,ombroE,mangaE.in[0])<.6||dSeg(x,y,ombroD,mangaD.in[0])<.6))k*=.82;
      t.set(x,y,tex(esc(cor,k),x,y,.07))}}
  // contorno
  for(const [x,y] of pts){for(const [dx,dy] of[[1,0],[-1,0],[0,1],[0,-1]])if(!dentro(x+dx+.5,y+dy+.5,P)){if(dy===-1&&Math.abs(x-col.cx)<=col.r+2)continue;t.set(x,y,[12,14,20]);break}}
  // barra da camiseta levemente curva (embaixo do meio)
  for(let x=X0;x<=X1;x++){const [a,b]=lado(hem-1);if(x<a||x>b)continue;const u=(x-a)/Math.max(1,b-a),ex=Math.round(hemM*Math.sin(Math.PI*u));for(let y=hem+1;y<=hem+ex;y++)t.set(x,y,tex(esc(cor,y===hem+ex?.5:.7),x,y,.07));if(ex>0)t.set(x,hem+ex,[12,14,20])}
}
// tira fiapos claros do fundo que ficaram grudados na borda do recorte
function limpaBorda(t,W,H){for(let pass=0;pass<2;pass++){const mud=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=t.get(x,y);if(p[3]<128)continue;let borda=null;
    for(const [dx,dy] of[[1,0],[-1,0],[0,1],[0,-1]])if(t.get(x+dx,y+dy)[3]<128){borda=[dx,dy];break}
    if(!borda)continue;const q=t.get(x-borda[0]*2,y-borda[1]*2),r=t.get(x-borda[0]*3,y-borda[1]*3);if(q[3]<128)continue;
    const L=v=>(v[0]+v[1]+v[2])/3,inn=r[3]>128?mix(q,r,.5):q;
    const roxo=p[0]>p[1]+10&&p[2]>p[1]+10,cinza=Math.abs(p[0]-p[2])<10&&L(p)>70;
    if(L(p)>L(inn)+22||roxo||(cinza&&L(p)>L(inn)+10))mud.push([x,y,esc(inn,.55)])}
  for(const [x,y,c] of mud)t.set(x,y,c)}}
function pescoco(t,{x0,x1,y0,y1,pele}){
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=(x-x0)/(x1-x0),k=(y-y0)/(y1-y0);let c=esc(pele,.78+.22*Math.min(1,k*1.6));
    if(u<.15)c=esc(c,1.08);else if(u>.75)c=esc(c,.8);if(k<.25)c=esc(c,.82);t.set(x,y,tex(c,x,y,.06))}
  for(let y=y0;y<=y1;y++){t.set(x0,y,esc(pele,.38));t.set(x1,y,esc(pele,.38))}}
function cabecaOriginal(src,W,H,col,corte,yIni,yA){const ts=T(src),o=tela(W,H),t=T(o);
  for(let y=0;y<corte+12;y++)for(let x=0;x<W;x++){const p=ts.get(x,y);if(!p[3])continue;
    const noPesc=Math.abs(x-col.cx)<=col.r+2;if(y>=yIni&&!noPesc)continue;const lim=noPesc?col.y-col.d*((x-col.cx)/col.r)**2+1:corte;if(y>lim)continue;t.set(x,y,p,p[3])}
  // tira a camiseta original que encosta na cabeça: pixels escuros/azulados ligados à borda de baixo ou às laterais
  {const camisaLike=(x,y)=>{const p=t.get(x,y);return p[3]>0&&!(p[0]-p[2]>10)&&(p[0]+p[1]+p[2])/3<95};
   const vis=new Uint8Array(W*H),fila=[];
   for(let y=yA;y<corte+12;y++)for(let x=0;x<W;x++){if(!camisaLike(x,y))continue;let borda=y>=yIni-2;for(const [dx,dy] of[[1,0],[-1,0],[0,1]])if(!t.get(x+dx,y+dy)[3])borda=true;if(borda){vis[y*W+x]=1;fila.push([x,y])}}
   while(fila.length){const [x,y]=fila.pop();for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X<0||X>=W||Y<yA||Y>=corte+12||vis[Y*W+X])continue;if(camisaLike(X,Y)){vis[Y*W+X]=1;fila.push([X,Y])}}}
   for(let i=0;i<W*H;i++)if(vis[i])t.del(i%W,(i/W)|0);
   for(let y=yA;y<corte+12;y++)for(let x=0;x<W;x++){const p=t.get(x,y);if(p[3]&&p[2]>=p[0]&&(p[0]+p[1]+p[2])/3>60)t.del(x,y)}
   // contorno no queixo/pescoço onde a camiseta saiu
   for(let y=yA;y<corte+12;y++)for(let x=0;x<W;x++){const p=t.get(x,y);if(!p[3]||p[0]-p[2]<=10)continue;for(const [dx,dy] of[[1,0],[-1,0],[0,1]])if(!t.get(x+dx,y+dy)[3]){t.set(x,y,esc(p,.42));break}}}
  limpaBorda(t,W,H);return o}
function corPele(src,x0,x1,y0,y1){const ts=T(src);let s=[0,0,0],n=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const p=ts.get(x,y);if(p[3]>128&&p[0]-p[2]>14&&p[0]>45){s=s.map((v,i)=>v+p[i]);n++}}return s.map(v=>v/n)}

/* ---------- braços dobrados segurando o celular (camada por cima do tronco) ---------- */
function membroSeg(t,[ax,ay],[bx,by],w0,w1,pele){const OUT=esc(pele,.38),dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;
  const x0=Math.floor(Math.min(ax,bx)-w0),x1=Math.ceil(Math.max(ax,bx)+w0),y0=Math.floor(Math.min(ay,by)-w0),y1=Math.ceil(Math.max(ay,by)+w0),px=[];
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const tt=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(L*L))),cx=ax+dx*tt,cy=ay+dy*tt,w=lerp(w0,w1,tt)/2,d=Math.hypot(x-cx,y-cy);if(d>w)continue;
    const s=((x-cx)*nx+(y-cy)*ny)/w;const lado=ny<0?-s:s;let c=pele;if(lado<-.55)c=esc(pele,1.18);else if(lado<-.15)c=esc(pele,1.06);else if(lado>.6)c=esc(pele,.7);else if(lado>.25)c=esc(pele,.85);
    px.push([x,y,d>w-1.2?OUT:tex(c,x,y,.07)])}
  for(const [x,y,c] of px)t.set(x,y,c)}
function mao2(t,cx,cy,r,pele,espelho){const OUT=esc(pele,.38);for(let dy=-r;dy<=r;dy++)for(let dx=-r-1;dx<=r+1;dx++){const q=dx*dx/((r+1)*(r+1))+dy*dy/(r*r);if(q>1)continue;
  let c=pele;if(dx*(espelho?-1:1)>r*.3)c=esc(pele,.8);if(dy>r*.4)c=esc(pele,.85);if(dy<-r*.4)c=esc(pele,1.08);t.set(cx+dx,cy+dy,q>.78?OUT:tex(c,cx+dx,cy+dy,.06))}}
function manga(t,ombro,hem,w,cor,lado,{longa=false}={}){
  const [ox,oy]=ombro,[hx,hy]=hem,dx=hx-ox,dy=hy-oy,L=Math.hypot(dx,dy),R0=w/2+1;
  const dentroM=(x,y)=>{const tt=Math.max(0,Math.min(1,((x-ox)*dx+(y-oy)*dy)/(L*L))),cx=ox+dx*tt,cy=oy+dy*tt,ww=lerp(w*.96,w+2,tt)/2;return Math.hypot(x-cx,y-cy)<=ww||Math.hypot(x-ox,y-oy)<=R0};
  const pts=[];
  for(let y=Math.floor(oy-R0-1);y<=hy+3;y++)for(let x=Math.floor(Math.min(ox,hx)-w);x<=Math.max(ox,hx)+w;x++){if(!dentroM(x+.5,y+.5))continue;
    const tt=((x-ox)*dx+(y-oy)*dy)/(L*L),across=((x-ox)*dy-(y-oy)*dx)/L/(w/2);let k=1;
    k*=across<-.55?1.16:across<-.1?1.04:across>.6?.74:across>.25?.86:.95;if(lado>0)k*=.94;
    if(y<oy-R0*.4)k*=1.08;                                                  // luz no topo do ombro
    const hb=(1-tt)*L;if(hb<=3&&hb>=0)k*=.72;else if(hb>3&&hb<=4.5)k*=1.08;  // barra da manga
    if(longa&&hb>3&&hb<12&&((y+x)%9===0))k*=.9;
    if(tt>.25&&tt<.8&&Math.abs(across+.2)<.12&&(y%3===0))k*=.9;             // dobrinha do tecido
    pts.push([x,y]);t.set(x,y,tex(esc(cor,k),x,y,.06))}
  for(const [x,y] of pts){let borda=false;for(const [ax,ay] of[[1,0],[-1,0],[0,1],[0,-1]])if(!dentroM(x+ax+.5,y+ay+.5)){borda=true;break}
    if(!borda)continue;const interno=(x-ox)*-lado>-1&&y<oy+R0*.5;t.set(x,y,interno?esc(cor,.72):[12,14,20])}
}
function bracosCelular(t,{mE,mD,ombE,ombD,cotE,cotD,cel,pele,mg}){
  const [cx,cy,w,h]=cel,pdir=esc(pele,.95);
  // braços (do cotovelo para cima ficam ao lado do corpo)
  membroSeg(t,ombE,cotE,30,26,pele);membroSeg(t,ombD,cotD,30,26,pdir);
  if(mg){manga(t,mg.E[0],mg.E[1],mg.w,mg.cor,-1);manga(t,mg.D[0],mg.D[1],mg.w,mg.cor,1)}
  // antebraços indo até o celular
  membroSeg(t,cotE,[cx-w/2-2,cy+h*.28],25,19,pele);membroSeg(t,cotD,[cx+w/2+2,cy+h*.28],25,19,pdir);
  // celular visto por trás (capinha escura, câmera, luz da tela vazando nas bordas)
  for(let y=Math.round(cy-h/2);y<=Math.round(cy+h/2);y++)for(let x=Math.round(cx-w/2);x<=Math.round(cx+w/2);x++){
    const bx=Math.min(x-(cx-w/2),(cx+w/2)-x),by=Math.min(y-(cy-h/2),(cy+h/2)-y);if(bx+by<2.2)continue;
    let c=[28,30,40];if(bx<1.2||by<1.2)c=[120,190,255];else if(bx<2.2||by<2.2)c=[12,14,20];else if(x-(cx-w/2)<w*.35)c=[40,44,58];
    t.set(x,y,c)}
  for(let k=0;k<2;k++)for(let dy=0;dy<4;dy++)for(let dx=0;dx<4;dx++)t.set(Math.round(cx-w/2)+5+dx,Math.round(cy-h/2)+5+dy+k*6,dx%3&&dy%3?[60,66,80]:[8,8,12]);
  // mãos segurando pelos lados (dedos aparecendo atrás do celular)
  mao2(t,Math.round(cx-w/2-1),Math.round(cy+h*.22),9,pele,false);mao2(t,Math.round(cx+w/2+1),Math.round(cy+h*.22),9,pdir,true);
  for(let i=0;i<3;i++){mao2(t,Math.round(cx-w/2+4),Math.round(cy-h*.05+i*6),3,pele,false);mao2(t,Math.round(cx+w/2-4),Math.round(cy-h*.05+i*6),3,pdir,true)}
}

/* ---------- boné separado da cabeça + cabelo curto por baixo ---------- */
function separarBone(src){
  const ts=T(src),W=src.W,H=src.H,pele=p=>p[3]>128&&p[0]-p[2]>14&&p[0]>45;
  const testa=x=>{for(let y=0;y<120;y++)if(pele(ts.get(x,y)))return y;return 999};
  const base=tela(W,H),tb=T(base),bone=tela(W,640),tn=T(bone);let bx0=W,by0=H,bx1=0,by1=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=ts.get(x,y);if(!p[3])continue;
    if(y<Math.min(testa(x),82)&&!pele(p)){tn.set(x,y,p,p[3]);bx0=Math.min(bx0,x);by0=Math.min(by0,y);bx1=Math.max(bx1,x);by1=Math.max(by1,y)}else tb.set(x,y,p,p[3])}
  for(let y=0;y<92;y++)for(let x=0;x<W;x++){const p=tb.get(x,y);if(p[3]&&p[2]>=p[0]-4&&(p[0]+p[1]+p[2])/3>55&&y<Math.min(testa(x)+14,92)){tn.set(x,y,p,p[3]);tb.del(x,y)}}
  // faixa clara que a aba do boné deixava na testa vira pele
  for(let x=0;x<W;x++){const y0=testa(x);if(y0>200)continue;for(let y=y0;y<y0+4;y++){const p=tb.get(x,y),q=tb.get(x,y0+5);if(!p[3]||!q[3])continue;const L=v=>(v[0]+v[1]+v[2])/3;if(L(p)>L(q)+18)tb.set(x,y,q)}}
  // cabelo raspado: crânio por baixo do boné
  const CAB=[30,24,22],cx=88,cy=70,rx=58,ry=55;
  for(let y=cy-ry;y<=cy+20;y++)for(let x=cx-rx;x<=cx+rx;x++){const q=((x-cx)/rx)**2+((Math.min(y,cy)-cy)/ry)**2;if(q>1)continue;if(y>=testa(x))continue;if(y>cy+8&&!(x>cx+24||x<cx-48))continue;
    const p=tb.get(x,y);if(p[3]&&pele(p))continue;
    let c=esc(CAB,1+(hsh(x,y)-.5)*.5);if((x-cx)<-rx*.35&&y<cy-10)c=esc(c,1.25);if(q>.86)c=[14,12,14];
    if(y>=testa(x)-2)c=mix(c,[70,46,34],.35);                                                     // linha do cabelo
    tb.set(x,y,c)}
  return {base,bone,bbox:[bx0,by0,bx1-bx0+1,by1-by0+1]};
}
/* ---------- de joelhos (vista de frente, câmera um pouco de cima) ----------
   joelhos apoiados no chão, canelas deitadas indo para trás e para fora (aparecem atrás das coxas)
   e os sapatos com a sola virada para cima no fim de cada canela */
function joelhos(t,qy,lados,J,kneeY,corT){
  const solaC=corT[0]>100?[226,224,216]:[92,84,76];
  const seg=(ax,ay,bx,by,wa,wb,f)=>{const n=Math.ceil(Math.hypot(bx-ax,by-ay))*2;const dx=(bx-ax),dy=(by-ay),L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;
    for(let i=0;i<=n;i++){const k=i/n,cx=ax+dx*k,cy=ay+dy*k,w=lerp(wa,wb,k)/2;for(let o=-w;o<=w;o+=.5)f(cx+nx*o,cy+ny*o,(o+w)/(2*w),k)}};
  for(const {cx,w,lado} of lados){
    // canela no chão (atrás da coxa, mais escura por estar na sombra)
    const kx=cx+lado*w*.12,ky=kneeY-3,ax=cx+lado*(w*.5+22),ay=kneeY-27;
    seg(kx,ky,ax,ay,w*.62,w*.42,(x,y,u,k)=>{let c=esc(J,.62+.18*(lado<0?1-u:u)*0);if((lado<0?u:1-u)<.18)c=esc(J,.8);if((lado<0?u:1-u)>.86)c=esc(J,.48);t.set(x,y,tex(c,x,y,.06))});
    // sapato com a sola para cima, ponta indo para trás
    const sx=ax+lado*9,sy=ay-6;
    for(let y=Math.floor(sy-11);y<=sy+11;y++)for(let x=Math.floor(sx-16);x<=sx+16;x++){const u=(x-sx)*lado,v=y-sy;const q=((u*.8+v*.6)/15)**2+((-u*.6+v*.8)/8.5)**2;if(q>1)continue;
      let c=corT;const qs=((u*.8+v*.6+1)/12.5)**2+((-u*.6+v*.8+2.2)/5.6)**2;if(qs<1)c=solaC;if(qs<1&&(u*.8+v*.6)<-6)c=esc(solaC,.82);if(q>.82)c=[10,10,14];t.set(x,y,tex(c,x,y,.06))}
    // coxa descendo até o joelho
    for(let y=qy-10;y<=kneeY+2;y++){const k=(y-qy+10)/(kneeY-qy+12);let ww=lerp(w,w*.86,k);const xc=cx+lado*(-k*4);
      if(y>kneeY-3)ww*=1-(y-(kneeY-3))*.06;
      const xl=Math.round(xc-ww/2),xr=Math.round(xc+ww/2);
      for(let x=xl;x<=xr;x++){const u=(x-xl)/(xr-xl||1);let c=J;
        if(u<.14)c=esc(J,1.2);else if(u<.3)c=esc(J,1.08);else if(u>.82)c=esc(J,.72);else if(u>.66)c=esc(J,.86);
        // joelho arredondado virado para a frente (brilho) e dobras do tecido logo acima
        const kd=((x-xc)/(ww*.36))**2+((y-(kneeY-9))/9)**2;if(kd<1)c=esc(c,1+.16*(1-kd));
        if(Math.abs(y-(kneeY-21)-Math.round(Math.sin(u*5)*1.5))<1&&u>.15&&u<.85)c=esc(c,.8);
        if(Math.abs(y-(kneeY-27)-Math.round(Math.cos(u*4)*1.5))<1&&u>.25&&u<.75)c=esc(c,.86);
        if(k>.15&&k<.5&&Math.abs((x-xl)-ww*.5+(y-qy)*.3*lado)<.7)c=esc(c,.85);
        if(y>=kneeY)c=esc(c,.7);
        if((x+y)%4===0)c=esc(c,1.04);t.set(x,y,tex(c,x,y))}
      t.set(xl,y,CONT);t.set(xr,y,CONT)}
    for(let x=Math.round(cx-w*.44);x<=Math.round(cx+w*.44);x++)t.set(x+lado*-4,kneeY+3,CONT);
  }
}
/* ---------- braços segurando uma pilha de livros no peito ---------- */
function bracosLivros(t,{ombE,ombD,cotE,cotD,liv,pele,mg}){
  // abraçando dois livros em pé contra o peito (capa virada para frente)
  const [cx,cy]=liv,pdir=esc(pele,.95);
  membroSeg(t,ombE,cotE,30,26,pele);membroSeg(t,ombD,cotD,30,26,pdir);
  if(mg){manga(t,mg.E[0],mg.E[1],mg.w,mg.cor,-1);manga(t,mg.D[0],mg.D[1],mg.w,mg.cor,1)}
  const livro=(x0,y0,x1,y1,cor,titulo)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const u=(x-x0)/(x1-x0),v=(y-y0)/(y1-y0);let c=cor;
      if(u<.1)c=esc(cor,.68);else if(u<.16)c=esc(cor,1.18);else if(u>.92)c=(y%2?[236,230,210]:[206,198,180]);
      if(titulo&&v>.14&&v<.3&&u>.26&&u<.82)c=[236,224,170];if(titulo&&v>.36&&v<.4&&u>.32&&u<.76)c=esc(cor,1.4);
      if(u>.16&&u<.92&&v<.05)c=esc(cor,1.3);t.set(x,y,tex(c,x,y,.05))}
    for(let x=x0;x<=x1;x++){t.set(x,y0,[12,12,16]);t.set(x,y1,[12,12,16])}for(let y=y0;y<=y1;y++){t.set(x0,y,[12,12,16]);t.set(x1,y,[12,12,16])}};
  livro(cx-20,cy-40,cx+34,cy+30,[156,44,48],false);
  livro(cx-30,cy-34,cx+26,cy+36,[44,82,150],true);
  membroSeg(t,cotE,[cx+14,cy+20],25,19,pele);membroSeg(t,cotD,[cx-12,cy+30],25,19,pdir);
  mao2(t,cx+16,cy+19,9,pele,true);mao2(t,cx-14,cy+29,9,pdir,false);
}

(async()=>{
  const info={};
  /* ===== JADSON (190 x 600) ===== */
  {const src=await abrir('jadson'),W=190,H=600;
   const JEANS=[58,74,104],QY=352,PE=516,HEM=289,PELE=[170,116,82];
   const col={cx:89,y:142,d:7,r:20};
   const tro=tela(W,H),tt=T(tro);
   pescoco(tt,{x0:75,x1:103,y0:116,y1:142,pele:PELE});
   quadril(tt,{y0:280,y1:QY+8,xl:y=>Math.round(31+(y-280)*.03),xr:y=>Math.round(145-(y-280)*.03),cx:88,J:JEANS});
   camisa(tt,{semManga:true,cor:[38,44,54],col,hem:HEM,hemM:2,ombroE:[30,152],ombroD:[150,152],barriga:{y:268,d:7,r:52},
     mangaE:{in:[[45,186],[43,207]],hem:207},mangaD:{in:[[134,186],[136,207]],hem:207},
     P:[[67,133],[30,150],[22,166],[28,190],[37,212],[33,248],[30,HEM],[146,HEM],[148,248],[141,212],[152,190],[158,166],[150,150],[111,133]]});
   // corrente prateada com cruz
   {const CH=[204,208,214];for(let i=0;i<=60;i++){const k=i/60,x=lerp(73,89,k)+Math.sin(k*Math.PI)*-2,y=lerp(138,196,k*k*.4+k*.6);tt.set(x,y,i%2?CH:esc(CH,.7))}for(let i=0;i<=60;i++){const k=i/60,x=lerp(105,89,k),y=lerp(138,196,k*k*.4+k*.6);tt.set(x,y,i%2?CH:esc(CH,.7))}
    for(let y=198;y<=212;y++)for(let x=86;x<=92;x++){if((x>=88&&x<=90)||(y>=202&&y<=204))tt.set(x,y,(x===88||y===202)?[236,238,242]:[150,154,162])}}
   await salvar(tro,'jadson-tronco');
   {const p=tela(W,H),t=T(p);braco(t,{x0:27,y0:207,x1:20,y1:327,wT:29,wE:25,wW:18,pele:PELE,lado:-1});manga(t,[32,170],[27,207],34,[38,44,54],-1);await salvar(p,'jadson-braco-e')}
   {const p=tela(W,H),t=T(p);braco(t,{x0:153,y0:207,x1:160,y1:327,wT:29,wE:25,wW:18,pele:esc(PELE,.96),lado:1});manga(t,[148,170],[153,207],34,[38,44,54],1);await salvar(p,'jadson-braco-d')}
   for(const [lado,cT,cK,cA,nome] of[[-1,60,64,55,'jadson-perna-e'],[1,116,112,121,'jadson-perna-d']]){
     const p=tela(W,H),t=T(p);perna(t,{cxT:cT,cxK:cK,cxA:cA,y0:QY-22,yk:QY+80,ya:PE,wT:58,wK:40,wC:44,wA:33,J:JEANS,lado});tenis(t,cA,PE,36,[34,34,40]);await salvar(p,nome)}
   {const p=tela(W,H),t=T(p);sentado(t,QY,[{cx:58,w:56,lado:-1},{cx:118,w:56,lado:1}],JEANS,478,[34,34,40]);await salvar(p,'jadson-sentado')}
   {const p=tela(W,H),t=T(p);joelhos(t,QY,[{cx:60,w:56,lado:-1},{cx:116,w:56,lado:1}],JEANS,QY+74,[34,34,40]);await salvar(p,'jadson-joelhos')}
   info.jadson={W,H,quadril:QY,pe:PE+18,sent:496,joe:QY+78,cab:[95,130],bE:[32,170],bD:[148,170]};}
  /* ===== RICARDO (215 x 640) ===== */
  {const W=215,H=640;
   const JEANS=[54,72,108],QY=380,PE=548,HEM=352,MH=244,PELE=[146,96,66];
   const col={cx:108,y:186,d:8,r:24};
   const tro=tela(W,H),tt=T(tro);
   pescoco(tt,{x0:92,x1:124,y0:152,y1:190,pele:PELE});
   quadril(tt,{y0:HEM-8,y1:QY+8,xl:()=>47,xr:()=>169,cx:108,J:JEANS});
   camisa(tt,{semManga:true,cor:[52,90,150],col,hem:HEM,hemM:2,ombroE:[34,183],ombroD:[182,181],
     mangaE:{in:[[54,222],[51,MH]],hem:MH},mangaD:{in:[[162,222],[165,MH]],hem:MH},
     P:[[82,173],[34,181],[24,198],[32,224],[47,250],[45,300],[46,HEM],[170,HEM],[171,300],[169,250],[184,224],[192,198],[182,180],[134,173]]});
   {const GL=[66,108,170],GS=[34,62,108];for(const s of[-1,1])for(let k=0;k<18;k++)for(let w=0;w<=Math.round(k*.75);w++){const x=108+s*(6+w)+s*Math.round(k*.15),y=178+k;tt.set(x,y,w>=Math.round(k*.75)-1?GS:GL)}
    for(let y=184;y<=226;y++){tt.set(107,y,[38,70,120]);tt.set(110,y,[38,70,120])}for(const y of[196,214])for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)tt.set(108+a,y+b,[230,234,240])}
   await salvar(tro,'ricardo-tronco');
   const MG={E:[[36,200],[31,MH]],D:[[180,200],[185,MH]],w:40,cor:[52,90,150]};
   {const p=tela(W,H),t=T(p);braco(t,{x0:31,y0:MH,x1:23,y1:MH+132,wT:33,wE:27,wW:20,pele:PELE,lado:-1});manga(t,MG.E[0],MG.E[1],MG.w,MG.cor,-1);await salvar(p,'ricardo-braco-e')}
   {const p=tela(W,H),t=T(p);bracosCelular(t,{ombE:[31,MH+4],ombD:[185,MH+4],cotE:[40,MH+66],cotD:[176,MH+66],cel:[108,MH+36,32,50],pele:PELE,mg:MG});await salvar(p,'ricardo-celular')}
   {const p=tela(W,H),t=T(p);braco(t,{x0:185,y0:MH,x1:193,y1:MH+132,wT:33,wE:27,wW:20,pele:esc(PELE,.96),lado:1});manga(t,MG.D[0],MG.D[1],MG.w,MG.cor,1);await salvar(p,'ricardo-braco-d')}
   for(const [lado,cT,cK,cA,nome] of[[-1,78,82,72,'ricardo-perna-e'],[1,138,134,145,'ricardo-perna-d']]){
     const p=tela(W,H),t=T(p);perna(t,{cxT:cT,cxK:cK,cxA:cA,y0:QY-22,yk:QY+82,ya:PE,wT:62,wK:43,wC:47,wA:35,J:JEANS,lado});tenis(t,cA,PE,38,[60,40,34]);await salvar(p,nome)}
   {const p=tela(W,H),t=T(p);sentado(t,QY,[{cx:76,w:60,lado:-1},{cx:140,w:60,lado:1}],JEANS,512,[60,40,34]);await salvar(p,'ricardo-sentado')}
   {const p=tela(W,H),t=T(p);joelhos(t,QY,[{cx:78,w:60,lado:-1},{cx:138,w:60,lado:1}],JEANS,QY+78,[60,40,34]);await salvar(p,'ricardo-joelhos')}
   {const p=tela(W,H),t=T(p);bracosLivros(t,{ombE:[31,MH+4],ombD:[185,MH+4],cotE:[40,MH+58],cotD:[176,MH+58],liv:[104,MH+22],pele:PELE,mg:MG});await salvar(p,'ricardo-livros')}
   info.ricardo={W,H,quadril:QY,pe:PE+18,sent:530,joe:QY+82,bone:[56,36,104,50],cab:[110,170],bE:[36,200],bD:[180,200]};}

  /* ===== JENNE, a gestora (200 x 620), fiel à foto: camisa mostarda de manga comprida com gola, calça jeans. A cabeça vem do cabecas.js ===== */
  {const W=200,H=620,QY=372,PE=560,PELE=[220,174,140],MOST=[214,156,40],JEANS=[64,90,140],BORDA=[96,64,16];
   const tro=tela(W,H),tt=T(tro);
   // quadril de jeans por baixo da barra da camisa
   quadril(tt,{y0:338,y1:QY+8,xl:()=>58,xr:()=>142,cx:100,J:JEANS});
   // decote em V com pele
   for(let y=158;y<=192;y++){const w=Math.round(12*(1-(y-158)/34));for(let x=100-w;x<=100+w;x++)tt.set(x,y,tex(esc(PELE,(y<168?.84:.95)-.08*Math.abs(x-100)/12),x,y,.04))}
   // camisa acinturada
   const BP=[[86,160],[64,166],[52,176],[47,192],[51,214],[55,238],[60,264],[66,290],[64,312],[59,334],[57,352],[78,356],[100,358],[122,356],[143,352],[141,334],[136,312],[134,290],[140,264],[145,238],[149,214],[153,192],[148,176],[136,166],[114,160]];
   const dentroV=(x,y)=>y<=192&&Math.abs(x-100)<=Math.round(12*(1-(y-158)/34));
   for(let y=156;y<=360;y++)for(let x=40;x<=160;x++){if(!dentro(x+.5,y+.5,BP)||dentroV(x,y))continue;const u=(x-57)/86;let c=esc(MOST,1.1-.28*Math.max(0,Math.min(1,u)));
     // pences, franzidos da cintura e textura do tecido
     if(Math.abs(x-(80+(y-240)*.06))<.7&&y>236&&y<330)c=esc(c,.86);if(Math.abs(x-(120-(y-240)*.06))<.7&&y>236&&y<330)c=esc(c,.86);
     if(y>282&&y<298&&((x*3+y)%9===0))c=esc(c,.9);if(((x*7+y*5)%11)===0)c=esc(c,1.06);
     tt.set(x,y,tex(c,x,y,.06))}
   for(let y=156;y<=360;y++)for(let x=40;x<=160;x++){if(!dentro(x+.5,y+.5,BP)||dentroV(x,y))continue;for(const [dx,dy] of[[1,0],[-1,0],[0,1],[0,-1]])if(!dentro(x+dx+.5,y+dy+.5,BP)){tt.set(x,y,BORDA);break}}
   // gola pontuda
   for(const s of[-1,1]){const G=[[100+s*12,158],[100+s*24,163],[100+s*21,190],[100+s*4,192]];for(let y=156;y<=194;y++)for(let x=70;x<=130;x++){if(!dentro(x+.5,y+.5,G))continue;let c=esc(MOST,s<0?1.16:.98);tt.set(x,y,tex(c,x,y,.05))}
     for(let y=156;y<=194;y++)for(let x=70;x<=130;x++){if(!dentro(x+.5,y+.5,G))continue;for(const [dx,dy] of[[1,0],[-1,0],[0,1],[0,-1]])if(!dentro(x+dx+.5,y+dy+.5,G)){tt.set(x,y,BORDA);break}}}
   // carcela com botões
   for(let y=192;y<=356;y++){tt.set(102,y,esc(MOST,.78));if((y-200)%26===0)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(a*a+b*b<2)tt.set(99+a,y+b,[236,206,140])}
   // cordão e crachá
   for(let i=0;i<=40;i++){const k=i/40;tt.set(Math.round(lerp(90,97,k)),Math.round(lerp(166,232,k)),[40,60,150]);tt.set(Math.round(lerp(110,103,k)),Math.round(lerp(166,232,k)),[40,60,150])}
   for(let y=232;y<=252;y++)for(let x=93;x<=107;x++){let c=[248,248,246];if(y<237)c=[40,60,150];if(x>=95&&x<=99&&y>=240&&y<=247)c=[222,190,124];if(x>=101&&x<=105&&(y===241||y===244))c=[150,150,160];if(x===93||x===107||y===252)c=[140,140,148];tt.set(x,y,c)}
   await salvar(tro,'gestor-tronco');
   // braços: manga comprida mostarda com punho levemente evasê e mão
   const tubo=(t,pts,ws,cor)=>{for(let i=0;i<pts.length-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1],dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;
       for(let j=0;j<=L*2;j++){const k=j/(L*2),cx=ax+dx*k,cy=ay+dy*k,w=lerp(ws[i],ws[i+1],k)/2;for(let o=-w;o<=w;o+=.5){const u=(o+w)/(2*w);let c=esc(cor,1.12-.3*u);if(((Math.round(cx)*7+Math.round(cy+o)*5)%11)===0)c=esc(c,1.06);if(u>.9||u<.06)c=BORDA;t.set(cx-nx*o,cy-ny*o,tex(c,cx,cy+o,.06))}}}};
   for(const [s,nome] of[[-1,'gestor-braco-e'],[1,'gestor-braco-d']]){const p=tela(W,H),t=T(p);
     const O=[100+s*48,184],E=[100+s*52,258],Wr=[100+s*52,322],Pu=[100+s*53,334];
     mao2(t,Pu[0]+s*1,Pu[1]+11,8,PELE,s>0);
     tubo(t,[O,E,Wr,Pu],[25,20,17,23],MOST);
     for(let x=-11;x<=11;x++){t.set(Pu[0]+x,Pu[1]+1,BORDA);t.set(Wr[0]+x*.75,Wr[1],esc(MOST,.8))}
     for(let y=O[1]-13;y<=O[1]+8;y++)for(let x=O[0]-13;x<=O[0]+13;x++){const q=((x-O[0])/12.5)**2+((y-O[1])/12)**2;if(q>1||y>O[1]+2&&q>.6)continue;const u=(x-O[0]+12)/25;t.set(x,y,q>.86?BORDA:tex(esc(MOST,1.14-.28*u),x,y,.06))}
     await salvar(p,nome)}
   // pernas de jeans e sapatilha escura
   for(const [lado,cT,cK,cA,nome] of[[-1,82,86,88,'gestor-perna-e'],[1,118,114,112,'gestor-perna-d']]){const p=tela(W,H),t=T(p);
     perna(t,{cxT:cT,cxK:cK,cxA:cA,y0:QY-22,yk:QY+96,ya:PE,wT:42,wK:30,wC:31,wA:25,J:JEANS,lado});
     for(let y=PE-2;y<=PE+15;y++){const k=(y-PE+2)/17,w=lerp(22,26,Math.min(1,k*1.5))*(y>PE+11?1-(y-PE-11)*.1:1);const x0=Math.round(cA-w/2),x1=Math.round(cA+w/2);
       for(let x=x0;x<=x1;x++){const u=(x-x0)/(x1-x0||1);let c=[44,36,38];if(y<PE+4&&Math.abs(u-.5)<.3)c=esc(PELE,.9);else if(u<.3&&y<PE+10)c=[86,74,76];if(y>=PE+14)c=[16,12,14];t.set(x,y,c)}t.set(x0,y,[10,8,10]);t.set(x1,y,[10,8,10])}
     await salvar(p,nome)}
   info.gestor={W,H,quadril:QY,pe:PE+16,cab:[100,140],bE:[52,184],bD:[148,184],rosto:[64,84,72,52]};}

  /* ===== CASAMENTO: vestido de noiva + véu (Jadson) e terno (Ricardo) ===== */
  {const W=190,H=600,PELE=[170,116,82],BR=[246,244,240],cx=89,PE=516;
   const v=tela(W,H),t=T(v);
   pescoco(t,{x0:75,x1:103,y0:116,y1:152,pele:PELE});
   // saia longa até o chão (forma de sino) com dobras e renda na barra
   for(let y=246;y<=PE+18;y++){const k=(y-246)/(PE+18-246),w=lerp(58,92,Math.pow(k,.8));
     for(let x=Math.round(cx-w);x<=Math.round(cx+w);x++){const u=(x-cx)/w;let cc=BR;
       cc=esc(cc,1.02-.12*Math.max(0,(u+1)/2));const dob=Math.sin((x-cx)*.22+k*2.4);if(dob>.82)cc=esc(cc,.9);else if(dob<-.9)cc=esc(cc,1.03);
       if(PE+18-y<6&&((x+y)%4<2))cc=esc(cc,.88);if(PE+18-y<2)cc=esc(BR,.78);t.set(x,y,tex(cc,x,y,.03))}
     t.set(Math.round(cx-w),y,[150,146,140]);t.set(Math.round(cx+w),y,[150,146,140])}
   // corpete
   const Pc=[[56,150],[122,150],[134,170],[126,252],[52,252],[44,170]];
   for(let y=140;y<=254;y++)for(let x=40;x<=140;x++){if(!dentro(x+.5,y+.5,Pc))continue;const u=(x-48)/86;let cc=esc(BR,1.03-.13*u);if(y>240)cc=esc(cc,.94);if((x-cx)%9===0&&y>196)cc=esc(cc,.93);t.set(x,y,tex(cc,x,y,.03))}
   for(let y=140;y<=254;y++)for(let x=40;x<=140;x++){if(!dentro(x+.5,y+.5,Pc))continue;for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1]])if(!dentro(x+a+.5,y+b+.5,Pc)){t.set(x,y,[160,156,150]);break}}
   for(let x=52;x<=126;x++){const y=150+Math.round(Math.abs(Math.sin((x-52)/74*Math.PI*2))*5);t.set(x,y,[214,206,198]);t.set(x,y+1,[232,226,220])}
   for(let x=52;x<=126;x++)t.set(x,250,[214,206,198]);
   // braços (pele) segurando o buquê na frente
   membroSeg(t,[46,164],[44,236],26,22,PELE);membroSeg(t,[132,164],[134,236],26,22,esc(PELE,.95));
   membroSeg(t,[44,236],[78,262],21,17,PELE);membroSeg(t,[134,236],[100,262],21,17,esc(PELE,.95));
   // buquê
   const flores=[[89,258,[236,110,140]],[80,262,[250,250,246]],[98,262,[250,250,246]],[84,252,[244,170,190]],[95,252,[236,110,140]],[89,266,[244,170,190]],[76,254,[110,170,90]],[102,254,[110,170,90]]];
   for(const [fx,fy,fc] of flores)for(let y=-5;y<=5;y++)for(let x=-5;x<=5;x++){const q=(x*x+y*y)/25;if(q>1)continue;let cc=fc;if(q>.7)cc=esc(fc,.75);if(q<.15)cc=esc(fc,1.15);t.set(fx+x,fy+y,cc)}
   for(let y=268;y<=290;y++){t.set(87,y,[90,140,80]);t.set(91,y,[90,140,80]);t.set(89,y,[70,120,60])}
   for(let x=84;x<=94;x++){t.set(x,276,[236,190,200]);t.set(x,277,[220,160,176])}
   mao2(t,79,262,7,PELE,false);mao2(t,99,262,7,esc(PELE,.95),true);
   await salvar(v,'jadson-noiva');
   // véu (translúcido) caindo atrás + tiara de flores no cabelo
   const ve=tela(W,H),tv=T(ve);
   for(let y=22;y<=300;y++){const k=(y-22)/278,w=lerp(46,70,Math.sqrt(k));for(let x=Math.round(cx-w);x<=Math.round(cx+w);x++){if(Math.abs(x-cx)<w-16&&y>40&&y<150)continue;const a=Math.round(120*(1-k*.6));if((x+y)%5===0)tv.set(x,y,[255,255,255],Math.min(255,a+60));else tv.set(x,y,[250,250,252],a)}}
   for(let i=0;i<9;i++){const a=Math.PI*(1.12+i*.095),x=cx+Math.cos(a)*40,y=58+Math.sin(a)*34;for(let yy=-2;yy<=2;yy++)for(let xx=-2;xx<=2;xx++)if(xx*xx+yy*yy<=4)tv.set(x+xx,y+yy,i%2?[252,252,248]:[246,190,206]);tv.set(x,y,[240,200,90])}
   await salvar(ve,'jadson-veu');}
  {const W=215,H=640,PELE=[146,96,66],PT=[24,24,30],cx=108,QY=380,PE=548;
   const v=tela(W,H),t=T(v);
   pescoco(t,{x0:92,x1:124,y0:152,y1:184,pele:PELE});
   // calça social e sapatos
   for(const [lado,cT,cA] of[[-1,82,76],[1,134,140]]){perna(t,{cxT:cT,cxK:cT+lado*-3,cxA:cA,y0:QY-22,yk:QY+82,ya:PE,wT:56,wK:42,wC:44,wA:36,J:[34,34,42],lado});
     for(let k=0;k<16;k++){const ww=36+Math.round(Math.min(k,8)*1.4),x0=Math.round(cA-ww/2-Math.min(k,10)*.55);for(let x=x0;x<=x0+ww;x++)t.set(x,PE+k,k>=13?[10,10,12]:(x-x0)<ww*.35&&k>5?[80,80,92]:[22,22,26])}}
   // paletó
   const Pj=[[78,172],[34,182],[26,198],[36,230],[44,300],[42,402],[174,402],[172,300],[180,230],[190,198],[182,180],[138,172]];
   for(let y=168;y<=404;y++)for(let x=20;x<=196;x++){if(!dentro(x+.5,y+.5,Pj))continue;const u=(x-42)/132;let cc=esc(PT,1.25-.4*u);if(y>380)cc=esc(cc,.9);t.set(x,y,tex(cc,x,y,.06))}
   // camisa branca em V, gravata-borboleta, lapelas, botões, lenço e flor
   for(let y=172;y<=270;y++){const w=Math.round(26*(1-(y-172)/98));for(let x=cx-w;x<=cx+w;x++)t.set(x,y,tex([240,240,236],x,y,.03))}
   for(let y=172;y<=300;y++){const w=Math.round(30*(1-(y-172)/128));for(const s of[-1,1]){t.set(cx+s*w,y,[10,10,14]);t.set(cx+s*(w+1),y,[60,60,72]);t.set(cx+s*(w+2),y,[46,46,56])}}
   for(let y=176;y<=184;y++)for(let x=cx-10;x<=cx+10;x++){const q=Math.abs(x-cx);if(q<=2||Math.abs(y-180)<=Math.round(q*.45)+1)t.set(x,y,q<=2?[30,30,36]:[14,14,18])}
   for(let i=0;i<3;i++)for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)t.set(cx+x,288+i*26+y,[70,70,80]);
   for(let y=206;y<=212;y++)for(let x=142;x<=156;x++)t.set(x,y,y<209?[250,250,250]:[236,170,190]);
   for(const [fx,fy,fc] of[[72,206,[236,110,140]],[68,210,[250,250,246]],[76,211,[244,170,190]]])for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++)if(x*x+y*y<=9)t.set(fx+x,fy+y,fc);
   // mangas com punho branco e mãos
   for(const [s,ox] of[[-1,32],[1,184]]){membroSeg(t,[ox+s*-2,196],[ox+s*2,300],34,28,esc(PT,s<0?1.2:.9));membroSeg(t,[ox+s*2,300],[ox,372],28,23,esc(PT,s<0?1.15:.85));
     for(let x=ox-11;x<=ox+11;x++)for(let y=370;y<=375;y++)t.set(x,y,[236,236,232]);mao2(t,ox,385,10,s<0?PELE:esc(PELE,.95),s>0)}
   await salvar(v,'ricardo-terno');}

  /* ===== ROUPA DE TRABALHO: camisa social de manga curta, cinto, calça social, sapato e crachá ===== */
  function sapatoSocial(t,cx,y,w){for(let k=0;k<16;k++){const ww=w+Math.round(Math.min(k,8)*1.4),x0=Math.round(cx-ww/2-Math.min(k,10)*.55),corte=k>=13?k-12:0;
    for(let x=x0+corte;x<=x0+ww-corte;x++){let cc=[24,24,28];if(k>=13)cc=[12,12,14];else if(k>6&&(x-x0)<ww*.35)cc=[78,78,88];else if(k>8&&(x-x0)<ww*.5)cc=[44,44,50];t.set(x,y+k,cc)}
    t.set(x0+corte,y+k,[6,6,8]);t.set(x0+ww-corte,y+k,[6,6,8])}}
  function detalhesSocial(tt,{cx,cy,hem,xl,xr,cor,cracha}){
    const SOMB=esc(cor,.72),CLA=esc(cor,1.06);
    // gola de camisa (duas pontas)
    for(const s of[-1,1])for(let k=0;k<16;k++)for(let w=0;w<=Math.round(k*.8);w++){const x=cx+s*(3+w)+s*Math.round(k*.35),y=cy-6+k;tt.set(x,y,w>=Math.round(k*.8)-1?SOMB:CLA)}
    // carcela com botões
    for(let y=cy+10;y<=hem-4;y++){tt.set(cx-2,y,esc(cor,.84));tt.set(cx+2,y,esc(cor,.84))}
    for(let y=cy+18;y<=hem-8;y+=18)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(Math.abs(a)+Math.abs(b)<2)tt.set(cx+a,y+b,[246,246,248]);
    // bolso no peito
    const bx=cx+14,by=cy+26;for(let x=bx;x<=bx+14;x++){tt.set(x,by,SOMB);tt.set(x,by+16,SOMB)}for(let y=by;y<=by+16;y++){tt.set(bx,y,SOMB);tt.set(bx+14,y,SOMB)}
    // cinto
    for(let y=hem-1;y<=hem+4;y++)for(let x=xl;x<=xr;x++)tt.set(x,y,y===hem-1?[70,52,40]:[40,30,24]);
    for(let y=hem;y<=hem+3;y++)for(let x=cx-4;x<=cx+4;x++)tt.set(x,y,(x===cx-4||x===cx+4||y===hem||y===hem+3)?[200,204,212]:[40,30,24]);
    // crachá no cordão
    const C=[42,96,180];for(let i=0;i<=40;i++){const k=i/40;tt.set(lerp(cx-13,cx-3,k),lerp(cy-2,cracha,k),C);tt.set(lerp(cx+13,cx+3,k),lerp(cy-2,cracha,k),C)}
    for(let y=cracha;y<=cracha+22;y++)for(let x=cx-8;x<=cx+8;x++){let cc=[246,246,244];if(y<cracha+5)cc=[42,96,180];if(x>=cx-6&&x<=cx-1&&y>=cracha+8&&y<=cracha+14)cc=[150,120,100];if(x>=cx+1&&x<=cx+6&&(y===cracha+9||y===cracha+12))cc=[120,124,134];if(x===cx-8||x===cx+8||y===cracha+22)cc=[150,150,156];tt.set(x,y,cc)}
  }
  {const W=190,H=600,QY=352,PE=516,HEM=289,PELE=[170,116,82],CAM=[228,230,234],CAL=[58,60,70];
   const col={cx:89,y:142,d:7,r:20};
   const tro=tela(W,H),tt=T(tro);
   pescoco(tt,{x0:75,x1:103,y0:116,y1:142,pele:PELE});
   quadril(tt,{y0:280,y1:QY+8,xl:y=>Math.round(31+(y-280)*.03),xr:y=>Math.round(145-(y-280)*.03),cx:88,J:CAL,social:true});
   camisa(tt,{semManga:true,cor:CAM,col,hem:HEM,hemM:0,ombroE:[30,152],ombroD:[150,152],barriga:{y:268,d:7,r:52},
     mangaE:{in:[[45,186],[43,207]],hem:207},mangaD:{in:[[134,186],[136,207]],hem:207},
     P:[[67,133],[30,150],[22,166],[28,190],[37,212],[33,248],[30,HEM],[146,HEM],[148,248],[141,212],[152,190],[158,166],[150,150],[111,133]]});
   detalhesSocial(tt,{cx:89,cy:140,hem:HEM,xl:31,xr:145,cor:CAM,cracha:206});
   await salvar(tro,'jadson-tronco-trab');
   {const p=tela(W,H),t=T(p);braco(t,{x0:27,y0:207,x1:20,y1:327,wT:29,wE:25,wW:18,pele:PELE,lado:-1});manga(t,[32,170],[27,207],34,CAM,-1);await salvar(p,'jadson-braco-e-trab')}
   {const p=tela(W,H),t=T(p);braco(t,{x0:153,y0:207,x1:160,y1:327,wT:29,wE:25,wW:18,pele:esc(PELE,.96),lado:1});manga(t,[148,170],[153,207],34,CAM,1);await salvar(p,'jadson-braco-d-trab')}
   for(const [lado,cT,cK,cA,nome] of[[-1,60,64,55,'jadson-perna-e-trab'],[1,116,112,121,'jadson-perna-d-trab']]){
     const p=tela(W,H),t=T(p);perna(t,{cxT:cT,cxK:cK,cxA:cA,y0:QY-22,yk:QY+80,ya:PE,wT:58,wK:42,wC:44,wA:36,J:CAL,lado,social:true});sapatoSocial(t,cA,PE,34);await salvar(p,nome)}}
  {const W=215,H=640,QY=380,PE=548,HEM=352,MH=244,PELE=[146,96,66],CAM=[166,198,230],CAL=[42,50,74];
   const col={cx:108,y:186,d:8,r:24};
   const tro=tela(W,H),tt=T(tro);
   pescoco(tt,{x0:92,x1:124,y0:152,y1:190,pele:PELE});
   quadril(tt,{y0:HEM-8,y1:QY+8,xl:()=>47,xr:()=>169,cx:108,J:CAL,social:true});
   camisa(tt,{semManga:true,cor:CAM,col,hem:HEM,hemM:0,ombroE:[34,183],ombroD:[182,181],
     mangaE:{in:[[54,222],[51,MH]],hem:MH},mangaD:{in:[[162,222],[165,MH]],hem:MH},
     P:[[82,173],[34,181],[24,198],[32,224],[47,250],[45,300],[46,HEM],[170,HEM],[171,300],[169,250],[184,224],[192,198],[182,180],[134,173]]});
   detalhesSocial(tt,{cx:108,cy:184,hem:HEM,xl:47,xr:169,cor:CAM,cracha:262});
   await salvar(tro,'ricardo-tronco-trab');
   const MG={E:[[36,200],[31,MH]],D:[[180,200],[185,MH]],w:40,cor:CAM};
   {const p=tela(W,H),t=T(p);braco(t,{x0:31,y0:MH,x1:23,y1:MH+132,wT:33,wE:27,wW:20,pele:PELE,lado:-1});manga(t,MG.E[0],MG.E[1],MG.w,MG.cor,-1);await salvar(p,'ricardo-braco-e-trab')}
   {const p=tela(W,H),t=T(p);braco(t,{x0:185,y0:MH,x1:193,y1:MH+132,wT:33,wE:27,wW:20,pele:esc(PELE,.96),lado:1});manga(t,MG.D[0],MG.D[1],MG.w,MG.cor,1);await salvar(p,'ricardo-braco-d-trab')}
   for(const [lado,cT,cK,cA,nome] of[[-1,78,82,72,'ricardo-perna-e-trab'],[1,138,134,145,'ricardo-perna-d-trab']]){
     const p=tela(W,H),t=T(p);perna(t,{cxT:cT,cxK:cK,cxA:cA,y0:QY-22,yk:QY+82,ya:PE,wT:62,wK:45,wC:47,wA:38,J:CAL,lado,social:true});sapatoSocial(t,cA,PE,36);await salvar(p,nome)}
   {const p=tela(W,H),t=T(p);joelhos(t,QY,[{cx:78,w:60,lado:-1},{cx:138,w:60,lado:1}],CAL,QY+78,[24,24,28]);await salvar(p,'ricardo-joelhos-trab')}
   {const p=tela(W,H),t=T(p);bracosLivros(t,{ombE:[31,MH+4],ombD:[185,MH+4],cotE:[40,MH+58],cotD:[176,MH+58],liv:[104,MH+22],pele:PELE,mg:MG});await salvar(p,'ricardo-livros-trab')}}
  fs.writeFileSync(path.join(A,'corpos.json'),JSON.stringify(info));console.log(JSON.stringify(info));
})();
