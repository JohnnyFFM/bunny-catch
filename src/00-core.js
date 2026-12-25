'use strict';
const VERSION='0.1.1',BUILT='2026-12-25 10:31 UTC';
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
const back=t=>{t=clamp(t,0,1);const c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);};
const ANDROID=/Android/i.test(navigator.userAgent);

/* ---------- saved state ---------- */
const SAVE=(()=>{let s={};try{s=JSON.parse(localStorage.getItem('bunnyCatch1')||'{}')||{};}catch(e){}
  return Object.assign({stars:[],best:[],intro:false,done:false,sound:true,music:true,voice:true,lang:''},s);})();
const persist=()=>{try{localStorage.setItem('bunnyCatch1',JSON.stringify(SAVE));}catch(e){}};
const LANG=(()=>{const q=(location.search.match(/[?&]lang=([a-z]{2})/)||[])[1];
  for(const l of [q,SAVE.lang].concat(navigator.languages||[navigator.language||'en'])){const c=String(l||'').slice(0,2).toLowerCase();if(c==='en'||c==='de')return c;}return 'en';})();

/* ---------- texts ---------- */
const TXT={
en:{hold:'Parents: press and hold for 3 seconds',play:'Play',story:'Story',settings:'Settings',sub:'The Great Egg Rescue',pick:'Choose a level',back:'Back',next:'Next level',again:'Play again',map:'Levels',
  paused:'Pause',resume:'Keep playing',restart:'Start over',sound:'Sound',music:'Music',voice:'Voice',lang:'Language',on:'On',off:'Off',skip:'Skip ▶',
  level:'Level',go:'Go!',hint:'Slide to move the bunny',
  win:['Wonderful!','Super, bunny!','What a catch!','Hooray!'],lose:'Oops! Too much scrambled egg',loseSub:'Try again, you can do it!',
  clean:'Squeaky clean!',one:'Only one splat!',some:'A bit eggy, but done!',
  worlds:['Flower Meadow','Blossom Wood','Sunny Farm','Windy Hills','Moonlit Garden'],
  pw:{big:'Big basket!',mag:'Magnet!',umb:'Umbrella!',slow:'Slow motion!',auto:'Go, little chick!',x2:'Double points!',fast:'Carrot turbo!'},
  fever:'Hop Fever!',ew:['Eww!','Yuck!','Oh no!'],boing:'Boing!',end:'The End',endSub:'Happy Easter!',finale:'Watch the ending',presentsBy:'presents'},
de:{hold:'Eltern: 3 Sekunden gedrückt halten',play:'Spielen',story:'Geschichte',settings:'Einstellungen',sub:'Die große Eier-Rettung',pick:'Wähle ein Level',back:'Zurück',next:'Nächstes Level',again:'Nochmal',map:'Level',
  paused:'Pause',resume:'Weiterspielen',restart:'Neu starten',sound:'Töne',music:'Musik',voice:'Stimme',lang:'Sprache',on:'An',off:'Aus',skip:'Weiter ▶',
  level:'Level',go:'Los!',hint:'Wische, um den Osterhasen zu bewegen',
  win:['Wunderbar!','Super, Osterhase!','Toll gefangen!','Hurra!'],lose:'Huch! Zu viel Rührei',loseSub:'Versuch es nochmal, du schaffst das!',
  clean:'Blitzsauber!',one:'Nur ein Klecks!',some:'Ein bisschen eierig, aber geschafft!',
  worlds:['Blumenwiese','Blütenwald','Bauernhof','Windhügel','Mondgarten'],
  pw:{big:'Riesenkorb!',mag:'Magnet!',umb:'Regenschirm!',slow:'Zeitlupe!',auto:'Los, kleines Küken!',x2:'Doppelte Punkte!',fast:'Möhren-Turbo!'},
  fever:'Hüpf-Fieber!',ew:['Iiih!','Igitt!','Oh nein!'],boing:'Boing!',end:'Ende',endSub:'Frohe Ostern!',finale:'Das Ende ansehen',presentsBy:'präsentiert'}};
const T=TXT[LANG];
/* every spoken line: id -> [text, speaker]; nar = narrator, bun = the Easter Bunny. voice-lines.js reads this block (it must stay plain JSON). */
/*VOICE-START*/
const VL={
"en":{
"m0":["It is Easter morning. The Easter Bunny is hopping along, with a cart full of colourful eggs.","nar"],
"m1":["But look! Here come Chef Cluck and his cheeky hens.","nar"],
"m2":["They want to make scrambled eggs for breakfast!","nar"],
"m3":["Hey! Stop that! Those are Easter eggs!","bun"],
"m4":["Crash! Oh no. The eggs fly high into the air, all over the land.","nar"],
"m5":["Quick, Easter Bunny! Grab your basket and catch them all.","nar"],
"m6":["Hop, hop! Let's go!","bun"],
"m7":["The very last egg is back in the basket. Well done!","nar"],
"m8":["And Chef Cluck? He was only hungry.","nar"],
"m9":["Here you go, Chef. A treat for you, too.","bun"],
"m10":["A giant chocolate egg! Now the hens help to hide the Easter eggs.","nar"],
"m11":["And so every child finds an Easter egg, just in time.","nar"],
"m12":["Hop, hop, hooray! Happy Easter!","bun"],
"o0":["Slide your finger to move the bunny. Catch the eggs in your basket!","nar"],
"o1":["Careful! That hen is cooking. Do not catch the scrambled egg!","nar"],
"o2":["Catch the bubble with the big basket. Then catching is easy!","nar"],
"o3":["Into the blossom wood! The magnet pulls the eggs right to you.","nar"],
"o4":["Golden eggs count five times. And the umbrella keeps you clean!","nar"],
"o5":["White hens! They drop three at once. Watch out!","nar"],
"o6":["Welcome to the farm. The clock makes everything slow.","nar"],
"o7":["The little chick wants to help. Catch it and it steers for you!","nar"],
"o8":["The roosters aim really well. Keep moving, bunny!","nar"],
"o9":["Up on the windy hills. The wind blows the eggs sideways!","nar"],
"o10":["The carrot makes the bunny super fast.","nar"],
"o11":["So many hens! Remember your umbrella.","nar"],
"o12":["The moon is out. We are nearly there.","nar"],
"o13":["Catch lots in a row, and the hop fever begins!","nar"],
"o14":["There is Chef Cluck! Catch the last eggs and stay clean!","nar"],
"w0":["Wonderful! All caught!","nar"],
"w1":["Super, bunny!","nar"],
"w2":["What a catch!","nar"],
"w3":["Hooray! On we go!","nar"],
"l0":["Oops, that was a lot of scrambled egg. Try again!","nar"],
"p_big":["Big basket!","bun"],
"p_mag":["Magnet!","bun"],
"p_umb":["Umbrella!","bun"],
"p_slow":["Slow motion!","bun"],
"p_auto":["Go, little chick!","bun"],
"p_x2":["Double points!","bun"],
"p_fast":["Carrot turbo!","bun"],
"p_fever":["Hop fever!","bun"],
"x0":["Eww!","bun"],
"x1":["Yuck! Scrambled egg!","bun"],
"x2":["Oh no!","bun"],
"t0":["Hop, hop! Bunny Catch!","bun"]
},
"de":{
"m0":["Es ist Ostermorgen. Der Osterhase hoppelt los, mit einem Wagen voller bunter Eier.","nar"],
"m1":["Aber schau! Da kommen Koch Gockel und seine frechen Hühner.","nar"],
"m2":["Sie wollen Rührei zum Frühstück machen!","nar"],
"m3":["Hey! Lasst das! Das sind doch Ostereier!","bun"],
"m4":["Rumms! Oh nein. Die Eier fliegen hoch in die Luft, überall ins Land.","nar"],
"m5":["Schnell, Osterhase! Nimm deinen Korb und fang sie alle auf.","nar"],
"m6":["Hopp, hopp! Los geht's!","bun"],
"m7":["Das allerletzte Ei ist wieder im Korb. Gut gemacht!","nar"],
"m8":["Und Koch Gockel? Der hatte nur Hunger.","nar"],
"m9":["Hier, Koch Gockel. Eine Leckerei auch für dich.","bun"],
"m10":["Ein riesiges Schokoladenei! Jetzt helfen die Hühner, die Ostereier zu verstecken.","nar"],
"m11":["Und so findet jedes Kind ein Osterei, gerade noch rechtzeitig.","nar"],
"m12":["Hopp, hopp, hurra! Frohe Ostern!","bun"],
"o0":["Wische mit dem Finger, um den Osterhasen zu bewegen. Fang die Eier mit dem Korb!","nar"],
"o1":["Vorsicht! Das Huhn kocht gerade. Fang bloß nicht das Rührei!","nar"],
"o2":["Fang die Blase mit dem Riesenkorb. Dann ist das Fangen ganz leicht!","nar"],
"o3":["Ab in den Blütenwald! Der Magnet zieht die Eier direkt zu dir.","nar"],
"o4":["Goldene Eier zählen fünffach. Und der Regenschirm hält dich sauber!","nar"],
"o5":["Weiße Hühner! Die lassen gleich drei auf einmal fallen. Pass auf!","nar"],
"o6":["Willkommen auf dem Bauernhof. Die Uhr macht alles ganz langsam.","nar"],
"o7":["Das kleine Küken will helfen. Fang es, dann lenkt es für dich!","nar"],
"o8":["Die Hähne zielen richtig gut. Bleib in Bewegung, Osterhase!","nar"],
"o9":["Hinauf auf die Windhügel. Der Wind pustet die Eier zur Seite!","nar"],
"o10":["Die Möhre macht den Osterhasen superschnell.","nar"],
"o11":["So viele Hühner! Denk an deinen Regenschirm.","nar"],
"o12":["Der Mond scheint. Wir sind fast da.","nar"],
"o13":["Fang ganz viele hintereinander, dann beginnt das Hüpf-Fieber!","nar"],
"o14":["Da ist Koch Gockel! Fang die letzten Eier und bleib sauber!","nar"],
"w0":["Wunderbar! Alles gefangen!","nar"],
"w1":["Super, Osterhase!","nar"],
"w2":["Toll gefangen!","nar"],
"w3":["Hurra! Weiter geht's!","nar"],
"l0":["Huch, das war aber viel Rührei. Versuch es nochmal!","nar"],
"p_big":["Riesenkorb!","bun"],
"p_mag":["Magnet!","bun"],
"p_umb":["Regenschirm!","bun"],
"p_slow":["Zeitlupe!","bun"],
"p_auto":["Los, kleines Küken!","bun"],
"p_x2":["Doppelte Punkte!","bun"],
"p_fast":["Möhren-Turbo!","bun"],
"p_fever":["Hüpf-Fieber!","bun"],
"x0":["Iiih!","bun"],
"x1":["Igitt! Rührei!","bun"],
"x2":["Oh nein!","bun"],
"t0":["Hopp, hopp! Bunny Catch!","bun"]
}};
/*VOICE-END*/
const VT=VL[LANG];

/* ---------- levels: 5 worlds of 3 ----------
   g goal in points, fall seconds an egg needs from the top, gap seconds between eggs, birds that may appear, bg seconds between hens,
   pw power-ups on offer (the first one is this level's new toy and comes early), gold chance of a golden egg, wind sideways drift */
const LEVELS=[
 {g:15,fall:3.5,gap:1.20,birds:[],bg:0,pw:[],gold:0},
 {g:20,fall:3.4,gap:1.12,birds:['hen'],bg:7.5,pw:[],gold:0},
 {g:25,fall:3.3,gap:1.05,birds:['hen'],bg:7,pw:['big'],gold:0},
 {g:30,fall:3.2,gap:1.00,birds:['hen'],bg:6.5,pw:['mag','big'],gold:.05},
 {g:35,fall:3.1,gap:.95,birds:['hen'],bg:6,pw:['umb','mag','big'],gold:.12},
 {g:40,fall:3.0,gap:.90,birds:['white','hen'],bg:6,pw:['umb','big','mag'],gold:.1},
 {g:45,fall:3.0,gap:.86,birds:['hen','white'],bg:5.6,pw:['slow','umb','big'],gold:.1},
 {g:50,fall:2.9,gap:.82,birds:['hen','white'],bg:5.4,pw:['auto','slow','mag'],gold:.1},
 {g:55,fall:2.8,gap:.80,birds:['roo','hen'],bg:5.2,pw:['x2','umb','auto','big'],gold:.1},
 {g:60,fall:2.8,gap:.78,birds:['hen','white'],bg:5.2,pw:['mag','x2','umb'],gold:.12,wind:1},
 {g:65,fall:2.7,gap:.74,birds:['roo','white'],bg:5,pw:['fast','slow','x2','big'],gold:.12,wind:.6},
 {g:70,fall:2.6,gap:.70,birds:['hen','white','roo'],bg:4.2,pw:['umb','fast','auto','mag'],gold:.12,wind:1},
 {g:75,fall:2.6,gap:.68,birds:['white','roo'],bg:4.6,pw:['big','x2','umb','slow','fast'],gold:.14},
 {g:80,fall:2.5,gap:.62,birds:['hen','white','roo'],bg:4.6,pw:['mag','x2','auto','umb','big'],gold:.14,fever:8},
 {g:80,fall:2.5,gap:.64,birds:[],bg:0,pw:['umb','big','mag','slow','x2'],gold:.16,boss:1}
];
const NLV=LEVELS.length,worldOf=i=>i/3|0;
const PW={big:{e:'🧺',c:'#ffb14a',d:10},mag:{e:'🧲',c:'#ff5d6c',d:9},umb:{e:'☂️',c:'#b98cff',d:9},slow:{e:'⏰',c:'#59d4ff',d:7},auto:{e:'🐥',c:'#ffd84a',d:8},x2:{e:'✖️2',c:'#ffe26a',d:10},fast:{e:'🥕',c:'#ff9a3d',d:10}};
