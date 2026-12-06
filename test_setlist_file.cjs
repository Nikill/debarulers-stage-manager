// EXPORT YAML / IMPORT YAML: the setlist file shared with the web version, against a mock Live set
// (scenes with tempo and time signature, the click track 2 and a backing track 5, clips with notes) and a mock Max File.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
let L,files={};
const SLOT=20000,CLIP=9000;
function set(scenes,tracks){L={scenes:scenes.map(s=>Object.assign({tempo:-1,tempo_enabled:0,time_signature_numerator:4,time_signature_denominator:4,time_signature_enabled:0,color:0},s)),
 tracks,clips:{},playing:0,slot:-1,next:600,nextClip:CLIP,tempo:120,accent:1,calls:[]};
 for(const t in tracks) tracks[t]=tracks[t].map(c=>c&&clip(c));}
function clip(c){const id=L.nextClip++;L.clips[id]=Object.assign({length:4,looping:1,name:'',signature_numerator:4,notes:[],playing_position:0},c,{id});return id;}
// A click clip as Live would hold it: 'bars' bars of 'beats', C1 or C#1 on beat 1.
const click=(beats,bars,accent)=>({length:beats*bars,signature_numerator:beats,notes:Array.from({length:beats*bars},(_,k)=>({pitch:k%beats||!accent?37:36,start_time:k}))});
const TR=()=>Object.keys(L.tracks).map(Number);
const slotRow=id=>{const n=id-SLOT;return {t:TR()[Math.floor(n/1000)],row:n%1000};};
class API {
 constructor(cb,path){this.id=path==='this_device canonical_parent'?2:path==='live_set view'?3:1;this.type=path==='this_device canonical_parent'?'Track':'Song';}
 get(prop){const id=this.id,sc=L.scenes.find(s=>s.id===id);
  if(id===1){if(prop==='scenes')return L.scenes.flatMap(s=>['id',s.id]);if(prop==='tracks')return TR().flatMap(t=>['id',t]);if(prop==='tempo')return [L.tempo];if(prop==='is_playing')return [L.playing];}
  if(id===3&&prop==='selected_scene')return ['id',L.scenes[0]?L.scenes[0].id:0];
  if(L.tracks[id]){if(prop==='clip_slots')return L.scenes.flatMap((s,i)=>['id',SLOT+TR().indexOf(id)*1000+i]);if(prop==='playing_slot_index')return [L.slot];if(prop==='name')return ['Click'];}
  if(sc){if(prop in sc)return [sc[prop]];}
  if(id>=SLOT){const o=slotRow(id),c=L.tracks[o.t][o.row];if(prop==='has_clip')return [c?1:0];if(prop==='clip')return c?['id',c]:['id',0];}
  if(L.clips[id]&&prop in L.clips[id])return [L.clips[id][prop]];
  throw new Error('get '+prop+' on '+id);}
 set(prop,v){const t=L.scenes.find(s=>s.id===this.id)||L.clips[this.id];if(!t)throw new Error('set '+prop);t[prop]=v;}
 call(fn,...a){const id=this.id;L.calls.push(fn);
  if(id===1){if(fn==='create_scene'){const i=a[0]<0?L.scenes.length:a[0];L.scenes.splice(i,0,{id:L.next++,name:'',tempo:-1,tempo_enabled:0,time_signature_numerator:4,time_signature_denominator:4,time_signature_enabled:0,color:0});TR().forEach(t=>L.tracks[t].splice(i,0,null));return;}
   if(fn==='delete_scene'){L.scenes.splice(a[0],1);TR().forEach(t=>L.tracks[t].splice(a[0],1));return;}
   if(fn==='stop_playing'){L.playing=0;return;}if(fn==='stop_all_clips'){L.slot=-1;return;}}
  if(id>=SLOT){const o=slotRow(id);
   if(fn==='create_clip'){L.tracks[o.t][o.row]=clip({length:a[0]});return;}
   if(fn==='delete_clip'){L.tracks[o.t][o.row]=null;return;}
   if(fn==='duplicate_clip_to'){const d=slotRow(a[1]),src=L.tracks[o.t][o.row];L.tracks[d.t][d.row]=src&&clip(JSON.parse(JSON.stringify(L.clips[src])));return;}}
  const c=L.clips[id];
  if(c){if(fn==='add_new_notes'){c.notes=c.notes.concat(a[0].notes);return;}
   if(fn==='remove_notes_extended'){const [p0,ps,t0,ts]=a;c.notes=c.notes.filter(n=>!(n.pitch>=p0&&n.pitch<p0+ps&&n.start_time>=t0&&n.start_time<t0+ts));return;}
   if(fn==='get_notes_extended'){const [p0,ps,t0,ts]=a;return JSON.stringify({notes:c.notes.filter(n=>n.pitch>=p0&&n.pitch<p0+ps&&n.start_time>=t0&&n.start_time<t0+ts)});}}
  if(L.scenes.some(s=>s.id===id)&&fn==='fire'){L.slot=L.scenes.findIndex(s=>s.id===id);L.playing=1;return;}
  throw new Error('call '+fn+' on '+id);}
}
// Max's File: bytes in, bytes out; a path that was never written cannot be opened for reading.
class File {
 constructor(path,mode){this.path=path;this.mode=mode;this.position=0;this.isopen=mode!=='read'||path in files;this.data=(files[path]||[]).slice();}
 get eof(){return this.data.length;} set eof(n){this.data.length=n;}
 readbytes(n){const b=this.data.slice(this.position,this.position+n);this.position+=b.length;return b;}
 writebytes(a){for(const x of a)this.data[this.position++]=x;}
 close(){if(this.mode!=='read')files[this.path]=this.data;}
}
const put=(path,text)=>{files[path]=[...Buffer.from(text,'utf8')];},get=path=>Buffer.from(files[path]).toString('utf8');
const ui={},accent={getvalueof:()=>L.accent,setvalueof:v=>{L.accent=v;}};
const c={LiveAPI:API,File,Task:function(fn,o){this.cancel=()=>{};this.repeat=()=>{};this.schedule=()=>fn.call(o);},Date,Math,Number,String,Error,JSON,
 patcher:{message(){},parentpatcher:{getnamed:n=>n==='Accent'?accent:null},getnamed:n=>({message:(k,...v)=>{if(k==='set')ui[n]=v[0];}})}};
vm.createContext(c);vm.runInContext(fs.readFileSync(__dirname+'/stage_click.js','utf8'),c);
const names=()=>L.scenes.map(s=>s.name),clipOf=(t,row)=>L.clips[L.tracks[t][row]],beatsOf=cl=>cl.notes.map(n=>[n.pitch,n.start_time]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);

// A file exported by the web version (before the version key existed), into an empty set: songs, parts, beats, bars, accent.
const WEB=`# Debarulers Stage Manager setlist
# bpm: 20 to 400 · beats: beats per bar (default 4) · accent: false = no accent on beat 1
accent: false
songs:
  - name: Intro
    bpm: 92
  - name: "Été indien: live"
    bpm: 135.5
    beats: 3
    bars: 2
    accent: false
    parts:
      - name: Bridge
        bpm: 90
        bars: 2
      - name: Outro   # loops until NEXT
        bpm: 100
        beats: 6
`;
set([{id:500,name:''},{id:501,name:''}],{2:[null,null],5:[null,null]});
c.init();assert.equal(c.scenes.length,0);
put('/sets/web.yaml',WEB);c.importfile('/sets/web.yaml');
assert.deepEqual(names(),['Intro','Été indien: live','+Bridge','+Outro','','']);assert(ui.status.includes('Imported 2 songs from web.yaml (2 new)'),ui.status);
assert.deepEqual(L.scenes.slice(0,4).map(s=>[s.tempo,s.tempo_enabled]),[[92,1],[135.5,1],[90,1],[100,1]]);
assert.deepEqual(L.scenes.slice(0,4).map(s=>s.time_signature_enabled?s.time_signature_numerator:0),[0,3,0,6]);// time signature only where it is not 4/4
assert.deepEqual(beatsOf(clipOf(2,0)),[[36,0],[37,1],[37,2],[37,3]]);assert.equal(clipOf(2,0).looping,1);
const ete=clipOf(2,1);assert.equal(ete.length,6);assert.equal(ete.signature_numerator,3);assert.deepEqual(beatsOf(ete),[[37,0],[37,1],[37,2],[37,3],[37,4],[37,5]]);// 2 bars of 3, no accent
assert.equal(clipOf(2,2).length,8);assert.equal(clipOf(2,3).length,6);assert(beatsOf(clipOf(2,2)).every(n=>n[0]===37));// parts follow the song's accent
assert.equal(L.accent,0);assert.deepEqual(L.tracks[5],[null,null,null,null,null,null]);// global accent off; the backing track is not touched
assert.equal(c.scenes[0].name,'Intro');assert.deepEqual(c.scenes[1].parts.map(p=>p.name),['Bridge','Outro']);
// Export gives the same setlist back, in the web version's format (version key, .yaml added to the name).
c.exportfile('/sets/back');const back=get('/sets/back.yaml');assert(ui.status.includes('Exported 2 songs to back.yaml'));
assert.equal(back,`# Debarulers Stage Manager setlist: the same file for the web version and the Max for Live device
# bpm: 20 to 999 / beats: beats per bar (default 4) / accent: false = no accent on beat 1
# bars: bars before the next part starts (leave out to loop)
# parts: sections played after the song, in order (tempo or time signature changes)
version: 1
accent: false
songs:
  - name: Intro
    bpm: 92
  - name: "Été indien: live"
    bpm: 135.5
    beats: 3
    bars: 2
    accent: false
    parts:
      - name: Bridge
        bpm: 90
        bars: 2
      - name: Outro
        bpm: 100
        beats: 6
`);
const F=c.SetlistFile;assert.deepEqual(JSON.parse(JSON.stringify(F.normalize(F.parse(back)))),JSON.parse(JSON.stringify(F.normalize(F.parse(WEB)))));
// Importing the same file again changes nothing: no clip rewritten, no scene added.
const before=JSON.stringify(L.tracks);L.calls=[];c.importfile('/sets/back.yaml');assert.equal(JSON.stringify(L.tracks),before);
assert(!L.calls.includes('create_clip')&&!L.calls.includes('create_scene')&&!L.calls.includes('delete_scene'));assert(ui.status.includes('Imported 2 songs from back.yaml'),ui.status);

// Into a set in use: songs found by name are updated and put in the file's order with their backing clips;
// new songs are added; songs and parts missing from the file are kept, after the imported ones. Nothing is deleted.
set([{id:500,name:'B',tempo:100,tempo_enabled:1},{id:501,name:'+B2',tempo:110,tempo_enabled:1},{id:502,name:'+B3',tempo:120,tempo_enabled:1},
 {id:503,name:'Gap'},{id:504,name:'X',tempo:90,tempo_enabled:1},{id:505,name:'A',tempo:80,tempo_enabled:1}],
 {2:[click(4,1,true),click(4,1,true),click(4,1,true),null,click(4,1,true),click(4,1,true)],5:[{name:'b-audio'},{name:'b2-audio'},null,{name:'gap'},{name:'x-audio'},{name:'a-audio'}]});
c.init();assert.deepEqual(c.scenes.map(s=>s.name),['B','X','A']);
const aClick=L.tracks[2][5];
put('/sets/gig.yaml',`songs:
  - name: A
    bpm: 80
  - name: B
    bpm: 104
    beats: 3
    parts:
      - name: B2 new
        bpm: 111
  - name: C
    bpm: 140
`);
L.playing=1;c.importfile('/sets/gig.yaml');assert(ui.status.includes('Stop playback'));assert.deepEqual(c.scenes.map(s=>s.name),['B','X','A']);L.playing=0;
c.importfile('/sets/gig.yaml');
assert.deepEqual(c.scenes.map(s=>s.name),['A','B','C','X']);assert.deepEqual(c.scenes[1].parts.map(p=>p.name),['B2 new','B3']);
assert(ui.status.includes('(1 new) / 1 song not in the file kept at the end / 1 extra parts kept'),ui.status);
const row=n=>names().indexOf(n),audio=n=>{const id=L.tracks[5][row(n)];return id&&L.clips[id].name;};
assert.equal(audio('A'),'a-audio');assert.equal(audio('B'),'b-audio');assert.equal(audio('+B2 new'),'b2-audio');assert.equal(audio('X'),'x-audio');assert.equal(audio('C'),null);
assert.equal(L.clips[L.tracks[2][row('A')]].notes.length,4);assert.equal(L.scenes.length,7);assert.equal(audio('Gap'),'gap');
assert.deepEqual(L.scenes.map(s=>s.name).filter(n=>n!=='Gap'&&n!==''),['A','B','+B2 new','+B3','C','X']);
const B=L.scenes[row('B')];assert.deepEqual([B.tempo,B.time_signature_numerator,B.time_signature_enabled],[104,3,1]);
assert.equal(clipOf(2,row('B')).length,3);assert.equal(L.scenes[row('+B2 new')].tempo,111);assert.equal(c.currentId,c.scenes[0].id);
assert.equal(L.accent,1);// no accent key: on
// A clip that already matches is left as it is (same notes, nothing rewritten).
assert.deepEqual(beatsOf(clipOf(2,row('A'))),beatsOf(L.clips[aClick]));

// Two songs with the same name (an encore played twice) match two different songs, in order.
set([{id:500,name:'Jam',tempo:100,tempo_enabled:1},{id:501,name:'Jam',tempo:101,tempo_enabled:1}],{2:[click(4,1,true),click(4,1,true)],5:[{name:'jam1'},{name:'jam2'}]});
c.init();put('/sets/jam.yaml','songs:\n  - name: Jam\n    bpm: 110\n  - name: Jam\n    bpm: 111\n');c.importfile('/sets/jam.yaml');
assert.deepEqual(L.scenes.map(s=>[s.name,s.tempo]),[['Jam',110],['Jam',111]]);assert.deepEqual(L.tracks[5].map(id=>L.clips[id].name),['jam1','jam2']);

// Errors: unreadable file, YAML mistakes with their line, invalid values; the set is left alone.
const n0=L.scenes.length;
c.importfile('/sets/missing.yaml');assert(ui.status.includes('Import failed: cannot open missing.yaml'),ui.status);
put('/sets/bad.yaml','songs:\n  - name: A\n   bpm: 80\n');c.importfile('/sets/bad.yaml');assert(ui.status.includes('YAML line 3'),ui.status);
put('/sets/bpm.yaml','songs:\n  - name: A\n    bpm: 2000\n');c.importfile('/sets/bpm.yaml');assert(ui.status.includes('bpm must be a number between 20 and 999'),ui.status);
put('/sets/new.yaml','version: 2\nsongs: []\n');c.importfile('/sets/new.yaml');assert(ui.status.includes('newer Stage Manager'),ui.status);
assert.equal(L.scenes.length,n0);
c.importfile();c.exportfile();assert.equal(L.scenes.length,n0);// dialog cancelled: nothing happens

// Global accent and a song tempo left to Live: export writes the switch and Live's tempo.
set([{id:500,name:'Free'}],{2:[click(4,1,false)],5:[null]});L.accent=0;L.tempo=97.333;c.init();c.exportfile('/sets/free.yml');
assert(get('/sets/free.yml').includes('accent: false\nsongs:\n  - name: Free\n    bpm: 97.33\n    accent: false\n'),get('/sets/free.yml'));

// Parts with a length chain on their own: the script fires the next part in the clip's last bar (Live launches it on the bar).
set([{id:500,name:'S',tempo:100,tempo_enabled:1},{id:501,name:'+P',tempo:120,tempo_enabled:1},{id:502,name:'+Q',tempo:90,tempo_enabled:1},{id:503,name:'T',tempo:90,tempo_enabled:1}],
 {2:[click(4,2,true),click(4,1,true),click(4,4,true),click(4,1,true)],5:[null,null,null,null]});
c.init();c.lastPress=0;c.pendingId=0;c.choose(0);assert.equal(L.slot,0);
const at=pos=>{L.clips[L.tracks[2][L.slot]].playing_position=pos;c.poll();};
at(1);assert.equal(L.slot,0);at(3.9);assert.equal(L.slot,0);at(4.2);assert.equal(L.slot,1);// 2-bar song: part P launched in bar 2
at(0.5);at(3.5);assert.equal(L.slot,1);// P is one bar long: it loops
L.slot=2;at(1);at(12.5);assert.equal(L.slot,2);// Q is the last part: it loops, never runs into the next song
L.slot=0;at(4.5);assert.equal(L.slot,0);// entering the last bar without having seen the start (e.g. reconnected): no jump
at(0.2);at(5);assert.equal(L.slot,1);
console.log('PASS: setlist file import (web file, merge into a set in use, order, kept songs and parts, errors), export (round trip, global accent, Live tempo), parts chaining on clip length.');
