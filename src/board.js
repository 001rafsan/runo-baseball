// The diamond on the table: home plate at your end, three bases, the mound, fielders in the field colour and the batter
// and runners in the batting colour. Pitches fly in, hits fly out, runners run the bases.
import { THREE, PI, V, INK, ink, lights, slab, piece, recolor, clock, hop, pulse, boardRoot, inkText, die as makeDie } from './kit3d.js';
import { L } from './scene.js';

export const TEAM = ['#e5233a', '#1f78e0'];
const W = 6.9, D = 4.7;
const BASE = [V(0, .13, 1.7), V(1.55, .13, .2), V(0, .13, -1.3), V(-1.55, .13, .2)]; // home, 1st, 2nd, 3rd
const MOUND = V(0, .13, .25);
function paint(g, w, h) {
  const k = w / W, P = v => [(v.x + W / 2) * k, (v.z + D / 2) * k];
  g.fillStyle = '#3f9a3a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(...P(BASE[0]), (i + 1) * 70, 0, 7); g.lineWidth = 30; g.strokeStyle = i % 2 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.05)'; g.stroke(); }
  g.fillStyle = '#c98a4b'; g.beginPath(); g.moveTo(...P(BASE[0].clone().add(V(0, 0, .45)))); g.lineTo(...P(BASE[1].clone().add(V(.45, 0, 0)))); g.lineTo(...P(BASE[2].clone().add(V(0, 0, -.45)))); g.lineTo(...P(BASE[3].clone().add(V(-.45, 0, 0)))); g.closePath(); g.fill();
  g.fillStyle = '#3f9a3a'; g.beginPath(); g.moveTo(...P(BASE[0].clone().add(V(0, 0, -.45)))); g.lineTo(...P(BASE[1].clone().add(V(-.45, 0, 0)))); g.lineTo(...P(BASE[2].clone().add(V(0, 0, .45)))); g.lineTo(...P(BASE[3].clone().add(V(.45, 0, 0)))); g.closePath(); g.fill();
  g.fillStyle = '#c98a4b'; g.beginPath(); g.arc(...P(MOUND), .3 * k, 0, 7); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 6; for (const b of [1, 3]) { const a = P(BASE[0]), c = BASE[b].clone().sub(BASE[0]).multiplyScalar(2.2).add(BASE[0]); g.beginPath(); g.moveTo(...a); g.lineTo(...P(c)); g.stroke(); }
  g.save(); g.globalAlpha = .9; inkText(g, 'RUNO BASEBALL', w / 2, h * .06, 40, '#ffe9a8'); g.restore();
  g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10);
}
export function createBoard({ scene, camera }) {
  lights(scene);
  const root = boardRoot(scene, .25), C = clock(); slab(root, W, D, paint, { edge: '#1f4f1c' });
  for (let b = 1; b < 4; b++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.24, .05, .24), new THREE.MeshLambertMaterial({ color: '#fff' })), o = new THREE.Mesh(m.geometry, ink); o.scale.setScalar(1.15); m.rotation.y = PI / 4; o.rotation.y = PI / 4; m.position.copy(BASE[b]).setY(.16); o.position.copy(m.position); root.add(o, m); }
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .04, 5), new THREE.MeshLambertMaterial({ color: '#fff' })); plate.position.copy(BASE[0]).setY(.16); root.add(plate);
  const FIELD = [MOUND, BASE[0].clone().add(V(0, 0, .5)), BASE[1].clone().add(V(-.15, 0, -.35)), BASE[2].clone().add(V(.45, 0, .2)), BASE[3].clone().add(V(.15, 0, -.35)), V(-2.3, .13, -1.6), V(0, .13, -2.0), V(2.3, .13, -1.6)];
  const fielders = FIELD.map(v => { const o = piece('#1f78e0', 'pawn', { scale: .6 }); o.position.copy(v); root.add(o); return o; });
  const batter = piece('#e5233a', 'pawn', { scale: .75 }); root.add(batter);
  const runners = [0, 1, 2].map(() => { const o = piece('#e5233a', 'pawn', { scale: .68 }); root.add(o); o.visible = false; return o; });
  const ball = piece('#fbf4dc', 'ball', { scale: .32 }); root.add(ball);
  const dice = makeDie(root, C, { size: .32 }); dice.mesh.position.set(-3, .3, 1.95);
  let state = null;
  const bat = G => G.half;
  const atBat = () => BASE[0].clone().add(V(-.32, 0, 0));
  function place(G) {
    const t = bat(G); fielders.forEach(o => recolor(o, TEAM[1 - t])); recolor(batter, TEAM[t]); runners.forEach(o => recolor(o, TEAM[t]));
    batter.position.copy(atBat()); batter.visible = !G.over; runners.forEach((o, b) => { o.visible = G.bases[b] >= 0 && !G.over; if (o.visible) o.position.copy(BASE[b + 1]); });
    ball.position.copy(MOUND).setY(.55); ball.visible = !G.over;
    batter.userData.ring.visible = !G.over && G.phase === 'swing'; fielders[0].userData.ring.visible = !G.over && G.phase === 'pitch';
  }
  const fly = (to, h, dur) => { const a = ball.position.clone(); return C.tween(dur, e => { ball.position.lerpVectors(a, to, e); ball.position.y += Math.sin(PI * e) * h; }); };
  async function run(o, from, steps) { let b = from; for (let i = 0; i < steps; i++) { b++; await hop(C, o, BASE[b % 4].clone(), { h: .15, dur: .16 }); } return b; }
  return {
    root,
    async sync(G, viewer, { instant = false, res } = {}) {
      if (!instant && res && state && res.t === 'swing') {
        ball.position.copy(MOUND).setY(.55); await fly(BASE[0].clone().setY(.4), .15, .32);
        if (res.hit) {
          const n = res.hit, far = [null, V((Math.random() - .5) * 2.6, .2, -1.2), V((Math.random() > .5 ? 1 : -1) * 2.0, .2, -1.9), V((Math.random() > .5 ? 1 : -1) * 2.7, .2, -1.2), V((Math.random() - .5) * 2, 2.6, -3.4)][n];
          const jobs = [fly(far, n === 4 ? 1.8 : 1 + n * .3, .7)];
          // runners already on base move n bases (or are forced on a walk); the batter runs too
          res.from.forEach((p, b) => { if (p >= 0) jobs.push(run(runners[b], b + 1, Math.min(n, 3 - b)).then(e => { if (e >= 4) runners[b].visible = false; })); });
          jobs.push(run(batter, 0, Math.min(n, 4))); await Promise.all(jobs); if (n === 4) await C.wait(.2);
        } else if (res.out) { const f = fielders[2 + Math.floor(Math.random() * 6)]; await fly(f.position.clone().setY(.45), 1.2, .55); }
        else if (res.walk) { await fly(BASE[0].clone().add(V(0, .3, .5)), .05, .15); const jobs = [run(batter, 0, 1)]; if (res.from[0] >= 0) { jobs.push(run(runners[0], 1, 1)); if (res.from[1] >= 0) { jobs.push(run(runners[1], 2, 1)); if (res.from[2] >= 0) jobs.push(run(runners[2], 3, 1)); } } await Promise.all(jobs); }
        else await fly(BASE[0].clone().add(V(0, .3, .5)), .05, .15);
        await C.wait(.2);
      }
      state = G; place(G);
    },
    hilite() {},
    async roll(v, ms) { await dice.roll(v, ms); },
    show(v) { dice.show(v); },
    update(dt, T) { root.scale.setScalar(L.tall ? .86 : 1); root.position.z = L.tall ? -.45 : .25; C.update(dt); pulse([batter, fielders[0]], T); },
    clear() {},
  };
}
