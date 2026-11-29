import fs from 'node:fs';
import path from 'node:path';

const file = path.join(import.meta.dirname, '..', 'seed-data', 'tkt-practice-tests.json');
const bank = JSON.parse(fs.readFileSync(file, 'utf8'));
const q = (text, options, letter) => ({ text, options, correct: options.findIndex(x => x.startsWith(letter + '.')), passage: '' });
const match = (stems, options, key, heading) => stems.map((text, i) => q(`${heading}: ${text}`, options, key[i]));
const questions = [];

questions.push(...match([
  'Choose the best summary of each paragraph.',
  'Listen and group words by syllable count, then practise saying them.',
  'Complete a chart with the correct prefixes or suffixes.',
  'Indicate on a map the route Kate took according to information given.',
  'Read and listen to a dialogue and underline weak forms.',
  'Circle the noun in each set that does not collocate with “have”.'
], ['A. Developing pronunciation skills','B. Developing reading skills','C. Developing vocabulary'], 'BACBAC', 'Textbook rubric lesson aim'));

questions.push(...match([
  'Stronger students may dominate in pair work.',
  'Remember to use gestures to encourage self-correction whenever possible.',
  'Develop dictionary skills.',
  'Students use dictionaries individually to check vocabulary meaning.',
  'Students have difficulty with phonemic transcriptions.',
  'Dictionary on CD-ROM.',
  'Raise students’ awareness of learning strategies.',
  'Students complete the task in groups.',
  'Students in pairs match phonemic transcriptions to spellings.'
], ['A. Lesson aims','B. Anticipated problems','C. Procedure and interaction','D. Aids and resources','E. Personal aims of the teacher'], 'BEACBDA CC'.replace(/ /g,''), 'Lesson-plan heading'));

const notAim = [
  ['A lead-in uses photos of a famous singer and elicits what students know. Which aim is NOT appropriate?',['A. Give students a purpose for reading.','B. Learn new grammar items.','C. Develop prediction skills.'],'B'],
  ['Students skim an article to check their true/false predictions. Which aim is NOT appropriate?',['A. Infer the writer’s attitude.','B. Scan for information.','C. Read only necessary information.'],'A'],
  ['Students match paragraph headings with topic sentences. Which aim is NOT appropriate?',['A. Identify main points.','B. Read extensively.','C. Understand how a text develops.'],'B'],
  ['Students match phrases in a text to definitions. Which aim is NOT appropriate?',['A. Learn new expressions.','B. Deduce meaning from context.','C. Develop oral fluency.'],'C'],
  ['A biography lesson highlights past forms and time adverbs before writing. Which aim is NOT appropriate?',['A. Develop writing skills.','B. Revise language.','C. Prepare for the writing stage.'],'A'],
  ['Students research and write about a famous person, then peer-correct. Which aim is NOT appropriate?',['A. Focus on text layout.','B. Practise target language.','C. Develop independent learning skills.'],'A'],
  ['Students display anonymous biographies and mingle to identify the people. Which aim is NOT appropriate?',['A. Practise reading.','B. Practise oral communication.','C. Practise editing.'],'C']
];
for (const [text, options, letter] of notAim) questions.push(q(text, options, letter));

questions.push(...match([
  'Groups brainstorm reasons to keep a local swimming pool open.',
  'Groups report their reasons to the whole class.',
  'Students choose the six strongest reasons and the teacher writes them on the board.',
  'Groups draft a newspaper letter using three reasons.',
  'Groups write an improved draft of their letter.',
  'Groups check and correct each other’s grammar and spelling.',
  'The teacher collects all the letters to send to the editor.'
], ['A. First: introduce the newspaper article and writing task','B. Choose the six best reasons','C. Peer-check grammar and spelling','D. Brainstorm reasons in groups','E. Write a draft letter','F. Collect the letters','G. Report group reasons to the class','H. Write an improved draft'], 'DGBEHCF', 'Writing lesson stage order'));

questions.push(...match([
  '“I ___ there for six years before moving to Budapest.” (complete with the correct verb form)',
  '“This is a kind of cheese ___ is made from goat’s milk.” (choose who or which)',
  '“Where ___ if ___ a bird?” (complete using the correct verb forms)',
  '“Coffee ___ in Brazil. It ___ to many countries.” (complete with verb forms)',
  '“I decided ___ a letter to my friend.” (complete with -ing or to + verb)',
  '“Shanghai is the ___ city in the world.” (complete with an adjective)'
], ['A. Superlatives','B. Past simple','C. Present continuous','D. Gerunds and infinitives','E. Present simple passive','F. Second conditional','G. Relative pronouns'], 'BGFED A'.replace(/ /g,''), 'Grammatical focus'));

const notSuitable = [
  ['Test spelling of everyday food and cooking words. Which method is NOT suitable?',['A. Dictate words from a recipe.','B. Discuss differences between two kitchen pictures.','C. Find spelling mistakes in a restaurant menu.'],'B'],
  ['Test word stress in country names. Which method is NOT suitable?',['A. Underline stressed syllables.','B. Categorise names by stress pattern.','C. Put country names in the correct place on a map.'],'C'],
  ['Test regular and irregular past simple forms. Which method is NOT suitable?',['A. Tell a partner a story about last summer.','B. Write about hopes and future plans.','C. Complete a gap-fill about a bank robbery.'],'B'],
  ['Test simple shopping conversations. Which method is NOT suitable?',['A. Read a text about new supermarkets in Britain.','B. Role-play buying shoes.','C. Record a department-store dialogue.'],'A'],
  ['Test written narration of events. Which method is NOT suitable?',['A. Email a friend about a funny recent event.','B. Write a business letter ordering a product.','C. Write a story from picture sequence.'],'B']
];
for (const [text, options, letter] of notSuitable) questions.push(q(text, options, letter));

questions.push(...match([
  'Developing fluency skills.', 'Exploiting a class library.', 'Helping students become independent learners.',
  'Teaching intonation.', 'Teaching students at different levels.', 'Focusing on creative writing.', 'Using pictures to present language.'
], ['A. Poem into Poem','B. Using Readers in Language Teaching','C. Learning to Learn English','D. Learner English','E. English Phonetics and Phonology','F. Visuals for the Language Classroom','G. Mixed Ability Classes','H. Keep Talking'], 'HBCEGAF', 'Teacher interest and reference book'));

questions.push(...match([
  'The dictionary marker “[+ at]”.','The label “n” in a dictionary entry.','The definition “to look at someone in an angry way”.',
  'The headword “scowl”.','The sentence “She looked at me with a scowl on her face.”','The label “[C]”.','The word “frown”.','The label “[I]”.'
], ['A. Headword','B. Definition','C. Register','D. Synonym','E. Plural form is possible','F. Verb has no object','G. Part of speech','H. Dependent preposition','I. Example sentence'], 'HGBAIEDF', 'Dictionary information'));

questions.push(...match([
  'Forming and joining letters.','Developing students’ interactive strategies.','Aims and stages of a lesson.','Providing a clear written record for students.',
  'Features of connected speech.','Getting students to predict content.'
], ['A. Planning a lesson','B. Using the blackboard','C. Teaching handwriting','D. Reading activities','E. Role-play','F. Teaching pronunciation','G. Testing'], 'CEABFD', 'Unit content heading'));

questions.push(...match([
  'Remove all verbs that follow prepositions from a text.','Replace nouns with nonsense words and ask learners to supply the originals.',
  'Put spelling mistakes into a text.','Shorten and paraphrase parts of a text.','Rewrite a text informally and compare it with the original.',
  'Jumble paragraphs and ask learners to reorder them.'
], ['A. Focus on linking words and phrases','B. Raise awareness of register','C. Make text accessible to weaker learners','D. Generate interest in the topic','E. Highlight grammatical patterns','F. Develop proofreading','G. Work out meaning from context'], 'EGFCBA', 'Purpose of text adaptation'));

questions.push(...match([
  'Use leaflets and brochures to get ideas for a formal writing task.','Develop listening for detail as a whole class.',
  'Act out conversations as doctors and patients.','Complete extra grammar practice at home.','Display collected information during presentations.',
  'Call out the names of objects prompted by the teacher.'
], ['A. Overhead transparencies','B. Workbooks','C. Authentic printed materials','D. Flashcards','E. Video clips','F. Role-cards','G. Bilingual dictionaries'], 'CEFBAD', 'Learning aid'));

const materialNot = [
  ['A supplementary elementary activity: which idea is NOT appropriate for practising?',['A. Present simple questions.','B. Prepositions of time.','C. Reported speech.'],'C'],
  ['Which learner group would this activity be LEAST suitable for?',['A. Teenagers.','B. Young children.','C. Young adults.'],'B'],
  ['Which vocabulary area is NOT revised by this context?',['A. Places in town.','B. Free-time activities.','C. Train travel.'],'C'],
  ['Which language function is NOT practised?',['A. Requesting.','B. Making plans.','C. Giving permission.'],'A'],
  ['Which reading subskill is NOT practised?',['A. Reading for gist.','B. Reading for specific information.','C. Reading for detail.'],'B'],
  ['Which interaction pattern is NOT required?',['A. Pair work.','B. Class mingle.','C. Individual work.'],'C'],
  ['Which pre-teaching item is NOT useful?',['A. Telling the time.','B. Giving directions.','C. Expressing ability.'],'B']
];
for (const [text, options, letter] of materialNot) questions.push(q(text, options, letter));

if (questions.length !== 80 || questions.some(x => x.correct < 0 || x.correct >= x.options.length)) throw new Error(`V07: ${questions.length} questions; invalid answer`);
const uniqueBank = bank.filter((item, index) => bank.findIndex(other => other.title === item.title) === index && item.title !== 'TKT Module 2 · M2 V07 Full Test (80 questions)');
uniqueBank.push({module:2,title:'TKT Module 2 · M2 V07 Full Test (80 questions)',source:'User-provided M2 V07.pdf; answer key printed in this paper',duration_min:80,questions});
fs.writeFileSync(file, JSON.stringify(uniqueBank,null,2)+'\n');
console.log(`Wrote ${questions.length} M2 V07 questions`);
