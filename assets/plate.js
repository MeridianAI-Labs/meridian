// Living plates. Research opens on malachite, whose rings already look like contour lines.
// Essays open on engraved paper, like their covers. Both are drawn by one small WebGL shader over a still image.
(() => {
  const art = document.querySelector('.plate-art');
  if (!art) return;
  const canvas = art.querySelector('canvas');
  const button = document.querySelector('#motion-toggle');
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  // Lines one pixel wide need to know how fast the drawing changes under each pixel.
  if (!gl.getExtension('OES_standard_derivatives')) return;
  const head = `#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 size; uniform float time;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 hash2(vec2 p){ float n = hash(p); return vec2(n, hash(p + n + 7.1)); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 17.; a *= .5; } return s; }
`;
  // Rings grow around a few centres and press against each other. One of them is vermilion.
  const malachite = `
void main(){
  vec2 uv = (gl_FragCoord.xy - .5 * size) / max(size.x / 1.6, size.y);
  float t = time * .035;
  vec2 p = uv * 2.5 + vec2(3.4, 1.7);
  p += .34 * vec2(fbm(p * .9 + t), fbm(p * .9 + 9. - t)) + .05 * vec2(noise(p * 5.), noise(p * 5. + 4.));
  vec2 g = floor(p), f = fract(p);
  float sum = 0., near = 9.; vec2 id = vec2(0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(float(x), float(y)), h = hash2(g + o);
    vec2 d = o + .5 + .38 * sin(t * 2. + 6.283 * h) - f;
    float l = length(d) * (.8 + .5 * h.x);
    sum += exp(-13. * l);
    if (l < near) { near = l; id = g + o; }
  }
  float field = -log(sum) / 13.;
  float rings = field * 13. - t * 3.2 + .5 * fbm(p * 2.2);
  float band = fract(rings), row = floor(rings);
  float tone = mix(hash(vec2(row, 3.)), hash(vec2(row + 1., 3.)), smoothstep(.55, 1., band));
  float fine = .5 + .5 * sin(rings * 37.7);
  float fibre = noise(vec2(atan(uv.y, uv.x) * 60., field * 9.)) * .5 + noise(p * 70.) * .5;
  float v = .14 + .62 * tone + .1 * (fine - .5) + .12 * (fibre - .5);
  v *= .72 + .6 * smoothstep(.75, .05, field);
  vec3 c = mix(vec3(.008,.07,.055), vec3(.02,.27,.2), smoothstep(.0, .4, v));
  c = mix(c, vec3(.07,.5,.36), smoothstep(.35, .68, v));
  c = mix(c, vec3(.5,.8,.62), smoothstep(.68, 1.05, v));
  c *= 1. - .55 * smoothstep(.07, .0, min(band, 1. - band));
  float line = abs(near - .27 - .02 * noise(p * 3.));
  float chosen = step(length(id - vec2(4., 2.)), .1);
  c = mix(c, vec3(.86,.25,.12), chosen * smoothstep(.009, .004, line));
  gl_FragColor = vec4(c + (hash(gl_FragCoord.xy) - .5) * .035, 1.);
}`;
  // The paper and ink of the essay covers: engraved orbits, dust, two small worlds and a vermilion sun.
  const paper = `
float disc(vec2 d, float r, float px){ return smoothstep(r + px, r - px, length(d)); }
void main(){
  float m = max(size.x / 1.6, size.y), px = 1. / m;
  vec2 uv = (gl_FragCoord.xy - .5 * size) / m;
  float t = time * .05;
  vec2 sun = vec2(min(.47, .5 * size.x / m - .11), .25);
  vec2 q = uv - sun;
  float turn = .27, cs = cos(turn), sn = sin(turn);
  vec2 e = vec2(cs * q.x + sn * q.y, (cs * q.y - sn * q.x) * 2.25);
  float r = length(e), a = atan(e.y, e.x);
  vec2 dir = e / max(r, .001);
  vec3 c = mix(vec3(.995,.937,.815), vec3(.975,.87,.71), smoothstep(.1, 1.5, r));
  c *= 1. + .035 * (fbm(uv * 26.) - .5) + .05 * (noise(uv * vec2(420., 300.)) - .5);
  vec3 ink = vec3(.09,.075,.06);

  // Each orbit is one line. It swells where the arm of the galaxy crosses it, as a burin would.
  float wob = noise(dir * 1.3 + vec2(r * 1.6, t * .6)) + .16 * noise(dir * 5. + r * 9. + 9.);
  float rr = r * 50. + wob * 4. - t * .5;
  float w = fwidth(rr), d = abs(fract(rr) - .5), row = floor(rr);
  float arm = .5 + .5 * sin(a * 2. - log(r + .05) * 4.2 + t * .8);
  float reach = smoothstep(.17, .3, r) * smoothstep(1.75, .5, r);
  float broken = smoothstep(.2, .42, noise(vec2(row * 7.3, 0.) + dir * 4.) + arm * .5);
  float th = (.03 + .24 * arm * arm) * reach * (.6 + .7 * hash(vec2(row, 5.)));
  float line = smoothstep(th + w, max(th - w, 0.), d) * step(.001, reach) * min(1., th / w * 2.) * broken;

  // Dust, dot by dot.
  vec2 cell = uv * 190., id = floor(cell);
  vec2 at = .25 + .5 * hash2(id);
  float dust = arm * arm * arm * smoothstep(.2, .5, r) * smoothstep(1.9, .7, r);
  float grain = hash(id + 3.1);
  float dot_ = step(1. - dust * .6, grain) * smoothstep(.3, .1, length(fract(cell) - at) / (.35 + .9 * hash(id + 8.)));
  // A few stars, printed as crosses.
  vec2 sc = uv * 7., si = floor(sc), sf = (fract(sc) - .2 - .6 * hash2(si + 2.)) / 7.;
  float s1 = max(abs(sf.x), abs(sf.y)), s2 = min(abs(sf.x), abs(sf.y)), arm_ = .009 * (.5 + hash(si));
  float star = step(.62, hash(si + 11.)) * smoothstep(px, 0., s2 - .0013 * max(0., 1. - s1 / arm_)) * step(s1, arm_);
  c = mix(c, ink, clamp(max(line * .82, max(dot_ * .75, star)), 0., 1.));

  // Two worlds follow their orbits, shaded with lines.
  for (int i = 0; i < 2; i++) {
    float k = float(i), R = .62 + .52 * k, th2 = 3.7 + 1.35 * k + t * (.5 - .2 * k);
    vec2 o = R * vec2(cos(th2), sin(th2) / 2.25);
    vec2 pd = q - vec2(cs * o.x - sn * o.y, sn * o.x + cs * o.y);
    float pr = .02 + .014 * k, body = disc(pd, pr, px);
    float shade = clamp(.5 + dot(pd / pr, vec2(.62, -.55)) * .7, 0., 1.);
    float hatch = smoothstep(shade - .25, shade + .25, .5 + .5 * sin((pd.x + pd.y * .5) * 1500. / (1. + k * .4)));
    c = mix(c, mix(ink, vec3(.97,.88,.74), hatch * (1. - shade * .5)), body);
  }
  float s = disc(q, .062, px * 1.5);
  c = mix(c, vec3(.86,.25,.1) * (.95 + .1 * noise(uv * 300.)), s);
  gl_FragColor = vec4(c, 1.);
}`;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, 'attribute vec2 at; void main(){ gl_Position = vec4(at, 0., 1.); }'],
    [gl.FRAGMENT_SHADER, head + (art.dataset.plate === 'paper' ? paper : malachite)]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, 'at');
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'at'), 2, gl.FLOAT, false, 0, 0);
  const size = gl.getUniformLocation(program, 'size'), time = gl.getUniformLocation(program, 'time');

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches, visible = false, elapsed = 0, last = 0, frame = 0, travel = 0;
  const draw = () => {
    gl.uniform2f(size, canvas.width, canvas.height);
    gl.uniform1f(time, elapsed + travel);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const tick = (now) => {
    if (now - last >= 1000 / 45) {
      elapsed += Math.min(100, now - last) / 1000;
      // Scrolling moves the plate too: the stone keeps growing, the orbits keep turning.
      travel += (scrollY / innerHeight * 7 - travel) * .12;
      last = now;
      draw();
    }
    frame = requestAnimationFrame(tick);
  };
  const sync = () => {
    cancelAnimationFrame(frame);
    button.hidden = false;
    button.textContent = paused ? 'Play animations' : 'Pause animations';
    if (visible && !paused) { last = performance.now(); frame = requestAnimationFrame(tick); }
  };
  const start = () => new ResizeObserver(() => {
    // The stone is soft enough that 1400 px across is plenty, even on dense screens.
    const scale = Math.min(devicePixelRatio, 1.5, 1400 / Math.max(canvas.clientWidth, canvas.clientHeight));
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw();
    canvas.classList.add('is-live');
  }).observe(canvas);
  // The still image holds the page until the change of page is over.
  const ready = () => { start(); new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(art); };
  if (window.pageChange) window.pageChange.then(ready); else ready();
  canvas.addEventListener('webglcontextlost', () => { cancelAnimationFrame(frame); canvas.classList.remove('is-live'); });
  motion.addEventListener('change', () => { paused = motion.matches; sync(); });
  button.addEventListener('click', () => { paused = !paused; sync(); });
})();
