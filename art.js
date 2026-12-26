'use strict';
// The same painted object is used in dictionaries, tasks, prizes and the album.
const paintedWords=new Set(`
  ant bed cat dog egg flag glass horse ink jug kangaroo mouse nest orange pin
  queen rabbit snake tree umbrella vest box yacht zip sheep ship fish cheese photo dolphin
  mummy daddy grandma grandpa brother sister lucy ben jo mia tom lily sam happy sad star
  book workbook pen pencil bath door window chick shell phone thumb hello goodbye name elephant
  chair radio table tree-house kitchen garden living-room bedroom bathroom plant sofa lamp house balloons present candle
  apple banana biscuit burger chips chocolate ice-cream milk sandwich pizza orange-juice cake party
  schoolyard robot family-tree palette
`.trim().split(/\s+/).map(s=>s.replaceAll('-',' ')));
const artAliases={fine:'happy',juice:'orange juice'};
const paintColours={red:'#e52f2c',blue:'#196ad6',green:'#219349',yellow:'#ffdb27',black:'#181818',brown:'#83522f',white:'#fff'};
function painted(word,cls=''){
  const file='assets/painted/'+slug(word)+'.webp';
  return '<img alt="" class="'+cls+'" src="'+asset(file)+'">';
}
