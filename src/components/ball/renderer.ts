import { fragmentShader, vertexShader } from "./shader";

export type BallDraw = {
  x: number; y: number; r: number; from: number; to: number; mix: number; shadow: number;
  light: [number, number]; ground: [number, number, number]; ink: [number, number, number]; spin: readonly number[];
  word: { el: HTMLElement; strength: number } | null;
  film?: FilmLight;
};
export type FilmLight = { gap: number; ambient: number; key: number; rim: number; rimAngle: number; macro: number; edge: number };
export const daylight: FilmLight = { gap: 0, ambient: 1, key: 1, rim: 0, rimAngle: 0, macro: 0, edge: 99 };

/** Minimal WebGL1 renderer. Returns null when WebGL is unavailable, and the CSS full stops stay in place. */
export function createRenderer(canvas: HTMLCanvasElement, { film = false, maxRatio = 2 } = {}) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const compile = (type: number, source: string) => { const shader = gl.createShader(type)!; gl.shaderSource(shader, source); gl.compileShader(shader); return shader; };
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexShader));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, `${film ? "#define FILM\n" : ""}${fragmentShader}`));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const names = ["V", "C", "R", "Mx", "Sh", "Tx", "A", "B", "G", "Ik", "Q", "L", "TR", "Fl", "Am", "Lt", "Rm", "Ra", "Gr", "Ed"] as const;
  const u = Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)])) as Record<typeof names[number], WebGLUniformLocation | null>;
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  // The word beside the ball is drawn once per word into a texture, so the ball can reflect it.
  const sheet = document.createElement("canvas"); sheet.width = 1024; sheet.height = 512;
  let drawn: HTMLElement | null = null; let ascent = .74;
  function drawWord(word: HTMLElement) {
    if (drawn === word) return;
    const context = sheet.getContext("2d"); if (!context) return;
    drawn = word;
    const text = word.dataset.word ?? "";
    context.clearRect(0, 0, 1024, 512);
    context.font = `600 400px ${getComputedStyle(word).fontFamily}`;
    if ("letterSpacing" in context) context.letterSpacing = "-24px";
    const size = context.measureText(text);
    ascent = size.actualBoundingBoxAscent / 400;
    context.save(); context.scale(1024 / size.width, 512 / size.actualBoundingBoxAscent); context.fillText(text, 0, size.actualBoundingBoxAscent); context.restore();
    gl!.pixelStorei(gl!.UNPACK_FLIP_Y_WEBGL, true);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, sheet);
  }

  return {
    draw(ball: BallDraw) {
      const ratio = Math.min(devicePixelRatio || 1, ball.film?.macro ? Math.min(maxRatio, 1.5) : maxRatio); const width = canvas.clientWidth; const height = canvas.clientHeight;
      if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) { canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio); }
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      if (ball.y < -ball.r * 4 || ball.y > height + ball.r * 4) return;
      let reflect = 0;
      const letters = ball.word?.el.querySelector<HTMLElement>(".w");
      if (ball.word && letters) {
        drawWord(ball.word.el); reflect = ball.word.strength;
        const box = letters.getBoundingClientRect(); const size = parseFloat(getComputedStyle(ball.word.el).fontSize);
        gl.uniform4f(u.TR, (box.left - ball.x) / ball.r, -1, (box.right - ball.x) / ball.r, -1 + size * ascent / ball.r);
      }
      gl.uniform4f(u.V, ball.x / width * 2 - 1, 1 - ball.y / height * 2, ball.r * 8 / width, ball.r * 8 / height);
      gl.uniform2f(u.C, ball.x * ratio, (height - ball.y) * ratio); gl.uniform1f(u.R, ball.r * ratio);
      gl.uniform1f(u.Mx, ball.mix); gl.uniform1f(u.Sh, ball.shadow); gl.uniform1f(u.Tx, reflect);
      if (film) { const f = ball.film ?? daylight; gl.uniform1f(u.Fl, f.gap); gl.uniform1f(u.Am, f.ambient); gl.uniform1f(u.Lt, f.key); gl.uniform1f(u.Rm, f.rim); gl.uniform1f(u.Ra, f.rimAngle); gl.uniform1f(u.Gr, f.macro); gl.uniform1f(u.Ed, f.edge); }
      gl.uniform1i(u.A, ball.from); gl.uniform1i(u.B, ball.to);
      gl.uniform3fv(u.G, ball.ground); gl.uniform3fv(u.Ik, ball.ink); gl.uniform2fv(u.L, ball.light); gl.uniformMatrix3fv(u.Q, false, ball.spin as number[]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
}
