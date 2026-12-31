// Chhota WebGL2 engine: geometry builder, skinning, shadow map, materials, particles
'use strict';
const MT={matte:0,cloth:1,scale:2,metal:3,gloss:4,glow:5,fur:6,road:7,win:8,denim:9,water:10,sign:11,torn:12,tornd:13,glit:14,strip:15,flor:16,leath:17,pave:18,grass:19,sand:20};
const TAU=Math.PI*2, clamp=(x,a,b)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const lin=(()=>{const m=new Map();return h=>{let c=m.get(h);if(!c){c=[(h>>16)&255,(h>>8)&255,h&255].map(v=>Math.pow(v/255,2.2));m.set(h,c)}return c}})();
const hexMix=(a,b,t)=>{const f=s=>Math.round(mix((a>>s)&255,(b>>s)&255,t))<<s;return f(16)|f(8)|f(0)};
function rng(s){s=s>>>0||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const M4={
 id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
 mul(a,b,o=new Float32Array(16)){for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
 // T * Ry * Rx * Rz * S
 trs(p,r=[0,0,0],s=1,o=new Float32Array(16)){const[cx,sx,cy,sy,cz,sz]=[Math.cos(r[0]),Math.sin(r[0]),Math.cos(r[1]),Math.sin(r[1]),Math.cos(r[2]),Math.sin(r[2])];
  const S=typeof s==='number'?[s,s,s]:s;
  o[0]=(cy*cz+sy*sx*sz)*S[0];o[1]=cx*sz*S[0];o[2]=(-sy*cz+cy*sx*sz)*S[0];o[3]=0;
  o[4]=(-cy*sz+sy*sx*cz)*S[1];o[5]=cx*cz*S[1];o[6]=(sy*sz+cy*sx*cz)*S[1];o[7]=0;
  o[8]=sy*cx*S[2];o[9]=-sx*S[2];o[10]=cy*cx*S[2];o[11]=0;o[12]=p[0];o[13]=p[1];o[14]=p[2];o[15]=1;return o},
 persp(f,a,n,fr){const t=1/Math.tan(f/2),o=new Float32Array(16);o[0]=t/a;o[5]=t;o[10]=(fr+n)/(n-fr);o[11]=-1;o[14]=2*fr*n/(n-fr);return o},
 ortho(w,h,n,f){const o=M4.id();o[0]=1/w;o[5]=1/h;o[10]=-2/(f-n);o[14]=-(f+n)/(f-n);return o},
 look(e,t,u=[0,1,0]){let z=nrm([e[0]-t[0],e[1]-t[1],e[2]-t[2]]),x=nrm(crs(u,z)),y=crs(z,x);
  return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])},
 pt(m,p){return[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14],m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15]]}
};
const crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nrm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};

/* ---------- geometry ---------- */
class Geo{
 constructor(){this.d=[];this.i=[];this.n=0;this.T=null;this.b=0}
 at(x,y,z,s,ry,fn){const o=this.T;let m=M4.trs([x,y,z],[0,ry||0,0],s||1);if(o)m=M4.mul(o,m);this.T=m;fn(this);this.T=o;return this}
 v(p,n,c,u,mat,b1,b2,w,fl){if(this.T){const m=this.T;p=M4.pt(m,p);n=nrm([m[0]*n[0]+m[4]*n[1]+m[8]*n[2],m[1]*n[0]+m[5]*n[1]+m[9]*n[2],m[2]*n[0]+m[6]*n[1]+m[10]*n[2]])}
  c=typeof c==='number'?lin(c):c;this.d.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],u[0],u[1],mat,b1,b2,w,fl||0);return this.n++}
 grid(nr,nc,f){const s=this.n;for(let i=0;i<nr;i++)for(let j=0;j<nc;j++)f(i,j);for(let i=0;i<nr-1;i++)for(let j=0;j<nc-1;j++){const a=s+i*nc+j;this.i.push(a,a+1,a+nc,a+1,a+nc+1,a+nc)}}
 // ring: [x,y,z,ra,rb,b1,b2,w,flutter]
 loft(R,o){const{m=16,c,mat=0,ax='y',us=[1,1],a0=0,a1=TAU,fl=0,sq=0}=o,full=Math.abs(a1-a0-TAU)<1e-3,P=[];
  for(const r of R){const row=[];for(let j=0;j<=m;j++){const a=a0+(a1-a0)*j/m;let ca=Math.cos(a),sa=Math.sin(a);if(sq){const k=Math.pow(Math.pow(Math.abs(ca),2+sq)+Math.pow(Math.abs(sa),2+sq),-1/(2+sq));ca*=k;sa*=k}
   const u=ca*r[3],w=sa*r[4];row.push(ax==='y'?[r[0]+u,r[1],r[2]+w]:ax==='z'?[r[0]+u,r[1]+w,r[2]]:[r[0],r[1]+u,r[2]+w])}P.push(row)}
  const N=R.length;
  this.grid(N,m+1,(i,j)=>{const jp=full?(j+1)%m:Math.min(j+1,m),jm=full?(j-1+m)%m:Math.max(j-1,0),jj=full?j%m:j;
   const A=P[i][jp],B=P[i][jm],C=P[Math.min(i+1,N-1)][jj],D=P[Math.max(i-1,0)][jj];
   let n=crs([A[0]-B[0],A[1]-B[1],A[2]-B[2]],[C[0]-D[0],C[1]-D[1],C[2]-D[2]]);
   const out=[P[i][jj][0]-R[i][0],P[i][jj][1]-R[i][1],P[i][jj][2]-R[i][2]];
   if(Math.hypot(...n)<1e-9)n=ax==='y'?[0,i?1:-1,0]:ax==='z'?[0,0,i?1:-1]:[i?1:-1,0,0];else if(dot(n,out)<0)n=n.map(q=>-q);
   if((ax==='y'?R[N-1][1]<R[0][1]:ax==='z'?R[N-1][2]<R[0][2]:R[N-1][0]<R[0][0])&&R[i][3]<1e-3)n=n.map(q=>-q);
   const r=R[i],ang=a0+(a1-a0)*j/m;
   this.v(P[i][jj],nrm(n),typeof c==='function'?c(ang,i/(N-1),P[i][jj]):c,[j/m*us[0],i/(N-1)*us[1]],typeof mat==='function'?mat(ang,i/(N-1)):mat,r[5]??this.b,r[6]??r[5]??this.b,r[7]||0,r[8]??(typeof fl==='function'?fl(i/(N-1)):fl))});return this}
 rot(r){return r?M4.trs([0,0,0],r):null}
 ell(p,r,c,mat=0,o={}){const{b=this.b,rot,seg=12,half,us=[8,8],b2,wf}=o,R=this.rot(rot);if(typeof r==='number')r=[r,r,r];
  this.grid((seg*.7|0)+1,seg+1,(i,j)=>{const n=seg*.7|0,th=(half?Math.PI/2:Math.PI)*i/n,ph=TAU*j/seg;let u=[Math.sin(th)*Math.cos(ph),Math.cos(th),Math.sin(th)*Math.sin(ph)],q=[u[0]*r[0],u[1]*r[1],u[2]*r[2]],N=nrm([u[0]/r[0],u[1]/r[1],u[2]/r[2]]);
   if(R){q=M4.pt(R,q);N=M4.pt(R,N)}const P=[p[0]+q[0],p[1]+q[1],p[2]+q[2]];this.v(P,N,typeof c==='function'?c(P,u):c,[j/seg*us[0],i/n*us[1]],mat,b,b2??b,wf?wf(P):0,0)});return this}
 rbox(p,s,rd,c,mat=0,o={}){const{b=this.b,rot}=o,R=this.rot(rot),h=s.map(v=>v/2),k=4;rd=Math.min(rd,...h);
  for(let f=0;f<6;f++){const a=f>>1,sg=f&1?1:-1,u=(a+1)%3,w=(a+2)%3;this.grid(k+1,k+1,(i,j)=>{const t=[0,.12,.5,.88,1];let q=[0,0,0];q[a]=sg*h[a];q[u]=(t[i]*2-1)*h[u];q[w]=(t[j]*2-1)*h[w];
   const l=t[i],e=t[j];q[u]=l===.12?-h[u]+rd:l===.88?h[u]-rd:q[u];q[w]=e===.12?-h[w]+rd:e===.88?h[w]-rd:q[w];
   const cc=q.map((v,x)=>clamp(v,-h[x]+rd,h[x]-rd));let d=[q[0]-cc[0],q[1]-cc[1],q[2]-cc[2]],N=nrm(d);if(!rd){N=[0,0,0];N[a]=sg}q=[cc[0]+N[0]*rd,cc[1]+N[1]*rd,cc[2]+N[2]*rd];
   if(R){q=M4.pt(R,q);N=M4.pt(R,N)}const P=[p[0]+q[0],p[1]+q[1],p[2]+q[2]];this.v(P,N,typeof c==='function'?c(P):c,[l,e],mat,b,b,0,0)})}return this}
 box(p,s,c,mat=0,o={}){const{b=this.b,rot}=o,R=this.rot(rot);for(let f=0;f<6;f++){const a=f>>1,sg=f&1?1:-1,u=(a+1)%3,w=(a+2)%3;this.grid(2,2,(i,j)=>{let q=[0,0,0],N=[0,0,0];N[a]=sg;q[a]=sg*s[a]/2;q[u]=(i-.5)*s[u];q[w]=(j-.5)*s[w];if(R){q=M4.pt(R,q);N=M4.pt(R,N)}this.v([p[0]+q[0],p[1]+q[1],p[2]+q[2]],N,c,[i,j],mat,b,b,0,0)})}return this}
 cyl(p,r0,r1,h,c,mat=0,o={}){const{b=this.b,rot,seg=12}=o,R=this.rot(rot);const prof=[[0,0,-1],[r0,0,-1],[r0,0,0],[r1,h,0],[r1,h,1],[0,h,1]];
  this.grid(6,seg+1,(i,j)=>{const a=TAU*j/seg,[r,y,k]=prof[i];let q=[Math.cos(a)*r,y,Math.sin(a)*r],N=k?[0,k,0]:nrm([Math.cos(a),(r0-r1)/(h||1),Math.sin(a)]);if(R){q=M4.pt(R,q);N=M4.pt(R,N)}this.v([p[0]+q[0],p[1]+q[1],p[2]+q[2]],N,c,[j/seg,i/5],mat,b,b,0,0)});return this}
 tube(pts,r,c,mat=0,o={}){const{b=this.b,seg=8,bf}=o,N=pts.length;let up=[0,1,0];
  const fr=pts.map((p,i)=>{const a=pts[Math.max(i-1,0)],q=pts[Math.min(i+1,N-1)],t=nrm([q[0]-a[0],q[1]-a[1],q[2]-a[2]]);if(Math.abs(dot(t,up))>.95)up=[0,0,1];const x=nrm(crs(up,t)),y=crs(t,x);up=y;return[x,y]});
  this.grid(N,seg+1,(i,j)=>{const a=TAU*j/seg,[x,y]=fr[i],n=[0,1,2].map(k=>x[k]*Math.cos(a)+y[k]*Math.sin(a)),R=typeof r==='function'?r(i/(N-1)):r,bb=bf?bf(i/(N-1),pts[i]):[b,b,0];this.v([pts[i][0]+n[0]*R,pts[i][1]+n[1]*R,pts[i][2]+n[2]*R],n,typeof c==='function'?c(i/(N-1)):c,[j/seg,i/(N-1)],mat,bb[0],bb[1],bb[2],0)});return this}
 tor(p,R,r,c,mat=0,o={}){const{rot,seg=16,arc=TAU,a0=0,sx=1,sy=1}=o,Q=this.rot(rot),pts=[];for(let i=0;i<=seg;i++){const a=a0+arc*i/seg;let q=[Math.cos(a)*R*sx,Math.sin(a)*R*sy,0];if(Q)q=M4.pt(Q,q);pts.push([p[0]+q[0],p[1]+q[1],p[2]+q[2]])}return this.tube(pts,r,c,mat,{...o,seg:o.ts||6})}
 sign(p,w,h,u,ry=0){const R=this.rot([0,ry,0]);this.grid(2,2,(i,j)=>{const q=M4.pt(R,[(j-.5)*w,(.5-i)*h,0]),N=M4.pt(R,[0,0,1]);this.v([p[0]+q[0],p[1]+q[1],p[2]+q[2]],N,0xffffff,[mix(u[0],u[2],j),mix(u[1],u[3],i)],MT.sign,0,0,0,0)});return this}
 bbox(){const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let i=0;i<this.d.length;i+=16)for(let k=0;k<3;k++){const v=this.d[i+k];if(v<a[k])a[k]=v;if(v>b[k])b[k]=v}return[a,b]}
}

/* ---------- renderer ---------- */
const VS=`#version 300 es
precision highp float;
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in vec2 aU;layout(location=4)in float aM;layout(location=5)in vec4 aB;
uniform mat4 uVP,uModel,uLVP;uniform mat4 uBones[34];uniform bool uSkin;uniform float uTime,uFlut;uniform vec3 uCam;uniform vec2 uBend;
out vec3 vN,vC,vW,vP,vBN;out vec2 vU;flat out float vM;out vec4 vL;
void main(){vec3 p=aP;if(aB.w>0.)p+=aN*sin(uTime*11.+p.y*13.+p.x*9.)*aB.w*uFlut*.03+vec3(0,0,-1)*aB.w*uFlut*.05*(1.+.6*sin(uTime*8.+p.x*7.));
 mat4 m=uModel;if(uSkin)m=uModel*(uBones[int(aB.x)]*(1.-aB.z)+uBones[int(aB.y)]*aB.z);
 vec4 w=m*vec4(p,1);vN=mat3(m)*aN;vW=w.xyz;vP=aP;vBN=aN;vC=aC;vU=aU;vM=aM;vL=uLVP*w;
 float d=max(0.,uCam.z-w.z);w.y-=d*d*uBend.y;w.x+=d*d*uBend.x;gl_Position=uVP*w;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vN,vC,vW,vP,vBN;in vec2 vU;flat in float vM;in vec4 vL;out vec4 o;
uniform vec3 uCam,uSun,uSunC,uSkyC,uGndC,uFogC,uTint,uRoadA,uRoadB,uGlowC;uniform float uTime,uFog,uNight,uGlow,uAlpha,uGold,uWet;uniform int uRoad;uniform sampler2DShadow uSh;uniform sampler2D uTex;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
void main(){int m=int(vM+.5);vec3 N=normalize(vN),V=normalize(uCam-vW),gn=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(gn,V)<0.)gn=-gn;if(dot(N,gn)<0.)N=-N;
 vec3 a=vC*uTint;float sp=.08,gl=14.,rim=.22,me=0.;vec3 em=vec3(0);float al=1.,H0=0.;
 if(m==1||m==12||m==15||m==16){vec2 q=vP.xy*240.;float wv=.93+.07*sin(q.x)*sin(q.y)+.05*(ns(vP.xy*9.+vP.z*5.)-.5);a*=wv;sp=.05;rim=.3;H0=.016*ns(vec2(vP.x*9.+vP.y*4.,vP.y*7.-vP.x*3.)+vP.z*4.)+.007*ns(vP.xy*vec2(22.,15.)+vP.z*9.);a*=.9+7.*H0*.9;
  if(m==12){float t=ns(vP.xy*13.+vP.zz*7.)*.65+ns(vP.xy*31.+3.)*.35;if(t>.735)discard;a*=t>.67?.42:1.;a*=.82+.3*ns(vP.xy*6.+9.);}
  if(m==15){a=mix(a,vec3(.93),smoothstep(.55,.6,fract(vP.y*17.)));}
  if(m==16){vec2 c=fract(vec2(vU.x,vU.y))-.5;float r=length(c),k=atan(c.y,c.x);float f=smoothstep(.02,-.02,r-.2-.09*cos(k*6.));a=mix(a,vec3(.95,.62,.12),f);sp+=f*.5;a=mix(a,vec3(.8,.05,.15),smoothstep(.09,.06,r));}}
 else if(m==9||m==13){vec2 q=vP.xy*vec2(260,260);a*=.86+.14*sin(q.x+q.y)+.18*(ns(vP.xy*11.)-.5);a+=.05*smoothstep(.55,.8,ns(vP.xy*7.+vP.z*3.));H0=.02*ns(vec2(vP.x*7.,vP.y*13.)+vP.z*5.)+.007*ns(vP.xy*31.);a*=.84+9.*H0;if(m==13){float t=ns(vP.xy*vec2(9,15)+vP.zz*6.);if(t>.79)discard;if(t>.71)a=mix(a,vec3(.75,.78,.82),.8);}sp=.04;}
 else if(m==2){vec2 q=vU;q.x+=.5*mod(floor(q.y),2.);vec2 c=fract(q)-.5;float r=length(c*vec2(1.,.85));a*=mix(1.12,.7,smoothstep(.2,.55,r));H0=.005*(1.-smoothstep(.1,.6,r));sp=.5;gl=30.;rim=.35;}
 else if(m==3){me=1.;sp=1.2;gl=48.;}
 else if(m==4){sp=.75;gl=70.;rim=.3;}
 else if(m==17){a*=.9+.2*ns(vP.xy*60.);H0=.012*ns(vec2(vP.x*8.,vP.y*12.)+vP.z*5.)+.0012*ns(vP.xy*90.);sp=.7;gl=26.;rim=.35;}
 else if(m==14){float s=h1(floor(vP.xy*95.)+floor(vP.z*50.));sp=.6;float tw=pow(max(0.,sin(s*40.+uTime*3.+dot(V,vec3(9)))),14.);em+=a*tw*1.6+tw*.25;}
 else if(m==6){float s=ns(vec2(vU.x*70.,vU.y*7.));a*=.68+.55*s;H0=.006*s;sp=.16;rim=.5;}
 else if(m==5){em=a*(1.+uNight*1.1);a*=.3;}
 else if(m==11){vec4 t=texture(uTex,vU);if(t.a<.4)discard;a=pow(t.rgb,vec3(2.2));em=a*(.45+uNight*.5);rim=0.;}
 else if(m==18){vec2 g=vW.xz/vec2(.62,.62);float n=ns(vW.xz*7.);vec2 f=fract(g);float ed=min(min(f.x,1.-f.x),min(f.y,1.-f.y));a*=.8+.22*h1(floor(g))+.12*(n-.5);a*=mix(.62,1.,smoothstep(.0,.06,ed));H0=.012*smoothstep(0.,.06,ed)+.004*n;sp=.12;rim=0.;}
 else if(m==19){float n=ns(vW.xz*3.),b=ns(vW.xz*vec2(38.,26.));a*=.62+.5*b+.25*n;a=mix(a,vec3(.45,.55,.12),.25*smoothstep(.55,.8,ns(vW.xz*.6)));H0=.02*b;rim=0.;}
 else if(m==20){float n=ns(vW.xz*vec2(2.,9.)+ns(vW.xz)*3.),b=ns(vW.xz*60.);a*=.86+.14*n+.1*b;H0=.02*n+.004*b;rim=0.;}
 else if(m==10){float w1=ns(vW.xz*.7+uTime*.5),w2=ns(vW.xz*1.7-uTime*.6);a=mix(a,vec3(.75,.95,1.),smoothstep(.62,.8,w1*w2*1.7)*.6);N=normalize(N+vec3(w1-.5,0,w2-.5)*.5);sp=.9;gl=60.;}
 else if(m==8){vec2 q=abs(vBN.x)>.5?vP.zy:vP.xy;if(abs(vBN.y)<.5){vec2 g=q/vec2(1.15,1.5),c=fract(g);float id=h1(floor(g)+floor(vC.rg*40.));float w=step(.14,c.x)*step(c.x,.86)*step(.2,c.y)*step(c.y,.84);
   vec3 rf=mix(uSkyC*.55,uSkyC*1.35,smoothstep(0.,1.,c.y*.6+id*.5));vec3 gs=mix(a*.35,rf,.62);a=mix(a,gs,w*(1.-uNight*.75));em+=w*step(.45,id)*uNight*mix(vec3(1.,.72,.35),vec3(.4,.8,1.),step(.78,id))*.95;sp=w*.6;gl=40.;}}
 else if(m==7){vec2 p=vW.xz;float ax=abs(p.x);float n=ns(p*3.)*.5+ns(p*24.)*.5;a=mix(uRoadA,uRoadA*1.35,n);float ln=0.;H0=.006*n;
  if(uRoad==1||uRoad==5){vec2 g=p/(uRoad==1?1.15:.55);if(uRoad==5)g.x+=.5*mod(floor(g.y),2.);vec2 c=fract(g);float e=min(min(c.x,1.-c.x),min(c.y,1.-c.y));a=mix(uRoadA,uRoadB,uRoad==1?mod(floor(g.x)+floor(g.y),2.)*.5:h1(floor(g))*.6);a*=.9+.2*n;a*=mix(.65,1.,smoothstep(.0,.05,e));if(uRoad==1){sp=.5;gl=50.;}}
  if(uRoad==2){a=mix(uRoadA,uRoadA*1.25,ns(p*40.));float b=smoothstep(.04,.02,abs(ax-2.1))+smoothstep(.02,.01,abs(ax-1.98));a=mix(a,uRoadB,clamp(b,0.,1.));}
  if(uRoad==3){float b=fract(p.y/.6);a=mix(uRoadA,uRoadB,h1(vec2(floor(p.y/.6),1.))*.7);a*=.85+.3*ns(p*vec2(3.,30.));a*=mix(.5,1.,smoothstep(0.,.06,b));}
  if(uRoad==4){a=uRoadA;sp=1.;gl=60.;float s=step(.5,fract(p.y/2.4));em+=uRoadB*smoothstep(.06,.03,abs(ax-2.15))*(.4+.9*step(.5,fract(p.y/3.+uTime*1.4)));}
  ln=smoothstep(.075,.055,ax)*step(.45,fract(p.y/3.2));if(uRoad==0){ln=max(ln,smoothstep(.06,.04,abs(ax-2.2)));a=mix(a,uRoadB,ln*.92);}else{a=mix(a,mix(vec3(1.),uRoadB,.3),ln*.85);}
  if(uRoad==0){float st=smoothstep(.62,.8,ns(p*.55+7.));a*=1.-.22*st;float ck=abs(ns(p*1.3+3.)-.5);a*=mix(.62,1.,smoothstep(.0,.018,ck+.02*step(ns(p*.4),.52)));vec2 mh=vec2(p.x-.55,mod(p.y,23.)-11.);float mr=length(mh);if(mr<.4){a=vec3(.075)*(.7+.6*step(.5,fract(mh.x*9.))*step(.5,fract(mh.y*9.)));a+=.09*smoothstep(.05,.0,abs(mr-.36));sp=.5;}a*=1.-.16*exp(-pow((ax-.75)*3.4,2.));}
  if(uWet>0.){float pd=smoothstep(.45,.62,ns(p*.5));sp+=uWet*(.5+pd*1.3);gl=mix(40.,120.,pd);a*=1.-uWet*(.3+.25*pd);a=mix(a,uSkyC*.5,uWet*pd*.35);H0*=1.-pd;}
  rim=0.;}
 {float fd=1.-smoothstep(9.,26.,length(uCam-vW));vec3 px=dFdx(vW),py=dFdy(vW);float hx=dFdx(H0)*fd,hy=dFdy(H0)*fd;vec3 r1=cross(py,N),r2=cross(N,px);float dt=dot(px,r1);if(H0>0.&&fd>0.)N=normalize(abs(dt)*N-sign(dt)*(hx*r1+hy*r2)*.9);}
 if(uGold>0.&&m!=11){a=mix(a,vec3(1.,.66,.12),uGold);me=max(me,uGold*.8);}
 vec3 L=vL.xyz/vL.w*.5+.5;float sh=1.;if(L.x>0.&&L.x<1.&&L.y>0.&&L.y<1.&&L.z<1.){sh=0.;float b=.0016+.003*(1.-max(0.,dot(N,uSun)));float ra=h1(gl_FragCoord.xy*.37)*6.283;for(int i=0;i<6;i++){float k=ra+float(i)*2.4;vec2 of=vec2(cos(k),sin(k))*(.4+float(i)*.28);sh+=texture(uSh,vec3(L.xy+of*.00095,L.z-b));}sh/=6.;vec2 e=smoothstep(vec2(.5),vec2(.42),abs(L.xy-.5));sh=mix(1.,sh,e.x*e.y);}
 float nl=dot(N,uSun),df=clamp(nl*.85+.15,0.,1.)*sh;vec3 am=mix(uGndC,uSkyC,N.y*.5+.5);if(m!=7)am*=mix(.62,1.,smoothstep(-.1,1.15,vW.y));vec3 H=normalize(uSun+V);float s=pow(max(0.,dot(N,H)),gl)*sp*mix(.25,1.,sh);float fr=pow(1.-max(0.,dot(N,V)),3.);
 vec3 c=a*(am*.78+uSunC*df*1.12)+uSunC*s*mix(vec3(1),a*1.4,me)+uSkyC*fr*rim*(.35+a);
 if(me>0.){vec3 R=reflect(-V,N);float e=smoothstep(-.2,.6,R.y)*.75+.35*pow(max(0.,sin(R.x*5.+R.y*4.)),4.);c=mix(c,a*(e*1.5+.28)*(uSkyC*.5+.62)+uSunC*s*a,.75*me);}
 c+=em+uGlowC*uGlow*(.25+fr*1.5);
 float d=length(uCam-vW),f=1.-exp(-pow(d*uFog,2.2));c=mix(c,uFogC,clamp(f,0.,1.));
 c=mix(c,1.-exp(-c*1.25),.55);o=vec4(pow(c,vec3(1./2.2)),1.)*al*uAlpha;}`;
const SVS=VS.replace(/out vec3 vN[^\n]*\n/,'\n').replace(/vN=mat3.*?vL=uLVP\*w;/s,'').replace(/float d=max.*?gl_Position=uVP\*w;/s,'gl_Position=uLVP*w;');
const SKV=`#version 300 es
out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(v,.9999,1);}`;
const SKF=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform vec3 uT,uB,uS;uniform vec4 uSc;uniform float uTime,uNight,uCl,uHor,uAsp;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
void main(){float y=v.y-uHor;vec3 c=mix(uB,uT,smoothstep(0.,1.1,y));vec2 q=vec2(v.x*uAsp,y);
 float r=length(q-uSc.xy);c+=uS*(smoothstep(.066,.055,r)*uSc.z+exp(-r*3.2)*.45*uSc.w);
 if(y>0.){vec2 p=vec2(q.x/(y+.25)+uTime*.02,1.4/(y+.25));float f=ns(p*1.6)*.5+ns(p*3.4)*.3+ns(p*7.)*.2;c=mix(c,mix(vec3(1.),uB,.25)*(1.-uNight*.8),smoothstep(.5,.75,f)*uCl*smoothstep(.02,.25,y));
  float s=h1(floor(q*150.));c+=uNight*step(.992,s)*(.5+.5*sin(uTime*2.+s*900.))*smoothstep(.05,.4,y);}
 c=mix(c,1.-exp(-c*1.25),.55);o=vec4(pow(c,vec3(1./2.2)),1);}`;
const PV=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec2 u;layout(location=2)in vec4 c;uniform mat4 uVP;uniform vec3 uCam;uniform vec2 uBend;out vec2 v;out vec4 k;void main(){v=u;k=c;vec3 w=p;float d=max(0.,uCam.z-w.z);w.y-=d*d*uBend.y;w.x+=d*d*uBend.x;gl_Position=uVP*vec4(w,1);}`;
const PF=`#version 300 es
precision mediump float;in vec2 v;in vec4 k;out vec4 o;void main(){float a=k.a;if(a<0.){a=-a;vec2 q=abs(v);if(max(q.x,q.y)>1.)discard;o=vec4(k.rgb,1.)*a;}else{float r=length(v);float g=a*smoothstep(1.,0.,r);o=vec4(k.rgb*g,g*.25);}}`;

const QF=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uA,uB;uniform vec2 uD;uniform int uM;uniform float uK;
void main(){vec2 u=v*.5+.5;if(uM==0){vec3 c=vec3(0);for(int i=0;i<4;i++)c+=texture(uA,u+(vec2(i&1,i>>1)*2.-1.)*uD).rgb;c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(.8,1.05,l+.12*(l-min(c.r,min(c.g,c.b)))),1.);}
 else if(uM==1){vec3 c=texture(uA,u).rgb*.227;c+=(texture(uA,u+uD*1.385).rgb+texture(uA,u-uD*1.385).rgb)*.316;c+=(texture(uA,u+uD*3.231).rgb+texture(uA,u-uD*3.231).rgb)*.0702;o=vec4(c,1.);}
 else{vec3 c=texture(uA,u).rgb,n=(texture(uA,u+vec2(uD.x,0)).rgb+texture(uA,u-vec2(uD.x,0)).rgb+texture(uA,u+vec2(0,uD.y)).rgb+texture(uA,u-vec2(0,uD.y)).rgb)*.25;c+=(c-n)*.35;c=1.-(1.-clamp(c,0.,1.))*(1.-clamp(texture(uB,u).rgb*uK,0.,1.));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.14);c=mix(c,c*c*(3.-2.*c),.28);vec2 q=v*vec2(.8,.72);c*=1.-.3*smoothstep(.5,1.5,dot(q,q));o=vec4(c,1.);}}`;
class Renderer{
 constructor(cv){this.cv=cv;const gl=this.gl=cv.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'});if(!gl)throw Error('no webgl2');
  this.P=this.prog(VS,FS);this.S=this.prog(SVS,`#version 300 es
precision mediump float;void main(){}`);this.K=this.prog(SKV,SKF);this.D=this.prog(PV,PF);this.F=this.prog(SKV,QF);this.post=1;
  const s=this.ss=1536;this.sht=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.sht);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,s,s);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  this.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.sht,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  this.tex=gl.createTexture();this.vaoE=gl.createVertexArray();
  this.pv=gl.createVertexArray();this.pb=gl.createBuffer();gl.bindVertexArray(this.pv);gl.bindBuffer(gl.ARRAY_BUFFER,this.pb);this.pd=new Float32Array(700*6*9);gl.bufferData(gl.ARRAY_BUFFER,this.pd.byteLength,gl.DYNAMIC_DRAW);
  [[0,3,0],[1,2,12],[2,4,20]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,36,o)});gl.bindVertexArray(null);this.q=[]}
 prog(v,f){const gl=this.gl,p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name.replace('[0]','');u[n]=gl.getUniformLocation(p,n)}return{p,u}}
 texture(cv){const gl=this.gl;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}
 mesh(g){const gl=this.gl,v=gl.createVertexArray(),b=gl.createBuffer(),x=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.d),gl.STATIC_DRAW);
  [[0,3,0],[1,3,3],[2,3,6],[3,2,9],[4,1,11],[5,4,12]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,64,o*4)});
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,x);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(g.i),gl.STATIC_DRAW);gl.bindVertexArray(null);return{v,b,x,n:g.i.length,bb:g.bbox()}}
 free(m){const gl=this.gl;gl.deleteVertexArray(m.v);gl.deleteBuffer(m.b);gl.deleteBuffer(m.x)}
 draw(m,M,o){this.q.push([m,M,o||0])}
 rt(w,h){const gl=this.gl;if(this.rw===w&&this.rh===h)return;this.rw=w;this.rh=h;(this.del||[]).forEach(f=>f());this.del=[];const T=(w,h)=>{const t=gl.createTexture(),f=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);this.del.push(()=>{gl.deleteTexture(t);gl.deleteFramebuffer(f)});return{t,f,w,h}};
  this.tA=T(w,h);const q=[w>>2||1,h>>2||1];this.tB=T(...q);this.tC=T(...q);const f=this.ms=gl.createFramebuffer(),c=gl.createRenderbuffer(),d=gl.createRenderbuffer(),n=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.bindRenderbuffer(gl.RENDERBUFFER,c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.RGBA8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)this.post=0;this.del.push(()=>{gl.deleteFramebuffer(f);gl.deleteRenderbuffer(c);gl.deleteRenderbuffer(d)})}
 finish(W,H,E){const gl=this.gl,u=this.F.u;gl.bindFramebuffer(gl.READ_FRAMEBUFFER,this.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,this.tA.f);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(this.F.p);gl.bindVertexArray(this.vaoE);gl.uniform1i(u.uA,2);gl.uniform1i(u.uB,3);
  const go=(m,src,dst,dx,dy)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst?dst.f:null);gl.viewport(0,0,dst?dst.w:W,dst?dst.h:H);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,m===2?this.tB.t:null);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.uniform1i(u.uM,m);gl.uniform2f(u.uD,dx,dy);gl.drawArrays(gl.TRIANGLES,0,3)};
  const b=this.tB;gl.uniform1f(u.uK,.5+E.night*.45);go(0,this.tA,b,1/W,1/H);for(const k of[1,2.2]){go(1,b,this.tC,k/b.w,0);go(1,this.tC,b,0,k/b.h)}go(2,this.tA,null,1/W,1/H);gl.bindTexture(gl.TEXTURE_2D,null);gl.enable(gl.DEPTH_TEST);gl.activeTexture(gl.TEXTURE0)}
 size(dpr){const w=Math.round(innerWidth*dpr),h=Math.round(innerHeight*dpr);if(this.cv.width!==w||this.cv.height!==h){this.cv.width=w;this.cv.height=h}}
 // cam:{eye,at,fov,off}, E: environment
 render(cam,E,t,parts,vp){const gl=this.gl,W=vp?vp[2]:this.cv.width,H=vp?vp[3]:this.cv.height,asp=W/H;
  const V=M4.look(cam.eye,cam.at),P=M4.persp(cam.fov,asp,.1,260);P[9]=-(cam.off||0);P[8]=-(cam.offx||0);const VP=this.vp=M4.mul(P,V);
  const f=cam.focus||cam.at,sz=cam.sh||13,sun=nrm(E.sun),L=M4.mul(M4.ortho(sz,sz,1,70),M4.look([f[0]+sun[0]*32,f[1]+sun[1]*32,f[2]+sun[2]*32],f,[0,.2,-1]));
  const bend=cam.bend||[0,0];
  gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.CULL_FACE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.viewport(0,0,this.ss,this.ss);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(this.S.p);let u=this.S.u;
  const flut=E.flut??.3;gl.uniformMatrix4fv(u.uLVP,false,L);gl.uniform1f(u.uTime,t);gl.uniform1f(u.uFlut,flut);
  for(const[m,M,o]of this.q)if(!o.nocast&&!o.add){gl.uniformMatrix4fv(u.uModel,false,M);gl.uniform1i(u.uSkin,o.skin?1:0);if(o.skin)gl.uniformMatrix4fv(u.uBones,false,o.skin);gl.bindVertexArray(m.v);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)}
  const po=!vp&&this.post;if(po)this.rt(W,H);gl.bindFramebuffer(gl.FRAMEBUFFER,po&&this.post?this.ms:null);gl.viewport(vp?vp[0]:0,vp?vp[1]:0,W,H);if(vp){gl.enable(gl.SCISSOR_TEST);gl.scissor(...vp)}gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  if(!vp){gl.useProgram(this.K.p);u=this.K.u;gl.depthMask(false);gl.uniform3fv(u.uT,E.top);gl.uniform3fv(u.uB,E.bot);gl.uniform3fv(u.uS,E.sunC);gl.uniform4fv(u.uSc,E.disc);gl.uniform1f(u.uTime,t);gl.uniform1f(u.uNight,E.night);gl.uniform1f(u.uCl,E.cloud);gl.uniform1f(u.uAsp,asp);
   const pit=Math.atan2(cam.at[1]-cam.eye[1],Math.hypot(cam.at[0]-cam.eye[0],cam.at[2]-cam.eye[2]));gl.uniform1f(u.uHor,-Math.tan(pit)/Math.tan(cam.fov/2)+(cam.off||0)-.06);gl.bindVertexArray(this.vaoE);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true)}
  gl.useProgram(this.P.p);u=this.P.u;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.sht);gl.uniform1i(u.uSh,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.tex);gl.uniform1i(u.uTex,1);
  gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniformMatrix4fv(u.uLVP,false,L);gl.uniform3fv(u.uCam,cam.eye);gl.uniform3fv(u.uSun,sun);gl.uniform3fv(u.uSunC,E.sunC);gl.uniform3fv(u.uSkyC,E.amb);gl.uniform3fv(u.uGndC,E.gnd);gl.uniform3fv(u.uFogC,E.fogC);gl.uniform1f(u.uFog,vp?.0001:E.fog);gl.uniform1f(u.uTime,t);gl.uniform1f(u.uFlut,flut);gl.uniform1f(u.uNight,E.night);gl.uniform1f(u.uWet,E.wet||0);gl.uniform1i(u.uRoad,E.road);gl.uniform3fv(u.uRoadA,E.rA);gl.uniform3fv(u.uRoadB,E.rB);gl.uniform2fv(u.uBend,bend);
  const one=[1,1,1];for(const pass of[0,1]){if(pass){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false)}
   for(const[m,M,o]of this.q)if(!!o.add===!!pass){gl.uniformMatrix4fv(u.uModel,false,M);gl.uniform1i(u.uSkin,o.skin?1:0);if(o.skin)gl.uniformMatrix4fv(u.uBones,false,o.skin);gl.uniform3fv(u.uTint,o.tint||one);gl.uniform1f(u.uGlow,o.glow||0);gl.uniform3fv(u.uGlowC,o.glowC||one);gl.uniform1f(u.uAlpha,o.alpha??1);gl.uniform1f(u.uGold,o.gold||0);gl.bindVertexArray(m.v);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)}}
  if(parts&&parts.length){const d=this.pd,X=[V[0],V[4],V[8]],Y=[V[1],V[5],V[9]];let k=0;for(const p of parts.slice(0,700)){const cs=Math.cos(p.a||0),sn=Math.sin(p.a||0),fx=p.sq?Math.cos(p.f||0):1;for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){const e=(a*cs*fx-b*sn)*p.s,g=(a*sn*fx+b*cs)*p.s*(p.st||1);d[k++]=p.p[0]+X[0]*e+Y[0]*g;d[k++]=p.p[1]+X[1]*e+Y[1]*g;d[k++]=p.p[2]+X[2]*e+Y[2]*g;d[k++]=a;d[k++]=b;d[k++]=p.c[0];d[k++]=p.c[1];d[k++]=p.c[2];d[k++]=(p.sq?-1:1)*(p.al??1)}}
   gl.useProgram(this.D.p);gl.uniformMatrix4fv(this.D.u.uVP,false,VP);gl.uniform3fv(this.D.u.uCam,cam.eye);gl.uniform2fv(this.D.u.uBend,bend);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindVertexArray(this.pv);gl.bindBuffer(gl.ARRAY_BUFFER,this.pb);gl.bufferSubData(gl.ARRAY_BUFFER,0,d.subarray(0,k));gl.drawArrays(gl.TRIANGLES,0,k/9)}
  gl.depthMask(true);gl.disable(gl.BLEND);if(vp)gl.disable(gl.SCISSOR_TEST);if(po&&this.post)this.finish(W,H,E);gl.bindVertexArray(null);this.q.length=0}
 project(p){const q=M4.pt(this.vp,p);return[(q[0]/q[3]*.5+.5)*innerWidth,(.5-q[1]/q[3]*.5)*innerHeight,q[3]]}
}
