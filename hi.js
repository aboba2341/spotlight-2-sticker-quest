'use strict';
// GPT Sound clips are local to the Hi lesson. Each line keeps its speaker on replay.
const hiLines={
  'Hello!':'hello','Hi!':'hi','Goodbye!':'goodbye','Bye!':'bye',
  'What’s your name?':'ask-name','How are you?':'ask-mood','Fine, thanks!':'fine-thanks',
  hello:'hello',goodbye:'goodbye',fine:'fine',name:'name'
};
function hiClip(text,speaker='Lucy'){
  const line=hiLines[text]||(text==='I’m '+speaker+'.'?'intro':
    friendNames.find(name=>text==='Goodbye, '+name+'!')?.toLowerCase());
  return line?'assets/hi/'+speaker.toLowerCase()+'-'+line+'.mp3':null;
}
