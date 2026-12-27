// What the menu, the rules page and the cards of RUNO Baseball say and look like
const BIG = { F: 'FAST', C: 'CURVE', H: 'HOME RUN', S: 'STRIKE' }, SUB = { F: 'ফাস্টবল', C: 'কার্ভবল', H: 'হোম রান', S: 'স্ট্রাইক' };
export default {
  // the menu's mood (vibe.js) and the game's own place (public/home)
  vibe: { name: 'baseball', motif: 'dust', start: 'প্লে বল', line: 'ব্যাট হাতে ডায়মন্ড ঘুরে এসো', vars: { hot: '#e3263c', ink: '#ffffff', r: '4px', skew: '0deg', track: '.01em' }, keys: [['Enter', 'শুরু'], ['← →', 'কতজন'], ['Esc', 'মেনু']] },
  home: { bg: '#07070a', ember: '#ffe2b0', glow: [1, 0.75, 0.4], core: [1, 0.95, 0.8] },
  key: 'baseball', tag: 'BASEBALL', top: 'PITCH · SWING', piece: 'রান',
  showcase: [['r', 'F'], ['b', 'C'], ['y', 'H'], ['g', 'S'], ['r', 'C'], ['b', 'F'], ['o', 'H'], ['g', 'F'], ['p', 'S'], ['x', 'back']],
  toss: [['r', 'F'], ['b', 'C'], ['y', 'H'], ['g', 'S'], ['o', 'F'], ['p', 'C'], ['r', 'H'], ['b', 'S']],
  face(g, c, v, K) { K.card(c, BIG[v] || v, v, SUB[v] || ''); },
  modes: { 2: 'এক বনাম এক', 4: 'দুই বনাম দুই' },
  look: {
    classic: {
      2: { title: 'DIAMOND', chip: 'লাল দল বনাম নীল দল', light: ['#c4142f', '#1559c9'], extra: ['ইনিংস', 'ছয় ইনিংসের ম্যাচ।'] },
      4: { title: 'LEAGUE', chip: 'জুটিতে ম্যাচ', light: ['#e0561a', '#1559c9'], extra: ['পালা', 'দলের দুজন পালা করে ব্যাট আর পিচ।'] },
    },
    quick: {
      2: { title: 'SLUGGER', chip: 'দ্রুত · তিন ইনিংস', light: ['#d11f2a', '#1a8f3c'], extra: ['৩ ইনিংস', 'ছোট ম্যাচ।'] },
      4: { title: 'HOMERUN', chip: 'দ্রুত · জুটিতে', light: ['#c21f6e', '#0f86b8'], extra: ['৩ ইনিংস', 'জুটিতে ছোট ম্যাচ।'] },
    },
  },
  variants: {
    classic: { name: 'ক্লাসিক', cards: 'ছয় ইনিংস, তিন আউটে দল বদল।', last: ['জয়', 'শেষ ইনিংসের পরে বেশি রান।'], word: 'DIAMOND' },
    quick: { name: 'দ্রুত', cards: 'তিন ইনিংস, তিন আউটে দল বদল।', last: ['জয়', 'শেষ ইনিংসের পরে বেশি রান।'], word: 'SLUGGER' },
  },
  rules: `<li>পিচার গোপনে বাছে <b>ফাস্টবল</b>, <b>কার্ভবল</b> বা <b>চেঞ্জ-আপ</b>। ব্যাটার জবাব দেয় <b>পাওয়ার সুইং</b>, <b>কনট্যাক্ট সুইং</b> বা <b>ছেড়ে দাও</b>।</li>
<li>একটা ছক্কা ফল ঠিক করে। পাওয়ার সুইং ফাস্টবলে সবচেয়ে ভালো, কনট্যাক্ট কার্ভবলে। ছেড়ে দিলে বল বা স্ট্রাইক।</li>
<li>তিন স্ট্রাইকে আউট, চার বলে হেঁটে প্রথম বেসে। ফাউল একটা স্ট্রাইক, তবে তৃতীয় স্ট্রাইক হয় না।</li>
<li>সিঙ্গেল, ডাবল, ট্রিপলে সব রানার ততো বেস এগোয়; হোম রানে সবাই ঘরে। হোমে পৌঁছালে এক রান।</li>
<li>তিন আউটে দল বদল। লাল দল আগে ব্যাট করে।</li>
<li class="rm">ক্লাসিক: ছয় ইনিংস।</li><li class="rc">দ্রুত: তিন ইনিংস।</li>
<li>সমান রানে বাড়তি ইনিংস (সর্বোচ্চ তিনটে)। ৪ জনে মুখোমুখি বসা দুজন এক দল।</li>`,
};
