'use strict';
// Original mixed practice. Keep deck order stable for v1 bookmarks.
// Stable per-round shuffling lets the pupil revisit unfinished work.
const pages = [
  { id:'warmup', tag:'Warm-up', name:'Let’s Go!', subtitle:'Hello • Letters • Sounds' },
  { id:'starter', tag:'Starter', name:'My Family', subtitle:'School • Family • Colours' },
  { id:'1', tag:'Module 1', name:'My Home', subtitle:'Things • Rooms • Places' },
  { id:'2', tag:'Module 2', name:'My Birthday', subtitle:'Numbers • Party • Food' },
];
const numbers = 'one two three four five six seven eight nine ten'.split(' ');
const alphabet = [...'abcdefghijklmnopqrstuvwxyz'];
const speechWords = new Set([
  ...numbers,'mummy','daddy','grandma','grandpa','brother','sister','red','green','blue',
  'tree house','chair','table','bed','radio','bedroom','bathroom','garden','living room',
  'candle','apple','banana','biscuit','burger','chips','chocolate','sandwich','ice cream','milk'
]);
const extras = ['book','workbook','pen','pencil','bath','door','window','cake','chick','shell','phone','thumb','egg','party','happy','sad'];
const glossaries = [
  [['My letters',...alphabet],['Look and say','apple','bed','garden','milk','pen','red','table','window'],
    ['Two letters, one sound','chick','shell','thumb','phone','this','that']],
  [['In class','book','workbook','pen','pencil'],['My family','mummy','daddy','grandma','grandpa','brother','sister'],
    ['Colours','red','blue','green','yellow','white','black']],
  [['My home','tree house','chair','table','bed','radio','house','brown'],['Rooms and places','kitchen','bedroom','bathroom','living room','garden'],
    ['In the bath','bath','door','window']],
  [['How many?',...numbers],['My birthday','cake','candle','party','happy','sad'],
    ['Food','apple','banana','biscuit','burger','chips','chocolate','sandwich','ice cream','milk','egg','pizza','orange juice']]
];
const groups = n => glossaries[n].map(g=>g.slice(1));
function rng(seed) {
  let s=seed>>>0;
  return n=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s/4294967296*n);};
}
function shuffled(list,rand) {
  const a=[...list];
  for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
function choose(answer,group,rand) {
  return [answer,...shuffled(group.filter(x=>x!==answer),rand).slice(0,2)];
}
function picture(answer,group,rand,clue=answer) {
  return {type:'picture',title:'Find the picture',clue,answer,options:choose(answer,group,rand),spoken:answer};
}
function word(answer,group,rand) {
  return {type:'choice',title:'Find the word',visual:answer,answer,options:choose(answer,group,rand),spoken:answer};
}
function letter(answerWord,rand,pos) {
  const missing=pos??shuffled([...answerWord].map((c,i)=>c===' '?-1:i).filter(i=>i>=0),rand)[0];
  const answer=answerWord[missing];
  return {type:'choice',title:'Find the letter',clue:answerWord.slice(0,missing)+'_'+answerWord.slice(missing+1),
    visual:answerWord,answer,options:choose(answer,alphabet,rand),spoken:answerWord,spell:true};
}
function vocab(n,rand) {
  if(n===0) return alphabetDeck(rand);
  const rounds=groups(n).map((group,i)=>{
    const pool=shuffled(group,rand);
    const parts=[glossaries[n][i][0]];
    // Each group contains one board plus individual cards. Cover each word every round.
    parts.push(pairs(pool.splice(0,3)));
    pool.forEach((v,j)=>parts.push([picture,word,(w,g,r)=>letter(w,r)][j%3](v,group,rand)));
    return parts;
  });
  return sections(...rounds);
}
function alphabetDeck(rand){
  const letters=shuffled(alphabet,rand);
  // Matching upper and lower case covers every letter.
  const boards=[];
  while(letters.length) boards.push(pairs(letters.splice(0,3).map(c=>[c.toUpperCase(),c]),'Big and small letters'));
  const words=shuffled(groups(0)[1],rand).slice(0,4);
  return sections(['My letters',...boards],['First letters',...words.map(w=>letter(w,rand,0))],
    ['Two letters',pairs(['chick','shell','thumb']),picture('phone',['phone','thumb','shell'],rand)]);
}
function classPhrases(){
  return [
    gap('Stand ___!', 'up',['down','it'],'','Stand up ↟'),
    gap('Sit ___!', 'down',['up','my'],'','Sit down ↓'),
    gap('It’s ___ pencil.', 'a',['an','am'],'pencil','a + pencil')
  ];
}
function firstLanguage(){
  return sections(
    ['Let’s go!',
      reply('Hello, Max!', 'Hi, Lily!', ['I’m seven.', 'A book.']),
      reply('What’s your name?', 'I’m Lily.', ['Bye!', 'It’s red.']),
      reply('How are you?', 'I’m fine, thanks!', ['I’m Ben.', 'Goodbye!']),
      tiles('Time to go!', 'Goodbye,|Max!', '', 'Say goodbye')],
    ['Letter friends',
      ...[['chick','ch','ick'],['shell','sh','ell'],['phone','ph','one'],['thumb','th','umb']].map(([word,d,end])=>({
        type:'choice',title:'Find two letters',clue:'__'+end,answer:d,visual:word,
        options:[d,...['ch','sh','th','ph'].filter(x=>x!==d).slice(0,2)],spoken:word,spell:true
      }))],
    ['Read aloud',
      gap('___is is a pen.', 'Th',['Ch','Sh'],'pen','th → this'),
      gap('___at is a book.', 'Th',['Ph','Sh'],'book','th → that'),
      pairs([['ch','chick'],['sh','shell'],['ph','phone']],'Match the first sounds')]
  );
}
// Content templates — correct tokens and sentence punctuation stay together.
// Never require free typing, a microphone, or sound to complete a task.
const gap = (clue, answer, wrong, visual='', tip='', intro='') => ({
  type:'choice', title:'Fill the gap', clue, answer, options:[answer,...wrong], visual, tip, intro,
  spoken:clue.replace('___',answer)
});
const reply = (clue, answer, wrong, visual='', tip='') => ({
  type:'choice', title:'Choose a reply', clue, answer, options:[answer,...wrong], visual, tip,
  spoken:answer
});
const tiles = (clue, sentence, visual='', title='Build a sentence') => ({
  type:'tiles', title, clue, answer:sentence.split('|'), visual, spoken:sentence.replaceAll('|',' ')
});
const ask = (clue, sentence, visual) => tiles(clue,sentence,visual,'Ask a question');
const pairs = (items,title='Match the pairs') => ({type:'pairs',title,items});
const sections = (...parts) => parts.flatMap(([label,...items])=>items.map(q=>({...q,label})));

function starterLanguage() {
  return sections(
    ['Hello!',
      reply('Hello! I’m Lucy.', 'Hi! I’m Ben.', ['Good night!', 'A red pen.']),
      gap('What’s ___ name?', 'your', ['you','I'], '', 'your + name'),
      tiles('What’s your name?', 'My|name|is|Ben.', '', 'Build a reply'),
      reply('Goodbye, Eva!', 'Bye, Sam!', ['I’m Sam.', 'It’s a pen.'])],
    ['In class',
      ...classPhrases(),
      tiles('What’s this?', 'It’s|a|book.', 'book','Build a reply')],
    ['My family',
      gap('This ___ my grandma.', 'is', ['am','are'],'grandma'),
      tiles('Who’s this?', 'This|is|my|brother.', 'brother','Build a reply'),
      gap('It’s a ___ pen.', 'blue', ['red','green'], 'pen','Look at the colour.'),
      ask('It’s red.', 'What|colour|is|it?', 'red'),
      tiles('Who’s this?', 'This|is|my|sister.', 'sister','Build a reply')],
    ['Have got',
      gap('I ___ got a book.', 'have', ['has','am'],'book','I have got'),
      gap('He ___ got a pencil.', 'has', ['have','is'],['brother','pencil'],'he has got'),
      gap('She ___ got a pen.', 'has', ['have','are'],['sister','pen'],'she has got'),
      ask('Yes, I have.', 'Have|you|got|a|workbook?', 'workbook'),
      reply('Have you got a book?', 'Yes, I have.', ['Yes, I am.','Yes, he has.'],'book')]
  );
}

function homeLanguage() {
  return sections(
    ['My home',
      gap('___ a chair.', 'It’s', ['I’m','You’re'], 'chair'),
      ask('It’s a table.', 'What’s|this?', 'table'),
      tiles('What’s this?', 'It’s|a|red|radio.', 'radio','Build a reply'),
      reply('What colour is the chair?', 'It’s red.', ['It’s blue.','It’s green.'], 'chair')],
    ['Our things',
      gap('He’s ___ a red chair.', 'got', ['have','has'], ['brother','chair'],'He’s got = He has got'),
      tiles('What has she got?', 'She’s|got|a|red|radio.', ['sister','radio'],'Build a reply'),
      gap('We ___ got a tree house.', 'have', ['has','are'], 'tree house','We’ve got = We have got'),
      tiles('Come and play!', 'We’ve|got|a|garden.', 'garden')],
    ['Where are they?',
      gap('___ in the garden.', 'She’s', ['He’s','It’s'], ['mummy','garden'],'Mummy → she','Where’s Mummy?'),
      tiles('Where’s Grandpa?', 'He’s|in|the|living room.', ['grandpa','living room'],'Build a reply'),
      ask('She’s in the bedroom.', 'Where’s|Grandma?', ['grandma','bedroom']),
      gap('He’s ___ the bathroom.', 'in', ['is','a'], ['daddy','bathroom'],'in the bathroom','Where’s Daddy?'),
      tiles('Where’s Mummy?', 'She’s|in|the|kitchen.', ['mummy','kitchen'],'Build a reply')],
    ['In the bath',
      reply('Is your sister in the bathroom?', 'Yes, she is.', ['No, she isn’t.','Yes, he is.'], ['sister','bathroom']),
      reply('Is your brother in the bedroom?', 'No, he isn’t.', ['Yes, he is.','No, she isn’t.'], ['brother','garden']),
      ask('Yes, he is.', 'Is|he|in|the|garden?', ['grandpa','garden']),
      tiles('Is Grandma in the garden?', 'No,|she|isn’t.', ['grandma','living room'],'Build a reply'),
      gap('Where ___ the bath?', 'is', ['am','are'], 'bath','the bath → it')]
  );
}

function birthdayLanguage() {
  return sections(
    ['My birthday',
      ask('I’m eight.', 'How|old|are|you?', 'eight'),
      gap('I ___ seven.', 'am', ['is','are'], 'seven','I am → I’m'),
      tiles('How old are you?', 'I’m|nine|today!', 'nine','Build a reply'),
      reply('Happy birthday!', 'Thank you!', ['I’m sad.', 'Five apples.'],'party')],
    ['At the party',
      gap('One apple, two ___.', 'apples', ['apple','appleses'], ['apple','apple'],'one apple → two apples'),
      gap('One sandwich, two ___.', 'sandwiches', ['sandwich','sandwichs'], ['sandwich','sandwich'],'-ch → -ches'),
      reply('A banana?', 'Yes, please!', ['I’m six!', 'It’s red.'],'banana'),
      tiles('Here you are!', 'Thank|you!', 'biscuit','Build a reply'),
      tiles('A biscuit, please!', 'Can|I|have|a|biscuit,|please?', 'biscuit','Ask politely'),
      gap('One egg, three ___.', 'eggs', ['egg','egges'], ['egg','egg','egg'],'one egg → three eggs')],
    ['Favourite food',
      gap('I ___ milk.', 'like', ['likes','am'], ['happy','milk'],'I like …'),
      tiles('Do you like chips?', 'No,|I|don’t.', ['sad','chips'],'Build a reply'),
      ask('Yes, I do.', 'Do|you|like|chocolate?', ['happy','chocolate']),
      tiles('No, thank you!', 'I|don’t|like|burgers.', ['sad','burger']),
      gap('My favourite food ___ ice cream.', 'is', ['are','am'], 'ice cream','My favourite food → it'),
      ask('I like apples.', 'What’s|your|favourite|food?', 'apple')],
    ['What do they like?',
      tiles('What’s your favourite food?', 'I|like|pizza.', 'pizza','Build a reply'),
      tiles('Can I have orange juice, please?', 'Here|you|are!', 'orange juice','Build a reply'),
      gap('He ___ bananas.', 'likes', ['like','liking'], ['brother','banana'],'he likes'),
      gap('She ___ chocolate.', 'likes', ['like','is'], ['sister','chocolate'],'she likes'),
      ask('Yes, she does.', 'Does|she|like|milk?', ['sister','milk']),
      reply('Does she like apples?', 'No, she doesn’t.', ['Yes, she does.','No, she isn’t.'], ['sad','apple'],'Look at the face.')]
  );
}

function makeDeck(n,mode,seed) {
  const rand = rng(seed);
  const items = mode==='vocabulary' ? vocab(n,rand) :
    [firstLanguage,starterLanguage,homeLanguage,birthdayLanguage][n]();
  return prepare(items,rand);
}
function prepare(items,rand){
  return items.map(q=>{
    if(q.type==='pairs') {
      const pairs=q.items.map(x=>typeof x==='string'?[x,x]:x);
      const left=pairs.map(x=>x[0]),right=pairs.map(x=>x[1]);
      let order=shuffled(left.map((_,i)=>i),rand);
      if(order.every((x,i)=>x===i))order.push(order.shift());
      return {...q,left,right,order,pictures:typeof q.items[0]==='string'};
    }
    const parts=q.type==='tiles'?q.answer:q.options;
    const bank=shuffled(parts,rand);
    if(q.type==='tiles' && parts.join(' ')===bank.join(' '))bank.push(bank.shift());
    return {...q,bank};
  });
}

