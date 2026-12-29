import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { PEOPLE, IDS, hash, sun, sunTimes, dayInfo, current, isSnow, isRain, isFog, isCloud, W, S, projDone, PROJ, isWedding, H } from './sim.js';
import { PL, HOMES, where } from './places.js';
const { sin, cos, PI, max, min, abs, floor } = Math, cl = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const C = c => new T.Color(c);

/* ---------- геометрия йиғувчи: ҳамма қимирламас нарса битта mesh ---------- */
class Bag {
  constructor() { this.g = []; }
  add(geo, col, x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone(); for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(sx, sy, sz))); g.computeVertexNormals();
    const n = g.attributes.position.count, a = new Float32Array(n * 3), c = C(col), v = hash(x.toFixed(1), z.toFixed(1), y.toFixed(1)) * .07 - .035; c.offsetHSL(0, 0, v); for (let i = 0; i < n; i++) c.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); this.g.push(g); return this;
  }
  box(w, h, d, c, x, y, z, ry = 0, rx = 0, rz = 0) { return this.add(BOX, c, x, y + h / 2, z, ry, w, h, d, rx, rz); }
  cyl(r, h, c, x, y, z, r2 = r, n = 10) { return this.add(new T.CylinderGeometry(r2, r, h, n), c, x, y + h / 2, z); }
  ball(r, c, x, y, z, sy = 1, d = 1) { return this.add(new T.IcosahedronGeometry(r, d), c, x, y, z, 0, 1, sy, 1); }
  mesh(mat, sh = 1) { const m = new T.Mesh(mergeGeometries(this.g), mat); m.castShadow = !!sh; m.receiveShadow = true; this.g = []; return m; }
}
const BOX = new T.BoxGeometry(1, 1, 1);
/* икки нишабли том */
function gable(w, h, d) { const g = new T.BufferGeometry(), a = w / 2, b = d / 2; const P = [[-a, 0, b], [a, 0, b], [a, h, 0], [-a, 0, b], [a, h, 0], [-a, h, 0], [a, 0, -b], [-a, 0, -b], [-a, h, 0], [a, 0, -b], [-a, h, 0], [a, h, 0], [a, 0, b], [a, 0, -b], [a, h, 0], [-a, 0, -b], [-a, 0, b], [-a, h, 0]]; g.setAttribute('position', new T.BufferAttribute(new Float32Array(P.flat()), 3)); return g; }

const U = { snow: { value: 0 }, wet: { value: 0 }, time: { value: 0 } };
function mat(o = {}) { // қор юқорига қараган юзаларга ётади, ёмғирда ер тўқлашади
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0, ...o });
  m.onBeforeCompile = s => { s.uniforms.uSnow = U.snow; s.uniforms.uWet = U.wet;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vUp;varying vec3 vWp;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvUp=normalize(mat3(modelMatrix)*objectNormal).y;vWp=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vUp;varying vec3 vWp;uniform float uSnow,uWet;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat sn=uSnow*smoothstep(.45,.8,vUp+.12*sin(vWp.x*1.7+sin(vWp.z*1.3)*2.)*sin(vWp.z*2.1));diffuseColor.rgb=mix(diffuseColor.rgb*mix(1.,.72,uWet),vec3(.9,.93,.98),sn*.93);'); };
  return m;
}
export class World {
  constructor(cv) {
    this.cv = cv; const r = this.r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__shot });
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.ACESFilmicToneMapping; r.outputColorSpace = T.SRGBColorSpace;
    this.sc = new T.Scene(); this.sc.fog = new T.Fog(0xffffff, 70, 190); this.cam = new T.PerspectiveCamera(30, 1, 1, 400);
    this.tg = new T.Vector3(0, 0, 0); this.dist = 62; this.yaw = .32; this.want = null; this.mat = mat(); this.lod = 0;
    this.sunL = new T.DirectionalLight(0xffffff, 3); this.sunL.castShadow = true; const s = this.sunL.shadow; s.mapSize.set(2048, 2048); s.bias = -.0006; s.normalBias = .06; s.radius = 3; this.sc.add(this.sunL, this.sunL.target);
    this.hem = new T.HemisphereLight(0xbcd4ff, 0x8a7355, 1); this.sc.add(this.hem);
    this.pl = [[0, 4, 1], [10, 3, -3.4], [-12.5, 2, -4.2], [18, 4, 4]].map(p => { const l = new T.PointLight(0xffb566, 0, 17, 1.6); l.position.set(p[0], p[1], p[2]); this.sc.add(l); return l; });
    this.stat(); this.nature(); this.people(); this.sky(); this.particles(); this.dyn = new T.Group(); this.sc.add(this.dyn); this.sig = ''; this.resize();
  }
  /* ================= бинолар ================= */
  stat() {
    const b = new Bag(), MUD = '#c9a878', WALL = '#e3cda6', WH = '#efe6d3', TIN = '#8e9aa3', BR = '#8a5a3a', BLUE = '#2f7f9e', DK = '#5a3f2a', ST = '#cfc4ae';
    this.win = []; const win = (id, x, y, z, w = .8, h = .9, ry = 0) => this.win.push([id, x, y, z, w, h, ry]);
    const door = (x, z, ry = 0, c = BLUE) => { b.box(1.25, 2.15, .16, DK, x, 0, z, ry); b.box(1, 1.95, .24, c, x, 0, z, ry); b.box(.05, 1.8, .28, DK, x, 0, z, ry); };
    /* ер */
    const gr = new T.PlaneGeometry(300, 240, 60, 48); gr.rotateX(-PI / 2); const p = gr.attributes.position, gc = new Float32Array(p.count * 3); this.gc = gc;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x / 52, z / 38); p.setY(i, -.03 + (d > 1.05 ? (hash(x.toFixed(0), z.toFixed(0)) * 1.4) * (d - 1.05) : 0)); }
    gr.setAttribute('color', new T.BufferAttribute(gc, 3)); gr.computeVertexNormals(); this.ground = new T.Mesh(gr, this.mat); this.ground.receiveShadow = true; this.sc.add(this.ground);
    /* йўллар */
    const R = (w, d, x, z, c = '#b7a284') => b.box(w, .06, d, c, x, 0, z);
    R(140, 3.6, 0, 0, '#a89a86'); R(64, 2.6, 0, -16); R(64, 2.6, 0, 20); R(2.6, 36, -30, 2); R(2.8, 36, 0, 2); R(2.8, 46, 30, -4);
    b.add(new T.CylinderGeometry(8.6, 8.8, .1, 40), '#c4b59a', 0, .06, 0); b.add(new T.RingGeometry(6.9, 7.3, 40), BLUE, 0, .125, 0, 0, 1, 1, 1, -PI / 2); b.add(new T.RingGeometry(1.6, 1.9, 24), BLUE, 0, .125, 0, 0, 1, 1, 1, -PI / 2);
    for (let i = 0; i < 8; i++) b.box(4.2, .02, .16, '#a8543f', cos(i * PI / 4) * 4.4, .115, sin(i * PI / 4) * 4.4, -i * PI / 4);
    /* ариқ */
    b.box(118, .16, .28, ST, 0, 0, -2.35); b.box(118, .16, .28, ST, 0, 0, -3.35);
    [-30, -19, -14, 0, 6, 10, 19.5, 30].forEach(x => b.box(x ? 1.8 : 3.4, .1, 1.5, '#9a7b55', x, .14, -2.85));
    /* уйлар */
    HOMES.forEach(([x, r], i) => {
      const z = r < 0 ? -23 : 28, f = r < 0 ? 1 : -1, wc = [WALL, WH, '#dfc39a', '#e8d8bd', '#d9b98d'][i % 5], w = 6.4 + (i % 3) * .5, h = 2.8;
      b.box(w, h, 4.4, wc, x, 0, z); b.box(w + .1, .35, 4.5, '#a58a66', x, 0, z);
      if (i % 3 === 1) { b.box(w + .5, .28, 4.9, '#b99a6b', x, h, z); b.box(w + .5, .3, .2, MUD, x, h + .25, z + 2.35); b.box(w + .5, .3, .2, MUD, x, h + .25, z - 2.35); } else b.add(gable(w + .9, 1.35, 5.5), i % 3 ? '#a5533c' : TIN, x, h, z);
      b.box(.5, 1.2, .5, '#9c5b45', x + w * .3, h + .5, z - f * .9); (this.chim ||= []).push([x + w * .3, h + 1.8, z - f * .9, i]);
      /* айвон */
      b.box(w * .62, .16, 1.7, BR, x - f * .5, 2.5, z + f * 3); b.box(w * .62, .22, 1.7, '#b59468', x - f * .5, 0, z + f * 3); [-.28, 0, .28].forEach(k => b.cyl(.09, 2.5, BR, x - f * .5 + w * k, 0, z + f * 3.7, .07, 7));
      door(x - f * .5, z + f * 2.24); [-1, 1].forEach(s => { win(i, x - f * .5 + s * 1.75, 1.55, z + f * 2.25, .85, 1, f < 0 ? PI : 0); b.box(1.05, 1.2, .08, WH, x - f * .5 + s * 1.75, .95, z + f * 2.2); });
      [-1.6, 1.6].forEach(s => { win(i, x + s, 1.6, z - f * 2.23, .8, .8, f > 0 ? PI : 0); b.box(1, 1, .06, WH, x + s, 1.1, z - f * 2.2); }); win(i, x + w / 2 + .02, 1.6, z, .8, .9, PI / 2); win(i, x - w / 2 - .02, 1.6, z, .8, .9, -PI / 2);
      /* девор ва дарвоза */
      const zf = r < 0 ? -17.7 : 21.9, W2 = 4.5, ze = z - f * 2.3, len = abs(zf - ze), zm = (zf + ze) / 2; b.box(.26, 1.5, len, MUD, x - W2, 0, zm); b.box(.26, 1.5, len, MUD, x + W2, 0, zm); b.box(.36, .1, len, '#a98a5e', x - W2, 1.5, zm); b.box(.36, .1, len, '#a98a5e', x + W2, 1.5, zm);
      [-1, 1].forEach(s => { b.box(3.4, 1.5, .26, MUD, x + s * 2.8, 0, zf); b.box(3.4, .1, .36, '#a98a5e', x + s * 2.8, 1.5, zf); b.box(.4, 2.1, .4, '#b08a5a', x + s * 1.15, 0, zf); b.box(.95, 1.6, .08, i % 2 ? BLUE : '#4f8a5b', x + s * 1.35, .1, zf + f * .45, s * 1.2); });
      b.box(1.8, .3, 1.3, '#a7763f', x + f * 2.9, .35, zf - f * 1.8); b.box(1.6, .1, 1.1, '#b43a3a', x + f * 2.9, .65, zf - f * 1.8);
      for (let q = 0; q < 5; q++) b.ball(.16, ['#d8435b', '#e8a13a', '#d86fa5'][q % 3], x - W2 + .6, .3, zm - 1.2 + q * .55, 1, 0);
    });
    /* новвойхона */
    let x = -14, z = -9; b.box(6.4, 2.9, 4.6, '#e5c593', x, 0, z); b.add(gable(7.2, 1.3, 5.6), '#a5533c', x, 2.9, z); door(x, z + 2.34, 0, '#a8542f'); win('bakery', x - 2, 1.6, z + 2.34, 1.2, 1); win('bakery', x + 2, 1.6, z + 2.34, 1.2, 1); b.box(5, .1, 1.6, '#c8553d', x, 2.4, z + 3, 0, .22); [-2.4, 2.4].forEach(k => b.cyl(.06, 2.2, DK, x + k, 0, z + 3.7));
    b.cyl(.95, 1.1, '#b9764a', -11, 0, -5.4, .62, 14); b.cyl(.5, .06, '#2a1710', -11, 1.08, -5.4, .5, 14); b.box(2, .8, .8, '#a7763f', -15.4, 0, -5.1); for (let i = 0; i < 6; i++) b.add(new T.CylinderGeometry(.21, .23, .1, 10), '#d99a4e', -16.1 + (i % 3) * .62, .86 + floor(i / 3) * .1, -5.15 + floor(i / 3) * .12);
    /* чойхона */
    x = 10; z = -9.4; b.box(9, 3, 4, '#d8b27c', x, 0, z); b.box(10.2, .24, 6.6, '#3f7f77', x, 3.1, z + .8); b.box(9.6, .3, 6, BR, x, 2.85, z + .8); door(x, z + 2.04, 0, '#2c6e68'); [-3.2, -1.8, 1.8, 3.2].forEach(k => win('tea', x + k, 1.65, z + 2.04, 1, 1.2));
    [-4.6, -2.3, 2.3, 4.6].forEach(k => { b.cyl(.13, 2.9, BR, x + k, 0, z + 3.9, .1, 8); b.ball(.2, '#6b4226', x + k, .3, z + 3.9, 1, 0); }); b.box(3.4, .6, .1, '#24564f', x, 3.4, z + 4.1);
    [7, 10.5, 14].forEach((k, i) => { b.box(2.7, .12, 1.9, '#9a6a3a', k, .42, -4.7); [[-1.2, -.8], [1.2, -.8], [-1.2, .8], [1.2, .8]].forEach(q => b.box(.12, .42, .12, DK, k + q[0], 0, -4.7 + q[1])); b.box(2.5, .07, 1.7, ['#b43a3a', '#2f6f8f', '#a5722d'][i], k, .54, -4.7); b.box(2.7, .4, .08, '#9a6a3a', k, .54, -5.6); b.box(.9, .14, .6, '#c9a05c', k, .6, -4.7); b.ball(.1, '#e9f1f5', k + .15, .82, -4.7); b.cyl(.06, .07, '#e9f1f5', k - .2, .74, -4.6); });
    b.cyl(.28, .7, '#c98f3a', 5.2, .7, -6, .34, 12); b.box(.8, .7, .8, DK, 5.2, 0, -6);
    /* тиббий пункт */
    x = 21; z = -9; b.box(6, 2.9, 4.4, '#f1f3f1', x, 0, z); b.box(6.5, .3, 4.9, '#7fb7be', x, 2.9, z); door(x, z + 2.24, 0, '#dfe8ea'); win('clinic', x - 1.9, 1.6, z + 2.24, 1.1, 1); win('clinic', x + 1.9, 1.6, z + 2.24, 1.1, 1); b.box(1, .3, .1, '#d8483a', x, 3.55, z + 2.3); b.box(.3, 1, .1, '#d8483a', x, 3.2, z + 2.3);
    /* мактаб */
    x = -19; z = 10.6; b.box(12, 3.9, 6, '#ecd9a8', x, 0, z); b.box(12.6, .3, 6.6, '#8b6f4d', x, 3.9, z); b.box(12.1, .5, 6.1, '#b06a45', x, 0, z); b.box(3, 4.7, .6, '#e2c78c', x, 0, z - 3.1); door(x, z - 3.45, 0, '#7a4a2c'); for (let i = 0; i < 4; i++) for (const y of [1.3, 3]) { win('school', x + [-4.8, -2.9, 2.9, 4.8][i], y, z - 3.03, 1.1, .95, PI); win('school', x + [-4.6, -1.6, 1.6, 4.6][i], y, z + 3.03, 1.2, .95); } b.cyl(.05, 5.6, '#cfd6da', x - 6.8, 0, z - 4.5); b.box(1.5, .3, .04, '#1fa3c9', x - 6, 5.2, z - 4.5); b.box(1.5, .3, .04, '#f4f4f0', x - 6, 4.88, z - 4.5); b.box(1.5, .3, .04, '#2f9e52', x - 6, 4.56, z - 4.5);
    /* дўкон */
    x = -6.5; z = 9.6; b.box(5, 2.7, 4, '#dfe0d2', x, 0, z); b.box(5.5, .28, 4.5, '#66707a', x, 2.7, z); door(x, z - 2.04, 0, '#6b5aa0'); win('shop', x - 1.7, 1.5, z - 2.04, 1.2, 1.2, PI); win('shop', x + 1.7, 1.5, z - 2.04, 1.2, 1.2, PI); win('shop', x - 1.2, 1.6, z + 2.04, 1, .8); win('shop', x + 1.2, 1.6, z + 2.04, 1, .8); b.box(4.6, .1, 1.3, '#6b5aa0', x, 2.3, z - 2.6, 0, -.2); [['#d8483a', -9.6], ['#e8a13a', -9.6], ['#4f8a5b', -3.4]].forEach((q, i) => b.box(.7, .5, .6, q[0], q[1] + (i === 1 ? -.1 : 0), i === 1 ? .5 : 0, 7.6));
    /* идора */
    x = 7; b.box(5.6, 2.9, 4, '#f0e8d6', x, 0, 9.6); b.add(gable(6.3, 1.2, 4.9), '#2f7f9e', x, 2.9, 9.6); door(x, 7.55, 0, '#8a5a3a'); win('idora', x - 1.8, 1.6, 7.56, 1, 1.1, PI); win('idora', x + 1.8, 1.6, 7.56, 1, 1.1, PI); win('idora', x, 1.7, 11.62, 1.8, .9); [-2.2, 2.2].forEach(k => b.cyl(.13, 2.7, WH, x + k, 0, 6.7, .11, 8)); b.box(5.2, .2, 1.3, '#2f7f9e', x, 2.7, 7);
    /* масжид */
    x = 18; z = 11.6; b.box(8, 3.8, 7, '#ead9b4', x, 0, z); b.box(8.4, .35, 7.4, '#2a8f9c', x, 3.8, z); b.box(3.6, 5.2, .9, '#e0c896', x, 0, z - 3.6); b.box(2.9, 4.5, .96, '#1f7f93', x, .1, z - 3.62); b.box(2.1, 3.5, 1.05, '#5a3f2a', x, 0, z - 3.6); b.cyl(2.35, 1.1, '#d8c08c', x, 4.1, z, 2.3, 20); b.add(new T.SphereGeometry(2.4, 22, 12, 0, 6.3, 0, PI / 2), '#23a5b5', x, 5.2, z, 0, 1, 1.18, 1); b.cyl(.05, .9, '#e5bb4a', x, 8, z); b.ball(.16, '#e5bb4a', x, 8.5, z); [-3, 3].forEach(k => { win('mosque', x + k, 2, z - 3.53, .9, 1.7, PI); win('mosque', x + k, 2, z + 3.53, .9, 1.7); }); win('mosque', x, 2, z + 3.53, .9, 1.7);
    b.cyl(.95, 9, '#dcbf8a', 23.3, 0, 8.4, .68, 14); for (const y of [2.2, 4.6, 7]) b.cyl(.92 - y * .025, .4, '#2a8f9c', 23.3, y, 8.4, .91 - y * .026, 14); b.cyl(.95, .3, '#b9925a', 23.3, 9, 8.4, 1.05, 14); b.cyl(.62, 1.2, '#dcbf8a', 23.3, 9.3, 8.4, .62, 10); b.add(new T.SphereGeometry(.72, 14, 8, 0, 6.3, 0, PI / 2), '#23a5b5', 23.3, 10.5, 8.4, 0, 1, 1.35, 1);
    /* устахона */
    x = 26.8; z = 9.4; b.box(5.4, 3.2, 5, '#8c969c', x + .4, 0, z); b.box(6, .22, 5.8, '#5d6870', x + .4, 3.2, z, 0, .05); b.box(3, 2.4, .1, '#3b4248', x - .4, 0, z - 2.54); win('work', x + 2.2, 1.7, z - 2.54, .9, .9, PI); win('work', x - 1, 1.9, z + 2.54, 1.3, .9); win('work', x + 1.8, 1.9, z + 2.54, 1.3, .9); for (let i = 0; i < 4; i++) b.add(new T.TorusGeometry(.34, .14, 6, 12), '#23262a', x + 2.6, .14 + i * .26, 5.2, 0, 1, 1, 1, PI / 2); b.box(1.4, .8, .7, '#6a4b32', x - 2.6, 0, 5.4); b.box(.4, .25, .3, '#c33', x - 2.6, .8, 5.4);
    /* дала */
    for (let i = 0; i < 9; i++) b.box(8.4, .16, .7, i % 2 ? '#7a5b3c' : '#836343', -40.6, 0, -12.4 + i * 1.25); 
    /* болалар майдони ва футбол: оддий ер */
    b.box(9.4, .05, 5.6, '#b39a72', -7, .01, 15.4); b.box(8, .05, 5.4, '#bba47c', 7, .01, 15.4); [-11.3, -2.7].forEach(k => { if (!0) return; });
    /* узоқ тоғлар */
    for (let i = 0; i < 16; i++) { const a = -1.5 + i * .2, d = 125 + hash('mt', i) * 16; b.add(new T.ConeGeometry(17 + hash('m', i) * 13, 15 + hash('h', i) * 15, 6), '#8fa0a8', sin(a) * d, 2, -cos(a) * d, hash('r', i) * 3); }
    /* ёғоч симёғочлар */
    for (let i = 0; i < 7; i++) { const X = -33 + i * 11; b.cyl(.11, 5.6, '#7b6048', X, 0, -14.3, .08, 6); b.box(.1, .1, 1.4, '#7b6048', X, 5.1, -14.3); }
    this.stMesh = b.mesh(this.mat); this.sc.add(this.stMesh);
    const lp = []; for (let i = 0; i < 6; i++) for (const o of [-.55, .55]) for (let k = 0; k < 10; k++) { const q = k / 10, q2 = (k + 1) / 10, Y = v => 5.2 - sin(v * PI) * .55; lp.push(-33 + (i + q) * 11, Y(q), -14.3 + o, -33 + (i + q2) * 11, Y(q2), -14.3 + o); } const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(lp, 3)); this.sc.add(new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0x3a3a3a, transparent: true, opacity: .55 })));
    /* деразалар: ҳар бино алоҳида ёнади */
    this.wm = {}; const by = {}; this.win.forEach(w => (by[w[0]] ||= []).push(w)); for (const id in by) { const g = mergeGeometries(by[id].map(([, x, y, z, w, h, ry]) => new T.PlaneGeometry(w, h).applyMatrix4(new T.Matrix4().makeRotationY(ry).setPosition(x + sin(ry) * .05, y, z + cos(ry) * .05)))); const m = new T.MeshStandardMaterial({ color: 0x33444f, roughness: .25, metalness: .1, emissive: 0xffb04a, emissiveIntensity: 0 }); this.wm[id] = m; this.sc.add(new T.Mesh(g, m)); }
    /* сув */
    const wm = this.waterM = new T.MeshStandardMaterial({ color: 0x3d8fa3, roughness: .18, metalness: .1 }); wm.onBeforeCompile = s => { s.uniforms.uT = U.time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vP;uniform float uT;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat w=sin(vP.x*2.2-uT*2.6+sin(vP.y*3.))*sin(vP.y*4.+vP.x*.8+uT);diffuseColor.rgb+=smoothstep(.55,1.,w)*.22;'); };
    const wa = new T.Mesh(new T.PlaneGeometry(118, .8).rotateX(-PI / 2), wm); wa.position.set(0, .1, -2.85); const rv = new T.Mesh(new T.PlaneGeometry(300, 13).rotateX(-PI / 2), wm); rv.position.set(0, .07, -37.5); wa.receiveShadow = rv.receiveShadow = true; this.sc.add(wa, rv);
    /* Тоҳирнинг машинаси */
    const v = new Bag(); v.box(1.5, 1.15, 3.3, '#f2f3ef', 0, .35, 0); v.box(1.52, .5, 2.5, '#33414b', 0, .95, .05); v.box(1.42, .1, 3, '#f2f3ef', 0, 1.5, 0); v.box(1.54, .16, .1, '#444', 0, .35, 1.66); [[-.7, 1.05], [.7, 1.05], [-.7, -1.05], [.7, -1.05]].forEach(q => v.add(new T.CylinderGeometry(.32, .32, .22, 12), '#1d1f22', q[0], .32, q[1], 0, 1, 1, 1, 0, PI / 2)); [-.5, .5].forEach(k => v.box(.28, .18, .05, '#ffe9b0', k, .65, 1.66)); this.van = v.mesh(this.mat); this.sc.add(this.van);
  }
  /* ================= табиат: фаслга қараб ================= */
  nature() {
    const T0 = []; const tr = (x, z, s, k) => T0.push([x, z, s, k]); this.chin = [-5.5, -5.5];
    for (let i = 0; i < 15; i++) { const x = -52 + i * 7.4; if (abs(x + 5.5) > 3 && abs(x) > 3 && !(x > 4 && x < 17) && !(x > -18 && x < -9)) tr(x, -3.95, 1, 'p'); }
    HOMES.forEach(([x, r], i) => { tr(x + 3.4, r < 0 ? -19.4 : 24, .75, 'f'); if (i % 2) tr(x - 3.3, r < 0 ? -25.9 : 30.8, .9, 'f'); tr(x + 5, r < 0 ? -26.8 : 31.5, 1.1, 'r'); });
    [[-27, 6], [-11, 7], [2.7, 11.5], [12.4, 9], [12, 17.5], [-13.2, 17.8], [25, -6.4], [16, -12.6], [3, -10.5], [-20, -8], [-24, -11], [-22.4, -5.6], [34.5, 5], [35, -9], [36, 12], [-35, 9], [-34, 16], [-46, 8]].forEach(q => tr(q[0], q[1], .9 + hash(q[0]) * .4, 'r'));
    for (let i = 0; i < 46; i++) { const a = hash('ta', i) * 6.283, d = 1 + hash('td', i) * .8; const x = cos(a) * 54 * d, z = sin(a) * 40 * d + 2; if (z < -29 && z > -46) continue; tr(x, z, .9 + hash('ts', i) * .6, i % 3 ? 'r' : 'p'); }
    this.trees = T0; this.treeG = new T.Group(); this.sc.add(this.treeG);
  }
  buildTrees(season, extra) {
    this.treeG.clear(); const b = new Bag(), L = new Bag(), cols = { spring: ['#8dbb57', '#a3c963', '#7fb04f'], summer: ['#4e8b3a', '#5c9a41', '#3f7a35'], autumn: ['#d99a2b', '#c8672a', '#b8902f', '#a94a2a'], winter: [] }[season], bark = '#7a624c', bl = season === 'spring';
    const pick = i => cols[floor(hash('c', i) * cols.length)], list = extra ? this.trees.concat(Array.from({ length: 12 }, (_, i) => [(i < 6 ? -48 + i * 7.4 : 11 + (i - 6) * 6.6), 3.7, .55, i % 2 ? 'f' : 'p'])) : this.trees;
    list.forEach(([x, z, s, k], i) => {
      if (k === 'p') { b.cyl(.14 * s, 5.4 * s, bark, x, 0, z, .05, 6); if (cols.length) { L.ball(.75 * s, pick(i), x, 3.3 * s, z, 2.6); L.ball(.5 * s, pick(i + 9), x + .1, 5.2 * s, z, 2.1); } else for (let j = 0; j < 9; j++) b.add(new T.CylinderGeometry(.012, .04, 1.5 * s, 4), bark, x + cos(j * 2.4) * .22 * s, (2 + j * .4) * s, z + sin(j * 2.4) * .22 * s, -j * 2.4, 1, 1, 1, 0, -.28); }
      else { const h = (k === 'f' ? 1.5 : 1.9) * s; b.cyl(.17 * s, h, bark, x, 0, z, .11 * s, 6); if (cols.length) { const c = k === 'f' && bl ? ['#f3c6d5', '#f8dfe6', '#eeb0c6'] : null; for (let j = 0; j < 4; j++) { const a = j * 1.9 + i, q = j ? .62 * s : 0; L.ball((j ? .78 : 1.05) * s, c ? c[j % 3] : pick(i + j), x + cos(a) * q, h + (.5 + (j % 2) * .45) * s, z + sin(a) * q, .85); } } else for (let j = 0; j < 7; j++) { const a = j * .9 + i; b.add(new T.CylinderGeometry(.015, .055 * s, 1.5 * s, 4), bark, x + cos(a) * .42 * s, h + .5 * s, z + sin(a) * .42 * s, -a, 1, 1, 1, 0, -.62 - (j % 2) * .2); } }
    });
    /* чинор */
    const [cx, cz] = this.chin; b.cyl(.95, 3.4, '#9a8a72', cx, 0, cz, .6, 10); for (let j = 0; j < 7; j++) { const a = j * .9; b.add(new T.CylinderGeometry(.09, .3, 3.6, 6), '#a39478', cx + cos(a) * 1.2, 4.4, cz + sin(a) * 1.2, -a, 1, 1, 1, 0, -.68); if (!cols.length) for (let q = 0; q < 3; q++) b.add(new T.CylinderGeometry(.02, .07, 1.7, 4), '#a39478', cx + cos(a + q * .3 - .3) * 2.5, 6.1 + q * .3, cz + sin(a + q * .3 - .3) * 2.5, -a - q * .3, 1, 1, 1, 0, -.5); }
    if (cols.length) for (let j = 0; j < 11; j++) { const a = j * 1.1, q = j < 7 ? 2.5 : 1.2; L.ball(1.65, pick(j + 50), cx + cos(a) * q, 5.6 + (j % 3) * .75 + (j > 6 ? 1 : 0), cz + sin(a) * q, .82); }
    /* ўт, гул, барг */
    if (season !== 'winter') for (let i = 0; i < 150; i++) { const x = (hash('gx', i) - .5) * 100, z = (hash('gz', i) - .5) * 60 + 2; if (abs(z) < 4 || abs(z + 16) < 2 || abs(z - 20) < 2 || abs(x) < 3) continue; season === 'autumn' ? L.box(.3, .02, .3, pick(i), x, .03, z, i) : L.ball(.13, season === 'spring' ? ['#d8342f', '#e8c13a', '#d8342f'][i % 3] : '#7fa04c', x, .12, z, .8, 0); }
    /* экин */
    for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const x = -44.3 + j * .95, z = -12.4 + i * 1.25; if (season === 'winter') { if ((i + j) % 4 === 0) L.ball(.12, '#8c9a5a', x, .22, z, .6, 0); } else if (season === 'autumn') L.ball(.22, j % 3 ? '#b88f3a' : '#d98324', x, .28, z, .8, 0); else L.ball(season === 'summer' ? .33 : .17, '#5f9a3f', x, .28, z, 1, 0); }
    this.treeG.add(b.mesh(this.mat)); if (L.g.length) this.treeG.add(L.mesh(this.mat));
    const g1 = C({ spring: '#93a95c', summer: '#a8a45e', autumn: '#b39a5f', winter: '#a5916c' }[season]), g2 = C('#c0a67c'), p = this.ground.geometry.attributes.position, c = new T.Color(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); c.copy(g1).lerp(g2, cl(.95 - Math.hypot(x / 40, z / 30) * .6 + (hash(i) - .5) * .35)); c.toArray(this.gc, i * 3); } this.ground.geometry.attributes.color.needsUpdate = true;
  }
  /* ================= қурилиш, байрам ================= */
  buildDyn(t, d) {
    const sg = [...Object.entries(S.proj).map(([k, p]) => k + (p.e <= t ? 1 : 0)), d.tree, isWedding(t), d.fest, !!S.set.dog, d.season].join(); if (sg === this.sig) return; this.sig = sg; this.dyn.clear(); this.buildTrees(d.season, projDone('trees')); this.glow = this.glow || []; this.glow.forEach(g => this.sc.remove(g)); this.glow = []; this.lamps = [];
    const b = new Bag(), on = k => projDone(k), wip = Object.entries(S.proj).find(([, p]) => p.e > t), bulb = [];
    if (on('lamps')) for (let i = 0; i < 9; i++) { const x = -36 + i * 9, z = 2.2; if (!x) continue; b.cyl(.07, 3.6, '#33434a', x, 0, z, .05, 6); b.box(.06, .06, .9, '#33434a', x, 3.55, z - .4); b.box(.3, .1, .4, '#33434a', x, 3.5, z - .8); this.lamps.push([x, 3.42, z - .8, 3.2]); }
    if (on('benches')) { for (let i = 0; i < 5; i++) { const a = .1 + i * .55, x = -5.5 + cos(a) * 2.6, z = -5.5 + sin(a) * 2.6; b.box(1.5, .1, .5, '#a7713c', x, .42, z, -a + PI / 2); b.box(.1, .42, .4, '#3f4a50', x, 0, z, -a + PI / 2); } for (let i = 0; i < 14; i++) b.ball(.2, d.season === 'winter' ? '#8a7a5a' : ['#d8435b', '#f0c13a', '#d86fa5'][i % 3], -5.5 + cos(i * .45) * 1.55, .2, -5.5 + sin(i * .45) * 1.55, .8, 0); }
    if (on('park')) { b.box(7.6, .06, 5, '#6fae62', 7, .05, 15.4); b.cyl(.06, 2.4, '#d8483a', 3.9, 0, 17); b.cyl(.06, 2.4, '#d8483a', 6.7, 0, 17); b.box(2.9, .1, .1, '#d8483a', 5.3, 2.35, 17); [4.7, 5.9].forEach(x => { b.box(.03, 1.7, .03, '#666', x - .22, .65, 17); b.box(.03, 1.7, .03, '#666', x + .22, .65, 17); b.box(.55, .06, .28, '#e8a13a', x, .6, 17); }); b.box(.9, .1, 2.6, '#3b9ed8', 9.6, 1, 15, 0, .55); b.box(1, .1, 1, '#e8c13a', 9.6, 1.65, 16.5); [[9.2, 16.1], [10, 16.1], [9.2, 16.9], [10, 16.9]].forEach(q => b.cyl(.05, 2.4, '#4f8a5b', q[0], 0, q[1])); b.cyl(.9, .12, '#d86fa5', 5, .35, 14.2, .9, 16); b.cyl(.08, .9, '#555', 5, 0, 14.2); }
    const goal = (x, c) => { [-1.2, 1.2].forEach(k => b.cyl(.06, 1.5, c, x, 0, 15.4 + k)); b.box(.1, .1, 2.5, c, x, 1.45, 15.4); };
    if (on('pitch')) { b.box(9.6, .05, 5.8, '#3f9a4c', -7, .05, 15.4); for (let i = 0; i < 4; i++) b.box(1.2, .012, 5.8, '#4fae5b', -10.6 + i * 2.4, .1, 15.4); [[9.4, .08, 0, 2.8], [9.4, .08, 0, -2.8], [.08, 5.6, 4.7, 0], [.08, 5.6, -4.7, 0], [.08, 5.6, 0, 0]].forEach(q => b.box(q[0], .02, q[1], '#fff', -7 + q[2], .11, 15.4 + q[3])); b.add(new T.RingGeometry(.9, .98, 24), '#fff', -7, .135, 15.4, 0, 1, 1, 1, -PI / 2); goal(-11.6, '#fff'); goal(-2.4, '#fff'); } else { goal(-11.3, '#8a6b48'); goal(-2.8, '#8a6b48'); }
    if (on('green')) { const g = new T.Mesh(new T.CylinderGeometry(2.2, 2.2, 7, 16, 1, false, 0, PI).rotateZ(PI / 2).rotateX(-PI / 2 * 0), new T.MeshStandardMaterial({ color: 0xd9f2ee, transparent: true, opacity: .45, roughness: .2, side: 2 })); g.rotation.x = -PI / 2; g.rotation.x = 0; g.position.set(-41, .05, 2 + 4.4); g.geometry = new T.CylinderGeometry(2.2, 2.2, 7, 16, 1, false, -PI / 2, PI); g.rotation.set(-PI / 2, 0, PI / 2, 'YXZ'); g.rotation.set(0, 0, 0); g.geometry.rotateX(-PI / 2); g.geometry.rotateY(PI / 2); this.dyn.add(g); for (let i = 0; i < 15; i++) b.ball(.3, '#5aa544', -43.8 + (i % 5) * 1.4, .35, 5.4 + floor(i / 5) * 1, 1, 0); }
    if (on('library')) { b.box(4.4, 2.8, 3.4, '#f0dfb8', -28.2, 0, 11); b.add(gable(5, 1.3, 4.2), '#7a3f56', -28.2, 2.8, 11); b.box(1, 2, .1, '#7a3f56', -28.2, 0, 9.28); [-1.4, 1.4].forEach(k => b.box(.9, 1, .1, '#ffd98a', -28.2 + k, 1.1, 9.28)); b.box(1.7, 1, .1, '#ffd98a', -28.2, 1.1, 12.72); for (let i = 0; i < 5; i++) b.box(.2, .5 + (i % 2) * .15, .3, ['#d8483a', '#2f7f9e', '#e8a13a', '#4f8a5b', '#6b5aa0'][i], -29 + i * .24, 4.2, 11); }
    if (on('river')) { b.box(6, .16, 3, '#a7713c', 30, .2, -29.2); [[-2.8, -1.3], [2.8, -1.3], [-2.8, 1.3], [2.8, 1.3]].forEach(q => b.cyl(.09, 2.6, BR2, 30 + q[0], 0, -29.2 + q[1])); b.box(6.6, .14, 3.6, '#c8553d', 30, 2.6, -29.2); b.box(2, .1, 1.4, '#b43a3a', 28.8, .42, -29.4); b.box(2, .1, 1.4, '#2f6f8f', 31.4, .42, -29.4); }
    if (wip) { const [x, z, w, h] = { lamps: [-8, 3.2, 3, 2], benches: [-3.6, -3.4, 3, 1.4], park: [7, 15.4, 6, 2.4], pitch: [-7, 15.4, 8, 1.6], trees: [-16, 3.6, 5, 1.2], green: [-41, 6.4, 6, 2.6], library: [-28.2, 11, 4.4, 3.4], river: [30, -29.2, 5.4, 2.8] }[wip[0]]; for (let i = 0; i <= 3; i++) for (const s of [-1, 1]) b.cyl(.06, h, '#c9a05c', x - w / 2 + i * w / 3, 0, z + s * 1.6, .06, 5); for (const y of [.5, 1]) for (const s of [-1, 1]) b.box(w + .4, .08, .3, '#b98a4a', x, h * y, z + s * 1.6); b.box(1.3, .5, .8, '#b5563c', x - w / 2 - 1.1, 0, z); b.box(1, .35, .7, '#d0c6b0', x + w / 2 + 1, 0, z + .6); }
    if (d.tree) { b.cyl(.2, 1, '#6b4a32', 0, .1, 0); for (let i = 0; i < 5; i++) b.add(new T.ConeGeometry(2 - i * .36, 1.7, 9), i % 2 ? '#1f6b43' : '#247a4c', 0, 1.6 + i * .95, 0, i); for (let i = 0; i < 52; i++) { const h = i / 52, r = 1.95 * (1 - h) + .12, a = i * 1.35; bulb.push([cos(a) * r, 1.1 + h * 4.9, sin(a) * r, ['#ff5a4a', '#ffd34a', '#5ad1ff', '#7dff8a'][i % 4]]); } bulb.push([0, 6.7, 0, '#ffe08a', .26]); }
    const wed = isWedding(t); if (wed || ['Наврўз', 'Рамазон ҳайити', 'Қурбон ҳайити', 'Мустақиллик куни'].includes(d.fest)) { for (let i = 0; i < 10; i++) { const a = i * .6283, x = cos(a) * 8, z = sin(a) * 8; b.cyl(.06, 3.4, '#b98a4a', x, 0, z); for (let j = 0; j < 6; j++) { const q = a + j * .105; bulb.push([cos(q) * 8, 3.3 - sin(j / 6 * PI) * .5, sin(q) * 8, ['#ffd34a', '#ff7a5a', '#ffe9b0'][j % 3], .09]); if (j % 2) b.box(.3, .34, .02, ['#d8435b', '#2f7f9e', '#e8a13a'][(i + j) % 3], cos(q) * 8, 2.6, sin(q) * 8, -q + PI / 2); } } }
    if (wed) { b.box(5, .3, 2.6, '#7a2c52', 0, .1, -6.4); b.box(5, 2.6, .12, '#f4e3ea', 0, .3, -7.6); for (let i = 0; i < 14; i++) b.ball(.26, i % 2 ? '#fff' : '#e86a92', -2.5 + i * .385, 2.9, -7.5, 1, 0); [[-4, 1.6], [0, 3.4], [4, 1.6]].forEach(q => { b.box(2.8, .1, 1, '#fff', q[0], .7, q[1]); b.box(.2, .7, .2, DK2, q[0], 0, q[1]); for (let i = 0; i < 5; i++) b.ball(.12, ['#d8483a', '#e8a13a', '#5aa544'][i % 3], q[0] - 1 + i * .5, .9, q[1], 1, 0); }); }
    if (d.fest === 'Наврўз') { b.cyl(.9, .7, '#2a2522', 0, .3, 0, 1.15, 16); b.cyl(1.05, .05, '#7a3f1e', 0, .95, 0, 1.05, 16); }
    if (S.set.dog) { b.box(.35, .3, .7, '#d9a45a', -6.9, .22, -3.9, .6); b.box(.3, .3, .3, '#d9a45a', -6.7, .42, -3.5, .6); b.box(.1, .14, .08, '#8a5a2e', -6.85, .68, -3.5); b.box(.1, .14, .08, '#8a5a2e', -6.6, .68, -3.42);[[-.12, -.2], [.12, -.2], [-.12, .2], [.12, .2]].forEach(q => b.box(.08, .24, .08, '#c08a42', -6.9 + q[0], 0, -3.9 + q[1])); }
    this.dyn.add(b.mesh(this.mat));
    this.bulbs = []; bulb.forEach(([x, y, z, c, s = .11]) => { const m = new T.Mesh(BL, new T.MeshBasicMaterial({ color: c })); m.scale.setScalar(s); m.position.set(x, y, z); m.userData.c = C(c); this.dyn.add(m); this.bulbs.push(m); });
    if (this.lamps.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.lamps.flatMap(l => l.slice(0, 3)), 3)); this.lampP = new T.Points(g, new T.PointsMaterial({ size: 5, map: glowTex(), color: 0xffcf88, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); this.dyn.add(this.lampP); const pg = new Bag(), mm = this.poolM = new T.MeshBasicMaterial({ map: glowTex(), color: 0xffb866, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 }); this.lamps.forEach(l => { const m = new T.Mesh(new T.PlaneGeometry(7, 7).rotateX(-PI / 2), mm); m.position.set(l[0], .16, l[2]); this.dyn.add(m); }); } else this.lampP = null;
  }
  /* ================= одамлар ================= */
  people() { this.ppl = {}; IDS.forEach(id => { const f = this.figure(PEOPLE[id].look, PEOPLE[id].kid, PEOPLE[id].age); f.userData.id = id; this.sc.add(f); this.ppl[id] = f; });
    this.extra = Array.from({ length: 8 }, (_, i) => { const w = i % 2; const f = this.figure({ b: ['#7d6b91', '#9a4b52', '#4a6a7f', '#b08a3f', '#55745a', '#a85a7a', '#5a5f78', '#3f8a86'][i], p: '#3a3a44', hat: w ? 'scarf' : ['doppi', 'cap', 'hair', 'doppi'][i >> 1], sc: ['#e8d8b0', '#c8553d', '#7fb7be', '#d9b0c8'][i >> 1], hc: '#2a2220', w }, 0, 30); f.scale.multiplyScalar(.97); this.sc.add(f); return f; });
    const bg = new T.Mesh(new T.IcosahedronGeometry(.17, 1), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .5 })); bg.castShadow = true; this.ball = bg; this.sc.add(bg);
    this.birds = Array.from({ length: 9 }, () => { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: 0xe6e8ea, side: 2 }), w = s => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.12, 0, 0, .16, s * .5, 0, 0], 3)); q.computeVertexNormals(); const e = new T.Mesh(q, m); g.add(e); return e; }; g.userData = { a: w(1), b: w(-1) }; this.sc.add(g); return g; });
    const hen = new Bag(); hen.ball(.2, '#c9793a', 0, .26, 0, .9); hen.ball(.1, '#c9793a', 0, .48, .16); hen.box(.05, .1, .1, '#d8342f', 0, .55, .16); hen.box(.05, .04, .1, '#e8b13a', 0, .46, .27); hen.box(.1, .16, .12, '#8a4a22', 0, .3, -.2, 0, .5); const hg = hen.mesh(this.mat); this.hens = [0, 1, 2, 3, 4].map(() => { const m = new T.Mesh(hg.geometry, this.mat); m.castShadow = true; this.sc.add(m); return m; }); }
  figure(l, kid, age) {
    const g = new T.Group(), b = new Bag(), sk = '#dba67c', skirt = l.w || l.long, F = l.fat ? 1.22 : 1;
    b.cyl(skirt ? .36 : .24 * F, skirt ? .95 : .62, l.b, 0, skirt ? .22 : .62, 0, .2 * F, 10); if (!skirt) b.cyl(.25 * F, .22, l.p, 0, .5, 0, .24 * F, 10); b.ball(.2 * F, l.b, 0, 1.2, 0, .7); b.cyl(.075, .14, sk, 0, 1.26, 0);
    if (l.apron) b.box(.34 * F, .62, .05, l.apron, 0, .55, .22 * F); if (l.long) b.box(.05, .9, .04, '#d9b45a', 0, .28, .3, 0, -.16);
    b.ball(.185, sk, 0, 1.52, 0, 1.12, 2); [-.065, .065].forEach(x => b.ball(.024, '#1d1512', x, 1.55, .172, 1.2, 0)); b.ball(.03, '#cf9468', 0, 1.5, .19, 1, 0);
    if (l.beard) { b.ball(.13, l.beard > 1 ? '#f0efea' : '#3a2a20', 0, 1.41, .09, l.beard > 1 ? 1.35 : .8); } else if (!l.w && !kid && age > 28) b.box(.13, .03, .04, '#2a1d16', 0, 1.465, .18);
    const H0 = l.hat, hr = age > 65 ? '#d8d6d0' : l.hc || '#241a15';
    if (H0 === 'doppi') { b.ball(.187, hr, 0, 1.54, -.025, 1.05); b.box(.29, .13, .29, '#17212b', 0, 1.66, 0, .2); b.box(.3, .035, .3, '#f1efe6', 0, 1.655, 0, .2); [[.08, .08], [-.08, .08], [.08, -.08], [-.08, -.08]].forEach(q => b.box(.05, .012, .05, '#f1efe6', q[0], 1.79, q[1])); }
    if (H0 === 'cap') { b.ball(.187, '#241a15', 0, 1.53, -.03, 1.05); b.ball(.2, l.hc, 0, 1.62, 0, .7); b.box(.24, .03, .2, l.hc, 0, 1.61, .2); } if (H0 === 'hair') { b.ball(.205, hr, 0, 1.58, -.045, .95); if (l.w) { b.cyl(.05, .6, hr, .07, .95, -.17, .07, 6); if (kid) { b.cyl(.05, .4, hr, -.2, 1.15, -.03); b.cyl(.05, .4, hr, .2, 1.15, -.03); b.ball(.06, '#fff', -.2, 1.53, -.03); b.ball(.06, '#fff', .2, 1.53, -.03); } } }
    if (H0 === 'scarf') { b.ball(.212, l.sc, 0, 1.56, -.04, 1.06); b.add(new T.ConeGeometry(.2, .4, 8), l.sc, 0, 1.3, -.13, 0, 1, 1, .7); } if (H0 === 'nurse') { b.ball(.2, '#3a2318', 0, 1.56, -.045, 1); b.box(.3, .14, .22, '#fff', 0, 1.67, 0); b.box(.1, .03, .02, '#d8483a', 0, 1.74, .115); b.box(.03, .1, .02, '#d8483a', 0, 1.705, .115); } if (H0 === 'turban') { b.add(new T.TorusGeometry(.17, .075, 8, 14), '#fbfaf4', 0, 1.66, 0, 0, 1, 1, 1, PI / 2); b.ball(.14, '#fbfaf4', 0, 1.7, 0, .8); }
    const body = b.mesh(this.mat); g.add(body); const limb = (col, end, L, r) => { const q = new Bag(); q.cyl(r * .85, L, col, 0, -L, 0, r, 7); end(q); const m = q.mesh(this.mat); return m; };
    const u = { L: [-1, 1].map(s => { const m = limb(skirt ? l.p : l.p, q => q.box(.13, .09, .24, '#241d19', 0, -.62, .04), .56, .085); m.position.set(s * .11 * F, .62, 0); g.add(m); return m; }), A: [-1, 1].map(s => { const m = limb(l.b, q => q.ball(.065, sk, 0, -.55, 0), .52, .068); m.position.set(s * .27 * F, 1.24, 0); m.rotation.z = s * .1; g.add(m); return m; }), body, cane: 0 };
    if (l.cane) { const q = new Bag(); q.cyl(.022, .95, '#6b4a2e', 0, 0, 0); q.box(.14, .04, .04, '#6b4a2e', 0, .93, 0); const m = q.mesh(this.mat); m.position.set(.38, 0, .16); g.add(m); u.cane = m; }
    const um = new Bag(); um.add(new T.ConeGeometry(.75, .32, 8), l.w ? '#c2477a' : '#2f4a63', 0, 2.15, 0); um.cyl(.015, 1, '#444', 0, 1.1, 0); u.um = um.mesh(this.mat); u.um.position.x = .22; u.um.visible = false; g.add(u.um);
    const s = kid ? (age < 10 ? .66 : age < 12 ? .72 : .8) : 1; g.scale.setScalar(s * 1.12); g.userData = u; u.ph = hash(l.b, age) * 6; return g;
  }
  pose(f, w, t, dt) {
    const u = f.userData, k = w.b.k, s = t / 1000 + u.ph; f.visible = !!w.show; if (!w.show) { u.px = undefined; return; }
    if (u.px === undefined || Math.hypot(u.px - w.x, u.pz - w.z) > 6) { u.px = w.x; u.pz = w.z; u.d = w.dir; u.y = w.y; } const e = 1 - Math.exp(-dt * 7); u.px += (w.x - u.px) * e; u.pz += (w.z - u.pz) * e; u.y += (w.y - u.y) * e; let dd = w.dir - u.d; dd = Math.atan2(sin(dd), cos(dd)); u.d += dd * (1 - Math.exp(-dt * 8)); u.spd = w.go;
    f.position.set(u.px, u.y, u.pz); f.rotation.y = u.d; const [l1, l2] = u.L, [a1, a2] = u.A; let L1 = 0, L2 = 0, A1 = 0, A2 = 0, by = 0, br = 0;
    if (w.go) { const v = w.run ? 11 : 7, am = w.run ? .9 : .5; L1 = sin(s * v) * am; L2 = -L1; A1 = -L1 * .9; A2 = L1 * .9; by = abs(cos(s * v)) * (w.run ? .09 : .035); }
    else if (k === 'sit') { L1 = L2 = -1.45; A1 = -.55 + sin(s * .7) * .08; A2 = sin(s * .45) > .8 ? -1.7 : -.6; by = -.42; }
    else if (k === 'work') { br = .28; A1 = -1 + sin(s * 5) * .45; A2 = -1 + sin(s * 5 + 1.2) * .45; }
    else if (k === 'sweep') { br = .25; A1 = A2 = -.7; a1.rotation.z = sin(s * 3) * .4; f.rotation.y += sin(s * 3) * .25; }
    else if (k === 'talk') { const q = sin(s * .6) > 0; A1 = q ? -.8 + sin(s * 4) * .35 : 0; A2 = q ? 0 : -.6 + sin(s * 3.4) * .3; by = sin(s * 2) * .012; }
    else if (k === 'play') { by = abs(sin(s * 5)) * .22; A1 = A2 = -2.4 - sin(s * 10) * .4; L1 = sin(s * 5) * .3; } else { by = sin(s * 1.6) * .01; A1 = sin(s * .9) * .06; }
    if (isWedding(t) && w.b.pl === 'square' && !w.go) { A1 = -2.6 + sin(s * 5) * .5; A2 = -2.4 - sin(s * 5) * .5; by = abs(sin(s * 5)) * .1; }
    f.position.y += by * f.scale.x; l1.rotation.x = L1; l2.rotation.x = L2; a1.rotation.x = A1; a2.rotation.x = A2; u.body.rotation.x = br; u.um.visible = isRain() && k !== 'sit'; if (u.um.visible) a2.rotation.x = -1.3; if (u.cane) u.cane.visible = k !== 'sit' || w.go;
  }
  /* ================= осмон ва заррачалар ================= */
  sky() {
    this.skyM = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: C('#6fa8dc') }, b: { value: C('#dfe9ee') } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b;void main(){float h=normalize(p).y;gl_FragColor=vec4(mix(b,a,smoothstep(-.02,.42,h)),1.);\n#include <colorspace_fragment>\n}' }); this.dome = new T.Mesh(new T.SphereGeometry(300, 24, 16), this.skyM); this.dome.frustumCulled = false; this.sc.add(this.dome);
    const st = []; for (let i = 0; i < 500; i++) { const a = hash('s', i) * 6.283, h = Math.asin(.04 + hash('q', i) * .9); st.push(cos(a) * cos(h) * 280, sin(h) * 280, sin(a) * cos(h) * 280); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(st, 3)); this.stars = new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); this.sc.add(this.stars);
  }
  particles() {
    const N = 1500, p = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) p[i] = Math.random(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); this.pcM = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, c: { value: new T.Vector3() }, snow: { value: 1 }, o: { value: .8 }, px: { value: 1 } }, vertexShader: 'uniform float t,snow,px;uniform vec3 c;void main(){vec3 q=position;float v=mix(2.2,.11,snow);q.y=fract(q.y-t*v*(.7+.6*fract(position.x*17.)));q.x=fract(q.x+snow*.02*sin(t+position.z*40.)+t*.006);vec3 w=(q-vec3(.5,0.,.5))*vec3(70.,26.,60.)+c;vec4 m=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*mix(150.,150.,snow)/-m.z*(.7+fract(position.z*9.));}', fragmentShader: 'uniform float snow,o;void main(){vec2 u=gl_PointCoord-.5;float a=snow>.5?smoothstep(.5,.12,length(u)):step(abs(u.x),.05)*smoothstep(.5,.1,abs(u.y));gl_FragColor=vec4(mix(vec3(.75,.85,.95),vec3(1.),snow),a*o);}' }); this.pc = new T.Points(g, this.pcM); this.pc.frustumCulled = false; this.sc.add(this.pc);
    const mk = n => Array.from({ length: n }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: smokeTex(), transparent: true, opacity: 0, depthWrite: false })); this.sc.add(s); return s; }); this.smk = mk(30);
    const fl = new T.PointLight(0xff7a2a, 0, 6, 2); fl.position.set(-11, 1.5, -5.2); this.fire = fl; this.sc.add(fl); const f = new T.Mesh(new T.CircleGeometry(.48, 14).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0xff8a3a })); f.position.set(-11, 1.16, -5.4); this.fireM = f; this.sc.add(f);
  }
  resize() { const w = this.cv.clientWidth || innerWidth, h = this.cv.clientHeight || innerHeight; const pr = min(devicePixelRatio || 1, this.lod ? 1.2 : 2); this.r.setPixelRatio(pr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w < h ? 34 : 28; this.cam.updateProjectionMatrix(); this.pcM.uniforms.px.value = pr; this.dirty = 1; }
  focus(x, z, d) { this.want = { x, z, d: d || this.dist }; }
  pan(dx, dy) { const k = this.dist * .0011 * (this.cam.fov / 30), c = cos(this.yaw), s = sin(this.yaw); this.tg.x = cl(this.tg.x - (dx * c + dy * 1.25 * s) * k * 1.5, -46, 40); this.tg.z = cl(this.tg.z - (-dx * s + dy * 1.25 * c) * k * 1.5, -30, 27); this.want = null; this.follow = null; }
  zoom(f) { this.dist = cl(this.dist * f, 15, 100); if (this.want) this.want.d = this.dist; }
  turn(a) { this.yaw += a; }
  scr(x, y, z) { const v = new T.Vector3(x, y, z).project(this.cam); return { x: (v.x + 1) / 2 * this.cv.clientWidth, y: (1 - v.y) / 2 * this.cv.clientHeight, ok: v.z < 1 }; }
  ground0(px, py) { const v = new T.Vector3(px / this.cv.clientWidth * 2 - 1, 1 - py / this.cv.clientHeight * 2, .5).unproject(this.cam).sub(this.cam.position); const k = -this.cam.position.y / v.y; return [this.cam.position.x + v.x * k, this.cam.position.z + v.z * k]; }
  frame(t, dt) {
    const d = dayInfo(t), s = sun(t), a = s.alt * 57.3, day = cl((a + 6) / 10), low = cl(1 - abs(a - 1) / 11), cloud = isFog() ? 1 : isRain() || isSnow() ? .85 : isCloud() ? .55 : 0; U.time.value = (t / 1000) % 1e4;
    U.snow.value += ((isSnow() ? 1 : W.t < 0 && W.code > 50 ? .6 : 0) - U.snow.value) * (this.dirty ? 1 : dt * .3); U.wet.value += ((isRain() ? 1 : 0) - U.wet.value) * (this.dirty ? 1 : dt * .3);
    this.buildDyn(t, d);
    if (this.follow) { const f = this.ppl[this.follow]; if (f && f.visible) this.want = { x: f.position.x, z: f.position.z, d: min(this.dist, 24) }; } if (this.want) { const k = 1 - Math.exp(-dt * 3.2); this.tg.x += (this.want.x - this.tg.x) * k; this.tg.z += (this.want.z - this.tg.z) * k; this.dist += (this.want.d - this.dist) * k; }
    const pit = mix(.5, .82, cl((this.dist - 15) / 70)), D = this.dist, cy = sin(pit) * D, ch = cos(pit) * D; this.cam.position.set(this.tg.x + sin(this.yaw) * ch, cy, this.tg.z + cos(this.yaw) * ch); this.cam.lookAt(this.tg.x, 1, this.tg.z); this.sc.fog.near = D * 1.25 + 14 - cloud * 8; this.sc.fog.far = (isFog() ? 1.7 : 3) * D + (isFog() ? 20 : 95);
    /* ёруғлик */
    const night = 1 - day, moonA = -.9; let az = s.az, al = max(s.alt, .1); if (a < -3) { az = moonA; al = .85; } const sx = sin(az), sz = -cos(az), R = 60; const L = this.sunL; L.target.position.set(this.tg.x, 0, this.tg.z); L.position.set(this.tg.x + sx * cos(al) * R, sin(al) * R, this.tg.z + sz * cos(al) * R); const sc = L.shadow.camera, q = min(46, D * .62 + 6); sc.left = -q; sc.right = q; sc.top = q; sc.bottom = -q; sc.near = 1; sc.far = 130; sc.updateProjectionMatrix();
    const up = cl((a + 2.5) / 6); L.intensity = a < -3 ? cl((-a - 3) / 5) * .75 * (1 - cloud * .5) : up * 3.5 * (1 - cloud * .72); L.color.copy(a < -3 ? C('#8fb0ff') : C('#fff3df').lerp(C('#ff9a4d'), low * .85));
    this.hem.intensity = mix(1.25, 2.35, day) * (1 + cloud * .15 + low * up * .4); this.hem.color.copy(C('#4a639c').lerp(C('#cfe2ff'), day).lerp(C('#dfe3e6'), cloud * .5 * day)); this.hem.groundColor.copy(C('#1f2233').lerp(C('#a98c66'), day)); this.r.toneMappingExposure = mix(1.05, .95, day);
    const top = C('#0a1230').lerp(C('#3d86c9'), day).lerp(C('#8d98a3').multiplyScalar(mix(.18, 1, day)), cloud * .9), bot = C('#1a2748').lerp(C('#d3e4ea'), day).lerp(C('#ff9d5c'), low * .75 * (1 - cloud * .7)).lerp(C('#b9c0c6').multiplyScalar(mix(.2, 1, day)), cloud * .85); this.skyM.uniforms.a.value.copy(top); this.skyM.uniforms.b.value.copy(bot); this.sc.fog.color.copy(bot); this.dome.position.copy(this.cam.position); this.stars.position.copy(this.cam.position); this.stars.material.opacity = cl(1 - day * 1.6) * (1 - cloud);
    this.waterM.color.copy(C('#16324a').lerp(C(cloud > .5 ? '#6b8a92' : '#3d95ab'), day));
    /* дераза, чироқ */
    const dark = cl(1 - (a + 5) / 7 + cloud * .15), home = {}; const ps = {}; IDS.forEach(id => { const w = ps[id] = where(id, t), h = PEOPLE[id].home; if (w.b.pl.startsWith('home') && !w.go && !/ухла|мизғ/.test(w.b.a)) home[w.b.pl.slice(4)] = 1; if (!w.go && w.b.in) home[w.b.pl] = 1; if (['bakery', 'tea', 'shop', 'work', 'clinic'].includes(w.b.pl)) home[w.b.pl] = 1; });
    for (const id in this.wm) { const w = this.wm[id], v = dark * (home[id] ? 1.7 : 0); w.emissiveIntensity += (v - w.emissiveIntensity) * (this.dirty ? 1 : min(1, dt * 1.5)); }
    this.pl[0].intensity = dark * (d.tree || isWedding(t) ? 70 : this.lamps.length ? 50 : 14); this.pl[1].intensity = dark * (home.tea ? 34 : 0); this.pl[2].intensity = dark * (home.bakery ? 22 : 0); this.pl[3].intensity = dark * 14; if (this.lampP) { this.lampP.material.opacity = dark * .85; this.poolM.opacity = dark * .5; } this.bulbs.forEach((b, i) => { const q = dark > .1 ? .55 + .45 * sin(t / 420 + i * 1.7) : .45; b.material.color.copy(b.userData.c).multiplyScalar(.4 + q); });
    const bake = ps.abdulla.b.pl === 'bakery'; this.fireM.visible = bake; this.fire.intensity = bake ? (8 + sin(t / 90) * 2 + sin(t / 37)) * mix(.35, 1, dark) : 0;
    /* одамлар */
    IDS.forEach(id => this.pose(this.ppl[id], ps[id], t, dt)); this.ps = ps; const hr = new Date(t).getHours() + new Date(t).getMinutes() / 60, n = hr < 5.5 || hr > 23 ? 0 : hr < 7 || hr > 21 ? 2 : 8;
    this.extra.forEach((f, i) => { const P = 95e3 + i * 13e3, k = floor(t / P + i * .37), u = (t / P + i * .37) - k, dr = hash('e', i, k) < .5 ? 1 : -1, ln = floor(hash('l', i, k) * 4), z = [1.1, -1, -15.6, 20.4][ln], X = ln < 2 ? 58 : 31; const x = dr * (-X + 2 * X * u); this.pose(f, { x, z: z + sin(i) * .3, y: 0, dir: dr * PI / 2, go: 1, show: i < n && hash('sh', i, k) < .75, b: { k: 'walk', pl: '' } }, t, dt); });
    /* машина */
    { const c = current('tohir', t), b = c.b, dn = 14e3, el = t - c.s; let vx = 30.6, vz = 17, ry = PI, vis = b.pl !== 'away'; if (b.pl === 'away') { const w0 = 6e4, q = (el - w0) / dn; if (q < 0) vis = true; else if (q < 1) { vis = true; const z = q * 80; if (z < 17) { vx = 30; vz = 17 - z; ry = PI; } else { vx = 30 + (z - 17); vz = .9; ry = PI / 2; } } } this.van.visible = vis; this.van.position.set(vx, 0, vz); this.van.rotation.y = ry; if (b.pl === 'away' && el < 6e4 + dn) this.ppl.tohir.visible = el < 5e4 && this.ppl.tohir.visible; }
    { const pl = IDS.filter(i => ps[i].b.pl === 'pitch' && !ps[i].b.in && ps[i].show); const B = this.ball; B.visible = true; if (pl.length) { const P = 1700, k = floor(t / P), u = t / P - k, g = j => { const id = pl[floor(hash('b', j) * pl.length)], w = this.ppl[id].position; return hash('gl', j) < .3 ? { x: hash('gs', j) < .5 ? -11.4 : -2.8, z: 15.4 + hash('gz', j) - .5 } : { x: w.x + .4, z: w.z + .3 }; }, p = g(k), q = g(k + 1); B.position.set(mix(p.x, q.x, u), .28 + sin(u * PI) * 1.1 * hash('h', k), mix(p.z, q.z, u)); } else B.position.set(-10.4, .28, 17.3); }
    this.birds.forEach((b, i) => { const v = day > .3 && !isRain(); b.visible = v; if (!v) return; const q = t / 5200 + i * .11, r = 13 + sin(t / 17e3) * 7 + i % 3; b.position.set(cos(q) * r - 2 + (i % 3), 12 + sin(q * 2 + i) * 1.4 + i * .15, sin(q) * r * .8 - 5); b.rotation.y = -q; const f = sin(t / 70 + i) * .7; b.userData.a.rotation.z = f; b.userData.b.rotation.z = -f; });
    this.hens.forEach((h, i) => { h.visible = day > .25; const P = 4e3 + i * 700, k = floor(t / P), u = cl((t / P - k) * 2.6), g = j => [-10.4 + hash('hx', i, j) * 3.6, -19.9 + hash('hz', i, j) * 1.7], p = g(k), q = g(k + 1); h.position.set(mix(p[0], q[0], u), u > 0 && u < 1 ? abs(sin(t / 60)) * .05 : 0, mix(p[1], q[1], u)); h.rotation.y = Math.atan2(q[0] - p[0], q[1] - p[1]); h.rotation.x = u >= 1 ? max(0, sin(t / 160 + i)) * .5 : 0; });
    /* тутун */
    const src = []; if (bake) src.push([-11, 1.4, -5.4, 1.3]); if (home.tea) src.push([5.2, 1.6, -6, .6]); if (W.t < 12) this.chim.forEach(c => { if (home[c[3]] || (hr > 5 && hr < 22 && c[3] % 2)) src.push([c[0], c[1], c[2], .8]); });
    this.smk.forEach((m, i) => { const o = src.length && src[i % src.length]; if (!o || i >= src.length * 5) { m.visible = false; return; } m.visible = true; const u = (t / 5200 + hash('sm', i)) % 1; m.position.set(o[0] + u * u * 1.8 + sin(i + u * 4) * .15, o[1] + u * 3.6, o[2] + sin(i * 2 + u * 3) * .2); m.scale.setScalar((.5 + u * 1.9) * o[3]); m.material.opacity = sin(u * PI) * .34 * mix(.35, 1, day); });
    this.pc.visible = isRain() || isSnow(); if (this.pc.visible) { const u = this.pcM.uniforms; u.t.value = (t / 1000) % 1000; u.snow.value = isSnow() ? 1 : 0; u.c.value.set(this.tg.x, 0, this.tg.z); u.o.value = isSnow() ? .9 : .5; }
    this.dirty = 0; this.r.render(this.sc, this.cam);
  }
}
const BR2 = '#8a5a3a', DK2 = '#5a3f2a', BL = new T.SphereGeometry(1, 8, 6); let _g, _s;
function tex(f) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); f(x); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
function glowTex() { return _g ||= tex(x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.2, 'rgba(255,255,255,.38)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }); }
function smokeTex() { return _s ||= tex(x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, 'rgba(235,235,238,.85)'); g.addColorStop(1, 'rgba(235,235,238,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }); }
