/* ---------- play: "Wait your turn" ----------
   A small story game. You make a candidate, meet Quorum (a Capitol pigeon), pick a real 2017 member's seat, then walk through the four real elections (2018-2024).
   Every outcome is real: DB.game[bioguide] = [first year in Congress, seat label, first Congress gone from that chamber (0 = never), who took the seat, moved to the other chamber].
   The character, the pigeon and the dialogue are made up; no number is.
   Look: cross stitch on a soft photo. Everything on the stage is a chart of stitches on one grid ('gcv'); nothing is drawn as vectors.
   A sprite is {w,h,cells:[[col,row,v,color]]} where v is 2 for a full cross and 1 for a half stitch. */
const GAME=(()=>{
const E=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const TH='#f7f0df',DK='#161d27',PHOTO={out:'game-assets/game-bg/dusk.jpg',room:'United_States_House_of_Representatives_chamber.jpg'},
  WALK=['game-assets/game-bg/dome.jpg','game-assets/game-bg/crowd.jpg','game-assets/game-bg/archives.jpg','National Mall - Reflecting Pool (45885661671).jpg','game-assets/game-bg/dusk.jpg'], // the photo behind each stretch of the walk: Capitol, a DC street, a polling place, the Mall, the Mall at dusk
  purl=f=>f.startsWith('game-assets/')?`url("${f}")`:`url("https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f)}?width=1600")`;
const SK=['#f6dcc6','#e8bc97','#cf9668','#a06a3f','#70482a'],HC=['#3b332d','#7a4f2a','#c9ad3b','#e98dca','#45a86f','#d9d6ce','#9e63d6'],OC=['#c9ad3b','#45a86f','#e98dca','#9e63d6','#ae6c18','#f08a3c','#f7f0df'];
const OPT={hair:['Short','Bob','Long','Curls','Bun','Buzz','None'],fit:['Suit','Skirt suit','Dress','Vest'],extra:['None','Glasses','Bow tie','Pearls','Pin','Briefcase'],face:['Smile','Game face','Smirk','Wow']};
const C={name:'',by:1992,skin:1,hair:1,hc:0,fit:0,oc:3,extra:0,face:0};
const G={run:0,wx:0,pick:null,shown:115,ring:null,started:false,mode:'title',char:false,bird:false,talk:false,walk:false,vote:null,sew:0,year:2017,dirty:true,raf:0,tick:-1,cv:[],lit:null,cap:''};
const V={cell:9,cols:0,rows:0,gy:0,cx:0};
const PC=[116,117,118,119],PMIN={H:25,S:30},STOP={room:70,e:[150,230,310,390],cap:480}; // world positions, in stitches
const inC={};[115,...PC].forEach(c=>inC[c]=new Map(DB.data[c].map(r=>[r[0],r])));
const NEWM={};PC.forEach(c=>NEWM[c]=DB.data[c].filter(r=>!inC[c-1].has(r[0])));
const M115=[...ROSTERS[115].H,...ROSTERS[115].S].filter(Boolean),STILL=M115.filter(m=>inC[119].has(m.bg)).length;
// the game's milestone is 75 or older. n75: how many members that Congress. SUCC: the age of every brand-new member who took a seat a 2017 member left (same seat number), 2019 to 2025.
const OLD=75,n75=c=>DB.data[c].filter(r=>r[8]>=OLD).length,SUCC=[];
Object.values(DB.game).forEach(g=>{const su=g[2]&&g[3]&&inC[g[2]].get(g[3]);if(su)SUCC.push(su[8])});SUCC.sort((a,b)=>a-b);
/* How many House seats went to someone new at each election: House members at the start of Congress c who were not House members at the start of c-1. */
const NEWH={};PC.forEach(c=>NEWH[c]=DB.data[c].filter(r=>r[2]==='H'&&(inC[c-1].get(r[0])||[])[2]!=='H').length);
const line75=c=>{const n=n75(c),o=n75(115),y=startYear(c);return `${n} members ${y===2025?'were':'are'} 75 or older${y===2025?' in 2025':''}, ${n>o?'up from':n<o?'down from':'the same as'} ${o} in 2017.`};
const page=c=>startYear(c)-C.by,chName=k=>k==='H'?'House':'Senate';
const sleep=ms=>new Promise(r=>setTimeout(r,RM.matches?0:ms));
/* ---- Sound (Sydney, Dec 1): every effect is synthesized with Web Audio, so there are no audio files to load or license.
   On by default; the speaker button on the stage turns it off and the choice is remembered (localStorage wyt-sound).
   Browsers only allow audio after a click, so nothing plays until the player first clicks in the game. ---- */
const SND=(()=>{let ac=null,out=null,on=true,lb=0;try{on=localStorage.getItem('wyt-sound')!=='off'}catch(e){}
  const ctx=()=>{if(!on)return null;if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A();out=ac.createGain();out.gain.value=.5;out.connect(ac.destination)}if(ac.state==='suspended')ac.resume();return ac};
  const tone=(f,d=.12,{type='sine',v=.2,at=0,to=0}={})=>{const a=ctx();if(!a)return;const t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(out);o.start(t);o.stop(t+d+.02)};
  const noise=(d=.1,{v=.15,at=0,f=1200,q=1,type='bandpass'}={})=>{const a=ctx();if(!a)return;const t=a.currentTime+at,n=Math.max(1,a.sampleRate*d|0),b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=Math.random()*2-1;const sr=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();sr.buffer=b;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);sr.connect(fl).connect(g).connect(out);sr.start(t)};
  const arp=(fs,step=.07,o={})=>fs.forEach((f,i)=>tone(f,o.d||.22,{...o,at:(o.at||0)+i*step}));
  return{
    blip(){const n=performance.now();if(n-lb<60)return;lb=n;tone(560+Math.random()*140,.045,{type:'triangle',v:.06})}, /* Quorum's voice while text types */
    tap(){tone(700,.05,{type:'triangle',v:.07})},
    pick(){arp([523,659,784],.06,{type:'triangle',v:.13})},
    pts(){arp([784,988,1319],.05,{v:.11,d:.18})},
    step(){noise(.035,{v:.05,f:800,q:2})},
    flap(){noise(.08,{v:.045,f:2400,q:.6})},
    ballot(){noise(.1,{v:.14,f:320,type:'lowpass'});tone(150,.12,{v:.12,to:80})},
    kept(){tone(392,.18,{type:'square',v:.05});tone(294,.32,{type:'square',v:.05,at:.17})},
    open(){arp([523,659,784,1047],.09,{type:'triangle',v:.14,d:.35})},
    vs(){tone(110,.7,{type:'sawtooth',v:.1,to:50});noise(.45,{v:.12,f:500,type:'lowpass'})},
    win(){arp([523,659,784,1047,1319,1568],.08,{type:'triangle',v:.14,d:.4});arp([2093,2637,3136],.06,{at:.55,v:.05,d:.25})},
    lose(){arp([440,392,349,294],.15,{type:'triangle',v:.11,d:.4})},
    ctx,bus:()=>out,
    get on(){return on},
    set(v){on=v;try{localStorage.setItem('wyt-sound',v?'on':'off')}catch(e){}if(!v){if(ac)ac.suspend()}else ctx()}}})();
/* ---- Music (Sydney, Dec 2: "8-bit game music"): small chiptune loops made with square, triangle and noise voices, scheduled a beat ahead.
   calm plays while you build the résumé, tense on the VS card and election days, then a one-time win or sad jingle at the ending.
   It follows the sound toggle and goes quiet when the stage scrolls off screen. Notes are MIDI numbers; 0 is a rest. ---- */
const MUS=(()=>{let tr=null,name='',step=0,nt=0,g=null,vis=true,iv=0,nb=null,lv=0,pl=0;
  /* the play track builds one level per election: faster, busier drums, then the minor melody for the last round */
  const LVL=[{bpm:108,hat:'........'},{bpm:118,hat:'..x...x.'},{bpm:128,hat:'x.x.x.x.'},{bpm:138,hat:'k.x.k.x.'},{bpm:148,hat:'k.xxk.xx',minor:1}];
  const B=(r,o=0)=>r.flatMap(n=>[n+o,n+o+12]);
  const TR={
    calm:{bpm:116,loop:true,v:.5,lead:[72,0,76,79,0,76,74,0, 77,0,81,77,0,74,72,0, 72,0,76,79,0,84,83,0, 81,79,77,0,76,74,72,0],
      bass:[...B([48,48,48,48]),...B([53,53,53,53]),...B([48,48,45,45]),...B([43,43,43,43])],hat:'..x...x.'},
    tense:{bpm:152,loop:true,v:.5,lead:[69,0,69,72,0,69,76,75, 69,0,69,72,0,74,72,71, 69,0,69,72,0,69,77,76, 74,0,72,0,71,0,68,0],
      bass:[45,45,57,45,45,57,45,57, 41,41,53,41,43,43,55,43, 45,45,57,45,45,57,45,57, 40,40,52,40,40,40,52,40],hat:'k.x.k.x.'},
    win:{bpm:168,loop:false,v:.55,lead:[72,76,79,84,0,79,84,0, 86,0,88,0,91,91,91,0],bass:[48,0,52,0,55,0,48,0, 50,0,53,0,55,55,55,0],hat:'x.x.x.x.'},
    sad:{bpm:84,loop:false,v:.45,lead:[76,0,74,0,72,0,71,0, 69,0,68,0,69,0,0,0],bass:[57,0,0,0,53,0,0,0, 52,0,0,0,45,0,0,0],hat:'........'}};
  const fq=n=>440*2**((n-69)/12);
  const tone=(a,type,n,t,d,v)=>{const o=a.createOscillator(),e=a.createGain();o.type=type;o.frequency.value=fq(n);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v,t+.006);e.gain.setValueAtTime(v,t+d*.6);e.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(e).connect(g);o.start(t);o.stop(t+d+.03)};
  const hit=(a,t,k)=>{if(!nb){nb=a.createBuffer(1,a.sampleRate*.2|0,a.sampleRate);const c=nb.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}
    const s=a.createBufferSource(),f=a.createBiquadFilter(),e=a.createGain();s.buffer=nb;f.type=k?'lowpass':'highpass';f.frequency.value=k?180:6000;e.gain.setValueAtTime(k?.5:.06,t);e.gain.exponentialRampToValueAtTime(.0001,t+(k?.12:.04));s.connect(f).connect(e).connect(g);s.start(t,0,.15)};
  const tick=()=>{const a=SND.ctx();if(!a||!tr||!vis)return;if(nt<a.currentTime-.05)nt=a.currentTime+.05;
    while(nt<a.currentTime+.15){if(tr===TR.calm&&step%16===0)lv=pl;const run=tr===TR.calm,Lv=LVL[lv],src=run&&Lv.minor?TR.tense:tr,d=60/(run?Lv.bpm:tr.bpm)/2,hp=run?Lv.hat:tr.hat;
      const i=step%src.lead.length,L=src.lead[i],Bn=src.bass[i%src.bass.length],h=hp[i%hp.length];
      if(L)tone(a,'square',L,nt,d*.9,.09*tr.v);if(Bn)tone(a,'triangle',Bn,nt,d*.95,.22*tr.v);if(h!=='.')hit(a,nt,h==='k');
      nt+=d;step++;if(!tr.loop&&step>=tr.lead.length){tr=null;name='';break}}};
  const watch=()=>{if(iv)return;iv=setInterval(tick,30);const gs=E('gs');if(gs&&'IntersectionObserver'in window)new IntersectionObserver(es=>{vis=es[0].intersectionRatio>.3;if(g)g.gain.setTargetAtTime(vis?1:0,SND.ctx()?.currentTime||0,.2)},{threshold:[0,.3,.6]}).observe(gs)};
  return{play(n){const a=SND.ctx();watch();if(n===name&&tr)return;if(!a){name=n;tr=TR[n];step=0;return}
      if(!g){g=a.createGain();g.gain.value=1;g.connect(SND.bus())}
      const old=g;if(tr){old.gain.setTargetAtTime(0,a.currentTime,.08);setTimeout(()=>old.disconnect(),600);g=a.createGain();g.gain.value=vis?1:0;g.connect(SND.bus())}
      name=n;tr=TR[n];step=0;if(n==='calm')lv=pl=0;nt=a.currentTime+(n==='win'||n==='sad'?.05:.15)},
    level(n){pl=Math.max(0,Math.min(4,n))},
    stop(){tr=null;name='';if(g){const a=SND.ctx();if(a)g.gain.setTargetAtTime(0,a.currentTime,.1);const old=g;g=null;setTimeout(()=>old.disconnect(),600)}}}})();
const sndUI=()=>{const b=E('gsnd');if(!b)return;b.setAttribute('aria-pressed',SND.on);b.querySelector('span').textContent=SND.on?'Sound on':'Sound off';b.classList.toggle('off',!SND.on)};
const pc=()=>GC[gi(C.by)],rnd=i=>{const x=Math.sin(i*127.1)*43758.5453;return x-Math.floor(x)};

/* ---- stitches ---- */
const STAMP=new Map(); // one small pre-drawn image per thread color, stitch type, size and wobble, so a frame is only drawImage calls
function stamp(color,v,cell,k){const key=color+v+'|'+cell+'|'+k;let c=STAMP.get(key);if(c)return c;
  const d=devicePixelRatio||1,pad=Math.ceil(cell*.3),s=cell+pad*2;c=document.createElement('canvas');c.width=c.height=Math.ceil(s*d);const x=c.getContext('2d');x.scale(d,d);x.translate(pad,pad);
  // ASCII look (Nov 17): every cell is one typed character. A full stitch is # and a half stitch is +, so shapes and letters stay readable.
  const n=parseInt(color.slice(1),16),dark=color.length===7&&(n>>16)*.3+(n>>8&255)*.59+(n&255)*.11<90; // dark characters get a pale halo so they read on a dark photo
  x.shadowColor=dark?'rgba(247,240,223,.7)':'rgba(0,0,0,.6)';x.shadowBlur=cell*(dark?.3:.22);x.shadowOffsetY=dark?0:cell*.07;x.fillStyle=color;
  x.font=`500 ${cell*1.3}px "IBM Plex Mono",ui-monospace,monospace`;x.textAlign='center';x.textBaseline='middle';x.globalAlpha=v===2?1:.85;
  x.fillText(v===2?'#':'+',cell/2,cell*.54);
  c.pad=pad;c.s=s;STAMP.set(key,c);return c}
const put=(x,X,Y,v,col,cell)=>{const s=stamp(col,v,cell,(X*7+Y*13&3));x.drawImage(s,X*cell-s.pad,Y*cell-s.pad,s.s,s.s)};
// chart: rows of characters. '.' is empty, a lowercase letter is a full cross in pal[letter], uppercase is a half stitch.
function chart(rows,pal){const cells=[];rows.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='.'||ch===' ')return;const lo=ch.toLowerCase(),col=pal[lo];if(col)cells.push([x,y,ch===lo?2:1,col])}));return{w:Math.max(...rows.map(r=>r.length)),h:rows.length,cells}}
const FONT={'+':'044v440',A:'ehhvhhh',B:'uhhuhhu',C:'ehggghe',D:'uhhhhhu',E:'vgguggv',F:'vgguggg',G:'ehgnhhf',H:'hhhvhhh',I:'e44444e',J:'72222ic',K:'hikokih',L:'ggggggv',M:'hrllhhh',N:'hpljhhh',O:'ehhhhhe',P:'uhhuggg',Q:'ehhhlid',R:'uhhukih',S:'fgge11u',T:'v444444',U:'hhhhhhe',V:'hhhhha4',W:'hhhllla',X:'hha4ahh',Y:'hha4444',Z:'v1248gv',
  0:'ehhhhhe',1:'4c4444e',2:'eh1248v',3:'v2421he',4:'26aiv22',5:'vgu11he',6:'68guhhe',7:'v124888',8:'ehhehhe',9:'ehhf12c','?':'eh12404','!':'4444404','.':'0000004','-':'000e000'};
const TXT=new Map();
function text(str,col=TH){const key=str+col;if(TXT.has(key))return TXT.get(key);const cells=[],L=String(str).toUpperCase().split('|');let w=0; // '|' starts a new line
  L.forEach((l,li)=>{w=Math.max(w,l.length*6-1);[...l].forEach((ch,ci)=>{const g=FONT[ch];if(!g)return;for(let r=0;r<7;r++){const b=parseInt(g[r],32);for(let k=0;k<5;k++)if(b>>(4-k)&1)cells.push([ci*6+k,li*9+r,2,col])}})});
  const sp={w,h:L.length*9-2,cells};TXT.set(key,sp);return sp}
const flip=(sp,fx,fy)=>({w:sp.w,h:sp.h,cells:sp.cells.map(([x,y,v,c])=>[fx?sp.w-1-x:x,fy?sp.h-1-y:y,v,c])});
function drawSp(cv,sp,cell,grid){const d=devicePixelRatio||1;cv.width=sp.w*cell*d;cv.height=sp.h*cell*d;cv.style.width=sp.w*cell+'px';cv.style.height=sp.h*cell+'px';
  if(grid){cv.classList.add('ggrid');cv.style.setProperty('--cell',cell+'px')}const x=cv.getContext('2d');x.scale(d,d);sp.cells.forEach(([c,r,v,col])=>put(x,c,r,v,col,cell))}

/* ---- charts ---- */
const P0={w:TH,d:DK,g:'#c3c9cc',y:'#e3b94a',t:'#b08a5c',l:'#7fc79a'};
const CORNER=chart(['www.ww.','w.w.w..','www....','...w...','ww..w.w','w....w.','....w.w'],P0),CORNERS=[CORNER,flip(CORNER,1,0),flip(CORNER,0,1),flip(CORNER,1,1)];
const CAP={};Object.entries(DB.stitch).forEach(([w,rows])=>CAP[w]=chart(rows,P0)); // the Capitol, charted from the illustration at a few widths (pipeline/build_stitch_capitol.py)
const LAMP=chart(['.yyy.','yyyyy','yyyyy','.yyy.','..g..','..g..','..g..','..g..','..g..','..g..','..g..','..g..','..g..','..g..','.ggg.'],P0);
const TREE=chart(['...lll...','..lllLL..','.llllLLL.','lllllLLLL','lllllLLLL','.llllLLL.','..lllLL..','....t....','....t....','....t....','....t....','....t....'],P0);
const BENCH=chart(['wwwwwwwwwwww','............','wwwwwwwwwwww','.g........g.','.g........g.'],P0);
const BALLOT=chart(['www','www'],P0);
const boxSp=a=>chart(['...wwwww...','wwwwwwwwwww','w.........w','w..a...a..w','w...a.a...w','w....a....w','w...a.a...w','w..a...a..w','wwwwwwwwwww'],{w:TH,a});
// the door to the chamber, where you meet the seats
const DOOR=chart(['...........w...........','.........wwWww.........','.......wwWWWWWww.......','.....wwWWWWWWWWWww.....','...wwWWWWWWWWWWWWWww...','.wwwwwwwwwwwwwwwwwwwww.','.ggggggggggggggggggggg.','..w.w..ttttttttt..w.w..','..w.w..tTTTtTTTt..w.w..','..w.w..tTTTtTTTt..w.w..','..w.w..tTTTtTTTt..w.w..','..w.w..tTTTtTTTt..w.w..','..w.w..ttttttttt..w.w..','..w.w..tTTTtTTTt..w.w..','..w.w..tTTytyTTt..w.w..','..w.w..tTTTtTTTt..w.w..','..w.w..tTTTtTTTt..w.w..','..w.w..tTTTtTTTt..w.w..','..w.w..ttttttttt..w.w..','.ggggggggggggggggggggg.','ggggggggggggggggggggggg'],P0);
function signSp(t){const s=text(t),w=s.w+4,cells=s.cells.map(([x,y,v,c])=>[x+2,y+2,v,c]);
  for(let x=0;x<w;x++)cells.push([x,0,1,TH],[x,10,1,TH]);for(let y=1;y<10;y++)cells.push([0,y,1,TH],[w-1,y,1,TH]);for(let y=11;y<17;y++)cells.push([w>>1,y,2,P0.t]);return{w,h:17,cells}}
const BIRD=['...www........','...www........','...aaa........','..wwwww.......','...gggg.......','.yygdgg.......','...gggg.......','...aagggg.....','...ggggggggg..','...gggGGGGggg.','....ggGGGGgggg','.....ggggggg..','......y..y....','.....yy.yy....'];
/* Quorum in flight, facing the way you walk: wings up and wings down */
const FLY=[['......GG.......','......GGG......','.......GGG.....','........GG..ww.','.gg...ggggwwwdy','..gggggggggwwyy','...gggggggggg..','....gggggg.....'],
  ['...............','...............','...............','............ww.','.gg...ggggwwwdy','..gggggggggwwyy','...ggGGGGggggg.','.....GGGGG.....','......GGG......']];
const flySp=f=>chart(FLY[f],{...P0,a:pc()});
const birdSp=open=>chart(BIRD.map((r,i)=>open&&i===6?'.yy'+r.slice(3):r),{...P0,a:pc()});
// the candidate: a 16 x 27 chart built in layers (head, outfit, face, hair, extra). Big head, small body, formal wear.
const HEAD=['................','................','................','....ssssssss....','...ssssssssss...','..ssssssssssss..','..ssssssssssss..','..ssssssssssss..','..sssdssssdsss..','..sssdssssdsss..','..sbbssssssbbs..','..ssssssssssss..','...ssssssssss...','....ssssssss....','.......ss.......'];
const LEGS=c=>[...Array(4).fill('....'+c.repeat(3)+'..'+c.repeat(3)+'....'),'....kkk..kkk....'],SKIRT=['.....ss..ss.....','.....ss..ss.....','....kkk..kkk....'];
const FIT={Suit:['....oowwwwoo....','...ooowaawooo...','...oooOaaOooo...','...oooOaaOooo...','...oooooooooo...','...soooooooos...','....oooooooo....',...LEGS('o')],
  'Skirt suit':['....oowwwwoo....','...ooowwwwooo...','...ooooOOoooo...','...oooooooooo...','...oooooooooo...','...soooooooos...','....oooooooo....','....oooooooo....','...oooooooooo...',...SKIRT],
  Dress:['....oooooooo....','...sooowwooos...','...soooooooos...','...saaaaaaaas...','...soooooooos...','...soooooooos...','...oooooooooo...','..oooooooooooo..','..oooooooooooo..',...SKIRT],
  Vest:['....wwowwoww....','...wwooaaooww...','...wwooaaooww...','...wwooaaooww...','...wwooooooww...','...s.oooooo.s...','.....oooooo.....',...LEGS('p')]};
const TOP={2:'....hhhhhhhh....',3:'...hhhhhhhhhh...',4:'..hhhhhhhhhhhh..',5:'..hhhhhhhhhhhh..'},SIDE='.hh..........hh.',BOB={...TOP,6:'.hhhhhhhhhhhhhh.',7:'.hhh.h....h.hhh.',8:SIDE,9:SIDE,10:SIDE,11:SIDE,12:SIDE,13:'..hh........hh..'};
const HAIR={Short:{...TOP,6:'..hhhhhhhh...h..',7:'..hhh...........'},Bob:BOB,Long:{...BOB,13:SIDE,14:SIDE,15:SIDE,16:SIDE,17:SIDE,18:SIDE},
  Curls:{1:'...hh.hhhh.hh...',2:'..hhhhhhhhhhhh..',3:'.hhhhhhhhhhhhhh.',4:'hhhhhhhhhhhhhhhh',5:'hhhhhhhhhhhhhhhh',6:'hhhh.hh..hh.hhhh',7:'hhh..........hhh',8:'hhh..........hhh',9:SIDE,10:'.h............h.'},
  Bun:{...TOP,0:'......hhhh......',1:'.....hhhhhh.....',6:'..hhhhhhhhhhhh..',7:'..h..........h..'},Buzz:{2:'....HHHHHHHH....',3:'...HHHHHHHHHH...',4:'..HHHHHHHHHHHH..',5:'..HH........HH..'},None:{}};
const EXTRA={None:{},Glasses:{8:'....wdwWWwdw....',9:'....wdw..wdw....'},'Bow tie':{15:'.....aawwaa.....'},Pearls:{15:'.....WWWWWW.....'},Pin:{17:'..........a.....'},Briefcase:{20:'.............tt.',21:'............tttt',22:'............tttt'}};
const FACE={Smile:{11:'.......dd.......'},'Game face':{7:'....dd....dd....',11:'......dddd......'},Smirk:{11:'........ddd.....'},Wow:{11:'.......dd.......',12:'.......dd.......'}};
const CHS=new Map();
function charSp(c,frame=0,blink=false,head=false){const key=[c.skin,c.hair,c.hc,c.fit,c.oc,c.extra,c.face,c.by,frame,blink,head].join();if(CHS.has(key))return CHS.get(key);
  const rows=[...HEAD,...FIT[OPT.fit[c.fit]]].map(r=>[...r]),lay=o=>Object.entries(o).forEach(([y,s])=>[...s].forEach((ch,x)=>{if(ch!=='.')rows[y][x]=ch}));
  if(blink){rows[8][5]='s';rows[8][10]='s'}
  lay(FACE[OPT.face[c.face]]);lay(HAIR[OPT.hair[c.hair]]);lay(EXTRA[OPT.extra[c.extra]]);
  if(frame){const a=frame===1?9:4;for(let x=a;x<a+3;x++){rows[26][x]='.';rows[25][x]='k'}} // one foot lifted
  const oc=OC[c.oc],a=pc()===oc?TH:pc(),sp=chart((head?rows.slice(0,14):rows).map(r=>r.join('')),{s:SK[c.skin],h:HC[c.hc],o:oc,a,w:TH,d:DK,b:'#e79aa0',p:'#b9bfc4',k:TH,t:'#b08a5c'});
  if(CHS.size>400)CHS.clear();CHS.set(key,sp);return sp}
// a member's portrait: bright areas are full crosses, mid-tones are half stitches in the generation color, dark areas are left open
function faceSp(bg,by,n){const g=(n===24?GRID:GRID2)[bg],h=n*1.25,cells=[],col=GC[gi(by)];
  for(let y=0;y<h;y++)for(let x=0;x<n;x++){if(g){const l=g[y*n+x];if(l>150)cells.push([x,y,2,TH]);else if(l>96)cells.push([x,y,1,col])}
    else if(((x-n/2+.5)/(n*.3))**2+((y-h*.42)/(h*.3))**2<1||y>h*.76&&Math.abs(x-n/2+.5)<n*.42)cells.push([x,y,1,col])} // no portrait: a plain silhouette
  return{w:n,h,cells}}

/* ---- stage ---- */
let WORLD=[];
let BGI=0;
function scene(i){const a=[E('gbg'),E('gbgx')],n=a[1-BGI],im=purl(WALK[i]);if(a[BGI].style.backgroundImage===im)return; // crossfade the two outdoor layers
  n.style.backgroundImage=im;n.style.opacity=1;a[BGI].style.opacity=0;BGI=1-BGI;const w=WASH[i%WASH.length],s=E('gs').style;s.setProperty('--w1',w[0]);s.setProperty('--w2',w[1])}
function build(){const gs=E('gs');
  E('gbg').style.backgroundImage=purl(PHOTO.out);E('gbg2').style.backgroundImage=purl(PHOTO.room);WALK.forEach(f=>{new Image().src=purl(f).slice(5,-2)});
  WORLD.push({x:STOP.room+26,sp:DOOR});
  STOP.e.forEach((x,r)=>WORLD.push({x:x+44,sp:signSp(String(startYear(PC[r])-1))},{x:x+27,r}));
  WORLD.push({x:STOP.cap+26,sp:BENCH});
  const taken=[...WORLD.map(p=>[p.x-3,p.x+(p.sp?p.sp.w:11)+3]),...[0,STOP.room,...STOP.e,STOP.cap].map(x=>[x-11,x+27])],free=(x,w)=>taken.every(([a,b])=>x+w<a||x>b); // lamps and trees only where nothing else stands
  for(let x=38;x<560;x+=40){const sp=x%80===38?LAMP:TREE;if(free(x,sp.w))WORLD.push({x,sp})}
  new ResizeObserver(()=>{size();pdraw();const p=E('gpv');if(p)prev()}).observe(gs)}
function size(){const gs=E('gs'),W=gs.clientWidth,T=parseFloat(getComputedStyle(gs).getPropertyValue('--top'))||0,H=gs.clientHeight-T;if(!W||H<=0)return; /* --top: room kept clear under the site header */
  const cell=Math.max(6,Math.min(10,Math.floor(W/112))),cols=Math.floor(W/cell),rows=Math.floor(H/cell),d=devicePixelRatio||1,cv=E('gcv'),ox=(W-cols*cell)>>1,oy=T+((H-rows*cell)>>1);
  const gy=Math.min(rows-Math.ceil((W<700?214:178)/cell),Math.round(rows*.58));Object.assign(V,{ox,oy,cell,cols,rows,gy,cx:Math.round(cols*.2)}); /* the ground sits a little above the middle, with the dialogue right under it (Sydney's class: too much empty space above) */
  gs.style.setProperty('--dy',oy+(gy+5)*cell+'px');gs.style.setProperty('--bt',oy+(gy-40)*cell+'px');gs.style.setProperty('--bb',oy+(gy+4)*cell+'px');
  cv.width=cols*cell*d;cv.height=rows*cell*d;cv.style.cssText=`width:${cols*cell}px;height:${rows*cell}px;left:${ox}px;top:${oy}px;--cell:${cell}px`;
  gs.style.setProperty('--hx',ox+3*cell+'px');gs.style.setProperty('--hy',oy+12*cell+'px');gs.style.setProperty('--fy',oy+3*cell+'px');gs.style.setProperty('--yb',7*cell+'px');G.dirty=true}
// the ending picture: everyone who took an opened seat, in three age groups. One figure (a head stitch over a body stitch) per person; your group is in your color.
const GROUPS=[['Under 35',a=>a<35],['35 to 49',a=>a<50],['50 or older',()=>true]].map(([t,f],i,all)=>({t,n:SUCC.filter(a=>f(a)&&!all.slice(0,i).some(g=>g[1](a))).length}));
const myGroup=a=>a<35?0:a<50?1:2;
function crowdGeo(){const {cols,cell}=V,side=G.side&&cols>=96,avail=side?cols-Math.ceil(440/cell)-6:cols-8,per=Math.max(12,Math.min(40,avail>>1)),lab=Math.ceil(24/cell);let y=12+Math.ceil(50/cell);
  const rows=GROUPS.map(g=>{const r={...g,ly:y,y:y+lab};y+=lab+Math.ceil(g.n/per)*3+1;return r});return{side,per,x0:4,rows}}
function crowdKey(){const on=G.mode==='crowd'&&!E('gs').classList.contains('inroom'),k=E('gkey'),ax=E('gax');k.hidden=ax.hidden=!on;if(!on)return;
  const g=crowdGeo(),{ox,oy,cell}=V,me=myGroup(G.crowd),key=[g.per,cell,ox,oy,G.crowd,g.side].join();if(k.dataset.k===key)return;k.dataset.k=key;
  k.innerHTML=`<b>Who took the open seats</b><span>Each figure is one new member who took a seat that a 2017 member left, 2019 to 2025.</span>`;k.style.maxWidth=Math.max(250,g.per*2*cell)+'px';
  ax.style.cssText=`left:${ox+g.x0*cell}px;top:${oy}px`;
  ax.innerHTML=g.rows.map((r,i)=>`<span style="top:${r.ly*cell}px${i===me?';color:'+pc():''}">${r.t} · ${r.n}${i===me?` · you ${g.side||true?'at '+G.crowd:''}`:''}</span>`).join('')}
function items(now){crowdKey();let on75=false;const {cols,rows,gy,cx}=V,it=[],t=RM.matches?0:Math.floor(now/160);
  const corners=()=>CORNERS.forEach((sp,i)=>it.push({sp,x:i&1?cols-7:0,y:i&2?rows-7:0}));
  if(G.mode==='title'){const ts=text(cols>=96?'WAIT YOUR TURN':'WAIT|YOUR|TURN'),top=8,room=rows-top-Math.ceil(126/V.cell)-ts.h-3;
    const w=[84,70,56,44].find(w=>w<=cols-12&&CAP[w].h<=room)||44,cp=CAP[w],y=top+Math.max(0,room-cp.h>>1);
    corners();it.push({sp:ts,x:cols-ts.w>>1,y:y+cp.h+3},{sp:cp,x:cols-cp.w>>1,y})}
  else if(E('gs').classList.contains('inroom'));
  else if(G.mode==='world'){const w0=Math.floor(G.wx),sx=x=>cx+x-w0;
    {const ys=text(String(G.year));it.push({sp:ys,x:cols-ys.w>>1,y:3})} /* year sits top center, between the two cards (Sydney, Dec 2) */
    /* The row of one X per member 75 or older was cut (Sydney, Dec 1: it added little); the seat-holder badge sits top right instead. Quorum still says the 75+ count after the 2020 election. */
    if(G.vote){const b=WORLD.find(p=>p.r===G.vote.r);for(let i=0;i<3;i++){const k=(now-G.vote.t0-i*300)/700;if(k>=0&&k<1)it.push({sp:BALLOT,x:sx(b.x)+4,y:gy-21+Math.floor(k*12)})}}
    /* Quorum flies behind the candidate on the walk (class feedback, Dec 1) and lands beside them when they stop. Pushed after the candidate: the first item to claim a cell wins, so the candidate covers the overlap and Quorum reads as behind. */
    if(G.char)it.push({sp:charSp(C,G.walk?1+t%2:0,!G.walk&&t%26===0),x:cx-8,y:gy-27});
    if(G.bird&&G.walk)it.push({sp:flySp(t%2),x:cx-20,y:gy-31+(RM.matches?0:Math.round(Math.sin(now/260)*1.5))});
    if(G.bird&&!G.walk)it.push({sp:birdSp(G.talk&&t%2===0),x:cx+10,y:gy-14});
    WORLD.forEach(p=>{const sp=p.sp||boxSp(pc()),x=sx(p.x);if(x>-sp.w&&x<cols)it.push({sp,x,y:gy-sp.h})});
    const gr=[];for(let x=0;x<cols;x++){gr.push([x,0,1,TH]);if(((x+w0)%8+8)%8<4)gr.push([x,2,1,TH])}it.push({sp:{w:cols,h:3,cells:gr},x:0,y:gy,a:.6});}
  else if(G.mode==='crowd'){const g=crowdGeo(),me=myGroup(G.crowd),cs=[],mine=[];
    g.rows.forEach((r,i)=>{const L=i===me?mine:cs,col=i===me?pc():TH;for(let k=0;k<r.n;k++){const x=g.x0+(k%g.per)*2,y=r.y+(k/g.per|0)*3;L.push([x,y,2,col],[x,y+1,i===me?2:1,col])}});
    it.push({sp:{w:cols,h:rows,cells:mine},x:0,y:0},{sp:{w:cols,h:rows,cells:cs},x:0,y:0,a:.85});
    if(!g.side&&g.x0+g.per*2+22<=cols)it.push({sp:charSp(C,0,t%26===0),x:cols-19,y:gy-27});
    const gr=[];for(let x=0;x<cols;x++)gr.push([x,0,1,TH]);it.push({sp:{w:cols,h:1,cells:gr},x:0,y:gy,a:.6});}
  else corners();
  E('g75').hidden=!on75;return it}
function render(now){const {cols,rows,cell}=V,cv=E('gcv');if(!cols)return;const x=cv.getContext('2d'),d=devicePixelRatio||1,occ=new Uint8Array(cols*rows),list=[];
  x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,cols*cell,rows*cell);
  items(now).forEach(o=>o.sp.cells.forEach(([c,r,v,col])=>{const X=o.x+c,Y=o.y+r;if(X<0||Y<0||X>=cols||Y>=rows||occ[Y*cols+X])return;occ[Y*cols+X]=1;list.push([X,Y,v,col,o.a||1])})); // front items claim their cells first
  let n=list.length;if(G.sew){const p=RM.matches?1:Math.min(1,(now-G.sew)/1500);list.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);n=Math.ceil((1-(1-p)*(1-p))*n);if(p>=1)G.sew=0}
  for(let i=0;i<n;i++){const s=list[i];x.globalAlpha=s[4];put(x,s[0],s[1],s[2],s[3],cell)}x.globalAlpha=1}
function loop(now){if(E('v-play').hidden){G.raf=0;return}const tick=Math.floor(now/160);
  if(G.dirty||G.walk||G.sew||G.vote||tick!==G.tick){G.tick=tick;G.dirty=false;render(now)}G.raf=requestAnimationFrame(loop)}
const sew=()=>{G.sew=performance.now();G.dirty=true};
function setWx(x){G.wx=x;E('gbg').style.translate=E('gbgx').style.translate=`${-x/STOP.cap*5}% 0`;G.dirty=true}
function setYear(y){G.year=y;if(ME&&E('grec').innerHTML)rec2();E('gage').innerHTML=`<span class="gsr">${y}. </span>${ME?`Chapter ${CAST.indexOf(ME)+1} of 3`:''}`;G.dirty=true}
// the running record under the year: what you have done, and how many in the 2025 Congress list the same thing
const rec=()=>{E('grec').innerHTML=G.cv.length?'<span class="mono">Your record</span>'+G.cv.map(v=>`<div><span>${v.d.slice(0,-1)}</span><b>${v.n}</b></div>`).join('')+'<small>number in the 2025 Congress</small>':''};
/* Color (Sydney, Dec 1: more colorful, more fun). Each character wears their generation's two-color ombre (GR): --pc and --pc2. */
const tint=()=>{const s=E('gs').style,i=gi(C.by);s.setProperty('--pc',pc());s.setProperty('--pc2',GR[i][1]);G.dirty=true};
/* A burst of typed characters flying out from an element, in the given colors. Off under reduced motion. */
function burst(el,cols,n=26,big=false){if(RM.matches||!el)return;const gs=E('gs'),r=el.getBoundingClientRect(),g=gs.getBoundingClientRect(),x0=r.left+r.width/2-g.left,y0=r.top+(big?0:r.height/2)-g.top;
  for(let i=0;i<n;i++){const s=document.createElement('i');s.className='gfx';s.textContent='#+x*o@'[i%6];const a=big?Math.PI*(.15+.7*Math.random()):Math.random()*Math.PI*2,d=(big?260:90)+Math.random()*(big?320:110);
    s.style.cssText=`left:${x0+(big?(Math.random()-.5)*r.width:0)}px;top:${y0}px;color:${cols[i%cols.length]};--dx:${Math.cos(a)*d*(big?.9:1)}px;--dy:${(big?1:-1)*Math.sin(a)*d*(big?1.1:1)}px;--r:${(Math.random()-.5)*540}deg;animation-delay:${Math.random()*(big?400:60)}ms;font-size:${big?16+Math.random()*14:12+Math.random()*8}px`;
    gs.append(s);setTimeout(()=>s.remove(),2200)}}
/* Each choice has its own color, so a round of three cards reads as three different paths. */
const CC={leg:'#8f7bff',law:'#7fc4ff',biz:'#ffb552',staff:'#3fd0a8',mayor:'#ff83bc',union:'#ff8a3d',corps:'#b6f09a',edu:'#ffe066',npo:'#c9a0ff'};
/* A color wash over each scene's photo, a different hue per stop on the walk. */
const WASH=[['#ff8fb1','#8f7bff'],['#ffb552','#ff5fa2'],['#3fd0a8','#7fc4ff'],['#8f7bff','#ff83bc'],['#ff8a3d','#ffe066']];
function walk(to,year){return new Promise(res=>{const run=G.run,from=G.wx,dur=RM.matches?0:Math.min(2400,Math.abs(to-from)*32);
  if(!dur){setWx(to);if(year)setYear(year);return res()}
  G.walk=true;const t0=performance.now();let ticked=false,ns=0;
  const step=now=>{if(run!==G.run){G.walk=false;return}const p=Math.min(1,(now-t0)/dur),e=p<.5?2*p*p:1-(-2*p+2)**2/2;setWx(from+(to-from)*e);if(now-t0>=ns){ns+=280;SND.step();if((ns/280)%2===0&&G.bird)SND.flap()}
    if(year&&!ticked&&p>.5){ticked=true;setYear(year)}
    if(p<1)requestAnimationFrame(step);else{G.walk=false;G.dirty=true;res()}};requestAnimationFrame(step)})}

/* Highlights (Sydney, Dec 1: key facts should be color coded so a skim gets them): {y|you}, {o|the seat holder}, {n|a number or year}, {p|points}. Same colors in every line and card. */
const HL=/\{([yonp])\|([^}]*)\}/g,plain=s=>String(s).replace(HL,'$2'),hl=s=>esc(s).replace(HL,(_,k,t)=>`<b class="h${k}">${t}</b>`);
const segs=s=>{s=String(s);const out=[];let i=0;s.replace(HL,(m,k,t,at)=>{if(at>i)out.push(['',s.slice(i,at)]);out.push([k,t]);i=at+m.length;return m});if(i<s.length)out.push(['',s.slice(i)]);return out};
const typed=(sg,n)=>{let p=0;return sg.map(([k,t])=>{const v=t.slice(0,Math.max(0,n-p)),r=t.slice(v.length);p+=t.length;const h=esc(v)+(r?`<span class="gghost">${esc(r)}</span>`:'');return k?`<b class="h${k}">${h}</b>`:h}).join('')};
const Y=s=>`{y|${s}}`,O=s=>`{o|${s}}`,N=s=>`{n|${s}}`,P=s=>`{p|${s}}`;
/* ---- dialogue: typewriter text, tap anywhere to finish the line, then pick a button ---- */
function say(who,text,choices=['Next']){return new Promise(res=>{const run=G.run,box=E('gdlg'),t=E('gtext'),ch=E('gchoice');
  box.hidden=false;E('gwho').textContent=who;E('gsr').textContent=who+': '+plain(text);let i=0,done=false,iv=0;const sg=segs(text),L=plain(text).length;
  G.talk=who==='Quorum';
  /* Full size from the start: untyped text is invisible and the buttons are already in place, so nothing moves under the pointer. */
  const show=n=>{t.innerHTML=typed(sg,n)};show(0);
  ch.innerHTML=choices.map((c,j)=>`<button class="${j||choices.length>1?'':'pbtn'}" data-j="${j}" tabindex="-1">${esc(c)}</button>`).join('');ch.classList.add('gwait');
  const fin=()=>{if(done)return;done=true;clearInterval(iv);show(L);G.talk=false;G.dirty=true;ch.classList.remove('gwait');ch.querySelectorAll('button').forEach(b=>b.removeAttribute('tabindex'));ch.querySelector('button').focus({preventScroll:true})};
  box.onclick=e=>{const b=e.target.closest('button[data-j]');if(!done)return fin();if(b){box.onclick=null;return res(+b.dataset.j)}if(choices.length===1){box.onclick=null;res(0)}};
  if(RM.matches)fin();else iv=setInterval(()=>{if(run!==G.run)return clearInterval(iv);i++;show(i);if(/\S/.test(plain(text)[i-1]||''))SND.blip();if(i>=L)fin()},20)})}
const q=(t,c)=>say('Quorum',t,c),hideDlg=()=>E('gdlg').hidden=true;
/* Quorum talks without a button: the line types out, stays a moment, then moves on by itself; a tap skips (Sydney, Dec 1: too many clicks). */
function blurt(text,ms=1600){return new Promise(res=>{const box=E('gdlg'),t=E('gtext'),run=G.run;box.hidden=false;E('gwho').textContent='Quorum';E('gsr').textContent='Quorum: '+plain(text);E('gchoice').innerHTML='';const sg=segs(text),L=plain(text).length;
  let i=0,end=0;const fin=()=>{if(end)return;end=1;clearInterval(iv);t.innerHTML=typed(sg,L);G.talk=false;G.dirty=true;tm=setTimeout(go,RM.matches?ms+600:ms)},go=()=>{clearTimeout(tm);box.onclick=null;res()};let tm=0;
  t.innerHTML=typed(sg,0);G.talk=true;box.onclick=()=>end?go():fin();
  const iv=RM.matches?0:setInterval(()=>{if(run!==G.run)return clearInterval(iv);i++;t.innerHTML=typed(sg,i);if(/\S/.test(plain(text)[i-1]||''))SND.blip();if(i>=L)fin()},18);if(RM.matches)fin()})}
function over(html,cls=''){const o=E('gover');o.className='gover '+cls;o.innerHTML=html;o.hidden=false;o.onclick=null;o.scrollTop=0;E('gs').classList.toggle('inroom',cls==='room'||cls==='end');G.dirty=true;paint();
  if(cls!=='create'){const b=o.querySelector('.pbtn');if(b)b.focus({preventScroll:true})}}
const unover=()=>{E('gover').hidden=true;E('gover').innerHTML='';E('gs').classList.remove('inroom');G.dirty=true};
// stitched pieces inside cards: <canvas data-t="TEXT">, <canvas data-f="bioguide"> (portrait) and <canvas data-you> (your face)
// one X per person who took an opened seat, stacked by age. Those your age or younger are in your color.
function histSp(you){const lo=SUCC[0],hi=SUCC[SUCC.length-1],n={},cells=[];let top=0;SUCC.forEach(a=>{n[a]=(n[a]||0)+1;top=Math.max(top,n[a])});
  for(let a=lo;a<=hi;a++)for(let k=0;k<(n[a]||0);k++)cells.push([a-lo,top-1-k,2,a<=you?pc():TH]);return{w:hi-lo+1,h:top,cells}}
const phist=you=>`<p>${SUCC.length} new members took a seat that opened between 2019 and 2025. ${GROUPS[0].n} were under 35, ${GROUPS[1].n} were 35 to 49 and ${GROUPS[2].n} were 50 or older.</p>`;
function paint(){document.querySelectorAll('#gover canvas[data-q]').forEach(cv=>drawSp(cv,birdSp(true),4,false));
  document.querySelectorAll('#gover canvas[data-h]').forEach(cv=>{const sp=histSp(+cv.dataset.h),w=cv.parentElement.clientWidth||300;drawSp(cv,sp,Math.max(3,Math.min(7,Math.floor(w/sp.w))),true)});
  /* member portraits use the site's ASCII portrait (24 x 30, ten shades, normalized per face), which reads far better than stitched blocks */
  document.querySelectorAll('#gover canvas[data-f]').forEach((cv,i)=>{const d=cv.dataset;if(GRID[d.f]){face(cv,{bg:d.f,g:gi(+d.by)},'game'+i,24,30,6);reveal(cv,d.f)}else drawSp(cv,faceSp(d.f,+d.by,24),+d.c||4,true)});
  /* your character beside a member portrait is drawn at the portrait's height, so the two read as a pair */
  document.querySelectorAll('#gover canvas[data-t],#gover canvas[data-you]').forEach(cv=>{const d=cv.dataset,pf=d.you&&cv.closest('.gpair,.pvs,.gvs')?.querySelector('canvas[data-f]'),ph=pf&&pf.getBoundingClientRect().height,cell=ph?Math.max(4,Math.round(ph/15)):+d.c||4;
  drawSp(cv,d.t?text(d.t,d.col==='pc'?pc():TH):charSp(C,0,false,true),cell,!d.t)})}
const st=(t,c=4,col='')=>`<canvas data-t="${esc(t)}" data-c="${c}" data-col="${col}" role="img" aria-label="${esc(String(t).replace(/\|/g,' '))}"></canvas>`;

/* ---- scenes ---- */
function titleScene(){return new Promise(res=>{G.mode='title';sew();const mid=CH>0&&CH<3;
  over(`<div class="gtitle"><div class="gtop"><span class="mono">A game in three chapters</span><p class="gq">Can a great résumé get you into Congress, or do you just have to wait? Play three people waiting for three real seats.</p></div><div>${mid?`<button class="pbtn" data-act="go">Continue: chapter ${CH+1}</button><button class="glink" data-act="new">Start over</button>`:`<button class="pbtn" data-act="new">Start chapter 1</button>`}<span class="mono">Real members · real elections · 2017 to 2025</span><button class="glink" data-act="rules">How the game works</button></div></div>`,'title');
  E('gover').onclick=e=>{if(e.target.closest('[data-act=rules]'))return rules();if(e.target.closest('[data-act=new]')){CH=0;OUT=[];return res(0)}if(e.target.closest('[data-act=go]'))res(CH)}})}
const rules=()=>{const d=document.querySelector('#v-play>details.more');if(d)d.open=true};
function prev(){const p=E('gpv');if(!p)return;drawSp(p,charSp(C),Math.max(6,Math.min(13,Math.floor(p.parentElement.clientHeight/27))),true)}
function creator(){return new Promise(res=>{G.mode='blank';G.dirty=true;
  const cyc=(k,t)=>`<div class="gcyc" data-k="${k}"><span class="mono">${t}</span><button data-d="-1" aria-label="Previous ${t}">‹</button><b></b><button data-d="1" aria-label="Next ${t}">›</button></div>`;
  const sw=(k,t,a)=>`<div class="gsw" data-k="${k}" role="group" aria-label="${t}"><span class="mono">${t}</span>${a.map((c,i)=>`<button style="background:${c}" data-i="${i}" aria-label="${t} ${i+1}"></button>`).join('')}</div>`;
  over(`<div class="gcreate"><div class="gprev"><canvas id="gpv" aria-hidden="true"></canvas></div><div class="gctl"><span class="mono">Make your candidate</span>${st('WHOS RUNNING?',3)}
    <div class="gfield"><label>Name <input id="gname" maxlength="14" placeholder="Your name" value="${esc(C.name)}" autocomplete="off"></label><span class="mono">Age 25 in 2017</span></div>
    ${cyc('hair','Hair')}${sw('hc','Hair color',HC)}${sw('skin','Skin color',SK)}${cyc('fit','Outfit')}${sw('oc','Outfit color',OC)}${cyc('extra','Extra')}${cyc('face','Face')}
    <div class="prow" style="margin-top:6px"><button data-act="shuffle">Shuffle</button><button class="pbtn" data-act="ready">Ready</button></div></div></div>`,'create');
  const o=E('gover'),draw=()=>{tint();prev();
    o.querySelectorAll('.gcyc').forEach(d=>d.querySelector('b').textContent=OPT[d.dataset.k][C[d.dataset.k]]);
    o.querySelectorAll('.gsw button').forEach(b=>b.setAttribute('aria-pressed',C[b.parentElement.dataset.k]===+b.dataset.i))};
  o.oninput=e=>{if(e.target.id==='gname')C.name=e.target.value.trim()};
  o.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.parentElement.dataset.k;
    if(b.dataset.d){const n=OPT[k].length;C[k]=(C[k]+ +b.dataset.d+n)%n}
    else if(b.dataset.i)C[k]=+b.dataset.i;
    else if(b.dataset.act==='shuffle'){const r=n=>Math.floor(Math.random()*n);Object.assign(C,{skin:r(5),hair:r(7),hc:r(7),fit:r(4),oc:r(7),extra:r(6),face:r(4)})}
    else if(b.dataset.act==='ready'){o.oninput=null;return res()}
    draw()};
  draw()})}

/* the chamber as a sampler: one cross per seat, in that member's generation thread */
let PSE=[];
function pdraw(){const cv=E('pcv');if(!cv)return;const w=cv.parentElement.clientWidth;if(!w)return;const d=devicePixelRatio||1,x=cv.getContext('2d');
  cv.width=Math.round(w*d);cv.height=Math.round(w*AR*d);cv.style.height=w*AR+'px';const k=w/1000*d;x.setTransform(k,0,0,k,0,0);
  const c=G.shown,nw=c>115?new Set(NEWM[c].map(r=>r[0])):null;PSE=[];
  ["H","S"].forEach(s=>SEATS[s].forEach((p,i)=>PSE.push({x:p.x,y:p.y,w:DIM[s][0],h:DIM[s][1],m:ROSTERS[c][s][i]})));
  let hit=null;x.lineCap='round';
  PSE.forEach(s=>{const m=s.m;if(!m)return;const lit=G.lit?G.lit(m)||m.bg===G.ring:!nw||nw.has(m.bg)||m.bg===G.ring,a=s.w*.36,b=s.h*.36;
    x.globalAlpha=lit?1:.22;x.strokeStyle=lit?GC[m.g]:TH;x.lineWidth=s.w*.2;x.beginPath();x.moveTo(s.x-a,s.y+b);x.lineTo(s.x+a,s.y-b);x.moveTo(s.x-a,s.y-b);x.lineTo(s.x+a,s.y+b);x.stroke();if(m.bg===G.ring)hit=s});
  x.globalAlpha=1;
  if(hit){x.strokeStyle=TH;x.lineWidth=2.2;x.beginPath();x.ellipse(hit.x,hit.y,hit.w/2+4,hit.h/2+4,0,0,7);x.stroke();
    x.lineWidth=1.4;x.setLineDash([5,4]);x.beginPath();x.arc(hit.x,hit.y,30,0,7);x.stroke();x.setLineDash([])}
  E('pcap').textContent=G.lit?G.cap:c===115?`2017 · ${M115.length} members · all seats taken`:`${startYear(c)} · ${NEWM[c].length} new members lit`;if(E('gtip'))E('gtip').textContent=G.tip||'';
}
const fyou=()=>`<canvas data-you="1" data-c="4" aria-hidden="true"></canvas>`;
const fmem=(bg,by,n)=>`<canvas data-f="${bg}" data-by="${by}" data-n="${n}" data-c="4" aria-hidden="true"></canvas>`;
const band=(k,t,x='',c=4)=>`<div class="pband"><span class="mono">${k}</span>${x}<h2>${st(t,c)}</h2></div>`,body=h=>`<div class="pbody">${h}</div>`;
const pwho=(m,age)=>`<div class="pwho">${fmem(m.bg,m.by,24)}<div><b>${m.name}</b><span>${m.st} · ${chName(m.ch)} · age ${age}</span><span>In Congress since ${DB.game[m.bg][0]}${since(DB.game[m.bg][0])}</span></div></div>`;
const since=y=>{const d=C.by-y;return d>1?`, ${d} years before you were born`:d===1?', the year before you were born':d===0?', the year you were born':`, when you were ${-d}`};
const pdots=(r,done)=>`<div class="pdots" aria-hidden="true">${PC.map((c,i)=>`<span class="${i<r||(i===r&&done)?'done':i===r?'now':''}">${startYear(c)-1}</span>`).join('')}</div>`;
const pvs=(c,m)=>`<div class="pvs"><div>${fyou()}<div><b>${page(c)}</b><span>You</span></div></div><i>vs</i><div>${fmem(m.bg,m.by,12)}<div><b>${inC[c].get(m.bg)[8]}</b><span>Them</span></div></div></div>`;
const pvsu=(c,su)=>`<div class="pvs"><div>${fyou()}<div><b>${page(c)}</b><span>You</span></div></div><i>vs</i><div>${fmem(su[0],su[6],12)}<div><b>${su[8]}</b><span>Took the seat</span></div></div></div>`;
// one sourced event from the generation timeline, the one closest to the year this member was your starting age (25). Their real age that year is shown.
const then=m=>{const a0=2017-C.by,f=DB.tl.filter(f=>f[2]>=m.by).sort((x,y)=>Math.abs(x[2]-m.by-a0)-Math.abs(y[2]-m.by-a0)||(y[0]===m.g)-(x[0]===m.g))[0];return f&&Math.abs(f[2]-m.by-a0)<=6?{y:f[2],a:f[2]-m.by,t:f[3]}:null};
const newLine=c=>{const n=NEWM[c];return `${n.length} new members arrived that year. Their median age was ${fmt(med(n.map(r=>r[5])))}.`};
const room=`<div class="groom"><div class="pstage"><canvas id="pcv" role="img" aria-label="The chamber. Use the buttons in the panel to pick a seat."></canvas><p class="pcap mono" id="pcap"></p><div class="gtip"><canvas data-q="1" aria-hidden="true"></canvas><p id="gtip"></p></div></div><div class="ppanel" id="ppanel"></div></div>`;
function pickSeat(){return new Promise(res=>{G.shown=115;G.ring=null;G.pick=null;G.lit=x=>x.yrs>=OLD;G.cap=`2017 · ${n75(115)} of ${M115.length} members are 75 or older`;G.tip=`Bright seats are the ${n75(115)} members who are 75 or older. Grey seats are everyone else. You can pick any of them.`;over(room,'room');const cv=E('pcv');cv.classList.add('pickable');
  const draw=()=>{const m=G.pick;E('ppanel').innerHTML=band('Pick a seat','WHOSE SEAT?')+body(`<p>Tap a seat, or:</p><div class="prow"><button data-act="old">Pick one for me</button><button data-act="oldest">The oldest member</button></div>
    ${m?pwho(m,m.yrs)+`<button class="pbtn" data-act="wait">Wait for this seat</button>`:''}`);paint();pdraw()};
  const set=m=>{G.pick=m;G.ring=m.bg;draw();const b=E('ppanel').querySelector('.pbtn');if(b)b.focus({preventScroll:true})};
  cv.onclick=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*1000,y=(e.clientY-r.top)/r.width*1000;let best=null,bd=18;
    PSE.forEach(s=>{if(!s.m)return;const dd=Math.hypot(s.x-x,s.y-y);if(dd<bd){bd=dd;best=s.m}});if(best)set(best)};
  E('ppanel').onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
    if(a==='wait')return res(G.pick);const s=[...M115].sort((x,y)=>x.by-y.by||y.age-x.age);
    const o=M115.filter(x=>x.yrs>=OLD&&x!==G.pick),rnd=l=>l[Math.floor(Math.random()*l.length)];set(a==='oldest'?s[0]:a==='old'?rnd(o):rnd(M115))};
  draw()})}
const took=su=>`<div class="pwho">${fmem(su[0],su[6],24)}<div><span>The seat went to</span><b>${su[1]}</b><span>age ${su[8]}</span></div></div>`;
function result(c,m,r){return new Promise(res=>{const g=DB.game[m.bg],y=startYear(c)-1,open=g[2]===c;G.shown=c;G.lit=null;G.tip=`Bright seats are the ${NEWM[c].length} members who are new this year.${open&&g[3]?' The ringed one took your seat.':''}`;G.ring=open?(g[3]||null):m.bg;over(room,'room');let h;
  if(!open){const n=NEWM[c],k=n.filter(x=>x[8]<=page(c)).length,w=page(c)-PMIN[m.ch];G.tip=`Bright seats are the ${n.length} members who are new this year. ${k===0?'None are':k===1?'1 is':k+' are'} your age or younger. The ringed seat is the one you are waiting for.`;
    h=band(`After the ${y} election`,String(y),pdots(r,true),6)+body(`<div class="pstamp">${st('STILL THERE',3)}</div>${pvs(c,m)}<p><b>${m.name}</b> is still in office.${w>0?` You have been old enough for this seat for ${w} year${w>1?'s':''}.`:''}</p><p>${line75(c)}</p>
    <button class="pbtn" data-act="go">${r===3?'Walk to the Capitol':'Keep walking'}</button>`)}
  else{const su=g[3]&&inC[c].get(g[3]);
    h=band(`After the ${y} election`,g[1],pdots(r,true))+body(`<div class="pstamp">${st('SEAT OPEN',3,'pc')}</div>
    <p><b>${m.name}</b> ${g[4]?'moved to the '+chName(m.ch==='H'?'S':'H'):'is no longer in the '+chName(m.ch)}. They had been in Congress since ${g[0]}.</p>
    ${su?pvsu(c,su)+`<p>The seat went to <b>${su[1]}</b>, a new member.</p>`:`<p>No brand-new member took this exact seat. ${newLine(c)}</p>`}
    <button class="pbtn" data-act="go">Walk to the Capitol</button>`)}
  const P=E('ppanel');P.innerHTML=h;P.classList.add('pflip');paint();pdraw();P.querySelector('.pbtn').focus({preventScroll:true});
  P.onclick=e=>{if(e.target.closest('[data-act=go]'))res()}})}
// the look-back list on the result card: each choice with its real count, and what each election did to your seat
const hist=(m,out)=>{const rows=[];G.cv.forEach((v,r)=>{const c=PC[r];rows.push([v.y,`${v.d} <i>${v.f}</i>`],[startYear(c)-1,`Election. ${c===out?'The seat opened.':m.name.replace(/\.$/,'')+' stayed.'} <i>${n75(c)} members 75 or older, you were ${page(c)}.</i>`])});
  return `<details class="ghis"><summary class="mono">Look back at your ${2*G.cv.length} years</summary><div class="gline">${rows.map(([y,t])=>`<b class="mono">${y}</b><span>${t}</span>`).join('')}</div></details>`};
function poster(m,out){const g=DB.game[m.bg],su=out&&g[3]&&inC[out].get(g[3]),a=out?page(out):page(119),min=PMIN[m.ch];
  const end=`<div class="prow"><button class="pbtn" data-act="ff">Fast forward</button><button data-act="again">Try another seat</button></div>`;
  over(`<div class="ppanel gposter">${out?band(`${startYear(out)} · ${g[1]}`,'SEAT|OPEN','',6)+body(`${su?pvsu(out,su):''}
      <p>You waited ${startYear(out)-2017} years for <b>${m.name}</b>'s seat.${su?` It went to <b>${su[1]}</b>, ${su[8]>a?(su[8]-a)+' years older than you':su[8]<a?(a-su[8])+' years younger than you':'your age'}.`:` ${newLine(out)}`}${a<min?` The ${chName(m.ch)} needs ${min}.`:''}</p>${phist(a)}${hist(m,out)}${end}`)
    :band('2025 · 8 years later','STILL|WAITING','',6)+body(`${pvs(119,m)}<p><b>${m.name}</b> never left. You went from ${2017-C.by} to ${a}. ${line75(119)}</p>${phist(a)}${hist(m,out)}${end}`)}</div>`,'gside');G.side=true;G.dirty=true;
  E('gover').onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;const k=b.dataset.act;if(k==='ff')return future();play('again')}}

// the ending: your years laid out, and the 2025 chamber with everyone born before you lit. Only arithmetic: the constitutional minimum ages and the 2025 medians. No prediction.
function future(){const R=[...ROSTERS[119].H,...ROSTERS[119].S].filter(Boolean),by=C.by,older=R.filter(x=>x.by<by).length,rows=G.cv.map(v=>[v.y,`${v.d} <i>${v.f}</i>`]);
  [['House',25],['Senate',30]].forEach(([n,min])=>{let e=by+min-1;if(e%2)e++;rows.push([e,e<=2024?`You are old enough for the ${n} from this election on.`:`The first election that could seat you in the ${n}. It needs ${min}.`])});
  [[med(NEWM[119].map(r=>r[5])),'members who were new in 2025'],[med(DB.data[119].map(r=>r[5])),'all of Congress in 2025']].forEach(([x,w])=>{const y=by+Math.ceil(x);rows.push([y,`${y<=2025?'You passed':'You reach'} ${fmt(x)}, the median age of ${w}.`])});
  rows.sort((a,b)=>a[0]-b[0]);
  Object.assign(G,{shown:119,ring:null,lit:x=>x.by<by,cap:`2025 · ${older} of ${R.length} members were born before you`,tip:`Bright seats are members born before you. Grey seats are members your age or younger.`});over(room,'room');
  const P=E('ppanel');P.innerHTML=band('Your years','FAST|FORWARD')+body(`<div class="gline">${rows.map(([y,t])=>`<b class="mono">${y}</b><span>${t}</span>`).join('')}</div>
    <div class="prow"><button class="pbtn" data-act="again">Try another seat</button><button data-act="new">New character</button><button data-act="explore">Explore the chamber</button></div>`);
  paint();pdraw();P.onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;const k=b.dataset.act;if(k==='explore')return showView('chamber');play(k==='again'?'again':'title')}}
// what you do between elections: [button, what you did, the count as shown in the on-screen record, the count as a sentence. Counts are from the CRS profile of the 119th Congress (R48535, updated Aug 4 2025, from members' own CQ profiles)].
// The step is a made-up example. The count is real. Nothing here changes the outcome, and no odds are attached.
const MEAN=[['Intern on Capitol Hill','Interned on Capitol Hill','91+','At least 91 people in the 2025 Congress once worked as congressional staff.'],
   ['Join AmeriCorps','Joined AmeriCorps','3','3 members of the 2025 Congress were AmeriCorps volunteers. 2 were in the Peace Corps.'],
   ['Go to law school','Went to law school','31% of House','31% of the House and 47% of the Senate in 2025 have law degrees and practiced law.'],
   ['Run for school board','Ran for school board','387','305 House members and 82 senators in 2025 held elected office before Congress.'],
   ['Run for state legislature','Ran for state legislature','251','251 members of the 2025 Congress served in a state or territorial legislature.'],
   ['Run for mayor','Ran for mayor','38','38 members of the 2025 Congress were mayors.'],
   ['Organize a union','Organized a union','5','5 House members in 2025 were union representatives.'],
   ['Start a business','Started a business','163+','At least 135 House members and 28 senators in 2025 owned, founded or ran a business.']];
/* ---- Restructure (Sydney, Nov 17, from class feedback): three characters on three real seats, a résumé score built from real shares of members, and a stated game rule.
   Seats were picked by when they really opened: TX-26 at the 2024 election, TX-30 at the 2022 election, KY-5 not by 2025.
   Balance (Sydney, Nov 17): Maya gets four turns but only steps a new graduate can take (no law degree or business), so her best path reaches 72 of 75; Dana starts with law only, and 12 of her 27 paths get in.
   Each choice shows how many of the 535 members of the 2025 Congress share that background (CRS R48535, updated Aug 4 2025, from members' own CQ profiles).
   Points: that count as a share of the 535 seats, rounded. They are a game score: members overlap, so the points are not a share of anything when added up.
   Cards hide the points and the count until you pick (Sydney, Nov 17: showing them first gives the answer away). */
const SEATS2=535,READY=75;
const PTS={leg:['Run for state legislature','Served in a state legislature',251,'251 members of the 2025 Congress served in a state or territorial legislature.'],
  law:['Go to law school','Practiced law',182,'About 182 members of the 2025 Congress practiced law: 31% of the House and 47% of the Senate.'],
  biz:['Start a business','Ran a business',163,'At least 163 members of the 2025 Congress owned, founded or ran a business.'],
  staff:['Work for a member of Congress','Worked as congressional staff',91,'At least 91 members of the 2025 Congress once worked as congressional staff.'],
  mayor:['Run for mayor','Was a mayor',38,'38 members of the 2025 Congress were mayors.'],
  union:['Organize a union','Organized a union',5,'5 House members in 2025 were union representatives.'],
  corps:['Join AmeriCorps','Joined AmeriCorps',3,'3 members of the 2025 Congress were AmeriCorps volunteers.'],
  edu:['Teach at the community college','Taught college',119,'119 members of the 2025 Congress worked in education: teachers, professors, counselors, coaches.'],
  npo:['Lead a nonprofit','Led a nonprofit',36,'36 members of the 2025 Congress were nonprofit executives or founders.']};
/* real first steps for a choice, shown after you pick it (checked Dec 1, 2026) */
const REAL={staff:['https://www.house.gov/educators-and-students/college-internships','House internships, for real'],corps:['https://americorps.gov/','AmeriCorps, for real'],leg:['https://pluralpolicy.com/find-your-legislator','Meet your state legislators'],mayor:['https://ballotpedia.org/Sample_Ballot_Lookup','See the local races on your ballot']};
/* Quorum's reaction to each pick (Sydney, Dec 1: make it fun). The jokes are the pigeon's; every number is the CRS count in PTS. */
const QUIP={leg:'State legislature. {n|251 members} of the 2025 Congress did this one. Nearly half. Very on-brand.',
  law:'Law school. Three years, one bar exam, and the second most common line on a Congress résumé: {n|about 182 members} practiced law.',
  biz:'A business! Congress loves a founder story. {n|At least 163 members} ran one.',
  staff:'Fetching coffee for a member of Congress. Laugh all you want: {n|at least 91 members} started as staff.',
  mayor:'Mayor. Ribbon cuttings, potholes, a giant pair of scissors. {n|38 members} of the 2025 Congress were mayors.',
  union:'Organizing your coworkers. Respect. Only {n|5 House members} list it, so the game gives you {p|1 point}. I make the game rules, not the real ones.',
  edu:'Teaching. Grading at midnight builds character. {n|119 members} of the 2025 Congress worked in education.',
  npo:'A nonprofit. Board meetings, bake sales, a mission statement. {n|36 members} led or founded one.',
  corps:'AmeriCorps. A good deed, and {p|1 point}, because only {n|3 members} of the 2025 Congress did it. Coo.'};
const pts=k=>Math.max(1,Math.round(PTS[k][2]/SEATS2*100)),plus=k=>PTS[k][2]+(k==='staff'||k==='biz'?'+':'');
const CAST=[{name:'Maya',by:1992,look:{skin:1,hair:2,hc:0,fit:2,oc:1,extra:0,face:0},bio:'Just finished college. Nothing on her résumé yet.',ch:'The newcomer',start:[],seat:'B001248',order:['corps','union','staff','mayor','leg']},
  {name:'Dana',by:1976,look:{skin:3,hair:1,hc:0,fit:1,oc:3,extra:5,face:1},bio:'A lawyer in Dallas.',ch:'The lawyer',start:['law'],seat:'J000126',order:['biz','mayor','staff','corps','union','leg']},
  {name:'Rosa',by:1959,look:{skin:2,hair:4,hc:5,fit:1,oc:4,extra:3,face:0},bio:'A state legislator who runs a family business.',ch:'The veteran',start:['leg','biz'],seat:'R000395',order:['mayor','edu','npo','staff','union']}];
const ICO={leg:['.....#.....','....###....','...#####...','..#######..','.#########.','###########','.#.#.#.#.#.','.#.#.#.#.#.','.#.#.#.#.#.','###########','###########'],
  law:['.....#.....','.#########.','.#...#...#.','#.#..#..#.#','#.#..#..#.#','###..#..###','.....#.....','.....#.....','.....#.....','...#####...','..#######..'],
  biz:['###########','#.#.#.#.#.#','###########','.#########.','.#.......#.','.#.##.##.#.','.#.##.##.#.','.#.......#.','.#..###..#.','.#..#.#..#.','###########'],
  staff:['....###....','....#.#....','.#########.','.#.......#.','.#..###..#.','.#..###..#.','.#.......#.','.#.#####.#.','.#.......#.','.#.###...#.','.#########.'],
  mayor:['...........','...........','.###.......','#...#......','#...#######','#...#..#.#.','.###...#.#.','...........','...........','...........','...........'],
  union:['.........#.','........##.','......####.','##..######.','##########.','##########.','##..######.','..#...####.','..#.....##.','..#......#.','...........'],
  edu:['...........','.####.####.','#....#....#','#.##.#.##.#','#....#....#','#.##.#.##.#','#....#....#','#.##.#.##.#','#....#....#','.####.####.','.....#.....'],
  npo:['...........','.##.....##.','####...####','.##..#..##.','....###....','.##..#..##.','####.#.####','####...####','####...####','...........','...........'],
  corps:['...........','.###...###.','#####.#####','###########','###########','.#########.','..#######..','...#####...','....###....','.....#.....','...........']};
const icon=k=>`<svg class="gico" viewBox="0 0 11 11" aria-hidden="true">${ICO[k].map((r,y)=>[...r].map((ch,x)=>ch==='#'?`<circle cx="${x+.5}" cy="${y+.5}" r=".36" style="--d:${x+y}"/>`:'').join('')).join('')}</svg>`;
let ME=null,RES=[],SEAT=[]; /* SEAT: what each election so far did to the seat, 'kept' or 'open' */
const score=()=>RES.reduce((a,k)=>a+pts(k),0);
/* The race the game is about (Sydney, Dec 2: testers did not see why some characters can't win): the résumé bar beside the seat's four elections.
   Only past elections are filled in; the next one is marked; later ones are unknown. */
const seatRow=()=>`<div class="gseat"><span>Seat</span><ol aria-label="The seat at each election">${[0,1,2,3].map(i=>`<li class="${SEAT[i]||(i===SEAT.length?'next':'')}" title="${2018+2*i}: ${SEAT[i]==='kept'?'kept':SEAT[i]==='open'?'opened':i===SEAT.length?'next election':'not yet'}"><i aria-hidden="true"></i><small>${String(2018+2*i).slice(2)}</small></li>`).join('')}</ol></div><p class="grule">${hl(`Have ${P(READY+' points')} when the seat opens.`)}</p>`;
/* Player card and seat-holder card share one layout (Sydney, Dec 2): picture, name, three stats. */
const card=(lab,name,cls,rows,pic='<canvas class="gpic" aria-hidden="true"></canvas>')=>`<div class="gpc">${pic}<div><span class="gpl">${lab}</span><b class="${cls}">${esc(name)}</b><dl>${rows.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div></div>`;
const rec2=()=>{const s=score(),y=G.year||2017;E('grec').innerHTML=`<div class="gbox">${card('You',ME?ME.name:'','hy',[['Age',y-C.by],['Points',`${s} of ${READY}${s>=READY?' ✓':''}`],['Waiting',`${y-2017} years`]])}</div><div class="gbox gprog"><div class="gmeter" role="img" aria-label="${s} of ${READY} points"><i style="width:${Math.min(100,s/READY*100)}%"></i></div><div class="gric">${RES.map(k=>`<span title="${PTS[k][1]} +${pts(k)}" aria-label="${PTS[k][1]}">${icon(k)}</span>`).join('')}</div>${seatRow()}</div>`;
  const cv=E('grec').querySelector('.gpic');if(cv)drawSp(cv,charSp(C,0,false,true),3,true)};
const short=m=>m.name.replace(/\.$/,''),sur=m=>m.name.replace(/,? (Jr|Sr|II|III|IV)\.?$/,'').split(' ').pop(); /* surname for Quorum's chattier lines */
/* Chapters (Sydney, Dec 1): the game is linear. Everyone plays Maya, then Dana, then Rosa, each as a chapter, so the point
   (when the seat opens matters more than the résumé) comes from comparing the three. CH is the next chapter, OUT what each one ended with. */
let CH=0,OUT=[];
/* Election-day and still-there lines, one per election, so the wait doesn't repeat itself. Ages and counts are real. */
const VOTE=[y=>`${N(y)}. Election day. I brought snacks.`,y=>`${N(y)}. Election day again. Fingers crossed. Well, toes.`,y=>`${N(y)}. Third election. I've started a nest.`,y=>`${N(y)}. Last one in this game. Big day.`];
const KEPT=[(n,s)=>`${O(n)} won again. Seat's still taken. Pull up a ledge.`,(n,s)=>`Still ${O(n)}. In Congress since ${N(s)}. Patience is a résumé line too. It isn't. But it should be.`,
  (n,s,c)=>`${O(n)} again. Fun fact: ${N(n75(c))} members are now 75 or older, up from ${N(n75(115))} in 2017.`,(n,s)=>`Still ${O(n)}. I've stopped buying calendars.`];
const track=cur=>`<ol class="gtrack" aria-label="Chapters">${CAST.map((p,i)=>`<li class="${OUT[i]?'done':''}${i===cur?' cur':''}"><b>${i+1}</b>${p.name}${OUT[i]?` <span>${ENDS[OUT[i].end]}</span>`:''}</li>`).join('')}</ol>`;
/* The seat holder as the opponent (Sydney, Dec 1: "show up like a game boss"). Only facts: name, age, district, first year, House elections won.
   Elections won = (2017 - first year) / 2, right for these three, who served in the House without a break. Never says anything about ability. */
/* House elections won by the start of year y: one per two years in the seat, counting the election that first seated them (Burgess, first seated 2003: 8 by 2017). */
const won=(g,y=2017)=>Math.floor((y-g[0])/2)+1;
function rival(m,g){return new Promise(res=>{const n=won(g),yrs=2017-g[0],me=RES.length?score():0;
  const bar=(lab,a,b,mx)=>`<div class="gvb"><span class="gvl">${lab}</span><div class="gvt"><i class="you" style="--w:${a/mx*100}%"></i><b>${a}</b></div><div class="gvt foe"><b>${b}</b><i style="--w:${b/mx*100}%"></i></div></div>`;
  over(`<div class="grival"><span class="mono">The seat holder · ${esc(g[1])}</span>
    <div class="gvs"><figure>${fyou()}<figcaption><b class="hy">${ME.name}</b><span>${2017-ME.by}</span></figcaption></figure><i class="gvx" aria-hidden="true">VS</i><figure>${fmem(m.bg,m.by,12)}<figcaption><b class="ho">${esc(short(m))}</b><span>${m.yrs|0}</span></figcaption></figure></div>
    <div class="gvbars">${bar('Years in the House',0,yrs,Math.max(yrs,10))}${bar('House elections won',0,n,Math.max(n,5))}</div>
    <p class="gvn">${hl(`${O(short(m))} has held the seat since ${N(g[0])}.`)}</p>
    <button class="pbtn" data-act="go">Get in line →</button></div>`,'rival');
  setTimeout(SND.vs,RM.matches?0:450);foe(m,115);E('gover').onclick=e=>{if(e.target.closest('[data-act=go]'))res()}})}
/* small badge under the résumé: who holds the seat now, and their age that Congress */
function foe(m,c,st=''){const g=DB.game[m.bg],r=inC[c]&&inC[c].get(m.bg),el=E('gfoe');if(!el)return;const y=startYear(c),op=st==='open',age=r?r[8]|0:(m.yrs|0)+(y-2017);
  el.className='gfoe';void el.offsetWidth;el.className='gfoe'+(st?' '+st:'');
  el.innerHTML=card(op?'Seat open':'Seat holder',sur(m),'ho',op?[['Left at',age],['Joined',g[0]],['Served',`${y-g[0]} years`]]:[['Age',age],['Joined',g[0]],['Served',`${y-g[0]} years`]],`<img class="gpic" alt="" src="https://unitedstates.github.io/images/congress/225x275/${m.bg}.jpg">`)}
function chapterCard(ci){return new Promise(res=>{G.mode='blank';G.dirty=true;const p=CAST[ci];
  over(`<div class="gcast gchap">${track(ci)}<span class="mono">Chapter ${ci+1} of 3</span><h2>${p.ch}</h2><canvas data-cast="${ci}" aria-hidden="true"></canvas><p><b>${p.name}, ${2017-p.by}.</b> ${p.bio}</p><button class="pbtn" data-act="go">Begin chapter ${ci+1}</button></div>`,'cast');
  const by0=C.by,cv=document.querySelector('#gover canvas[data-cast]');C.by=p.by;drawSp(cv,charSp({...C,...p.look,by:p.by}),5,false);C.by=by0;
  E('gover').onclick=e=>{if(e.target.closest('[data-act=go]'))res()}})}
function choose(r,yr,note){return new Promise(res=>{const left=ME.order.filter(k=>!RES.includes(k)),opts=left.slice(0,3),s=score();
  over(`<div class="gch">${note?`<p class="gnote">${hl(note)}</p>`:''}<p class="gchq">${hl(`Two years until ${N(yr+1)}. What's ${Y(ME.name)}'s move?`)}</p><p class="ghint">Guess which one the most members of Congress did. More members, more points.</p>
    <div class="gopts" style="--n:${opts.length}">${opts.map((k,j)=>`<button class="gopt" data-k="${k}" style="--cc:${CC[k]};--j:${j}">${icon(k)}<b>${PTS[k][0]}</b><small class="gpv"><em>${plus(k)} members</em>+${pts(k)} point${pts(k)>1?"s":""}</small></button>`).join('')}</div>
    <p class="gchn">${hl(`${P(s+' of '+READY)} points. Common backgrounds in Congress score more.`)}</p></div>`,'choose');
  const o=E('gover');o.onclick=e=>{const b=e.target.closest('[data-k]');if(b&&!o.dataset.done){o.dataset.done=1;const k=b.dataset.k;RES.push(k);rec2();
      SND.pick();setTimeout(SND.pts,260);b.classList.add('on');o.querySelector('.gopts').classList.add('shown');burst(b,[CC[k],'#f7f0df',getComputedStyle(E('gs')).getPropertyValue('--pc')]);o.querySelectorAll('.gopt').forEach(x=>{if(x!==b)x.classList.add('gdim')});
      const best=opts.reduce((a,x)=>PTS[x][2]>PTS[a][2]?x:a),hit=k===best;o.querySelector(`[data-k="${best}"]`).classList.add('best');const gh=o.querySelector('.ghint');if(gh)gh.remove();
      o.querySelector('.gchn').outerHTML=`<div class="gfact"><p class="gpts">+${pts(k)} point${pts(k)>1?"s":""}</p><p class="gverd ${hit?'yes':''}">${hit?'Best pick of the three.':`Best pick here: ${PTS[best][0].toLowerCase()}, with ${plus(best)} members.`}</p><p class="gquip"><b>Quorum</b>${hl(QUIP[k])}</p>${REAL[k]?`<a class="glink greal" href="${REAL[k][0]}" target="_blank" rel="noopener">${REAL[k][1]} ↗</a>`:''}<button class="pbtn" data-next="1">${score()>=READY&&s<READY?'Ready. On to the election':'On to the election'} →</button></div>`;o.querySelector('[data-next]').focus({preventScroll:true});return}
    if(e.target.closest('[data-next]')){delete o.dataset.done;res()}}})}
const pair=(c,m,label)=>`<div class="gpair"><figure>${fyou()}<figcaption>${ME.name}<b>${page(c)}</b></figcaption></figure><figure>${fmem(m[0],m[1],12)}<figcaption>${label}<b>${m[2]}</b></figcaption></figure></div>`;
function result2(c,m,r){return new Promise(res=>{const g=DB.game[m.bg],y=startYear(c)-1,open=g[2]===c,now=inC[c].get(m.bg);
  over(`<div class="gres"><span class="mono">Election ${r+1} of 4</span><h2>${open?'The seat is open.':'Still there.'}</h2>
    ${open?`<p>${hl(`${O(short(m))} ${g[4]?'moved to the Senate':'left the House'} at ${N((m.yrs|0)+startYear(c)-2017)}, after ${N(startYear(c)-g[0]+' years')} in the seat. It was one of ${N(NEWH[c])} House seats that went to someone new in ${N(y)}.`)}</p>`:`<p>${short(m)} kept the seat in the ${y} election.</p>${pair(c,[m.bg,m.by,now[8]],short(m))}<p class="gsm">${short(m)} has been in Congress since ${g[0]}.</p>`}
    <button class="pbtn" data-act="go">${open?'See what happens':r===3?'Walk on':'Keep walking'}</button></div>`,'res');
  E('gover').onclick=e=>{if(e.target.closest('[data-act=go]'))res()}})}
/* End cards are pictures first (Sydney, Dec 1: "so dull and text heavy"): the four elections as a strip of dots (kept / opened), the score as a bar with the 75 line, the character in their colors. */
const strip=m=>{const g=DB.game[m.bg];return `<ol class="gstrip" aria-label="The four elections">${PC.map(c=>{const y=startYear(c)-1,o=g[2]===c,af=g[2]&&c>g[2];return `<li class="${o?'open':af?'na':'kept'}"><i aria-hidden="true"></i><span>${y}</span><small>${o?'Opened':af?'':'Kept'}</small></li>`}).join('')}</ol>`};
const sbar=s=>{const mx=Math.max(100,s);return `<div class="gsbar" role="img" aria-label="${s} points, ${READY} needed"><div><i style="--w:${s/mx*100}%"></i><em style="left:${READY/mx*100}%"><span>${READY}</span></em></div><b>${s}</b></div>`};
const pathsOf=ci=>{const e=[];(function w(n){if(n.kids)n.kids.forEach(w);else e.push(n.end)})(tdata(ci).root);return e};
const castCv=(ci,cell=4)=>{const p=CAST[ci],by0=C.by;C.by=p.by;document.querySelectorAll(`#gover canvas[data-cast="${ci}"]`).forEach(cv=>drawSp(cv,charSp({...C,...p.look,by:p.by}),cell,false));C.by=by0};
function ending(m,out){const g=DB.game[m.bg],s=score(),ready=s>=READY,su=out&&g[3]&&inC[out].get(g[3]);
  const yr=out?startYear(out)-1:2024,now=inC[119].get(m.bg),end=out?(ready?'in':'early'):'closed';
  const head=out?(ready?'You got in.':'The door opened too early.'):'Still closed.';
  const who=su?`${su[1]}, ${su[8]},`:'';
  const why=out?(ready?`${short(m)}'s seat opened in ${yr}, and ${ME.name} had ${s} points, past the game's ${READY}.`:`${short(m)}'s seat opened in ${yr}, when ${ME.name} had ${s} of the game's ${READY} points.`)+(su?` In real life, ${who} took it.`:'')
    :`${ME.name} had ${s} of the game's ${READY} points, but ${short(m)}, ${now?now[8]:''}, has held the seat since ${g[0]} and was still there in 2025.`;
  const ci=CAST.indexOf(ME),key=ci+':'+RES.slice(ME.start.length).join(','),seen=played();if(!seen.includes(key)){seen.push(key);try{localStorage.setItem('wyt-paths',JSON.stringify(seen))}catch(e){}}
  const ends=[];(function walk(nd){if(nd.kids)nd.kids.forEach(walk);else ends.push(nd.end)})(tdata(ci).root);
  const NP=ends.length,nin=ends.filter(x=>x==='in').length;
  const take=nin===0?(ends.every(x=>x==='closed')?`No choice could have changed this. On all ${NP} of ${ME.name}'s paths, the seat never opened.`:`No choice could have changed this. All ${NP} of ${ME.name}'s paths end with the seat opening too early.`)
    :`Here the choices mattered: ${ME.name} gets in on ${nin} of ${NP} paths, because the seat opened when ${ME.name} could be ready.`;
  OUT[ci]={end,yr:out?yr:0,age:out?yr-ME.by:0,s,nin,N:NP};if(CH<=ci)CH=ci+1;
  const nx=ci<2?`<button class="pbtn" data-act="next">Chapter ${ci+2}: ${CAST[ci+1].name} →</button>`:`<button class="pbtn" data-act="final">What the three chapters show →</button>`;
  const line=out?(ready?`The seat opened in ${N(yr)}, and ${Y(ME.name)} won it, at ${N(yr-ME.by)}.`:`Seat opened in ${N(yr)}. You had ${P(s+' of '+READY)}.`):`${O(sur(m))} was still there in ${N(2025)}.`;
  /* why it ended this way, from the game's own paths (Sydney, Dec 2: the endings felt arbitrary) */
  const T=tdata(ci),best=(function mx(nd){return nd.kids?Math.max(...nd.kids.map(mx)):nd.sc})(T.root);
  /* why it ended this way, told through the seat holder's age and tenure (Sydney, Dec 2: tie the game to why Congress is old) */
  const lvA=out?(m.yrs|0)+startYear(out)-2017:0,lvY=out?startYear(out)-g[0]:0,nowA=now?now[8]|0:0;
  const tk=end==='closed'?`${O(sur(m))} was ${N(nowA)} in 2025, with ${N(2025-g[0]+' years')} in the seat, and never left. No résumé opens a seat that stays taken.`
    :`${O(sur(m))} left at ${N(lvA)}, after ${N(lvY+' years')} in the seat. `+(end==='in'?`${Y(ME.name)} was ready with ${P(s)}: here timing worked, and ${N(nin+' of '+NP)} paths get in.`
      :nin===0?`${su?`${su[1]} came in at ${N(su[8])}. `:''}The best résumé ${ME.name} could build by then was ${P(best)}. The seat opened before anyone like ${ME.name} could be ready.`
      :`${ME.name} had ${P(s)}. ${N(nin+' of '+NP)} paths get in. See which.`);
  over(`<div class="gend gend2">${track(ci)}<div class="ghero"><canvas data-cast="${ci}" aria-hidden="true"></canvas><div><h2>${head}</h2><p class="gline">${hl(line)}</p></div></div>
    <div class="gvis">${strip(m)}${sbar(s)}</div><p class="gwhy">${hl(tk)}</p>
    ${nx}<button class="glink" data-act="tree">See all ${NP} paths</button></div>`,'end');
  castCv(ci,5);LAST=[m,out];MUS.play(end==='in'?'win':'sad');if(end==='in')setTimeout(()=>burst(E('gover').querySelector('h2'),[...GR.flat(),'#f7f0df'],90,true),250);
  E('gover').onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;if(a==='rules')return rules();if(a==='doit')return showView('doit');if(a==='tree')return tree(ci);if(a==='again')return play({cast:ci});if(a==='next')return play({cast:ci+1});if(a==='final')return finale()}}
/* After chapter 3: the three outcomes side by side, then the one thing they show. Ages and years are from the real seats. */
function finale(){const cards=CAST.map((p,i)=>{const o=OUT[i],m=M115.find(x=>x.bg===p.seat),e=pathsOf(i),k=e.filter(x=>x==='in').length,c=GR[gi(p.by)];
    return `<li class="gfc ${o?o.end:''}" style="--c1:${c[0]};--c2:${c[1]}"><canvas data-cast="${i}" aria-hidden="true"></canvas><b>${p.name}, ${2017-p.by}</b><span class="gfend">${o?ENDS[o.end]:'Not played'}</span>${strip(m)}<small>${k} of ${e.length} paths get in</small></li>`}).join('');
  /* the site's question, answered with the three chapters' own numbers */
  const hs=CAST.map(p=>{const m=M115.find(x=>x.bg===p.seat);return {m,g:DB.game[m.bg]}}),ages=hs.map(h=>h.m.yrs|0).sort((a,b)=>a-b),ten=hs.map(h=>2017-h.g[0]).sort((a,b)=>a-b);
  const avg=Math.round(PC.reduce((a,c)=>a+NEWH[c],0)/PC.length),med=SUCC.length?SUCC[SUCC.length>>1]:0;
  const why=[[avg+' of 435',`House seats went to someone new at a typical election, 2018 to 2024. The other ${435-avg} or so stayed with the same member.`],
    [ten[0]+' to '+ten[2]+' years',`How long your three seat holders had held their seats by 2017. They were ${ages[0]}, ${ages[1]} and ${ages[2]}.`],
    [String(med),`Median age of the ${SUCC.length} new members who took a seat a 2017 member left. The people who get in after the wait are not young either.`]];
  over(`<div class="gend gfin2"><h2>Why Congress is old</h2><ol class="gfcards">${cards}</ol>
    <ol class="gold3">${why.map(([n,t])=>`<li><b>${n}</b><span>${t}</span></li>`).join('')}</ol>
    <button class="pbtn" data-act="doit">You don't need a seat to start →</button>
    <button class="glink" data-act="tree">See every path</button></div>`,'end');
  [0,1,2].forEach(i=>castCv(i,4));MUS.play('win');
  LAST=null;
  E('gover').onclick=e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;if(a==='explore')return showView('explore');if(a==='doit')return showView('doit');if(a==='tree')return tree(1);if(a==='restart'){CH=0;OUT=[];return play({cast:0})}}}
/* ---- Story tree (Sydney, Nov 17): every choice and ending for all three characters, as a map you can drag and zoom.
   Built from the same rules the game uses (the three options offered are the first three left in each character's list), so it is exact, not a sketch. ---- */
let LAST=null;
const played=()=>{try{return JSON.parse(localStorage.getItem('wyt-paths')||'[]')}catch(e){return[]}};
const SHORT={leg:'State legislature',law:'Law school',biz:'A business',staff:'Hill staff',mayor:'Mayor',union:'Union',corps:'AmeriCorps',edu:'Teaching',npo:'Nonprofit'};
const ENDS={in:'You got in',early:'Too early',closed:'Still closed'};
function tdata(ci){const p=CAST[ci],m=M115.find(x=>x.bg===p.seat),g=DB.game[m.bg],oi=PC.findIndex(c=>g[2]===c),n=oi<0?4:oi+1,base=p.start.reduce((a,k)=>a+pts(k),0);
  const rec=(res,d,sc)=>d===n?{end:oi<0?'closed':sc>=READY?'in':'early',sc}:{kids:p.order.filter(k=>!res.includes(k)).slice(0,3).map(k=>({k,...rec([...res,k],d+1,sc+pts(k))}))};
  return{p,m,g,oi,n,root:rec([],0,base)}}
function tree(ci){
  const CW=210,RH=34,NW=168,NH=26,EX=40+5*CW,mine=RES.slice(ME.start.length),seen=new Set(played());let nplayed=0;let y=0,svg='';const bands=[];
  const ico=(k,x,yy,sz)=>`<g transform="translate(${x} ${yy}) scale(${sz/11})">${ICO[k].map((r,j)=>[...r].map((c,i)=>c==='#'?`<circle cx="${i+.5}" cy="${j+.5}" r=".38"/>`:'').join('')).join('')}</g>`;
  CAST.forEach((p,i)=>{const t=tdata(i),top=y,tally={};let leaf=0;
    const lay=(nd,d,path,on)=>{nd.d=d;nd.on=on;if(nd.kids){nd.kids.forEach(k=>lay(k,d+1,[...path,k.k],on&&i===ci&&mine[d]===k.k));nd.y=(nd.kids[0].y+nd.kids[nd.kids.length-1].y)/2;nd.seen=nd.kids.some(k=>k.seen)}else{nd.y=top+70+leaf++*RH;tally[nd.end]=(tally[nd.end]||0)+1;nd.seen=seen.has(i+':'+path.join(','));if(nd.seen)nplayed++}};
    const n0=nplayed;lay(t.root,0,[],i===ci);t.root.seen=true;const mineN=nplayed-n0;
    const tk=Object.keys(tally),lab={in:'got in',early:'too early',closed:'still closed'},sum=tk.length===1?`all ${leaf} end ${lab[tk[0]]}`:tk.map(k=>`${tally[k]} ${lab[k]}`).join(', ');
    const when=t.oi<0?`${short(t.m)} still held the seat in 2025`:`the seat opened at the ${startYear(PC[t.oi])-1} election`;
    svg+=`<text class="tb" x="40" y="${top+18}">${p.name}, ${2017-p.by}</text><text class="ts" x="40" y="${top+40}">Waits for ${short(t.m)}'s seat, ${t.g[1]}: ${when}. You have played ${mineN} of ${leaf} paths; ${sum}.</text>`;
    const draw=(nd,px,py,pon)=>{const x=40+nd.d*CW;
      if(nd.d>0){const x0=px+NW,y0=py,x1=nd.end?EX:x,mx=(x0+x)/2;svg+=`<path class="te${nd.on?' on':''}${nd.seen?'':' lock'}" d="M${x0} ${y0} C${mx} ${y0} ${mx} ${nd.y} ${x} ${nd.y}"/>`;
        svg+=`<g class="tn${nd.on?' on':''}${nd.seen?'':' lock'}"><rect x="${x}" y="${nd.y-NH/2}" width="${NW}" height="${NH}" rx="13"/>${ico(nd.k,x+9,nd.y-7,14)}<text x="${x+30}" y="${nd.y+4.5}">${SHORT[nd.k]}</text></g>`}
      else svg+=`<g class="tn root${nd.on?' on':''}"><rect x="${x}" y="${nd.y-NH/2}" width="${NW}" height="${NH}" rx="13"/><text x="${x+14}" y="${nd.y+4.5}">${p.name} in 2017</text></g>`;
      if(nd.kids)nd.kids.forEach(k=>draw(k,x,nd.y,nd.on));
      else{const lx=EX;if(nd.d>0)svg+=`<path class="te dash${nd.on?' on':''}${nd.seen?'':' lock'}" d="M${x+NW} ${nd.y} H${lx}"/>`;svg+=`<g class="tn end ${nd.end}${nd.on?' on':''}${nd.seen?'':' lock'}"><rect x="${lx}" y="${nd.y-NH/2}" width="${NW}" height="${NH}" rx="13"/><text x="${lx+14}" y="${nd.y+4.5}">${ENDS[nd.end]}</text><text class="tp" x="${lx+NW-12}" y="${nd.y+4.5}" text-anchor="end">${nd.sc}</text></g>`}};
    draw(t.root,0,0,false);y=top+70+leaf*RH+50;bands.push([top,y-40,p.name])});
  const heads=['2017','Before 2018','Before 2020','Before 2022','Before 2024','Ending · points'];
  const W=EX+NW+40,H=y;
  over(`<div class="gtree"><div class="gtbar"><div><h2>Every path</h2><p>Every way the game can go. Paths you have played are bright, this one in your color; the rest are greyed out until you play them. Drag to move, scroll or pinch to zoom.</p></div>
    <div class="gtbtns"><span class="gtseg">${bands.map((b,i)=>`<button data-b="${i}"${i===ci?' class="on"':''}>${b[2]}</button>`).join('')}<button data-b="all">All</button></span><span class="gtseg"><button data-z="-1" aria-label="Zoom out">−</button><button data-z="1" aria-label="Zoom in">+</button></span><button class="pbtn" data-act="back">Back</button></div></div>
    <svg class="gtsv" role="img" aria-label="Story tree: every choice and ending for Maya, Dana and Rosa"><g class="gtg">${svg}</g><rect class="thbg" x="0" y="0" width="100%" height="44"/><g class="gth">${heads.map((h,i)=>`<text class="th" data-x="${i<5?40+i*CW:EX}" y="27">${h}</text>`).join('')}</g></svg></div>`,'tree');
  const o=E('gover'),sv=o.querySelector('.gtsv'),g=o.querySelector('.gtg'),ths=[...o.querySelectorAll('.th')],V={x:0,y:0,s:1},T={x:0,y:0,s:1},vel={x:0,y:0};
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;let drag=false,first=true,lt=0;
  /* V is what is drawn, T is where it is heading; each frame V eases toward T. Column heads stay one size and only follow x. */
  const set=()=>{g.setAttribute('transform',`translate(${V.x} ${V.y}) scale(${V.s})`);ths.forEach(t=>t.setAttribute('x',V.x+t.dataset.x*V.s))};
  const tick=t=>{if(!sv.isConnected)return;const dt=Math.min(50,lt?t-lt:16);lt=t;
    if(!drag&&(Math.abs(vel.x)+Math.abs(vel.y)>.01)){T.x+=vel.x*dt;T.y+=vel.y*dt;const f=Math.exp(-dt/260);vel.x*=f;vel.y*=f}
    const k=calm||first?1:1-Math.exp(-dt/110);V.x+=(T.x-V.x)*k;V.y+=(T.y-V.y)*k;V.s+=(T.s-V.s)*k;first=false;set();requestAnimationFrame(tick)};
  requestAnimationFrame(tick);
  const fit=(y0,y1)=>{vel.x=vel.y=0;const r=sv.getBoundingClientRect(),top=44,rh=r.height-top,bh=y1-y0+40,s=Math.max(.12,Math.min(1.6,Math.min(r.width/W,rh/bh)*.94));if(r.width<700&&y0>=0){const z=Math.max(s,.62);T.s=z;T.x=-28*z;T.y=top+Math.max(8,(rh-bh*z)/2)-(y0-30)*z;return}T.s=s;T.x=(r.width-W*s)/2;T.y=top+(rh-bh*s)/2-(y0-30)*s};
  const zoom=(f,cx,cy)=>{vel.x=vel.y=0;const s=Math.max(.12,Math.min(3,T.s*f));T.x=cx-(cx-T.x)*s/T.s;T.y=cy-(cy-T.y)*s/T.s;T.s=s};
  const band=b=>{o.querySelectorAll('[data-b]').forEach(x=>x.classList.toggle('on',x.dataset.b===String(b)));if(b==='all')fit(-30,H);else fit(bands[b][0],bands[b][1])};
  band(ci);
  const pts2=new Map();let last=null,lm=null;
  sv.addEventListener('pointerdown',e=>{sv.setPointerCapture(e.pointerId);pts2.set(e.pointerId,[e.clientX,e.clientY]);last=null;drag=true;vel.x=vel.y=0;lm=[e.clientX,e.clientY,performance.now()]});
  sv.addEventListener('pointermove',e=>{if(!pts2.has(e.pointerId))return;const r=sv.getBoundingClientRect(),p0=pts2.get(e.pointerId);
    if(pts2.size===1){const dx=e.clientX-p0[0],dy=e.clientY-p0[1];T.x+=dx;T.y+=dy;V.x+=dx;V.y+=dy;const n=performance.now(),dt=Math.max(1,n-lm[2]);vel.x=.8*vel.x+.2*(e.clientX-lm[0])/dt;vel.y=.8*vel.y+.2*(e.clientY-lm[1])/dt;lm=[e.clientX,e.clientY,n]}
    pts2.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts2.size===2){vel.x=vel.y=0;const[a,b]=[...pts2.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(last){zoom(d/last,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top);Object.assign(V,T)}last=d}});
  const up=e=>{pts2.delete(e.pointerId);last=null;if(!pts2.size){drag=false;if(calm||performance.now()-lm[2]>80)vel.x=vel.y=0}};sv.addEventListener('pointerup',up);sv.addEventListener('pointercancel',up);
  sv.addEventListener('wheel',e=>{e.preventDefault();const r=sv.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.0022),e.clientX-r.left,e.clientY-r.top)},{passive:false});
  o.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.act==='back')return LAST?ending(...LAST):finale();if(b.dataset.b)return band(b.dataset.b==='all'?'all':+b.dataset.b);if(b.dataset.z){const r=sv.getBoundingClientRect();zoom(b.dataset.z>0?1.4:1/1.4,r.width/2,r.height/2)}}}
/* Leave game: back to the title screen from anywhere in a run (play() bumps G.run, which stops the old run's dialogue and walks) */
document.addEventListener('click',e=>{if(e.target.closest('#gsnd')){SND.set(!SND.on);sndUI();if(SND.on)SND.tap();return}
  if(e.target.closest('#gquit')){MUS.stop();play('title')}const b=e.target.closest('#gs button');if(b&&!b.classList.contains('gopt'))SND.tap()});
/* When a chapter starts, bring the whole stage on screen if the page is scrolled part way past it (Sydney, Dec 2: the year and badge were cut off at the top). */
const fit=()=>{const g=E('gs');if(!g)return;const r=g.getBoundingClientRect();if(r.top<-2||r.bottom>innerHeight+2)scrollBy({top:r.top-(innerHeight-r.height)/2,behavior:RM.matches?'auto':'smooth'})};
async function play(mode){
  const run=++G.run,ok=async p=>{const v=await p;if(run!==G.run)throw 0;return v};
  try{
    sndUI();scene(0);setWx(0);hideDlg();E('ghud').hidden=true;E('gs').classList.remove('play');RES=[];SEAT=[];E('grec').innerHTML='';E('gfoe').innerHTML='';G.cv=[];G.lit=null;G.side=false;Object.assign(G,{char:false,bird:false,walk:false,talk:false,vote:null});
    let ci=mode&&mode.cast!=null?mode.cast:null,fromTitle=ci==null;if(fromTitle)ci=await ok(titleScene());
    if(!(fromTitle&&ci===0))await ok(chapterCard(ci));ME=CAST[ci];Object.assign(C,ME.look,{name:ME.name,by:ME.by});tint();
    const m=M115.find(x=>x.bg===ME.seat),g=DB.game[m.bg];
    fit();MUS.play('calm');unover();Object.assign(G,{mode:'world',char:true,bird:true});E('gs').classList.add('play');E('ghud').hidden=false;setYear(2017);sew();
    RES=[...ME.start];rec2();
    const mine=ME.start.length?` ${ME.name} starts with ${P(score()+' points')}.`:'';
    if(ci===0){
      await ok(q(`Coo. I'm Quorum. I live on the Capitol roof, and I see everything.`));
      await ok(q(`You're ${Y(ME.name+', '+(2017-ME.by))}, and you want ${N(g[1])}'s seat in the House. Small problem: someone's sitting in it.`));
      await ok(rival(m,g));unover();
      await ok(q(`You could run against ${O(sur(m))}, but from 2018 to 2024, House members who ran again won ${N('91 to 97%')} of the time. So we wait for the seat to open. The rule: have ${P(READY+' points')} when it opens. Open too early, and someone else gets it.`,["Let's go"]));
    }else{await ok(q(`Coo, a new face. You're ${Y(ME.name+', '+(2017-ME.by))}, and you want ${N(g[1])}'s seat.${mine} Guess who's in it.`));
      await ok(rival(m,g));unover();await ok(q(`Same rule: have ${P(READY+' points')} when the seat opens.`,["Let's go"]))}
    let out=0,note='';
    for(let r=0;r<4;r++){const c=PC[r],y=startYear(c)-1,yr=2017+2*r;
      hideDlg();MUS.level(r+1);if(ME.order.some(k=>!RES.includes(k))){await ok(choose(r,yr,note));unover()}
      scene(r+1);const w=walk(STOP.e[r],y);await ok(blurt(VOTE[r](y),1100));await ok(w);
      hideDlg();G.vote={r,t0:performance.now()};[700,1000,1300].forEach(ms=>setTimeout(()=>{if(run===G.run)SND.ballot()},RM.matches?0:ms-300));await ok(sleep(1300));G.vote=null;setYear(startYear(c));
      if(g[2]===c){SEAT.push('open');rec2();foe(m,c,'open');SND.open();await ok(result2(c,m,r));unover();out=c;break}
      SEAT.push('kept');rec2();SND.kept();await ok(blurt(KEPT[r](sur(m),g[0],c),2000));
      note=`${N(y)}: ${O(sur(m))} kept the seat. ${N(NEWH[c]+' of 435')} House seats went to someone new. Not this one.`;foe(m,c,'hit');
    }
    hideDlg();scene(0);await ok(walk(STOP.cap));E('ghud').hidden=true;ending(m,out);
  }catch(e){if(e!==0)throw e}
}
build();
/* A small looping snippet of the game for the Play hub: the candidate and Quorum walking while the four election years go by. */
function preview(cv){const W=56,H=38,YRS=['2018','2020','2022','2024'];let t=0,last=0;
  const frame=()=>{const cells=[],add=(sp,x,y)=>sp.cells.forEach(c=>{const X=c[0]+x,Y=c[1]+y;if(X>=0&&X<W&&Y>=0&&Y<H)cells.push([X,Y,c[2],c[3]])});
    const sp=text(YRS[(t/84|0)%4]);add(sp,W-(t%84),2);
    for(let x=0;x<W;x++)if((x+t)%5)cells.push([x,H-2,1,TH]);
    add(charSp(C,RM.matches?0:1+t%2,false),12,H-29);add(birdSp(false),32,H-16-(t%2));
    const cell=Math.max(3,Math.floor(cv.parentElement.clientWidth/W));drawSp(cv,{w:W,h:H,cells},cell,false)};
  if(RM.matches){t=30;frame();return}
  if(cv._on)return;cv._on=1;
  (function loop(now){if(!cv.isConnected||!cv.offsetParent){cv._on=0;return}if(now-last>170){last=now;t++;frame()}requestAnimationFrame(loop)})(0)}
return{preview,title(cv,t,cell){drawSp(cv,text(t),cell,false)},capitol(cv,maxW,maxH){const ks=Object.keys(CAP).map(Number).sort((x,y)=>y-x);let pick=ks[ks.length-1],cell=3;for(const k of ks){const c=Math.floor(Math.min(maxW/CAP[k].w,maxH/CAP[k].h));if(c>=5){pick=k;cell=c;break}}cv._cap={sp:CAP[pick],cell};drawSp(cv,CAP[pick],cell,false)},capCells(cv){return cv._cap?{n:cv._cap.sp.cells.length,w:cv._cap.sp.w,h:cv._cap.sp.h,cell:cv._cap.cell,at:i=>cv._cap.sp.cells[i]}:null},capDraw(cv,hot){const k=cv._cap;if(!k)return;const d=devicePixelRatio||1,x=cv.getContext('2d'),{sp,cell}=k;x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,cv.width,cv.height);x.textAlign='center';x.textBaseline='middle';x.font=`500 ${cell*1.3}px "IBM Plex Mono",ui-monospace,monospace`;sp.cells.forEach(([c,r,v,col],i)=>{const h=hot&&hot.get(i);if(h){x.globalAlpha=1-h.a;put(x,c,r,v,col,cell);x.globalAlpha=h.a;x.fillStyle=h.col;x.fillText(h.ch,c*cell+cell/2,r*cell+cell*.54)}else put(x,c,r,v,col,cell)});x.globalAlpha=1},enter(){size();if(!G.started){G.started=true;play('title')}pdraw();if(!G.raf)G.raf=requestAnimationFrame(loop);},C,G,V,play};
})();
