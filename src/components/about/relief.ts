/**
 * The page title as solid letters on the board, lit live: one lamp, real shadows, all in a fragment shader.
 * The letters are read from the title itself, so size, spacing and line breaks always match the page.
 * T holds the text three times: sharp, with a soft edge (the bevel) and very soft (the shade beside the letters).
 * D is how far the letters stand out, E the distance of the eye, L the lamp, K the ball (it casts a shadow too), G the page colour.
 */
const vertex = `attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
const fragment = `precision highp float;
uniform sampler2D T;uniform vec2 S;uniform float D,E,I,Px;uniform vec3 L,G;uniform vec4 K;
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float H(vec2 q){return smoothstep(.22,.72,texture2D(T,q/S).g)*D;}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
void main(){
  vec2 p=vec2(gl_FragCoord.x,S.y-gl_FragCoord.y),c=S*vec2(.42,.42);
  /* where the eye meets the letters */
  float z=0.;vec2 q=p;float a=D,b=0.;bool hit=false;
  for(int i=0;i<18;i++){float t=D*(1.-float(i)/18.);vec2 s=c+(p-c)*(E-t)/E;if(H(s)>=t-.01){b=t;hit=true;break;}a=t;}
  if(hit){for(int i=0;i<5;i++){float m=.5*(a+b);if(H(c+(p-c)*(E-m)/E)>=m)b=m;else a=m;}z=b;q=c+(p-c)*(E-z)/E;}
  float e=1.6*Px;vec2 g=vec2(H(q+vec2(e,0))-H(q-vec2(e,0)),H(q+vec2(0,e))-H(q-vec2(0,e)))/(2.*e);
  float gr=ns(q/(2.2*Px))*.5+ns(q/(5.*Px))*.3+ns(q/(13.*Px))*.2,gx=ns((q+vec2(1.4*Px,0))/(2.2*Px))*.5+ns((q+vec2(1.4*Px,0))/(5.*Px))*.3,gy=ns((q+vec2(0,1.4*Px))/(2.2*Px))*.5+ns((q+vec2(0,1.4*Px))/(5.*Px))*.3,g0=ns(q/(2.2*Px))*.5+ns(q/(5.*Px))*.3;
  vec3 n=normalize(vec3(-g-vec2(gx-g0,gy-g0)*.13,1.));
  vec3 P=vec3(q,z),d=L-P;float far=length(d);vec3 l=d/far;
  /* shadow of the letters, softer with distance */
  float sh=1.,j=h21(gl_FragCoord.xy);
  if(z<D-.6){float m=min((D-z)/max(l.z,.05),S.x*.5);for(int i=0;i<34;i++){float t=m*(float(i)+j)/34.;float o=P.z+l.z*t-H(q+l.xy*t),w=t*.035+1.2*Px;sh=min(sh,smoothstep(-w,w,o));}}
  /* shadow of the ball */
  vec3 k=vec3(K.xy,K.z)-P;float al=dot(k,l),off=length(k-l*al);if(al>0.)sh*=1.-K.w*(1.-smoothstep(K.z*(1.-.12-.0006*al/Px),K.z*(1.12+.0018*al/Px),off));
  float near=1.-K.w*.5*exp(-max(length(p-K.xy)-K.z*.8,0.)/(K.z*.55))*(1.-step(D-.6,z));
  float top=smoothstep(D*.55,D*.98,z),wide=texture2D(T,q/S).b,ao=mix(1.-.5*wide,1.,top)*near;
  float R=max(S.x,S.y*.85)*.62,fall=1.9/(1.+pow(far/R,2.)*1.5);
  vec3 h=normalize(l+vec3(0,0,1)),alb=lin(vec3(.115,.27,.225))*mix(.94,1.95,top)*(.93+.14*gr);
  float spec=pow(max(dot(n,h),0.),26.)*.05;
  vec3 col=alb*(vec3(.25,.32,.31)*ao*(.55+.45*I)+vec3(3.35,3.12,2.75)*max(dot(n,l),0.)*fall*sh*I)+vec3(1.,.96,.88)*spec*fall*sh*I;
  col=col/(1.+col*.55);col=pow(col,vec3(1./2.2));
  float foot=smoothstep(.70,1.,p.y/S.y);col=mix(col,G,foot*foot*(3.-2.*foot));
  col+=(j-.5)/190.;gl_FragColor=vec4(col,1.);}`;

export function createRelief(canvas: HTMLCanvasElement, title: HTMLElement, seat: HTMLElement) {
  const context = canvas.getContext("webgl", { alpha: false, antialias: false }); if (!context) return null;
  const gl = context;
  const make = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram()!; gl.attachShader(pr, make(gl.VERTEX_SHADER, vertex)); gl.attachShader(pr, make(gl.FRAGMENT_SHADER, fragment)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null; gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(pr, n); const U = { S: u("S"), D: u("D"), E: u("E"), I: u("I"), Px: u("Px"), L: u("L"), G: u("G"), K: u("K") };
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
  let ratio = 1, W = 1, H = 1, size = 100, detail = 1;
  /** Three passes of a box blur: close enough to a soft edge, and it works in every browser. */
  function blur(src: Float32Array<ArrayBuffer>, w: number, h: number, r: number) {
    let a = src, b = new Float32Array(src.length); const n = Math.max(1, Math.round(r));
    for (let pass = 0; pass < 3; pass++) for (const across of [true, false]) {
      const len = across ? w : h, lines = across ? h : w, step = across ? 1 : w, jump = across ? w : 1;
      for (let y = 0; y < lines; y++) { const o = y * jump; let sum = 0; for (let i = -n; i <= n; i++) sum += a[o + Math.min(len - 1, Math.max(0, i)) * step]!; for (let x = 0; x < len; x++) { b[o + x * step] = sum / (2 * n + 1); sum += a[o + Math.min(len - 1, x + n + 1) * step]! - a[o + Math.max(0, x - n) * step]!; } }
      [a, b] = [b, a === src ? new Float32Array(src.length) : a];
    }
    return a;
  }
  function layout() {
    const box = canvas.getBoundingClientRect(); ratio = Math.min(devicePixelRatio || 1, box.width > 1500 ? 1.25 : 1.6) * detail; W = Math.max(2, Math.round(box.width * ratio)); H = Math.max(2, Math.round(box.height * ratio)); canvas.width = W; canvas.height = H;
    const style = getComputedStyle(title); size = parseFloat(style.fontSize); const flat = document.createElement("canvas"); flat.width = W; flat.height = H; const c = flat.getContext("2d", { willReadFrequently: true })!;
    c.scale(ratio, ratio); c.fillStyle = "#fff"; c.font = `${style.fontWeight} ${size}px ${style.fontFamily}`; c.textBaseline = "alphabetic"; const up = c.measureText("H").fontBoundingBoxAscent;
    // Letter by letter from the real title, so spacing, kerning and line breaks always match the page.
    const walk = document.createTreeWalker(title, NodeFilter.SHOW_TEXT); const range = document.createRange();
    for (let node = walk.nextNode(); node; node = walk.nextNode()) { if (node.parentElement?.closest(".sr-only")) continue; const text = node.textContent ?? ""; for (let i = 0; i < text.length; i++) { if (!text[i]!.trim()) continue; range.setStart(node, i); range.setEnd(node, i + 1); const r = range.getBoundingClientRect(); c.fillText(text[i]!, r.left - box.left, r.top - box.top + up); } }
    const px = c.getImageData(0, 0, W, H).data; const m = new Float32Array(W * H); for (let i = 0; i < m.length; i++) m[i] = px[i * 4 + 3]! / 255;
    const edge = blur(m, W, H, size * .006 * ratio), wide = blur(m, W, H, size * .07 * ratio); const out = new Uint8Array(W * H * 4); for (let i = 0; i < m.length; i++) { out[i * 4] = m[i]! * 255; out[i * 4 + 1] = edge[i]! * 255; out[i * 4 + 2] = wide[i]! * 255; out[i * 4 + 3] = 255; }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, out); gl.viewport(0, 0, W, H); last = "";
  }
  let last = "";
  /** light: 0..1 across and down the screen, height as a share of the width; on: how far the light is up */
  function draw(light: { x: number; y: number; z: number }, on: number, ball: number) {
    const box = canvas.getBoundingClientRect(), s = seat.getBoundingClientRect(); const k = [(s.left + s.width / 2 - box.left) * ratio, (s.top + s.height / 2 - box.top) * ratio, s.width / 2 * ratio, ball];
    const key = [light.x, light.y, light.z, on, ...k].map((v) => v.toFixed(3)).join(); if (key === last) return; last = key;
    gl.uniform2f(U.S, W, H); gl.uniform1f(U.D, size * .115 * ratio); gl.uniform1f(U.E, Math.max(W, H) * 1.5); gl.uniform1f(U.I, on); gl.uniform1f(U.Px, ratio); gl.uniform3f(U.L, light.x * W, light.y * H, light.z * Math.max(W, H * .8)); gl.uniform3f(U.G, 20 / 255, 49 / 255, 42 / 255); gl.uniform4f(U.K, k[0]!, k[1]!, k[2]!, k[3]!); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  return {
    layout, draw,
    /** Fewer pixels, for a computer that cannot keep up. */
    ease() { if (detail === 1) { detail = .7; layout(); } },
    destroy() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}
