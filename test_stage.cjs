const fs=require('fs'),vm=require('vm'),assert=require('assert');
let model={scenes:[{id:10,name:'Stream',bpm:120,has:1},{id:11,name:'Fantasy',bpm:135,has:1},{id:12,name:'Empty',bpm:105,has:0}],playing:0,slot:-1,selected:10,tempo:120,calls:[],clips:{}};
class API {
 constructor(cb,path){this.path=path;this.id=path==='live_set'?1:path==='this_device canonical_parent'?2:3;this.type=path==='this_device canonical_parent'?'Track':'Song';}
 get(prop){let s=model.scenes.find(s=>s.id===this.id);
 if(this.id>=1000&&prop==='length')return [model.clips[this.id-1000].length];
 if(prop==='name')return [s?s.name:'CLIC'];
 if(prop==='tempo')return [s?s.bpm:model.tempo];
 if(prop==='scenes')return model.scenes.flatMap(s=>['id',s.id]);
 if(prop==='clip_slots')return model.scenes.flatMap((s,i)=>['id',100+i]);
 if(prop==='has_clip')return [model.scenes[this.id-100].has];
 if(prop==='clip')return ['id',1000+this.id-100];
 if(prop==='selected_scene')return ['id',model.selected];
 if(prop==='is_playing')return [model.playing];
 if(prop==='playing_slot_index')return [model.slot];throw new Error(prop);}
 set(prop,v){const t=this.id>=1000?model.clips[this.id-1000]:model.scenes.find(s=>s.id===this.id);t[prop==='tempo'?'bpm':prop]=v;}
 call(fn,arg){model.calls.push([fn,arg]);if(fn==='create_scene')model.scenes.splice(arg,0,{id:20+model.scenes.length,name:'',bpm:-1,has:0});
 if(fn==='create_clip'){model.scenes[this.id-100].has=1;model.clips[this.id-100]={length:arg};}const cl=model.clips[this.id-1000];if(fn==='add_new_notes')cl.notes=(cl.notes||[]).concat(arg.notes);
 if(fn==='remove_notes_extended'){const [p0,ps,t0,ts]=[...arguments].slice(1);cl.notes=(cl.notes||[]).filter(n=>!(n.pitch>=p0&&n.pitch<p0+ps&&n.start_time>=t0&&n.start_time<t0+ts));}if(fn==='fire'){model.slot=model.scenes.findIndex(s=>s.id===this.id);model.playing=1;model.tempo=model.scenes[model.slot].bpm;}if(fn==='stop_playing')model.playing=0;if(fn==='stop_all_clips')model.slot=-1;}
}
const ui={},scripts=[];const c={LiveAPI:API,Task:function(fn,o){this.cancel=()=>{};this.repeat=()=>{};this.schedule=()=>fn.call(o);},Date,Math,Number,String,Error,patcher:{message:(...a)=>scripts.push(a.join(' ')),getnamed:n=>({message:(k,...v)=>k==='set'||k==='setlist'?ui[n]=v[0]:ui[n+'.'+k]=v})}};
vm.createContext(c);vm.runInContext(fs.readFileSync(__dirname+'/stage_click.js','utf8'),c);
c.init();assert.equal(c.currentId,10);
// A scene with no click clip (e.g. Live's default empty scenes) is not part of the setlist.
assert.deepEqual(c.scenes.map(s=>s.id),[10,11]);
c.Date={now:()=>100000};c.timerstart();c.poll();assert.equal(c.chronoText(),'00:00:00');assert.equal(model.slot,0);assert.equal(model.playing,1);
c.Date={now:()=>165000};c.poll();assert.equal(c.chronoText(),'00:01:05');
c.timerpause();assert.equal(c.chronoText(),'00:01:05');c.Date={now:()=>175000};c.poll();assert.equal(c.chronoText(),'00:01:05');
c.timerstart();c.Date={now:()=>176000};c.poll();assert.equal(c.chronoText(),'00:01:06');c.timerreset();assert.equal(c.chronoText(),'00:00:00');
c.start();c.poll();assert.equal(model.tempo,120);assert.equal(c.pendingId,0);
c.stop();assert.equal(model.playing,0);assert.equal(c.chronoText(),'00:00:00');c.Date=Date;
// Timer: the button reads START / PAUSE / RESUME; the time is white running, amber paused, dimmed at zero.
const shots=()=>model.calls.filter(x=>x[0]==='fire').length;
c.Date={now:()=>200000};c.poll();assert.deepEqual(ui['timerstart.text'],['START']);assert.deepEqual(ui['timer.textcolor'],[0.55,0.63,0.71,1]);
c.lastPress=0;c.start();c.poll();assert.equal(model.playing,1);let n0=shots();
c.timertoggle();assert.equal(shots(),n0);assert(c.chronoRunning);// first START during playback: timer only, the song keeps playing
assert.deepEqual(ui['timerstart.text'],['PAUSE']);assert.deepEqual(ui['timer.textcolor'],[0.91,0.94,0.97,1]);assert.equal(ui.timerlabel,'TIMER');
c.Date={now:()=>230000};c.timertoggle();assert.equal(c.chronoText(),'00:00:30');assert.deepEqual(ui['timerstart.text'],['RESUME']);
assert.deepEqual(ui['timer.textcolor'],[0.98,0.72,0.37,1]);assert.equal(ui.timerlabel,'TIMER  /  PAUSED');assert(ui.status.includes('paused at 00:00:30'));
c.timertoggle();c.Date={now:()=>240000};c.poll();assert.equal(c.chronoText(),'00:00:40');
c.timerreset();c.timertoggle();assert.equal(shots(),n0);// RESET then START in the middle of a song: no jump back to song 1
c.Date={now:()=>250000};c.init();assert.equal(c.chronoText(),'00:00:10');assert(c.chronoRunning);// reconnecting keeps the timer
c.timerreset();c.stop();c.Date=Date;
// The setlist view is no longer resent every second for the timer; the BPM shrinks instead of wrapping.
assert(!('chrono' in JSON.parse(ui.list)));
c.renderBpm('120');assert.deepEqual(ui['bpm.fontsize'],[62]);c.renderBpm('120.55');assert.deepEqual(ui['bpm.fontsize'],[52]);
c.renderBpm('GLOBAL');assert.deepEqual(ui['bpm.fontsize'],[34]);c.renderBpm('99.5');assert.deepEqual(ui['bpm.fontsize'],[62]);
c.lastPress=0;c.next();c.poll();assert.equal(c.currentId,11);assert.equal(model.tempo,135);
c.lastPress=0;c.next();assert.equal(c.currentId,11);assert(ui.status.includes('End'));
c.lastPress=0;c.previous();c.poll();assert.equal(c.currentId,10);
c.lastPress=0;c.previous();assert.equal(c.currentId,10);assert(ui.status.includes('First'));
// Actual playback, not selected scene, drives the current title.
model.slot=1;model.playing=1;model.selected=10;c.poll();assert.equal(c.currentId,11);
c.pendingId=10;c.stop();assert.equal(c.pendingId,0);assert.equal(model.playing,0);
model.scenes[2].has=1;c.scan();c.lastPress=0;c.next();c.poll();assert.equal(c.currentId,12);
c.lastPress=0;let count=model.calls.length;c.next();assert.equal(model.calls.length,count);assert(ui.status.includes('End'));
// Stable scene IDs survive reordering.
model.playing=0;model.scenes.reverse();c.scan();assert.equal(c.currentId,12);assert.equal(c.at(12),0);
// Setlist editor: add appends a named, tempo'd scene with a 1-bar click clip; update edits the current one.
model.scenes.push({id:30,name:'',bpm:-1,has:0});c.scan();assert.equal(c.scenes.length,3);
c.text();c.add();assert(ui.status.includes('Type a song name'));c.text('X');c.bpm(5);c.add();assert(ui.status.includes('BPM'));assert.equal(model.scenes.length,4);
c.text('New','Song',2);c.bpm(128);c.add();let s=model.scenes[3],clip=model.clips[3];
assert.equal(s.name,'New Song 2');assert.equal(s.bpm,128);assert.equal(s.tempo_enabled,1);assert.equal(c.scenes[3].name,'New Song 2');assert.equal(model.scenes[4].id,30);// inserted after the last song, before the empty scene
assert.equal(clip.length,4);assert.equal(clip.looping,1);const beats=cl=>cl.notes.map(n=>[n.pitch,n.start_time]).sort((a,b)=>a[1]-b[1]);
assert.deepEqual(beats(clip),[[36,0],[37,1],[37,2],[37,3]]);
c.text('Renamed');c.bpm(99);c.update();assert.equal(model.scenes[0].name,'Renamed');assert.equal(model.scenes[0].bpm,99);assert.equal(c.currentId,12);
// Per-song accent: off writes C#1 on beat 1; UPDATE rewrites only the downbeats of every bar.
c.noaccent(1);c.text('Flat');c.bpm(90);c.add();const flat=model.clips[4];assert.deepEqual(beats(flat),[[37,0],[37,1],[37,2],[37,3]]);assert(ui.status.includes('no accent'));
flat.length=8;flat.notes.push({pitch:37,start_time:4},{pitch:37,start_time:5});c.currentId=model.scenes[4].id;c.noaccent(0);c.update();
assert.deepEqual(beats(flat),[[37,1],[37,2],[37,3],[37,5],[36,0],[36,4]].sort((a,b)=>a[1]-b[1]));
// Edit mode on a two-track set (click track 2 + backing track 5). Clip slot id = 10000 + track*100 + scene index.
const sc=(id,name,bpm)=>({id,name,tempo:bpm,tempo_enabled:1,color:id});
let m={scenes:[sc(40,'A',120),sc(41,'B',135),sc(42,'Gap',100),sc(43,'D',90)],clips:{2:['a','b',null,'d'],5:['A','B','x',null]},playing:0,slot:-1,next:50,calls:[]};
const TR=[2,5],slotOf=id=>({t:TR[Math.floor((id-10000)/100)],i:(id-10000)%100});
class API2 {
 constructor(cb,path){this.id=path==='live_set'?1:path==='this_device canonical_parent'?2:3;this.type=path==='this_device canonical_parent'?'Track':'Song';}
 get(prop){const s=m.scenes.find(s=>s.id===this.id);
  if(prop==='scenes')return m.scenes.flatMap(s=>['id',s.id]);
  if(prop==='tracks')return TR.flatMap(t=>['id',t]);
  if(prop==='clip_slots')return m.scenes.flatMap((s,i)=>['id',10000+TR.indexOf(this.id)*100+i]);
  if(prop==='has_clip'){const o=slotOf(this.id);return [m.clips[o.t][o.i]?1:0];}
  if(s)return [s[prop]];
  if(prop==='selected_scene')return ['id',40];if(prop==='is_playing')return [m.playing];if(prop==='playing_slot_index')return [m.slot];
  if(prop==='name')return ['CLIC'];if(prop==='tempo')return [120];throw new Error(prop);}
 set(prop,v){m.scenes.find(s=>s.id===this.id)[prop]=v;}
 call(fn,...a){m.calls.push(fn);
  if(fn==='create_scene'){const i=a[0]<0?m.scenes.length:a[0];m.scenes.splice(i,0,sc(m.next++,'',-1));TR.forEach(t=>m.clips[t].splice(i,0,null));}
  if(fn==='delete_scene'){m.scenes.splice(a[0],1);TR.forEach(t=>m.clips[t].splice(a[0],1));}
  if(fn==='duplicate_clip_to'){assert.equal(a[0],'id');const f=slotOf(this.id),t=slotOf(a[1]);m.clips[t.t][t.i]=m.clips[f.t][f.i];}
  if(fn==='delete_clip'){const o=slotOf(this.id);m.clips[o.t][o.i]=null;}
  if(fn==='fire'){m.playing=1;m.slot=m.scenes.findIndex(s=>s.id===this.id);}
  if(fn==='stop_playing'){m.playing=0;m.slot=-1;}}
}
const ui2={},objs2={},scripts2=[],e={LiveAPI:API2,Task:function(fn,o){this.cancel=()=>{};this.repeat=()=>{};this.schedule=()=>fn.call(o);},Date,Math,Number,String,Error,patcher:{message:(...a)=>scripts2.push(a.join(' ')),getnamed:n=>objs2[n]||(objs2[n]={message:(k,...v)=>k==='set'||k==='setlist'?ui2[n]=v[0]:ui2[n+'.'+k]=v})}};
vm.createContext(e);vm.runInContext(fs.readFileSync(__dirname+'/stage_click.js','utf8'),e);
e.init();assert.deepEqual(e.scenes.map(s=>s.name),['A','B','D']);// 'Gap' has no click clip
const names=()=>m.scenes.map(s=>s.name),row=t=>m.clips[t].join();
e.choose(1);e.moveup();assert(ui2.status.includes('EDIT SETLIST first'));assert.deepEqual(names(),['A','B','Gap','D']);
m.playing=1;e.editmode(1);e.moveup();assert(ui2.status.includes('Stop playback'));m.playing=0;e.pendingId=0;
// In edit mode a title selects without launching.
let fires=m.calls.filter(f=>f==='fire').length;e.choose(1);assert.equal(e.currentId,41);assert.equal(m.calls.filter(f=>f==='fire').length,fires);
assert.equal(e.newName,'B');assert.equal(ui2.newname,'B');assert.equal(e.newBpm,135);assert.equal(ui2.newbpm,135);
e.rename(1);assert.equal(e.currentId,41);assert.equal(e.newName,'B');assert.equal(ui2.newname,'B');
e.moveup();assert.deepEqual(names(),['B','A','Gap','D']);assert.equal(row(2),'b,a,,d');assert.equal(row(5),'B,A,x,');
assert.deepEqual(m.scenes.map(s=>s.tempo),[135,120,100,90]);assert.equal(m.scenes.length,4);// temporary scene removed
assert.equal(e.at(e.currentId),0);assert.equal(e.scenes[0].name,'B');e.moveup();assert(ui2.status.includes('Already first'));
// Songs on both sides of an empty scene swap without touching it.
e.choose(1);e.movedown();assert.deepEqual(names(),['B','D','Gap','A']);assert.equal(row(2),'b,d,,a');assert.equal(row(5),'B,,x,A');assert.equal(e.scenes[2].name,'A');
e.movedown();assert(ui2.status.includes('Already last'));
// DELETE needs a second press on the same song, then removes the scene and its clips on every track.
e.remove();assert(ui2.status.includes('again'));assert.equal(m.scenes.length,4);e.choose(0);e.remove();assert.equal(m.scenes.length,4);
e.choose(2);e.remove();assert.equal(m.scenes.length,4);e.remove();assert.deepEqual(names(),['B','D','Gap']);assert.equal(row(5),'B,,x');
assert.deepEqual(e.scenes.map(s=>s.name),['B','D']);assert.equal(e.scenes[e.at(e.currentId)].name,'D');
e.editmode(0);e.lastPress=0;e.choose(0);assert.equal(m.playing,1);// edit off: titles launch again
// Song parts: '+' scenes right below a song belong to it; after an empty scene, a '+' scene is an orphan and ignored.
m={scenes:[sc(60,'A',120),sc(61,'+A2',150),sc(62,'+ A3',140),sc(63,'B',100),sc(64,'Gap',-1),sc(65,'+orphan',-1),sc(66,'C',90)],
 clips:{2:['a','a2','a3','b',null,null,'c'],5:['A','A2',null,'B','x',null,'C']},playing:0,slot:-1,next:70,calls:[]};
e.init();assert.deepEqual(e.scenes.map(s=>s.name),['A','B','C']);assert.deepEqual(e.scenes[0].parts.map(q=>q.name),['A2','A3']);
// Playing a part (e.g. reached by a scene Follow Action) keeps its song current and shows which part.
m.playing=1;m.slot=2;e.currentId=63;e.pendingId=0;e.noteUntil=0;e.poll();assert.equal(e.currentId,60);assert(ui2.status.includes('PART 3 of 3: A3'));assert(JSON.parse(ui2.list).rows[0].text.includes('3 parts'));
e.lastPress=0;e.next();assert.equal(m.slot,3);e.poll();assert.equal(e.currentId,63);// NEXT skips the parts
e.stop();m.playing=0;e.pendingId=0;e.editmode(1);
// Moves carry the whole block (song + parts) on every track, with scene settings; the gap stays between songs.
e.choose(0);e.movedown();assert.deepEqual(names(),['B','A','+A2','+ A3','Gap','+orphan','C']);
assert.equal(row(2),'b,a,a2,a3,,,c');assert.equal(row(5),'B,A,A2,,x,,C');assert.deepEqual(m.scenes.map(s=>s.tempo),[100,120,150,140,-1,-1,90]);
assert.equal(m.scenes.length,7);assert.equal(e.scenes[e.at(e.currentId)].name,'A');assert.equal(e.scenes[1].parts.length,2);
e.moveup();assert.deepEqual(names(),['A','+A2','+ A3','B','Gap','+orphan','C']);assert.equal(row(5),'A,A2,,B,x,,C');assert.equal(e.at(e.currentId),0);
e.choose(1);e.movedown();assert.deepEqual(names(),['A','+A2','+ A3','C','Gap','+orphan','B']);assert.equal(row(2),'a,a2,a3,c,,,b');
// DELETE removes the song with its parts.
e.choose(0);e.remove();e.remove();assert.deepEqual(names(),['C','Gap','+orphan','B']);assert.equal(row(5),'C,x,,B');assert.deepEqual(e.scenes.map(s=>s.name),['C','B']);
// ADD SONG with a '+' name adds a part at the end of the current song; UPDATE CURRENT refuses it.
model.playing=0;c.scan();c.currentId=c.scenes[0].id;const songs=c.scenes.length,after=c.scenes[0].index+1;
c.text('+Bridge');c.bpm(160);c.add();assert.equal(model.scenes[after].name,'+Bridge');assert.equal(model.scenes[after].bpm,160);assert.equal(model.scenes[after].has,1);
assert.equal(c.scenes.length,songs);assert.deepEqual(c.scenes[0].parts.map(q=>q.name),['Bridge']);assert(ui.status.includes('part'));
c.text('+Outro');c.bpm(90);c.add();assert.deepEqual(c.scenes[0].parts.map(q=>q.name),['Bridge','Outro']);assert.equal(model.scenes[after+1].name,'+Outro');
c.text('+X');c.update();assert(ui.status.includes('edit its parts in Live'));
// Drag and drop: the song lands at the drop position with its parts; songs in between shift, the empty scene stays between the same positions.
m={scenes:[sc(80,'A',120),sc(81,'+A2',150),sc(82,'B',135),sc(83,'Gap',100),sc(84,'D',90)],clips:{2:['a','a2','b',null,'d'],5:['A',null,'B','x','D']},playing:0,slot:-1,next:90,calls:[]};
e.editmode(0);e.init();e.drop(0,2);assert(ui2.status.includes('EDIT SETLIST first'));assert.deepEqual(names(),['A','+A2','B','Gap','D']);
e.editmode(1);m.playing=1;e.drop(0,2);assert(ui2.status.includes('Stop playback'));assert.deepEqual(names(),['A','+A2','B','Gap','D']);m.playing=0;
e.drop(0,2);assert.deepEqual(names(),['B','D','Gap','A','+A2']);assert.equal(row(2),'b,d,,a,a2');assert.equal(row(5),'B,D,x,A,');
assert.deepEqual(m.scenes.map(s=>s.tempo),[135,90,100,120,150]);assert.equal(m.scenes.length,5);assert.equal(e.at(e.currentId),2);assert.equal(e.scenes[2].parts.length,1);assert(ui2.status.includes('position 3'));
e.drop(2,0);assert.deepEqual(names(),['A','+A2','B','Gap','D']);assert.equal(row(2),'a,a2,b,,d');assert.equal(row(5),'A,,B,x,D');assert.equal(e.at(e.currentId),0);
// ON AIR look: red-orange frame and status in edit mode, back to normal after.
e.poll();assert.deepEqual(ui2['frame.bordercolor'],[1,0.27,0.13,1]);assert.equal(ui2['status.textcolor'][0],1);assert.equal(JSON.parse(ui2.list).edit,1);assert(ui2.page.includes('drag'));
e.editmode(0);e.poll();assert.equal(ui2['frame.bordercolor'][3],0);assert.deepEqual(ui2['status.textcolor'],[0.98,0.72,0.37,1]);assert.equal(JSON.parse(ui2.list).edit,0);
// Concert mode: cover flow around the current song, transport shown. Edit mode: the whole setlist as a grid, without the transport.
m={scenes:Array.from({length:20},(_,i)=>sc(100+i,'S'+i,100+i)),clips:{2:Array(20).fill('c'),5:Array(20).fill(null)},playing:0,slot:-1,next:200,calls:[]};
e.init();e.poll();let pl=JSON.parse(ui2.list);assert.equal(pl.rows.length,20);assert(pl.rows[19].text.includes('20. S19'));assert.deepEqual([pl.rows[19].name,pl.rows[19].bpm,pl.rows[19].parts],['S19','119',0]);
assert.equal(objs2.page.hidden,1);assert.equal(objs2.stop.hidden,0);assert.equal(scripts2.at(-1),'script sendbox list presentation_rect 28 398 1004 256');
e.lastPress=0;e.pendingId=0;e.choose(17);assert.equal(m.slot,17);e.poll();assert.equal(JSON.parse(ui2.list).current,17);
e.stop();m.playing=0;e.pendingId=0;e.editmode(1);assert.equal(JSON.parse(ui2.list).edit,1);assert(ui2.page.includes('20 songs'));assert.equal(objs2.page.hidden,0);
for(const x of ['previous','stop','start','next','nexttitle']) assert.equal(objs2[x].hidden,1);assert.equal(scripts2.at(-1),'script sendbox list presentation_rect 28 294 1004 360');
e.choose(2);e.editmode(0);assert.equal(JSON.parse(ui2.list).current,2);for(const x of ['previous','stop','start','next','nexttitle']) assert.equal(objs2[x].hidden,0);assert.equal(objs2.page.hidden,1);assert.equal(scripts2.at(-1),'script sendbox list presentation_rect 28 398 1004 256');
// Cover flow browsing moves only the view; a new current song brings it back. FIRST SONG: stopped, song 1 becomes current; playing, only the view moves.
const flowOf=()=>JSON.parse(ui2.list),fired=()=>m.calls.filter(f=>f==='fire').length,f0=fired();
e.browse(1);e.browse(1);assert.deepEqual([flowOf().current,flowOf().center],[2,4]);assert.equal(fired(),f0);
e.browse(-10);assert.equal(flowOf().center,0);e.browse(1);e.browse(1);assert.equal(flowOf().center,2);e.browse(30);assert.equal(flowOf().center,19);
e.firstsong();assert.deepEqual([flowOf().current,flowOf().center],[0,0]);assert(ui2.status.includes('First song'));assert.equal(m.playing,0);assert.equal(fired(),f0);
e.lastPress=0;e.choose(5);e.poll();assert.equal(flowOf().current,5);e.browse(3);assert.equal(flowOf().center,8);
e.firstsong();assert.deepEqual([flowOf().current,flowOf().center],[5,0]);
e.lastPress=0;e.next();e.poll();assert.deepEqual([flowOf().current,flowOf().center],[6,6]);e.stop();m.playing=0;e.pendingId=0;
// Setlist view (jsui): play mode launches on click; edit mode drags a title onto another position.
const out=[],mg={init(){},size:[1004,222],redraw(){},set_source_rgba(){},rectangle_rounded(){},rectangle(){},fill(){},line_to(){},close_path(){},select_font_face(){},set_font_size(){},text_measure:t=>[t.length*8,14],move_to(){},show_text(){}};
const v={mgraphics:mg,outlet:(n,...a)=>out.push(a.join(' ')),JSON,Math,String};vm.createContext(v);vm.runInContext(fs.readFileSync(__dirname+'/setlist_ui.js','utf8'),v);
const rows=(n,edit,current)=>JSON.stringify({rows:Array.from({length:n},(_,i)=>({name:'Song with a rather long title number '+i,bpm:'120',parts:i%3,text:(i+1)+'. Song with a rather long title number '+i})),current,edit}),rows10=edit=>rows(10,edit,0);
// Concert mode (222 px high): KPI band on top, then 5 cards; the middle one is the current song. Clicks launch the card's song, missing neighbours ignore clicks.
v.setlist(rows(20,0,0));v.paint();v.onclick(240,150);v.onclick(500,100);v.onclick(900,150);v.onclick(500,20);assert.deepEqual(out,['choose 0','choose 2']);
out.length=0;v.setlist(rows(20,0,19));v.paint();v.onclick(900,150);v.onclick(40,150);v.onclick(240,150);assert.deepEqual(out,['choose 17','choose 18']);
out.length=0;v.setlist(rows(20,0,5));v.paint();v.onclick(500,45);v.ondrag(10,170,1);v.ondrag(10,10,0);assert.deepEqual(out,[]);// no drag in concert mode
out.length=0;v.setlist(JSON.stringify({rows:[],current:-1,edit:0}));v.paint();v.onclick(500,100);assert.deepEqual(out,[]);
out.length=0;v.ondrag(10,170,1);v.ondrag(10,10,0);assert.deepEqual(out,[]);// no drag in concert mode
// Browsing: the middle card is 'center' (song 10), the current song (6) stays highlighted elsewhere; band buttons send firstsong / browse.
const flow=(current,center)=>JSON.stringify({rows:JSON.parse(rows(20,0,0)).rows,current,center,edit:0});
out.length=0;v.setlist(flow(5,9));v.paint();v.onclick(500,100);v.onclick(900,150);v.onclick(60,15);v.onclick(150,15);v.onclick(980,15);
assert.deepEqual(out,['choose 9','choose 11','firstsong','browse -1','browse 1']);
out.length=0;v.setlist(flow(5,19));v.paint();v.onclick(980,15);v.onclick(150,15);v.setlist(flow(5,0));v.onclick(150,15);assert.deepEqual(out,['browse -1']);// arrows off at the ends
// Edit mode: every song on screen (10 songs: 2 columns of 5, smaller rows).
out.length=0;
out.length=0;v.setlist(rows10(1));v.onclick(10,10);v.ondrag(12,150,1);v.paint();v.ondrag(12,150,0);assert.deepEqual(out,['choose 0','drop 0 3']);
out.length=0;v.setlist(rows10(1));v.ondblclick(10,10);assert.deepEqual(out,['rename 0']);
out.length=0;v.onclick(10,10);v.ondrag(12,12,0);assert.deepEqual(out,['choose 0']);// no movement: select only
out.length=0;v.onclick(10,10);v.ondrag(10,400,1);v.ondrag(10,400,0);assert.deepEqual(out,['choose 0']);// released outside: cancelled
// TAP tempo: taps 500 ms apart give 120 BPM in the BPM field; a pause over 2 s starts a new count.
let now=100000;e.Date={now:()=>now};
e.tap();assert(ui2.status.includes('keep tapping'));now+=500;e.tap();now+=500;e.tap();assert.equal(ui2.newbpm,120);assert.equal(e.newBpm,120);assert(ui2.status.includes('120 BPM (3 taps)'));
now+=480;e.tap();assert.equal(ui2.newbpm,122);// average over the taps
now+=3000;e.tap();assert(ui2.status.includes('keep tapping'));now+=600;e.tap();assert.equal(ui2.newbpm,100);
for(let k=0;k<12;k++){now+=400;e.tap();}assert.equal(ui2.newbpm,150);assert(ui2.status.includes('(8 taps)'));// only the last 8 taps count
now+=1990;e.tap();assert(ui2.status.includes('(8 taps)'));e.Date=Date;// a pause under 2 s keeps counting
// Issue #1: in edit mode, playback no longer pulls the selection back to the playing song, and the timer never launches a song.
m={scenes:[sc(300,'K1',100),sc(301,'K2',110),sc(302,'K3',120)],clips:{2:['a','b','c'],5:[null,null,null]},playing:0,slot:-1,next:400,calls:[]};
const nfire=()=>m.calls.filter(f=>f==="fire").length;
e.editmode(0);e.init();e.lastPress=0;e.choose(0);e.poll();assert.equal(m.slot,0);assert.equal(e.pendingId,0);
e.editmode(1);assert(ui2.status.includes('Stop playback to move'));e.choose(2);e.poll();e.poll();assert.equal(e.currentId,302);assert.equal(m.slot,0);
e.moveup();assert(ui2.status.includes('Stop playback'));assert.deepEqual(m.scenes.map(s=>s.name),['K1','K2','K3']);
e.editmode(0);e.poll();assert.equal(e.currentId,300);// edit mode off: back to the playing song
e.stop();e.timerreset();e.editmode(1);let f1=nfire();e.timerstart();assert.equal(nfire(),f1);assert.equal(m.playing,0);assert(ui2.status.includes('no song launched'));
e.timerreset();e.editmode(0);
// Issue #2: keyboard shortcuts. Concert mode drives the transport; edit mode moves the selection and never launches.
const press=code=>{e.lastPress=0;e.key(code);e.poll();};
e.currentId=300;press(29);assert.equal(m.slot,1);assert.equal(e.currentId,301);// right arrow: NEXT
press(12);assert.equal(e.currentId,302);press(28);assert.equal(e.currentId,301);press(11);assert.equal(e.currentId,300);// Page Down, left arrow, Page Up
press(32);assert.equal(m.playing,0);press(32);assert.equal(m.playing,1);assert.equal(m.slot,0);// Space: STOP while playing, START when stopped
press(27);assert.equal(m.playing,0);// Escape: STOP
e.currentId=302;f1=nfire();press(1);assert.equal(e.currentId,300);assert.equal(nfire(),f1);// Home: FIRST SONG, nothing launched when stopped
press(65);press(30);assert.equal(nfire(),f1);assert.equal(e.currentId,300);// not shortcuts
e.typing(32);press(32);assert.equal(nfire(),f1);assert.equal(m.playing,0);e.typedAt=0;// a space typed in the name field is text
e.editmode(1);f1=nfire();
press(29);assert.equal(e.currentId,301);assert.equal(e.newName,'K2');press(12);assert.equal(e.currentId,302);press(29);assert(ui2.status.includes('Already last'));
press(1);assert.equal(e.currentId,300);press(28);assert(ui2.status.includes('Already first'));press(32);assert(ui2.status.includes('turn off EDIT SETLIST'));
assert.equal(nfire(),f1);assert.equal(m.playing,0);
e.editmode(0);e.lastPress=0;e.choose(1);e.poll();e.editmode(1);press(32);assert.equal(m.playing,0);e.editmode(0);// Space still stops playback in edit mode
const p=JSON.parse(fs.readFileSync(__dirname+'/Debarulers-Stage-Manager.maxpat'));
function validate(p){const ids=new Set(p.boxes.map(b=>b.box.id));for(const l of p.lines){assert(ids.has(l.patchline.source[0]));assert(ids.has(l.patchline.destination[0]));}for(const b of p.boxes)if(b.box.patcher)validate(b.box.patcher);}
validate(p.patcher);
// The instrument synthesises the click itself and depends on no file but the embedded script.
assert(p.patcher.boxes.some(b=>b.box.text==='plugout~'));
// Global accent switch: C1 goes through the gate, which the device-face toggle points at the accent or the plain beat.
const wire=(x,y)=>p.patcher.lines.some(l=>l.patchline.source.join()===x&&l.patchline.destination.join()===y);
assert(wire('sel36,0','ggate,1')&&wire('ggate,0','trigA,0')&&wire('ggate,1','trigB,0')&&wire('gaccent,0','gsel,0')&&wire('gsel,0','ggate,0'));assert(!wire('sel36,0','trigA,0'));assert(!JSON.stringify(p).match(/buffer~|sfplay~|play~/));
const pan=p.patcher.boxes.find(b=>b.box.patcher).box.patcher,pwire=(x,y)=>pan.lines.some(l=>l.patchline.source[0]===x&&l.patchline.destination[0]===y),cmd=id=>pan.boxes.find(b=>b.box.id===id).box.text;
assert(pwire('editmode','editpre')&&pwire('editpre','js')&&cmd('editpre')==='prepend editmode');
for(const [b,c,t] of [['moveup','moveupcmd','moveup'],['movedown','movedowncmd','movedown'],['delete','deletecmd','remove']]) assert(pwire(b,c)&&pwire(c,'js')&&cmd(c)===t);
const box=id=>pan.boxes.find(b=>b.box.id===id).box;
assert(pwire('list','js')&&box('list').maxclass==='jsui'&&box('list').filename==='setlist_ui.js'&&box('list').varname==='list');
for(const [b,c,t] of [['timerstart','timerstartcmd','timertoggle'],['timerreset','timerresetcmd','timerreset']]) assert(pwire(b,c)&&pwire(c,'js')&&cmd(c)===t);
assert(!pan.boxes.some(b=>/^timerpause/.test(b.box.id)));
// Header: song, BPM, timer and timer buttons side by side, each wide enough for its text (Arial digit 0.556 em, colon 0.278 em).
const R=id=>box(id).presentation_rect,right=id=>R(id)[0]+R(id)[2];
assert(right('song')<=R('bpm')[0]&&right('bpm')<=R('timer')[0]&&right('timer')<=R('timerstart')[0]&&right('timerlabel')<=R('timerstart')[0]);
assert((6*0.556+2*0.278)*box('timer').fontsize<=R('timer')[2]);assert((3*0.556)*62<=R('bpm')[2]&&(5*0.556+0.278)*52<=R('bpm')[2]);
assert(box('clock').presentation_rect[0]>800);
assert(!pan.boxes.some(b=>/^row\d/.test(b.box.id)));assert(!pan.boxes.some(b=>/^page(up|down)/.test(b.box.id)));assert(pwire('tap','tapcmd')&&pwire('tapcmd','js')&&cmd('tapcmd')==='tap');assert.equal(pan.boxes[0].box.id,'frame');for(const x of ['previous','stop','start','next','nexttitle','page','list']) assert(pan.boxes.some(b=>b.box.varname===x),x);// names edit mode hides or movesassert.equal(box('frame').ignoreclick,1);
// Keyboard: key presses reach the script only while the panel window is active; the name field reports its own keys.
const pl2=(x,y)=>pan.lines.some(l=>l.patchline.source.join()===x&&l.patchline.destination.join()===y);
assert(cmd('keyin')==='key'&&cmd('keyactive')==='active'&&cmd('keygate')==='gate 1'&&cmd('keypre')==='prepend key'&&cmd('typedpre')==='prepend typing');
assert(pl2('keyactive,0','keygate,0')&&pl2('keyin,0','keygate,1')&&pl2('keygate,0','keypre,0')&&pl2('keypre,0','js,0')&&pl2('newname,1','typedpre,0')&&pl2('typedpre,0','js,0'));
assert(!pl2('keyin,0','js,0'));assert(box('keyshint').presentation_rect[1]+box('keyshint').presentation_rect[3]<=810);
// Setlist file: EXPORT YAML opens a save dialog, IMPORT YAML an open dialog; each sends the chosen path to the script.
for(const [b,k,d,pre,t] of [['exportbtn','exportclick','savedlg','exportpre','savedialog'],['importbtn','importclick','opendlg','importpre','opendialog']]) {
 assert(pl2(b+',0',k+',0')&&pl2(k+',0',d+',0')&&pl2(d+',0',pre+',0')&&pl2(pre+',0','js,0'),b);assert.equal(cmd(k),'bang');assert.equal(cmd(d),t);}
assert.equal(cmd('exportpre'),'prepend exportfile');assert.equal(cmd('importpre'),'prepend importfile');
assert(right('hint')<=R('exportbtn')[0]&&right('exportbtn')<=R('importbtn')[0]&&right('importbtn')<=1032);assert(box('hint').text.length*14*0.5<=R('hint')[2]);
const {pack,unpack,NAME}=require('./build_amxd.cjs'),js=fs.readFileSync(__dirname+'/stage_click.js'),ujs=fs.readFileSync(__dirname+'/setlist_ui.js'),amxd=pack(p,{'stage_click.js':js,'setlist_ui.js':ujs}),back=unpack(amxd);
assert.equal(amxd.toString('latin1',8,12),'iiii');assert.deepEqual(Object.keys(back),[NAME,'stage_click.js','setlist_ui.js']);assert(back['stage_click.js'].equals(js));assert(back['setlist_ui.js'].equals(ujs));
const dev=JSON.parse(back[NAME].toString('utf8').replace(/\0$/,''));assert.equal(dev.patcher.project.amxdtype,0x69696969);assert.deepEqual(dev.patcher.boxes,p.patcher.boxes);
console.log('PASS: start, stop, next/previous, empty scenes hidden, boundaries, external launch, cancellation, reorder, setlist add/update, per-song accent, edit mode move/delete, drag and drop, concert cover flow with browse / first song, full edit grid without transport, ON AIR edit look, tap tempo, song parts, keyboard shortcuts, edit mode never launches, EXPORT / IMPORT YAML wiring, click synth wiring, patch wiring, frozen amxd packing. Live/Max runtime still untested.');