'use strict';
const art=[
'<path fill="#ed7258" d="M25 51L19 17Q18 7 28 7H65Q73 8 72 17L67 51Z"/><path fill="#ffb881" d="M31 16H61L59 40H34Z"/><path fill="#bc563b" d="M26 61H36L33 92H26ZM68 61H78L80 92H72Z"/><rect x="17" y="46" width="68" height="19" rx="8" fill="#ed7258"/><path d="M28 52H72"/>',
'<path d="M21 39L72 8M35 32V22H65V32" stroke-width="5"/><rect x="7" y="31" width="86" height="54" rx="12" fill="#52b8a7"/><circle cx="34" cy="58" r="18" fill="#fff4cc"/><path d="M27 48V68M34 46V70M41 48V68"/><rect x="59" y="42" width="23" height="9" rx="3" fill="#ffcf6a"/><circle cx="70" cy="66" r="8" fill="#f17458"/>',
'<path fill="#97d3ed" d="M12 9H88V88H12Z"/><circle cx="68" cy="29" r="11" fill="#ffd46a"/><path fill="#68b780" d="M13 68Q30 41 52 69Q66 49 87 59V87H13Z"/><path d="M50 11V86M13 48H87" stroke="#fff4db" stroke-width="7"/><rect x="5" y="84" width="90" height="10" rx="3" fill="#e49947"/>',
'<path d="M49 66L48 26M48 54L28 34M49 52L69 33"/><path fill="#6fb573" d="M48 35Q27 21 48 4Q68 18 48 35ZM36 47Q5 48 10 23Q36 21 36 47ZM59 44Q60 18 86 23Q89 46 59 44Z"/><path fill="#f07a58" d="M26 58H74L67 92H33Z"/><rect x="21" y="53" width="58" height="12" rx="4" fill="#ffc273"/><path d="M42 77L48 82L58 72" stroke="#fff5df"/>',
'<rect x="8" y="30" width="84" height="47" rx="17" fill="#66bdb5"/><path d="M21 75V88M78 75V88" stroke-width="7"/><rect x="5" y="49" width="90" height="30" rx="10" fill="#329991"/><rect x="17" y="52" width="66" height="16" rx="7" fill="#a6e2c7"/><path fill="#ffd069" d="M53 37L74 33L77 52L57 55Z"/>',
'<path d="M50 42V87" stroke-width="7"/><path fill="#ffcc5c" d="M31 9H69L83 47H17Z"/><path fill="#f69a47" d="M25 92Q28 80 50 80T75 92Z"/><path d="M67 47V63"/><circle cx="67" cy="64" r="4" fill="#ef785c"/><path d="M41 18L36 37" stroke="#fff4c2" stroke-width="6"/>']
const roomSticker=i=>'<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="#583e36" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">'+art[i]+'</g></svg>'
const roomItems=['chair','radio','window','plant','sofa','lamp']

// Small illustrated word cards. Each drawing uses the same 100-unit square.
const outline=(path,fill='none')=>'<path d="'+path+'" fill="'+fill+'"/>';
const disc=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const ink='#403351', gold='#ffc452',sky='#81d4eb',pink='#ff93a3', teal='#57c7ad',red='#f36651',milk='#fffaf1',brown='#cb8557';
const eyes=(x,y,d)=>disc(x-d,y,2,ink)+disc(x+d,y,2,ink);
const face=(c,ears)=>ears+disc(50,53,34,c)+eyes(50,50,13)+outline('M46 59L50 63L54 59Z',ink)+outline('M50 63Q44 72 39 66M50 63Q56 72 61 66');
const drawings={
  ant:outline('M27 50L13 34M32 44L25 25M42 54L39 35M53 54L59 32M37 67L25 81M48 66L47 85M62 65L74 79')+
    disc(74,54,18,'#8e5664')+disc(48,58,11,brown)+disc(26,54,17,red)+eyes(24,52,6),
  cat:face(gold,outline('M16 45L15 10L47 28M53 28L85 10L84 45',gold))+outline('M28 59L7 55M29 64L9 70M72 59L93 55M71 64L91 70'),
  dog:face('#ffe3af','')+outline('M30 28Q10 10 5 54Q5 78 21 68ZM70 28Q90 10 95 54Q95 78 79 68Z',brown),
  flag:outline('M20 88V12M20 15C40 1 61 30 88 16L84 58C62 72 40 41 20 55Z',red)+disc(20,10,5,gold),
  glass:outline('M22 10H78L70 90H30Z','#dbf3f6')+outline('M26 40Q37 34 50 40T74 40L68 86H32Z',sky)+outline('M34 19L38 64'),
  horse:outline('M35 21L31 7L48 16Q89 4 90 76L59 90L54 56L26 74Q5 73 10 56Z',brown)+outline('M55 15Q86 5 90 70L75 61Q72 31 51 24Z',ink)+disc(42,36,3,ink)+disc(21,59,3,ink),
  ink:outline('M31 33H69V44L84 55V88H16V55L31 44Z','#768ade')+outline('M29 22H71V36H29Z',gold)+outline('M50 49Q29 73 50 76Q71 73 50 49Z',ink),
  jug:outline('M61 23Q100 19 90 55Q86 67 66 64L64 54Q87 53 80 37L62 36Z',sky)+outline('M9 17H68Q61 37 74 61Q86 93 45 93T16 57Q31 36 9 17Z',sky)+outline('M20 52Q31 39 46 52T71 52'),
  kangaroo:outline('M7 79Q27 75 37 53L40 38Q21 39 22 27L39 22L33 4Q46 1 50 20L61 5Q71 14 56 32L65 46Q79 67 93 74L72 72Q64 79 54 80L64 88H26L40 75Z',brown)+disc(41,28,2,ink)+outline('M52 44L35 53L28 50M60 63Q60 52 48 56L39 71'),
  mouse:face('#b9b8cb',disc(22,27,19,pink)+disc(78,27,19,pink))+outline('M33 59L6 54M67 59L94 54'),
  nest:disc(33,44,16,sky)+disc(56,35,16,milk)+disc(70,49,15,teal)+outline('M7 48Q50 62 93 48Q85 91 50 89T7 48Z',brown)+outline('M13 57L67 77M23 77L85 57M44 85L76 60'),
  orange:disc(49,56,35,'#ffa326')+outline('M49 22Q57 3 80 9Q74 27 49 22Z',teal)+outline('M25 51Q27 42 35 38'),
  pin:outline('M12 88L64 31L69 36Z',sky)+disc(70,29,18,red)+disc(64,22,4,milk),
  queen:disc(50,57,38,brown)+disc(50,57,29,'#ffe1bc')+outline('M22 35L15 7L38 23L50 5L62 23L85 7L78 35Z',gold)+eyes(50,53,11)+outline('M41 65Q50 75 59 65')+disc(50,24,4,red),
  rabbit:face(milk,outline('M31 47Q-1 0 25 4Q37 5 46 30M69 47Q101 0 75 4Q63 5 54 30',pink)),
  snake:outline('M12 77Q2 61 32 65T68 62Q72 55 42 51Q16 49 27 24L39 28Q36 38 59 40Q97 44 87 69Q79 91 12 77Z',teal)+disc(36,24,16,'#a5d672')+eyes(35,21,6)+outline('M35 31L18 37L11 33M18 37L14 44'),
  tree:outline('M43 40H57L61 91H39Z',brown)+outline('M21 66C-6 55 9 27 25 26Q47 -11 73 25C99 24 99 68 70 68Z','#83c66a')+disc(38,33,5,red)+disc(65,49,5,red),
  umbrella:outline('M50 8V80Q48 98 32 84')+outline('M5 56Q9 9 50 12Q91 9 95 56Q78 45 65 56Q48 44 34 56Q21 45 5 56Z',red)+outline('M34 55Q34 25 50 13Q66 25 65 55Q48 44 34 55Z',gold),
  vest:outline('M19 11L35 8L50 33L65 8L81 11Q70 37 85 43L80 90H20L15 43Q30 37 19 11Z',sky)+outline('M50 33V90M26 62H41M59 62H74'),
  box:outline('M14 30L50 10L86 30V74L50 93L14 74Z',gold)+outline('M14 30L50 50L86 30M50 50V93M34 20L70 40V55'),
  yacht:outline('M8 66H92L72 88H29Z',red)+outline('M48 8V66M43 17L11 60H43ZM55 6L84 60H55Z',milk)+outline('M8 87Q19 81 30 88T52 88T74 88T96 88'),
  zip:outline('M31 8H69V92H31Z',sky)+outline('M47 8V92M53 8V92M48 20H54M48 31H54M48 42H54M48 53H54M48 64H54M48 75H54')+outline('M40 11H60V29H40ZM46 19H54L60 43H40Z',gold),
  sheep:disc(23,39,17,milk)+disc(48,27,19,milk)+disc(70,39,18,milk)+disc(72,62,18,milk)+disc(46,70,20,milk)+disc(23,60,17,milk)+disc(49,52,22,'#ac8b76')+eyes(49,50,8),
  ship:outline('M5 55H95L80 79H19Z',red)+outline('M21 54V31H72V54M32 31V11H46V31',milk)+disc(33,43,4,sky)+disc(47,43,4,sky)+disc(61,43,4,sky)+outline('M4 82Q15 77 26 84T48 84T70 84T92 84'),
  fish:outline('M76 45Q45 7 9 51Q45 92 76 58L93 76V28Z',gold)+disc(32,45,4,ink)+outline('M49 30Q64 53 49 71'),
  cheese:outline('M8 47L67 16L90 32V74L8 85Z',gold)+outline('M8 47L90 32')+disc(28,66,6,'#ed923c')+disc(62,49,5,'#ed923c')+disc(74,65,6,'#ed923c'),
  photo:outline('M9 14H91V86H9Z',milk)+outline('M17 22H83V73H17Z',sky)+disc(64,38,10,gold)+outline('M17 73L39 42L55 61L68 51L83 73Z',teal),
  balloons:outline('M23 41L50 93L77 41M50 22V93')+disc(25,41,20,red)+disc(75,41,20,sky)+disc(50,23,20,gold),
  present:outline('M15 36H85V90H15ZM10 27H90V44H10Z',pink)+outline('M42 27H58V90H42ZM50 27C5 23 25 -15 50 27C75 -15 95 23 50 27Z',gold)
};
const inkCard=w=>'<svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="#483843" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">'+drawings[w]+'</svg>';
