export const vertexShader = `attribute vec2 p;uniform vec4 V;void main(){gl_Position=vec4(V.xy+p*V.zw,0,1);}`;

/**
 * One analytic sphere drawn on a small quad. Materials: 0 red lacquer, 1 chalk, 2 steel, 3 black lacquer, 4 light.
 * C centre and R radius in device pixels, G page colour, W the word beside the ball (so it appears in the reflection).
 * FILM adds what only the intro needs: height above the floor, light levels, a light moving behind the ball, finer gold dust, and the edge where the floor ends.
 */
export const fragmentShader = `
precision highp float;
uniform vec2 C;uniform float R,Mx,Sh,Tx;uniform int A,B;uniform vec3 G,Ik;uniform mat3 Q;uniform vec2 L;uniform vec4 TR;uniform sampler2D W;
#ifdef FILM
uniform float Fl,Am,Lt,Rm,Ra,Gr,Ed;
#else
#define Fl 0.
#define Am 1.
#define Lt 1.
#define Rm 0.
#define Ra 0.
#define Gr 0.
#define Ed 99.
#endif
float h1(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float bx(vec2 p,vec2 h,float e){vec2 s=smoothstep(h+e,h-e,abs(p));return s.x*s.y;}
vec4 env(vec3 d,vec3 p,float b,vec3 g){
  float up=smoothstep(-.06-b,.1+b,d.y);
  vec3 fl=g*mix(.22,.92,smoothstep(0.,-.95,d.y)),wl=g*mix(.5,1.08,smoothstep(0.,.9,d.y));
  vec3 c=mix(fl,wl,up);float s=0.;
  if(d.y>.02)s+=bx(d.xz/d.y-vec2(-.62+L.x*.35,.5+L.y*.3),vec2(.62,.44),.05+b);
  if(d.x>.04)s+=.75*bx(d.yz/d.x-vec2(.35,.3),vec2(.95,.13),.04+b);
  if(d.x<-.04)s+=.3*bx(d.yz/-d.x-vec2(.1,-.1),vec2(.6,.07),.04+b);
  if(Tx>.01&&d.z<-.01){vec2 q=p.xy-d.xy*p.z/d.z;vec2 u=(q-TR.xy)/(TR.zw-TR.xy);
    if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)c=mix(c,Ik,texture2D(W,u).a*Tx*.92);}
  return vec4(c,s*Lt);}
float dust(vec3 q,float n,float k,float z){vec3 g=q*n,i=floor(g);float a=h1(i),s=length(fract(g)-.5-.3*(vec3(h1(i+7.),h1(i+3.),h1(i+5.))-.5));return step(k,a)*smoothstep(z,z*.6,s);}
vec3 surface(int m,vec3 n,vec3 q){
  vec3 r=vec3(2.*n.z*n.x,2.*n.z*n.y,2.*n.z*n.z-1.);
  float F=.045+.955*pow(1.-n.z,4.6),l=max(dot(n,normalize(vec3(-.45+L.x*.3,.8,.55))),0.);
  if(m==0||m==3){vec3 b=m==0?vec3(.66,.0,.035):vec3(.016,.012,.014);
    vec4 e=env(r,n,.015+.12*Gr,G);vec3 c=b*(.2+.95*l)+b*.14*smoothstep(-1.,.2,n.y);
    if(m==0){float f=dust(q,11.,.8,.17)*(1.-Gr);if(Gr>.001)f=max(f,Gr*max(.8*dust(q,46.,.72,.2),.6*dust(q,120.,.8,.26)));c=mix(c,vec3(1.,.74,.36)*(.3+1.*l),f*.85);}
    c*=Am;return c*(1.-F)+e.rgb*F*(m==3?1.25:1.)+vec3(1.,.985,.97)*e.a*mix(.62,1.,F);}
  if(m==1){float a=ns(q*7.)*.5+ns(q*19.)*.3+ns(q*48.)*.2,p=smoothstep(.64,.7,ns(q*26.+9.));
    vec3 nn=normalize(n+.2*(vec3(ns(q*24.),ns(q*24.+31.),ns(q*24.+57.))-.5));float d=max(dot(nn,normalize(vec3(-.5,.8,.6))),0.);
    vec3 c=vec3(.97,.975,.95)*(.44+.66*d)*(.93+.12*a);c*=1.-.09*p;return mix(c,G*1.6,.22*pow(1.-n.z,2.));}
  if(m==2){vec3 g=mix(G,vec3(.93,.95,.98),.52*(1.-dot(G,vec3(.33))));vec4 e=env(r,n,.006,g);vec3 c=e.rgb;c*=mix(.16,1.,smoothstep(.0,.42,abs(r.y+.02)));c=mix(vec3(dot(c,vec3(.33))),c,.75);
    c=pow(c,vec3(1.35))*1.04+vec3(.95,.97,1.)*e.a*.85;return c+.1*pow(1.-n.z,3.);}
  float k=pow(n.z,.5);return mix(vec3(1.,.86,.66),vec3(1.,.995,.97),smoothstep(.1,.75,k));}
vec4 ball(int m,vec2 u,float d,float aa){
  float cov=smoothstep(1.+aa,1.-aa,d);vec4 o=vec4(0.);
  if(cov>0.){float z=sqrt(max(0.,1.-min(d*d,1.)));vec3 n=normalize(vec3(u,z+.0001));vec3 c=surface(m,n,Q*n);
    if(Rm>.001){float a=pow(max(dot(normalize(u+1e-5),vec2(sin(Ra),cos(Ra))),0.),7.),e=1.-n.z;c+=Rm*a*(vec3(1.,.95,.88)*smoothstep(.72,1.,e)*1.5+vec3(1.,.36,.2)*smoothstep(.2,1.,e)*.34);}
    c=clamp(c,0.,1.);c+=(h1(vec3(gl_FragCoord.xy,1.))-.5)/160.;o=vec4(c*cov,cov);}
  if(Rm>.001){float a=pow(max(dot(normalize(u+1e-5),vec2(sin(Ra),cos(Ra))),0.),9.),g=Rm*a*exp(-max(d-1.,0.)*13.)*.42*(1.-cov);o.rgb+=vec3(1.,.72,.5)*g;o.a+=g*.4;}
  if(m==4){float g=exp(-max(d-1.,0.)*1.75)*.62*smoothstep(4.,2.2,d);o.rgb+=vec3(1.,.9,.74)*g*(1.-cov);o.a+=g*.55*(1.-cov);}
  else if(Sh>.01){float s=1.+Fl*.55,y=(u.y+1.03+Fl)/s,x=u.x/s,a=.62*exp(-(x*x*1.5+y*y*150./(1.+Fl*2.)))+.3*exp(-((x-.5)*(x-.5)*.62+y*y*38.));a*=Sh*exp(-Fl*.95)*smoothstep(4.,2.6,d)*(1.-smoothstep(Ed-.03,Ed+.03,u.x));o.a+=a*(1.-cov);}
  return o;}
void main(){vec2 u=(gl_FragCoord.xy-C)/R;float d=length(u),aa=1./R;
  vec4 a=ball(A,u,d,aa);if(Mx>.001)a=mix(a,ball(B,u,d,aa),Mx);gl_FragColor=a;}
`;
