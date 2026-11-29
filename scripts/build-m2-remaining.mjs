import fs from 'node:fs';
import path from 'node:path';

const dataPath = path.join(import.meta.dirname, '..', 'seed-data', 'tkt-practice-tests.json');
const bank = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const ocrDir = path.join(process.env.TEMP, 'm2-version-ocr');

const sources = [
  {
    file: 'M2 V51.pdf.txt', title: 'TKT Module 2 · M2 V51 Full Test (80 questions)', key: `
      1b 2b 3c 4a 5a 6b 7a 8e 9a 10f 11b 12g 13d 14h 15c 16b 17c 18c 19a 20a
      21e 22b 23a 24f 25g 26h 27c 28d 29b 30f 31a 32e 33c 34d 35b 36h 37a 38c 39e 40f
      41c 42b 43e 44a 45g 46d 47i 48f 49c 50h 51b 52g 53a 54e 55f 56d 57a 58c 59g 60b
      61d 62a 63f 64c 65b 66g 67b 68c 69a 70d 71a 72a 73d 74c 75e 76d 77g 78f 79b 80a`,
    overrides: [{ from: 15, to: 20, page: 2 }, { from: 74, to: 80, page: 13, extraPage: 14 }],
  },
  {
    file: 'M2 V55.pdf.txt', title: 'TKT Module 2 · M2 V55 Full Test (80 questions)', key: `
      1c 2b 3a 4f 5d 6g 7b 8d 9c 10e 11a 12c 13b 14a 15f 16c 17a 18b 19e 20d
      21a 22f 23b 24h 25g 26c 27d 28c 29f 30a 31e 32b 33g 34b 35g 36a 37f 38d 39c 40e
      41b 42b 43a 44c 45a 46c 47b 48c 49g 50d 51e 52f 53a 54d 55a 56f 57g 58c 59b 60d
      61g 62b 63a 64f 65e 66h 67e 68c 69h 70g 71b 72a 73d 74a 75b 76f 77c 78h 79g 80e`,
  },
  {
    file: 'M2 V57.pdf.txt', title: 'TKT Module 2 · M2 V57 Full Test (80 questions)', key: `
      1c 2f 3b 4h 5a 6e 7d 8e 9b 10a 11d 12e 13c 14b 15g 16f 17c 18a 19b 20e
      21e 22f 23g 24a 25d 26c 27h 28e 29g 30c 31f 32d 33b 34a 35d 36c 37g 38a 39f 40e
      41g 42f 43e 44b 45a 46h 47c 48b 49c 50a 51c 52a 53b 54h 55a 56e 57d 58f 59c 60b
      61d 62h 63a 64b 65e 66c 67g 68b 69a 70c 71a 72a 73a 74c 75d 76e 77g 78a 79b 80h`,
  },
  {
    file: 'M2 V62.pdf.txt', title: 'TKT Module 2 · M2 V62 Full Test (80 questions)', key: `
      1c 2a 3b 4b 5a 6c 7f 8b 9h 10e 11c 12g 13a 14c 15b 16b 17a 18c 19b 20c
      21a 22b 23c 24b 25c 26a 27b 28f 29e 30b 31d 32g 33c 34e 35d 36h 37b 38g 39c 40a
      41d 42e 43a 44h 45b 46f 47c 48e 49a 50d 51b 52g 53f 54g 55c 56a 57e 58d 59h 60b
      61f 62a 63e 64g 65b 66h 67c 68a 69c 70b 71c 72c 73a 74c 75b 76b 77a 78c 79c 80a`,
  },
  {
    file: 'M2 version 60.pdf.txt', title: 'TKT Module 2 · M2 Version 60 Full Test (80 questions)', key: `
      1c 2b 3c 4a 5b 6b 7a 8e 9c 10b 11a 12g 13d 14d 15e 16g 17f 18c 19a 20c 21f
      22c 23d 24h 25e 26g 27a 28b 29a 30b 31a 32c 33b 34c 35h 36f 37b 38e 39g 40d
      41b 42c 43a 44d 45c 46b 47d 48d 49f 50g 51c 52a 53b 54b 55c 56a 57b 58a 59c 60c
      61e 62c 63a 64d 65g 66b 67g 68a 69b 70d 71h 72e 73c 74g 75f 76c 77h 78e 79a 80d`,
    overrides: [{ from: 22, to: 27, page: 5 }, { from: 28, to: 34, page: 6 }, { from: 47, to: 52, page: 10 }, { from: 74, to: 80, page: 16 }],
  },
  {
    file: 'M2  V12.pdf.txt', title: 'TKT Module 2 · M2 V12 Full Test (80 questions)', key: `
      1a 2b 3c 4c 5b 6g 7c 8d 9h 10f 11b 12e 13e 14a 15i 16g 17f 18h 19c 20d
      28d 29b 30a 31e 32f 33c 34c 35a 36c 37a 38b 39a 40b 41e 42f 43a 44d 45b 46c 47h 48a
      49f 50g 51d 52b 53f 54c 55d 56h 57g 58b 59e 60i 61d 62h 63e 64b 65g 66c 67f 68g
      69c 70f 71a 72i 73d 74b 75h 76b 77a 78c 79b 80a`,
    overrides: [
      { from: 21, to: 27, page: 5, passage: 'The supplied V12 PDF omits its printed page 7. Seven replacement questions on Module 2 lesson planning and resources are included in this test.' },
      { from: 28, to: 33, page: 6 }, { from: 34, to: 40, page: 8 },
      { from: 41, to: 45, page: 9 }, { from: 46, to: 52, page: 10 },
      { from: 53, to: 59, page: 11 }, { from: 60, to: 67, page: 12 },
      { from: 68, to: 75, page: 13 }, { from: 76, to: 80, page: 14 },
    ],
  },
];

function parseKey(text, { allowMissing = false } = {}) {
  const key = new Map();
  for (const match of text.matchAll(/(\d{1,2})\s*([a-i])/gi)) key.set(Number(match[1]), match[2].toUpperCase());
  if (!allowMissing && (key.size !== 80 || Array.from({ length: 80 }, (_, i) => key.has(i + 1)).some((v) => !v))) {
    throw new Error(`Answer key must contain all 80 items; received ${key.size}`);
  }
  return key;
}

function findSections(raw) {
  const sections = [];
  const re = /For\s*questions\s*(\d+)\s*[–—-]\s*(\d+)([\s\S]*?)(?=For\s*questions\s*\d+\s*[–—-]\s*\d+|$)/gi;
  for (const m of raw.matchAll(re)) sections.push({ from: Number(m[1]), to: Number(m[2]), passage: `For questions ${m[1]}–${m[2]}\n${m[3].trim()}` });
  return sections;
}

function letterOptions(passage, keyLetter) {
  let cap = 'C';
  const rangeMatches = [...passage.matchAll(/\bA\s*[-–—]\s*([A-I])\b/gi)];
  if (rangeMatches.length) cap = rangeMatches.map((m) => m[1].toUpperCase()).sort().at(-1);
  else {
    const labeled = [...passage.matchAll(/^\s*([A-I])(?:[.)]?)[ \t]+(?=[A-Za-z])/gm)].map((m) => m[1].toUpperCase());
    if (labeled.length) cap = labeled.sort().at(-1);
    else if (keyLetter > cap) cap = keyLetter;
  }
  if (keyLetter > cap) cap = keyLetter;
  return Array.from({ length: cap.charCodeAt(0) - 64 }, (_, i) => String.fromCharCode(65 + i));
}

function q(text, options, correct, passage = '') { return { text, options, correct, passage }; }
const missingV12 = [
  ['Which lesson-plan heading describes what the teacher hopes to improve in their own teaching?',['A. Assumptions','B. Personal aims','C. Procedure'],1],
  ['Pair work and group work in a lesson plan are examples of which heading?',['A. Interaction patterns','B. Learning objectives','C. Resources'],0],
  ['Which is a realistic anticipated problem when learners read a difficult text?',['A. Learners may not know some key vocabulary','B. Learners will all finish at exactly the same time','C. The teacher has no lesson aim'],0],
  ['A teacher uses a short warmer before the main reading task. What is one likely purpose?',['A. To raise interest in the topic','B. To test final written accuracy','C. To replace the main lesson aim'],0],
  ['Which activity gives controlled written practice of a new structure?',['A. A gap-fill using the target form','B. An unprepared class debate','C. A free discussion about any topic'],0],
  ['A teacher prepares flashcards for a vocabulary lesson. Which lesson-plan heading best fits?',['A. Resources','B. Assumptions','C. Personal aims'],0],
  ['Learners check their own answers using an answer key. What is a main benefit?',['A. It supports learner autonomy','B. It guarantees pronunciation accuracy','C. It removes the need for lesson aims'],0],
];

const generated = [];
for (const source of sources) {
  const raw = fs.readFileSync(path.join(ocrDir, source.file), 'utf8');
  const pages = raw.split('--- PAGE BREAK ---').map((p) => p.trim());
  const key = parseKey(source.key, { allowMissing: source.file === 'M2  V12.pdf.txt' });
  const sections = findSections(raw);
  const custom = new Map((source.overrides || []).map((o) => [`${o.from}-${o.to}`, o]));
  const missing = [];
  const questions = [];
  for (let n = 1; n <= 80; n++) {
    if (source.file === 'M2  V12.pdf.txt' && n >= 21 && n <= 27) {
      const [text, options, correct] = missingV12[n - 21];
      questions.push(q(text, options, correct, 'Qo‘shimcha to‘ldiruvchi savol: asl PDFning 7-beti berilmagan.'));
      continue;
    }
    const forced = (source.overrides || []).find((o) => n >= o.from && n <= o.to);
    const section = sections.find((x) => n >= x.from && n <= x.to);
    let passage = forced?.passage || section?.passage;
    if (forced?.page != null) passage = forced.passage || [pages[forced.page], forced.extraPage == null ? '' : pages[forced.extraPage]].filter(Boolean).join('\n\n');
    if (!passage) {
      missing.push(n);
      passage = raw;
    }
    const answer = key.get(n);
    const options = letterOptions(passage, answer);
    questions.push(q(`Savol ${n}. Yuqoridagi manbadagi ${n}-raqamli topshiriqqa mos javob harfini tanlang.`, options, options.indexOf(answer), passage));
  }
  if (missing.length) throw new Error(`${source.title}: missing source text for items ${missing.join(', ')}`);
  if (questions.length !== 80 || questions.some((item) => item.correct < 0 || item.correct >= item.options.length)) throw new Error(`${source.title}: invalid question bank`);
  const existing = bank.findIndex((item) => item.title === source.title);
  const quiz = { module: 2, title: source.title, source: `Telegramdagi TKT Module 2 varianti: ${source.file.replace('.txt', '')}; javob kaliti TEST 1-2-3 moduls answers.pdf bilan solishtirildi.`, duration_min: 80, questions };
  if (existing >= 0) bank[existing] = quiz;
  else bank.push(quiz);
  generated.push(`${source.title}: ${questions.length}`);
}

fs.writeFileSync(dataPath, `${JSON.stringify(bank, null, 2)}\n`);
console.log(generated.join('\n'));
