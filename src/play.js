// What RUNO Baseball shows: the line score, the count, outs and runners, and the pitch or swing buttons
import { PITCHES, SWINGS } from './engine.js';
import { TEAM } from './board.js';
const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]), TN = ['লাল দল', 'নীল দল'];
const HIT = { 1: 'সিঙ্গেল', 2: 'ডাবল', 3: 'ট্রিপল', 4: 'হোম রান' };
export default {
  tapRolls: false,
  badge: (G, p) => bn(G.runs[p % 2]),
  made: (G, p) => G.half === p % 2 && !G.over,
  color: (G, p) => TEAM[p % 2],
  status(G, p, me, on) { if (G.over) return TN[p % 2]; if (on) return G.phase === 'pitch' ? 'পিচ বাছছে' : 'ব্যাট হাতে'; return G.half === p % 2 ? 'ব্যাটিং' : 'ফিল্ডিং'; },
  score(G, name, me) {
    const t = me % 2, base = G.bases.map(b => b >= 0 ? '◆' : '◇').join('');
    let h = `<b>${TN[0]} ${bn(G.runs[0])} - ${bn(G.runs[1])} ${TN[1]}</b> · ইনিংস ${bn(G.inning)}/${bn(G.innings)} ${G.half ? '▼' : '▲'}<br>বল ${bn(G.balls)} · স্ট্রাইক ${bn(G.strikes)} · আউট ${bn(G.outs)} · বেস ${base}<br>তুমি: ${TN[t]} (${G.half === t ? 'ব্যাটিং' : 'ফিল্ডিং'})`;
    if (!G.over && G.turn === me) h += G.phase === 'pitch' ? ' · গোপনে পিচ বাছো' : ' · পিচ আসছে: কী করবে?';
    return h;
  },
  buttons(G, me) {
    if (G.over || G.turn !== me) return [];
    if (G.phase === 'pitch') return Object.entries(PITCHES).map(([k, n], i) => ({ label: n, a: { t: 'pitch', k }, cls: ['red', 'blue', 'alt'][i] }));
    const tip = { power: 'বড় হিট', contact: 'নিরাপদ', take: 'বল গুনতে' }, short = { power: 'পাওয়ার', contact: 'কনট্যাক্ট', take: 'ছেড়ে দাও' };
    return Object.entries(SWINGS).map(([k, n], i) => ({ html: `${short[k]}<small>${tip[k]}</small>`, a: { t: 'swing', k }, cls: ['red', 'green', 'alt'][i] }));
  },
  botWait: () => 650,
  why: () => 'এখন তোমার পালা নয়',
  async show(ctx, p, a, res) {
    const { sfx } = ctx; if (!res) return;
    if (res.t === 'pitch') { sfx.whoosh(); return; }
    const pitch = PITCHES[res.pitch];
    if (res.hit) { if (res.hit === 4) { sfx.win(); ctx.burst('হোম রান!', '#ffe14a'); ctx.act(p, 'joy', 2); } else { sfx.hit(res.hit); ctx.burst(HIT[res.hit] + '!', '#fff'); } if (res.scored) ctx.say(p, `${bn(res.scored)} রান!`, 'joy'); }
    else if (res.out) { sfx.no(); ctx.say(p, `${pitch}, ধরা পড়ল: আউট`, 'cry'); }
    else if (res.k3) { sfx.no(); ctx.burst('স্ট্রাইক আউট!', '#ff5a6e'); ctx.act(res.by, 'joy', 1); }
    else if (res.walk) { sfx.special(); ctx.say(p, 'চার বল: হেঁটে বেসে', 'joy'); if (res.scored) ctx.toast(`${bn(res.scored)} রান`); }
    else ctx.say(res.by, `${pitch}: ${res.r === 'B' ? 'বল' : res.r === 'F' ? 'ফাউল' : 'স্ট্রাইক'}`, '');
    if (res.side && !res.end) { await ctx.sleep(500); ctx.toast('তিন আউট: দল বদল'); }
    await ctx.sleep(120);
  },
  end(G) { const tie = G.runs[0] === G.runs[1], rows = [...Array(G.n).keys()].sort((a, b) => G.runs[b % 2] - G.runs[a % 2]).map(p => [p, `${bn(G.runs[p % 2])} রান`, `${TN[p % 2]} · হিট ${bn(G.hits[p % 2])} · হোম রান ${bn(G.hrs[p % 2])}`]); return { title: tie ? 'ড্র!' : null, rows, goal: `${G.line[0].map(bn).join(' ')} / ${G.line[1].map(bn).join(' ')}` }; },
};
