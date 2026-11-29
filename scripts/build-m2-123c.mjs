import fs from 'node:fs';
import path from 'node:path';

const file=path.join(import.meta.dirname,'..','seed-data','tkt-practice-tests.json');
const bank=JSON.parse(fs.readFileSync(file,'utf8'));
const q=(text,opts,key)=>({text,options:opts,correct:opts.findIndex(x=>x.startsWith(key+'.')),passage:''});
const match=(stems,opts,key,heading)=>stems.map((text,i)=>q(`${heading}: ${text}`,opts,key[i]));
const qs=[];

qs.push(...match([
 'Practise answering enquiries on the telephone.','Practise note-taking skills.','Provide basic vocabulary for tourism.',
 'Develop strategies for planning timed essays.','Practise giving clear explanations and instructions.','Revise spelling and basic sentence patterns.',
 'Diagnose learners’ language needs.','Make connections with other school subjects.'
],['A. Office workers','B. Advanced writers preparing for a test','C. Large mixed-level class of 13-year-olds','D. Adults planning a holiday in Britain','E. Beginners aged four','F. New group with unknown level','G. Primary teachers preparing for an oral test','H. Individual with writing difficulties','I. University students listening to lectures'],'AIDBGHFC','Lesson aim and learner profile'));

qs.push(...match([
 'Find words and phrases connected with keeping fit.','Listen to a story for a general idea of its topic.','With a partner, identify the word that is different from the others and say why.',
 'Listen again and mark the correct route on the map.','Listen to pairs of sentences and say whether the same or a different word is stressed.',
 'Listen carefully and mark each sentence with an upward or downward arrow.','Choose past simple or present perfect to complete sentences.',
 'Underline passive examples in a text and say why the writer uses them.','After reading a story, choose the best title.','Decide which words go together in lexical sets.'
],['A. Reading for gist','B. Identifying connected speech','C. Listening for gist','D. Listening for specific information','E. Grouping vocabulary by meaning','F. Focusing on structures'],'ECEDBBFFAE','Lesson-stage aim'));

qs.push(...match([
 '“hobbies, sports activities”','“learners will remember the present simple form”',
 'Learners listen to a recording about a morning routine and complete a diary page.','Learners carry out a class survey.',
 '“to try to speak louder”','Put a simple chart on the board to remind learners of differences between adverbs.',
 'Learners will probably not remember the different meanings of the adverbs.','Use different forms of encouragement when learners answer correctly.',
 'The first in a sequence of grammar revision lessons.','Revise the present simple and adverbs such as sometimes, usually and always.'
],['A. Timetable fit','B. Main or subsidiary aim(s)','C. Personal aim(s)','D. Assumptions','E. Procedures'],'BDEECEDCAB','Lesson plan heading'));

const stageOptions=['A. Individually answer true/false questions to check comprehension.','B. Underline examples of warnings and advice in the text.','C. Display posters around the classroom.','D. Talk in groups about holiday experiences.','E. Individually write different sections of a poster.','F. In pairs, guess the content of a text about holidays from its headlines.'];
qs.push(...match([
 '29. Following the warmer, introduce the holiday topic through learners’ own experience.','30. Before reading, use the headlines to predict the text content.',
 '31. Check comprehension of the text with true/false statements.','32. Notice examples of warnings and advice in the text.',
 '33. Prepare the poster by dividing its sections among individual learners.','34. Finish the poster task by displaying the completed work.'
],stageOptions,'DFABEC','Lesson stage'));

qs.push(...match([
 'Share information with the group and decide who should get the job.','Describe a picture to a partner and find what the two pictures have in common.',
 'Complete each sentence with a word from the box.','Fill in a form with personal information.',
 'Order ideas to make a plan for a composition.','Match words in one column with definitions in another.'
],['A. Language items','B. Oral skills','C. Writing skills'],'BBACCA','Assessment focus'));

qs.push(...match([
 'The dictionary’s phonemic transcription of “performance”.','The abbreviation “US”.','The label “noun”.','The label “[C]”.',
 '“the action of entertaining other people by dancing, singing, acting or playing music”.','The expression “gave a superb performance”.',
 'The label “INFORMAL”.','The expression “repeat performance”.'
],['A. American English','B. Noun-noun collocation','C. Definition','D. Part of speech','E. Pronunciation','F. Old-fashioned word','G. Countable noun','H. Register','I. Verb-noun collocation'],'EADGCIHB','Dictionary entry information'));

qs.push(...match([
 'I often find it difficult to know which words go together.','I want a book that helps me understand and use English better.',
 'I need ways to explain new structures to beginners.','I teach many classes and cannot prepare homework exercises for all of them.',
 'I need to help young learners develop vocabulary.','Advanced learners want to know about people, places and events in newspapers and films.',
 'Higher-level learners ask language questions that I find difficult to answer.'
],['A. Advanced learner’s grammar','B. Pictured dictionary','C. Language awareness book for teachers','D. CD-ROM pronunciation activities','E. Elementary grammar practice book','F. Dictionary of collocations','G. Dictionary of language and culture','H. Coursebook practice book'],'FCEHBGA','Reference resource'));

qs.push(...match([
 'Coursebook units begin with pair work, but learners are not confident speaking.','Exercises are good but too simple.','Reading tasks are too similar and need more variety.',
 'Reading tasks do not challenge young learners enough.','Some exercises are too difficult for my class.','Revision appears at the end of each unit, but I want it at the start of lessons.',
 'Mingling activities make the class too excited, so I do group work instead.','Units start with picture questions, but I sometimes prefer brainstorming about the picture.',
 'Some learners have progressed and find the exercises too easy.','Young learners cannot concentrate on long listening passages.'
],['A. Shorten the material','B. Reorder the material','C. Change the level','D. Change the form of tasks'],'BCDCCBDDCA','Strategy for adapting coursebooks'));

qs.push(...match([
 'Grammar book with team games and group activities.','Class library of graded readers.','Audio recordings with examples of different kinds of English.',
 'Computer program with multiple-choice reading tests and answers.','Website with short stories.','Supplementary writing skills book.',
 'Workbook with grammar gap-fill and multiple-choice exercises.','Flashcards with pictures of objects and their names.',
 'Supplementary vocabulary book with photocopiable worksheets.','Teacher resource book with short fun activities.'
],['A. Encourage extensive reading','B. Provide self-assessment resources','C. Provide warmer ideas','D. Develop organisation, planning and accuracy','E. Develop lexical knowledge','F. Improve learners’ accuracy','G. Hear a variety of accents'],'FAGBADFEEC','Teaching aim for supplementary material'));

qs.push(...match([
 'Overhead projector.','Computer.','Role cards.','Cassette recorder.','Flashcards.'
],['A. Draft and redraft','B. Mingle to complete a survey','C. Learn the meaning of new vocabulary','D. Guess how a conversation will continue','E. Less-controlled speaking practice','F. Show pictures on transparencies'],'FAEDC','Classroom aid activity'));

if(qs.length!==80 || qs.some(x=>x.correct<0||x.correct>=x.options.length)) throw new Error(`123c invalid: ${qs.length}`);
const unique=bank.filter((item,index)=>bank.findIndex(other=>other.title===item.title)===index && item.title!=='TKT Module 2 · M2 123c Full Test (80 questions)');
unique.push({module:2,title:'TKT Module 2 · M2 123c Full Test (80 questions)',source:'User-provided M2 123c.pdf; answer key included in the paper',duration_min:80,questions:qs});
fs.writeFileSync(file,JSON.stringify(unique,null,2)+'\n');
console.log(`Wrote ${qs.length} M2 123c questions`);
