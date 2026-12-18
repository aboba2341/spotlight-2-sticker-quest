// Run on macOS with Daniel and ffmpeg. Regenerate only missing recordings.
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
const os=require('node:os'),path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const {units,projects,projectLines,activityIndex,workbookDeck,makeDeck,speechWords,glossaries,miniReaders,friendNames,makeChat}=vm.runInNewContext(
  ['course.js','workbook.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+
  ';({units,projects,projectLines,activityIndex,workbookDeck,makeDeck,speechWords,glossaries,miniReaders,friendNames,makeChat})');
const words=new Set();
function add(t){if(t&&!speechWords.has(t.toLowerCase()))words.add(t);}
function collect(q){
  add(q.spoken);
  if(!q.spell)add(q.clue);
  if(q.compare)q.bank.forEach(add);
  if(q.right)q.right.forEach(add);
}
for(let i=0;i<4;i++){
  miniReaders[i].forEach(([, ...lines])=>lines.forEach(add));
  units[i].forEach(u=>u.words.forEach(add));
  glossaries[i].forEach(g=>g.slice(1).forEach(add));
  for(const a of projects[i][0][1])for(const b of projects[i][1][1])projectLines(i,[a,b]).forEach(add);
  for(const q of makeDeck(i,'grammar',0))collect(q);
}
for(const {task} of activityIndex.values())for(let j=0;j<100;j++)
  workbookDeck(task,j*213921).forEach(collect);
friendNames.forEach((_,meetings)=>makeChat(null,{meetings}).forEach(collect));
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'sq-daniel-'));
const map={};
for(const text of [...words].sort()){
  const pronounced=text.length===1?text+'.':text==='the'?'the.':text.replaceAll('___',', [[slnc 650]] ');
  const name=crypto.createHash('sha256').update(pronounced).digest('hex').slice(0,14);
  map[text]=name;
  const file='assets/voice/'+name+'.mp3';
  if(fs.existsSync(file))continue;
  execFileSync('say',['-v','Daniel','-r','132','-o',dir+'/line.aiff',pronounced]);
  execFileSync('ffmpeg',['-loglevel','error','-i',dir+'/line.aiff','-ar','22050','-ac','1','-af','apad=pad_dur=0.15','-b:a','56k',dir+'/line.mp3']);
  fs.renameSync(dir+'/line.mp3',file);
}
fs.rmSync(dir,{recursive:true});
fs.writeFileSync('voices.js','const recordings = '+JSON.stringify(map,null,2)+';\n');
console.log(words.size+' Daniel clips.');
