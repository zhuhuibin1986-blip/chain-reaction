// Chain Reaction — the two-letter word-chain game.
//
// The twist: every word you play must start with the LAST TWO LETTERS of
// the word before it. CASTLE -> LEMON (LE) -> ONION (ON) -> ... A round
// also has a spark letter: any word containing it earns +50. 90 seconds,
// streaks pay extra, and a chain that hits a dead end is completed (+25)
// and a fresh word is dealt. ?shot=start|play|end stages a scene for
// screenshots instead of running the loop.
import { WORDS } from './words.js';

const WORD_SET = new Set(WORDS);
const START_WORDS = ['CASTLE', 'GARDEN', 'PLANET', 'BRIDGE', 'MARKET', 'SILVER', 'ORANGE', 'POCKET', 'WINTER', 'FARMER'];
const SPARK_LETTERS = ['A', 'E', 'I', 'O', 'N', 'R', 'S', 'T', 'L'];
const GAME_SECONDS = 90;
const BEST_KEY = 'chain-reaction-best';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const state = {
  screen: 'title',
  score: 0,
  chain: [],
  used: new Set(),
  streak: 0,
  bestStreak: 0,
  spark: 'O',
  sparkHits: 0,
  swaps: 2,
  timeLeft: GAME_SECONDS,
  longest: '',
  timer: null,
};

function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
function lastTwo(word) { return word.slice(-2); }
function hasFollower(pair) { return WORDS.some((w) => w.startsWith(pair)); }
function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; }
}
function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* storage off: best lasts this visit */ }
}
function announce(message) { $('status').textContent = message; }

function showScreen(name) {
  state.screen = name;
  for (const n of ['title', 'play', 'end']) $(`screen-${n}`).classList.toggle('hidden', n !== name);
}

function renderHud() {
  $('score').textContent = String(state.score);
  $('time').textContent = String(Math.ceil(state.timeLeft));
  $('streak').textContent = `×${state.streak}`;
  $('spark').textContent = state.spark;
  $('swaps-left').textContent = String(state.swaps);
  const fill = $('timerfill');
  fill.style.width = `${Math.max(0, (state.timeLeft / GAME_SECONDS) * 100)}%`;
  fill.classList.toggle('low', state.timeLeft <= 15);
}

function renderPrompt() {
  const last = state.chain[state.chain.length - 1];
  const pair = lastTwo(last);
  $('prompt-pair').textContent = pair;
  $('prompt-hint').textContent = `…from ${last}`;
}

function renderChain() {
  const box = $('chain');
  box.innerHTML = '';
  state.chain.forEach((word, i) => {
    if (i > 0) {
      const arrow = document.createElement('span');
      arrow.className = 'chain-arrow';
      arrow.textContent = '→';
      box.appendChild(arrow);
    }
    const chip = document.createElement('span');
    chip.className = 'chain-chip' + (word.includes(state.spark) && i > 0 ? ' spark-hit' : '');
    chip.textContent = word;
    box.appendChild(chip);
  });
}

function setFeedback(text, kind) {
  const el = $('feedback');
  el.textContent = text;
  el.className = `feedback ${kind}`;
}

function newSpark() { state.spark = pick(SPARK_LETTERS); }

function dealStartWord() {
  const word = pick(START_WORDS);
  state.chain = [word];
  state.used = new Set([word]);
  renderChain();
  renderPrompt();
}

function startGame() {
  Object.assign(state, {
    score: 0, chain: [], used: new Set(), streak: 0, bestStreak: 0,
    sparkHits: 0, swaps: 2, timeLeft: GAME_SECONDS, longest: '',
  });
  newSpark();
  dealStartWord();
  setFeedback(`Type a word starting with ${lastTwo(state.chain[0])}.`, '');
  $('word-input').value = '';
  renderHud();
  showScreen('play');
  $('word-input').focus();
  announce(`Playing. Start word ${state.chain[0]}. 90 seconds.`);
  clearInterval(state.timer);
  state.timer = setInterval(() => {
    state.timeLeft -= 0.25;
    renderHud();
    if (state.timeLeft <= 0) endGame();
  }, 250);
}

function endGame() {
  clearInterval(state.timer);
  const best = readBest();
  const isBest = state.score > best;
  if (isBest) saveBest(state.score);
  $('final-score').textContent = String(state.score);
  $('new-best').classList.toggle('hidden', !isBest);
  $('stat-words').textContent = String(Math.max(0, state.chain.length - 1));
  $('stat-longest').textContent = state.longest || '—';
  $('stat-streak').textContent = String(state.bestStreak);
  $('stat-spark').textContent = String(state.sparkHits);
  $('best-end').textContent = String(Math.max(best, state.score));
  showScreen('end');
  announce(`Time's up. Score ${state.score}. Best ${Math.max(best, state.score)}.`);
}

function submitWord(raw) {
  const word = raw.trim().toUpperCase();
  const input = $('word-input');
  if (!word) return;
  const pair = lastTwo(state.chain[state.chain.length - 1]);

  const reject = (reason) => {
    state.streak = 0;
    renderHud();
    setFeedback(reason, 'bad');
    input.classList.remove('shake');
    void input.offsetWidth; // restart the shake animation
    input.classList.add('shake');
    announce(reason);
  };

  if (word.length < 3) return reject(`“${word}” is too short — words are 3 letters or more.`);
  if (!word.startsWith(pair)) return reject(`“${word}” must start with ${pair} — it starts with ${word.slice(0, 2)}.`);
  if (state.used.has(word)) return reject(`“${word}” is already in your chain.`);
  if (!WORD_SET.has(word)) return reject(`“${word}” is not in the word book — try another ${pair} word.`);

  // Valid play.
  const sparkHit = word.includes(state.spark);
  const points = word.length * 10 + state.streak * 5 + (sparkHit ? 50 : 0);
  state.score += points;
  state.chain.push(word);
  state.used.add(word);
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  if (word.length > state.longest.length) state.longest = word;
  if (sparkHit) { state.sparkHits += 1; newSpark(); }

  const deadEnd = !hasFollower(lastTwo(word));
  if (deadEnd) {
    state.score += 25;
    setFeedback(`+${points} for ${word}! Dead end — chain complete (+25), fresh word dealt.`, 'good');
  } else {
    setFeedback(`+${points}! ${word} keeps the chain going — ${state.streak} in a row${sparkHit ? ' · ✨ spark hit +50!' : ''}.`, 'good');
  }
  renderChain();
  if (deadEnd) {
    dealStartWord();
    renderPrompt();
  } else {
    renderPrompt();
  }
  renderHud();
  input.value = '';
  input.focus();
  announce(`+${points}. ${word}. Next word starts with ${lastTwo(state.chain[state.chain.length - 1])}.`);
}

function swapWord() {
  if (state.swaps <= 0) {
    setFeedback('No swaps left — keep chaining!', 'bad');
    return;
  }
  state.swaps -= 1;
  state.score = Math.max(0, state.score - 25);
  state.streak = 0;
  dealStartWord();
  setFeedback(`Swapped! Fresh start word dealt (−25). New prompt: ${lastTwo(state.chain[0])}.`, 'good');
  renderHud();
  $('word-input').focus();
}

// ---- staged scenes for screenshots (?shot=start|play|end) ----
function stageShot(name) {
  if (name === 'start') {
    $('best-title').textContent = String(readBest());
    showScreen('title');
  } else if (name === 'play') {
    Object.assign(state, {
      score: 155, chain: ['CASTLE', 'LEMON', 'ONION'], used: new Set(['CASTLE', 'LEMON', 'ONION']),
      streak: 2, bestStreak: 2, spark: 'E', sparkHits: 1, swaps: 2, timeLeft: 47, longest: 'CASTLE',
    });
    renderHud();
    renderChain();
    renderPrompt();
    $('word-input').value = 'ON';
    setFeedback('+55! ONION keeps the chain going — 2 in a row.', 'good');
    showScreen('play');
  } else if (name === 'end') {
    Object.assign(state, { score: 420, chain: ['CASTLE', 'LECTURE', 'RESEARCH', 'CHIN', 'INDIGO', 'GORILLA', 'LAUNCH', 'CHOP', 'OPPOSE', 'SECTION'], bestStreak: 6, sparkHits: 3, longest: 'RESEARCH' });
    $('final-score').textContent = '420';
    $('new-best').classList.remove('hidden');
    $('stat-words').textContent = '9';
    $('stat-longest').textContent = 'RESEARCH';
    $('stat-streak').textContent = '6';
    $('stat-spark').textContent = '3';
    $('best-end').textContent = '420';
    showScreen('end');
  }
  window.__shotReady = true;
}

// ---- wiring ----
$('btn-start').addEventListener('click', startGame);
$('btn-again').addEventListener('click', startGame);
$('btn-swap').addEventListener('click', swapWord);
$('btn-quit').addEventListener('click', endGame);
$('word-form').addEventListener('submit', (event) => {
  event.preventDefault();
  submitWord($('word-input').value);
});
document.addEventListener('keydown', (event) => {
  if (state.screen !== 'play') {
    if ((event.key === 'r' || event.key === 'R') && state.screen === 'end') startGame();
    if (event.key === 'Enter' && state.screen === 'title') startGame();
    return;
  }
  if (event.key === 's' || event.key === 'S') { event.preventDefault(); swapWord(); }
});

if (shot) {
  stageShot(shot);
} else {
  $('best-title').textContent = String(readBest());
  showScreen('title');
}
