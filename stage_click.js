autowatch = 1;
inlets = 1;
outlets = 0;
// Live 11/12, legacy Max js. UI only; audio stays in Live.
var song, track, view, reader, poller;
var scenes = [], currentId = 0, pendingId = 0;
var pendingAt = 0, lastPress = 0, tick = 0, ready = false;
var note = '', noteUntil = 0;
// Concert mode shows a cover flow around the current song; edit mode shows the whole setlist as a grid, for drag and drop.
// viewId: song in the middle of the cover flow while browsing with the arrows (0 = follow the current song).
var viewId = 0, shownId = 0;
var sentList = '', sentEdit = null, sentTimer = '', sentBpmSize = 0;
var chronoStarted = 0, chronoElapsed = 0, chronoRunning = false, chronoEverStarted = false;
// Edit mode hides the transport and moves the setlist header and grid up into its space: [concert, edit] presentation rects.
var TRANSPORT = ['previous', 'stop', 'start', 'next', 'nexttitle'];
var PLACES = {list: [[28, 398, 1004, 256], [28, 294, 1004, 360]]};
var ONAIR = [1, 0.27, 0.13, 1], AMBER = [0.98, 0.72, 0.37, 1], INK = [0.91, 0.94, 0.97, 1], DIM = [0.55, 0.63, 0.71, 1];
var newName = '', newBpm = 120, newAccent = true;
var editMode = false, deleteId = 0, deleteAt = 0;
var ACCENT = 36, BEAT = 37; // C1 = accent, C#1 = beat (the device plays any non-C1 note as beat)
function ui(name, text) {
    var o = this.patcher.getnamed(name);
    if (o) o.message('set', String(text));
}
function hide(name,on) { var o=this.patcher.getnamed(name); if(o) o.hidden=on?1:0; }
function place(name,r) { this.patcher.message('script','sendbox',name,'presentation_rect',r[0],r[1],r[2],r[3]); }
function send(name) {
    var o = this.patcher.getnamed(name);
    if (o) o.message.apply(o, Array.prototype.slice.call(arguments, 1));
}
function scalar(api, prop) { var a = api.get(prop); return Array.isArray(a) ? a[0] : a; }
function ids(a) {
    var r = []; for (var i=0; i<a.length; i++) if (a[i] === 'id' && i+1<a.length) r.push(Number(a[++i]));
    return r;
}
function at(id) { for (var i=0;i<scenes.length;i++) if(scenes[i].id===Number(id)) return i; return -1; }
function announce(s) { note=s; noteUntil=Date.now()+3500; ui('status',s); }
function init() {
    if (poller) poller.cancel();
    ready=false;
    // The timer is not reset here: REFRESH after a lost connection must not lose the set's running time.
    try {
        song=new LiveAPI(null,'live_set');
        track=new LiveAPI(null,'this_device canonical_parent');
        view=new LiveAPI(null,'live_set view');
        reader=new LiveAPI(null,'live_set');
        if (!song.id || track.type !== 'Track') throw new Error('Place the device directly on the click MIDI track, outside any Rack.');
        ready=true;
        scan();
        poller=new Task(poll,this); poller.interval=250; poller.repeat();
        announce('Connected - pick a song or START');
    } catch(e) { ui('status','Connection: '+e.message); }
}
function scan() {
    if(!ready) return;
    var list=ids(song.get('scenes')), fresh=[], slots=ids(track.get('clip_slots'));
    for(var i=0;i<list.length;i++) {
        reader.id=list[i];
        var n=String(scalar(reader,'name') || ('Scene '+(i+1))), bpm=-1, last=fresh[fresh.length-1];
        try { bpm=Number(scalar(reader,'tempo')); } catch(e) {}
        // A scene named '+...' right below a song (or its parts) is a part of that song, not a song of its own.
        if(n.charAt(0)==='+') {
            if(last && lastIndex(last)===i-1) last.parts.push({id:list[i],index:i,name:partName(n)});
            continue;
        }
        // Only scenes with a clip on the click track are songs; empty scenes stay out of the setlist.
        if(!slots[i]) continue;
        reader.id=slots[i];
        if(Number(scalar(reader,'has_clip'))===1) fresh.push({id:list[i],index:i,name:n,bpm:bpm,parts:[]});
    }
    scenes=fresh;
    if(at(currentId)<0) {
        var selected=ids(view.get('selected_scene'));
        currentId=selected.length && at(selected[0])>=0 ? selected[0] : (scenes.length?scenes[0].id:0);
    }
    if(pendingId && at(pendingId)<0) pendingId=0;
    render();
}
function partName(n) { return n.slice(1).trim() || 'Part'; }
function lastIndex(s) { return s.parts.length ? s.parts[s.parts.length-1].index : s.index; }
// Song and part (0 = the song's own scene) playing in scene slot i, or null.
function playingAt(i) {
    for(var k=0;k<scenes.length;k++) {
        if(scenes[k].index===i) return {song:k,part:0};
        for(var q=0;q<scenes[k].parts.length;q++) if(scenes[k].parts[q].index===i) return {song:k,part:q+1};
    }
    return null;
}
function refresh() { try { if(!ready) init(); else scan(); } catch(e) { announce('Refresh failed: '+e.message); } }
function poll() {
    if(!ready) return;
    try {
        if(++tick%8===0) scan();
        var playing=Number(scalar(song,'is_playing'))===1;
        var slot=Number(scalar(track,'playing_slot_index'));
        var live=playingAt(slot);
        if(playing && live) {
            // In edit mode the selection is the user's: playback no longer pulls it back to the playing song.
            if(!editMode) currentId=scenes[live.song].id;
            if(scenes[live.song].id===pendingId) pendingId=0;
            chain(slot,live);
        }
        if(pendingId && Date.now()-pendingAt>15000) { pendingId=0; announce('Launch not confirmed - check the click track'); }
        render();
    } catch(e) { ui('status','Connection lost - click REFRESH'); }
}
// Parts with a length: a part whose click clip is longer than one bar hands over to the song's next part at the end
// of the clip. The script fires the next part's scene during the clip's last bar, so Live launches it on the next bar
// (global launch quantization 1 Bar, Live's default). One-bar clips loop, as do last parts; a scene Follow Action set
// in Live keeps working and lands on the same scene.
var chainArmed = -1;
function chain(slot,live) {
    var s=scenes[live.song];
    if(!s || live.part>=s.parts.length) return;
    try {
        var clip=clipAt(slot);
        if(!clip) return;
        reader.id=clip;
        var len=Number(scalar(reader,'length')), beats=Number(scalar(reader,'signature_numerator'))||4, pos=Number(scalar(reader,'playing_position'));
        if(!(len>beats)) return;
        if(pos<len-beats) { chainArmed=slot; return; }
        if(chainArmed!==slot) return;
        chainArmed=-1;
        reader.id=s.parts[live.part].id; reader.call('fire');
    } catch(e) {}
}
function bpmText(s) { return s && s.bpm>0 ? String(Math.round(s.bpm*100)/100) : 'GLOBAL'; }
function chronoText() {
    var ms = chronoElapsed + (chronoRunning ? Date.now()-chronoStarted : 0);
    var total = Math.max(0, Math.floor(ms/1000)), h = Math.floor(total/3600), m = Math.floor((total%3600)/60), s = total%60;
    return (h<10?'0'+h:h)+':'+(m<10?'0'+m:m)+':'+(s<10?'0'+s:s);
}
function resetChrono() { chronoStarted=0; chronoElapsed=0; chronoRunning=false; chronoEverStarted=false; }
function clockText() {
    try {
        var d=new Date();
        var h=d.getHours(), m=d.getMinutes(), s=d.getSeconds();
        return (h<10?'0'+h:h)+':'+(m<10?'0'+m:m)+':'+(s<10?'0'+s:s);
    } catch(e) { return '--:--:--'; }
}
// Timer controls are independent of Live transport.
// Its first START also launches song 1, but only from a stopped set: it never cuts a song that is playing,
// for instance after a RESET in the middle of the gig, and never in edit mode.
function timerstart() {
    if(chronoRunning) return;
    chronoStarted=Date.now();
    chronoRunning=true;
    if(!chronoEverStarted) {
        chronoEverStarted=true;
        var running=ready && (pendingId || Number(scalar(song,'is_playing'))===1);
        if(editMode) announce('Timer started (edit mode: no song launched)');
        else if(running) announce('Timer started');
        else if(scenes.length) fireIndex(0);
    }
    render();
}
function timerpause() {
    if(!chronoRunning) return;
    chronoElapsed+=Date.now()-chronoStarted; chronoStarted=0; chronoRunning=false;
    render(); announce('Timer paused at '+chronoText());
}
// The panel's timer button: START, PAUSE while running, RESUME when paused.
function timertoggle() { if(chronoRunning) timerpause(); else timerstart(); }
function timerreset() { resetChrono(); render(); announce('Timer reset'); }
// Running timer in white, paused in amber, at zero dimmed; the button says what it will do.
function renderTimer() {
    ui('timer',chronoText());
    var state=chronoRunning ? 'run' : chronoElapsed>0 ? 'pause' : 'zero';
    if(state===sentTimer) return;
    sentTimer=state;
    var col=state==='run' ? INK : state==='pause' ? AMBER : DIM;
    send('timer','textcolor',col[0],col[1],col[2],col[3]);
    send('timerstart','text',state==='run' ? 'PAUSE' : state==='pause' ? 'RESUME' : 'START');
    ui('timerlabel',state==='pause' ? 'TIMER  /  PAUSED' : 'TIMER');
}
// The BPM box fits three digits at full size: decimals and GLOBAL get a smaller font instead of wrapping.
function renderBpm(t) {
    ui('bpm',t);
    var size=/^[0-9.]+$/.test(t) ? (t.length<=5 ? 62 : 52) : 34;
    if(size!==sentBpmSize) { sentBpmSize=size; send('bpm','fontsize',size); }
}
function render() {
    var ci=at(currentId), pi=at(pendingId), current=scenes[ci];
    var playing=ready && Number(scalar(song,'is_playing'))===1;
    var slot=ready ? Number(scalar(track,'playing_slot_index')) : -1;
    ui('song',current?current.name:'No scene');
    renderBpm(playing && slot>=0 ? String(Math.round(Number(scalar(song,'tempo'))*100)/100) : bpmText(current));
    ui('clock',clockText());
    renderTimer();
    ui('position',ci>=0 ? ('SONG '+(ci+1)+' / '+scenes.length) : 'SETLIST');
    ui('nexttitle',ci>=0 && ci+1<scenes.length ? 'Next: '+scenes[ci+1].name : 'End of setlist');
    var live=playing ? playingAt(slot) : null;
    if(Date.now()>noteUntil) ui('status',pi>=0 ? 'PENDING: '+scenes[pi].name : live && current && current.parts.length ? 'PLAYING  /  PART '+(live.part+1)+' of '+(current.parts.length+1)+(live.part?': '+current.parts[live.part-1].name:'') : (playing && slot>=0?'PLAYING':editMode?'EDIT SETLIST: drag a title to move it, or click it then MOVE UP / MOVE DOWN / DELETE':'STOPPED'));
    ui('page',editMode ? 'EDIT SETLIST  /  '+scenes.length+(scenes.length===1?' song':' songs')+'  /  drag a title to move it' : '');
    // The whole setlist goes to the jsui; only resent when it changes, so it does not redraw on every poll.
    var rows=[];
    for(var r=0;r<scenes.length;r++) {
        var s=scenes[r];
        rows.push({name:s.name,bpm:bpmText(s),parts:s.parts.length?s.parts.length+1:0,text:(s.id===currentId?' > ':'   ')+(r+1)+'. '+s.name+'   /   '+bpmText(s)+(s.parts.length?'   /   '+(s.parts.length+1)+' parts':'')});
    }
    // A new current song (launch, playback, edit selection) brings the cover flow back to it.
    if(currentId!==shownId) { shownId=currentId; viewId=0; }
    if(viewId && at(viewId)<0) viewId=0;
    var list=JSON.stringify({rows:rows,current:ci,center:viewId?at(viewId):ci,edit:editMode?1:0});
    if(list!==sentList) { sentList=list; send('list','setlist',list); }
    // ON AIR look in edit mode: red-orange frame around the window and red-orange status line.
    if(sentEdit!==editMode) {
        sentEdit=editMode;
        // Edit mode: no transport (and no PAGE - / PAGE +, the edit view shows every song); the grid takes the freed space.
        for(var t=0;t<TRANSPORT.length;t++) hide(TRANSPORT[t],editMode);
        hide('page',!editMode);
        for(var n in PLACES) place(n,PLACES[n][editMode?1:0]);
        send('frame','bordercolor',ONAIR[0],ONAIR[1],ONAIR[2],editMode?1:0);
        var col=editMode?ONAIR:AMBER; send('status','textcolor',col[0],col[1],col[2],col[3]);
    }
    ui('trackname',ready?'Tracking: '+String(scalar(track,'name')):'');
}
function allowed() {
    if(!ready) { announce('Click REFRESH to connect'); return false; }
    if(pendingId) { announce('Launch pending - STOP to cancel'); return false; }
    if(Date.now()-lastPress<400) return false;
    lastPress=Date.now(); return true;
}
function fireIndex(i) {
    if(i<0 || i>=scenes.length) { announce(i<0?'First song':'End of setlist'); return; }
    try {
        reader.id=scenes[i].id;
        reader.call('fire');
        pendingId=scenes[i].id; pendingAt=Date.now(); noteUntil=0;
        render();
    } catch(e) { pendingId=0; announce('Launch failed: '+e.message); }
}
function next() { if(allowed()) fireIndex(at(currentId)+1); }
function previous() { if(allowed()) fireIndex(at(currentId)-1); }
function start() { if(allowed()) fireIndex(at(currentId)); }
function choose(r) {
    var i=Number(r);
    // In edit mode a title is only selected, never launched.
    if(editMode) { if(scenes[i]) { currentId=scenes[i].id; populateEditor(scenes[i]); noteUntil=0; render(); } return; }
    if(allowed()) fireIndex(i);
}
function populateEditor(s) {
    newName=s.name;
    ui('newname',s.name);
    if(s.bpm>0) { newBpm=s.bpm; ui('newbpm',s.bpm); }
}
// Double-clicking an edit-mode title selects it and loads its name directly into the text field.
function rename(r) {
    if(!editMode) { announce('Turn on EDIT SETLIST first'); return; }
    var i=Number(r), s=scenes[i];
    if(!s) return;
    currentId=s.id;
    populateEditor(s);
    noteUntil=0;
    render();
    announce('Renaming: '+s.name+' - edit the name and UPDATE CURRENT');
}
// Cover flow arrows: move the view one song, without launching anything.
function browse(step) {
    if(!scenes.length) return;
    var c=viewId?at(viewId):at(currentId), i=Math.max(0,Math.min(scenes.length-1,c+Number(step)));
    viewId=scenes[i].id===currentId?0:scenes[i].id; render();
}
// FIRST SONG: back to the top of the setlist. Stopped, song 1 becomes the current song (START plays it); playing, only the view moves.
function firstsong() {
    if(!scenes.length) return;
    if(!pendingId && !(ready && Number(scalar(song,'is_playing'))===1)) { currentId=scenes[0].id; viewId=0; noteUntil=0; announce('First song: press START to play '+scenes[0].name); }
    else viewId=scenes[0].id===currentId?0:scenes[0].id;
    render();
}
function stop() {
    if(!ready) return;
    try {
        // Stop queued clips as well, so a pending launch cannot restart playback.
        song.call('stop_all_clips',0); song.call('stop_playing');
        pendingId=0; noteUntil=0; render();
    } catch(e) { announce('Stop failed: '+e.message); }
}
// Setlist editor: fields send 'text <name>' and 'bpm <n>' right before add/update.
function text() { newName=Array.prototype.slice.call(arguments).join(' ').trim(); }
function bpm(v) { newBpm=Number(v); }
function noaccent(v) { newAccent=!Number(v); }
// TAP next to the BPM field: average of the last taps (a pause over 2 s starts over), written into the field for ADD SONG.
var taps = [];
function tap() {
    var now=Date.now();
    if(taps.length && now-taps[taps.length-1]>2000) taps=[];
    taps.push(now); if(taps.length>8) taps.shift();
    if(taps.length<2) { announce('TAP: keep tapping on the beat'); return; }
    var v=Math.round(60000*(taps.length-1)/(now-taps[0]));
    if(v<20 || v>999) { announce('TAP: tempo out of range'); return; }
    newBpm=v; send('newbpm','set',v);
    announce('TAP: '+v+' BPM ('+taps.length+' taps)');
}
function entryOk() {
    if(!ready) { announce('Click REFRESH to connect'); return false; }
    if(!newName) { announce('Type a song name'); return false; }
    if(!(newBpm>=20 && newBpm<=999)) { announce('BPM must be between 20 and 999'); return false; }
    return true;
}
function writeScene(id) {
    reader.id=id; reader.set('name',newName); reader.set('tempo_enabled',1); reader.set('tempo',newBpm);
}
function add() {
    if(!entryOk()) return;
    try {
        // A name starting with '+' adds a part at the end of the current song.
        var part=newName.charAt(0)==='+', host=scenes[at(currentId)];
        if(part && !host) { announce('Pick the song to add the part to'); return; }
        // Insert right after the last song (or the current song's last part), so the setlist stays at the top and empty scenes below.
        var i=part ? lastIndex(host)+1 : scenes.length ? lastIndex(scenes[scenes.length-1])+1 : 0;
        song.call('create_scene',i);
        writeScene(ids(song.get('scenes'))[i]);
        // One looped 4/4 bar: C1 (or C#1 without accent) on beat 1, C#1 on beats 2-4.
        writeClick(ids(track.get('clip_slots'))[i],newName,4,1,newAccent);
        scan();
        announce((part?'Added part to '+host.name+': ':'Added: ')+newName+' / '+newBpm+' BPM'+(newAccent?'':' / no accent'));
    } catch(e) { announce('Add failed: '+e.message); scan(); }
}
// Rewrites the click note on beat 1 of every 4/4 bar: C1 (accent) or C#1 (plain). Other notes are left alone.
function downbeats(clipId) {
    reader.id=clipId;
    var notes=[], len=Number(scalar(reader,'length'));
    for(var b=0;b<len;b+=4) {
        reader.call('remove_notes_extended',ACCENT,2,b,0.01);
        notes.push({pitch:newAccent?ACCENT:BEAT,start_time:b,duration:0.25,velocity:newAccent?127:100});
    }
    reader.call('add_new_notes',{notes:notes});
}
function update() {
    if(!entryOk()) return;
    var s=scenes[at(currentId)];
    if(!s) { announce('No current song'); return; }
    if(newName.charAt(0)==='+') { announce('UPDATE CURRENT edits the song itself: edit its parts in Live'); return; }
    try {
        writeScene(s.id);
        reader.id=ids(track.get('clip_slots'))[s.index];
        downbeats(ids(reader.get('clip'))[0]);
        scan(); announce('Updated: '+newName+' / '+newBpm+' BPM'+(newAccent?'':' / no accent'));
    }
    catch(e) { announce('Update failed: '+e.message); }
}
// Setlist edit mode: MOVE UP / MOVE DOWN / DELETE act on the current song, transport stopped only.
function editmode(v) {
    editMode=!!Number(v); deleteId=0;
    render();
    var running=ready && (pendingId || Number(scalar(song,'is_playing'))===1);
    announce(editMode ? (running ? 'Edit mode: titles select only. Stop playback to move or delete songs' : 'Edit mode: titles select instead of launch') : 'Edit mode off: titles launch songs');
}
function editOk() {
    if(!ready) { announce('Click REFRESH to connect'); return null; }
    if(!editMode) { announce('Turn on EDIT SETLIST first'); return null; }
    if(pendingId || Number(scalar(song,'is_playing'))===1) { announce('Stop playback before editing the setlist'); return null; }
    var s=scenes[at(currentId)];
    if(!s) announce('No current song');
    return s || null;
}
function moveClip(from,to) {
    reader.id=from;
    if(Number(scalar(reader,'has_clip'))===1) { reader.call('duplicate_clip_to','id',to); return; }
    reader.id=to;
    if(Number(scalar(reader,'has_clip'))===1) reader.call('delete_clip');
}
var SCENE_PROPS=['name','color','tempo','time_signature_numerator','time_signature_denominator','tempo_enabled','time_signature_enabled'];
// Live has no API to move a scene: rewrite rows start.. so that row start+r gets the content of scene row order[r].
// Clips move on every track through temporary scenes added at the end; scene settings are copied over. Unchanged rows are skipped.
function permute(start,order) {
    var n=order.length, base=ids(song.get('scenes')).length, t=new LiveAPI(null,'live_set'), r, k, p;
    for(r=0;r<n;r++) song.call('create_scene',-1);
    try {
        var tracks=ids(song.get('tracks'));
        for(k=0;k<tracks.length;k++) {
            t.id=tracks[k];
            var slots=ids(t.get('clip_slots'));
            if(slots.length<base+n) continue;
            for(r=0;r<n;r++) if(order[r]!==start+r) moveClip(slots[start+r],slots[base+r]);
            for(r=0;r<n;r++) if(order[r]!==start+r) moveClip(slots[base+order[r]-start],slots[start+r]);
        }
        var list=ids(song.get('scenes')), saved=[];
        for(r=0;r<n;r++) {
            saved.push({}); reader.id=list[start+r];
            for(p=0;p<SCENE_PROPS.length;p++) try { saved[r][SCENE_PROPS[p]]=scalar(reader,SCENE_PROPS[p]); } catch(e) {}
        }
        // Some properties are missing in Live 11 or refuse -1 (no tempo): skip those, the enabled flags follow.
        for(r=0;r<n;r++) {
            if(order[r]===start+r) continue;
            reader.id=list[start+r];
            for(p=0;p<SCENE_PROPS.length;p++) if(SCENE_PROPS[p] in saved[order[r]-start]) try { reader.set(SCENE_PROPS[p],saved[order[r]-start][SCENE_PROPS[p]]); } catch(e) {}
        }
    } finally { for(r=n-1;r>=0;r--) song.call('delete_scene',base+r); }
}
function range(a,b) { var r=[]; for(var i=a;i<=b;i++) r.push(i); return r; }
// Moves song i to position j as a whole block (song + parts). Songs in between shift by one place;
// empty scenes stay between the same two positions.
function moveTo(i,j) {
    var s=scenes[i], a=Math.min(i,j), b=Math.max(i,j), songs=range(a,b), order=[], row=0, p;
    songs.splice(i-a,1); songs.splice(j-a,0,i);
    for(p=0;p<songs.length;p++) {
        var k=songs[p];
        if(k===i) row=order.length;
        order=order.concat(range(scenes[k].index,lastIndex(scenes[k])));
        if(p<songs.length-1) order=order.concat(range(lastIndex(scenes[a+p])+1,scenes[a+p+1].index-1));
    }
    try {
        permute(scenes[a].index,order);
        currentId=ids(song.get('scenes'))[scenes[a].index+row]; scan();
        announce('Moved: '+s.name+' to position '+(j+1));
        return true;
    } catch(e) { announce('Move failed: '+e.message); scan(); return false; }
}
function move(step) {
    var s=editOk(); if(!s) return;
    var i=at(s.id), j=i+step;
    if(j<0 || j>=scenes.length) { announce(j<0?'Already first':'Already last'); return; }
    moveTo(i,j);
}
function moveup() { move(-1); }
function movedown() { move(1); }
// Drag and drop from the setlist view: song 'from' lands at position 'to'.
function drop(from,to) {
    from=Number(from); to=Number(to);
    if(!scenes[from] || !scenes[to]) return;
    if(editMode) currentId=scenes[from].id;
    if(!editOk()) return;
    if(from!==to) moveTo(from,to);
}
// DELETE removes the song's scene and its parts (every track's clip in them), so it asks for a second press within 4 s.
function remove() {
    var s=editOk(); if(!s) return;
    if(deleteId!==s.id || Date.now()-deleteAt>4000) {
        deleteId=s.id; deleteAt=Date.now();
        announce('Press DELETE again to remove '+s.name); return;
    }
    deleteId=0;
    try {
        var i=at(s.id), keep=scenes[i+1]||scenes[i-1];
        for(var d=lastIndex(s);d>=s.index;d--) song.call('delete_scene',d);
        currentId=keep?keep.id:0; scan();
        announce('Deleted: '+s.name);
    } catch(e) { announce('Delete failed: '+e.message); scan(); }
}
// Keyboard shortcuts, for the keyboard or a page turner pedal, while the panel window is in front.
// 'key <code>' comes from the key object (gated by active); codes are Max's: 28-31 arrows, 11 / 12 Page Up / Down, 1 Home, 27 Escape, 32 Space.
// Concert mode: NEXT, PREVIOUS, START / STOP, FIRST SONG, STOP. Edit mode: the same keys move the selection and never launch a song.
var KEYS = {29:'next', 12:'next', 28:'previous', 11:'previous', 32:'space', 1:'home', 27:'escape'};
var typedAt = 0, keyTask = null, keyPending = null;
// The name field reports each key typed in it ('typing <code>'): those keys are text, not shortcuts.
function typing() { typedAt=Date.now(); }
function key(code) {
    var k=KEYS[Number(code)];
    if(!k) return;
    // The field may report its key just after the key object: decide a moment later.
    keyPending=k;
    if(!keyTask) keyTask=new Task(runkey,this);
    keyTask.schedule(40);
}
function runkey() {
    var k=keyPending; keyPending=null;
    if(!k || !ready || Date.now()-typedAt<250) return;
    var running=pendingId || Number(scalar(song,'is_playing'))===1;
    if(k==='escape') { stop(); return; }
    if(editMode) {
        if(k==='space') { if(running) stop(); else announce('Edit mode: turn off EDIT SETLIST to play'); return; }
        var i=k==='home' ? 0 : at(currentId)+(k==='next'?1:-1);
        if(!scenes.length) return;
        if(i<0 || i>=scenes.length) { announce(i<0?'Already first':'Already last'); return; }
        choose(i);
        return;
    }
    if(k==='next') next();
    else if(k==='previous') previous();
    else if(k==='home') firstsong();
    else if(running) stop();
    else start();
}
function notifydeleted() { if(poller) poller.cancel(); ready=false; }

// ---- Setlist file: EXPORT YAML / IMPORT YAML ----
// The same YAML file as the web version on the Debarulers site, so a setlist goes back and forth between the two:
//   version: 1
//   accent: true          global accent (ACCENT 1 on the device face)
//   songs:
//     - name: Fantasy
//       bpm: 135          the scene tempo
//       beats: 3          beats per bar, default 4: the scene time signature
//       bars: 16          bars before the next part starts, left out = loops: the click clip length
//       accent: false     no accent on beat 1, default true: C1 or C#1 on beat 1 of the click clip
//       parts:            the song's '+' scenes, in order
//         - name: Bridge
//           bpm: 90
// The parser and writer are the web page's (its sm-core script), in plain ES5 for Max's js.
var SetlistFile = (function () {
    var VERSION = 1, BPM_MIN = 20, BPM_MAX = 999, BEATS_MAX = 16;
    function isInt(n) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n; }
    function isList(v) { return Object.prototype.toString.call(v) === '[object Array]'; }
    function bool(v, where) {
        if (v === true || v === false) return v;
        var s = String(v).toLowerCase();
        if (s === 'yes' || s === 'on') return true;
        if (s === 'no' || s === 'off') return false;
        throw new Error(where + ': must be true or false');
    }
    // A song: {name, bpm, beats, bars, accent, parts: [{name, bpm, beats, bars}]}. bars = null: the section loops.
    function section(o, where, isSong) {
        if (!o || typeof o !== 'object' || isList(o)) throw new Error(where + ': must be a map with name and bpm');
        var name = o.name == null ? '' : String(o.name).trim();
        if (!isSong) name = name.replace(/^\+\s*/, '') || 'Part';
        if (!name) throw new Error(where + ': name is missing');
        var label = where + ' (' + name + ')', bpm = Number(o.bpm);
        if (o.bpm == null || o.bpm === '' || typeof o.bpm === 'boolean' || !isFinite(bpm) || bpm < BPM_MIN || bpm > BPM_MAX)
            throw new Error(label + ': bpm must be a number between ' + BPM_MIN + ' and ' + BPM_MAX);
        var beats = o.beats == null || o.beats === '' ? 4 : Number(o.beats);
        if (!isInt(beats) || beats < 1 || beats > BEATS_MAX) throw new Error(label + ': beats must be a whole number between 1 and ' + BEATS_MAX);
        var bars = o.bars == null || o.bars === '' ? null : Number(o.bars);
        if (bars !== null && (!isInt(bars) || bars < 1)) throw new Error(label + ': bars must be a whole number from 1, or left out to loop');
        var out = {name: name, bpm: Math.round(bpm * 100) / 100, beats: beats, bars: bars};
        if (isSong) {
            out.accent = o.accent == null ? true : bool(o.accent, label + ' accent');
            var parts = o.parts == null ? [] : o.parts;
            if (!isList(parts)) throw new Error(label + ': parts must be a list');
            out.parts = [];
            for (var k = 0; k < parts.length; k++) out.parts.push(section(parts[k], label + ' part ' + (k + 1), false));
        }
        return out;
    }
    function normalize(raw) {
        if (!raw || typeof raw !== 'object' || isList(raw)) throw new Error('The setlist must be a map with a "songs" list');
        if (raw.version != null && !(Number(raw.version) <= VERSION)) throw new Error('This file needs a newer Stage Manager (file version ' + raw.version + ')');
        var songs = raw.songs == null ? [] : raw.songs, out = [];
        if (!isList(songs)) throw new Error('"songs" must be a list');
        for (var i = 0; i < songs.length; i++) out.push(section(songs[i], 'Song ' + (i + 1), true));
        return {accent: raw.accent == null ? true : bool(raw.accent, 'accent'), songs: out};
    }
    // YAML: the subset a setlist needs (maps, lists, scalars, comments).
    function yamlError(msg, line) { return new Error('YAML line ' + line + ': ' + msg); }
    function stripComment(s) {
        var q = null;
        for (var i = 0; i < s.length; i++) {
            var c = s.charAt(i);
            if (q) { if (c === '\\' && q === '"') i++; else if (c === q) q = null; continue; }
            if ((c === '"' || c === "'") && (i === 0 || /[\s:\-,]/.test(s.charAt(i - 1)))) q = c;
            else if (c === '#' && (i === 0 || /\s/.test(s.charAt(i - 1)))) return s.slice(0, i);
        }
        return s;
    }
    var KEY = /^([A-Za-z_][\w-]*)\s*:(?:\s+(.*)|)$/, NUM = /^[-+]?(\d+\.?\d*|\.\d+)$/;
    function value(s, line) {
        var m;
        if (s.charAt(0) === '"') {
            m = /^"((?:[^"\\]|\\.)*)"$/.exec(s);
            if (!m) throw yamlError('unterminated "quoted text"', line);
            return m[1].replace(/\\u([0-9a-fA-F]{4})/g, function (_, h) { return String.fromCharCode(parseInt(h, 16)); })
                .replace(/\\(.)/g, function (_, c) { return c === 'n' ? '\n' : c === 't' ? '\t' : c; });
        }
        if (s.charAt(0) === "'") {
            m = /^'((?:[^']|'')*)'$/.exec(s);
            if (!m) throw yamlError("unterminated 'quoted text'", line);
            return m[1].replace(/''/g, "'");
        }
        if (s === '[]') return [];
        if (s === '{}') return {};
        if (/^[\[{|>&*!]/.test(s)) throw yamlError('inline lists, maps and multi-line text are not supported (put quotes around text starting with ' + s.charAt(0) + ')', line);
        var low = s.toLowerCase();
        if (low === 'true') return true;
        if (low === 'false') return false;
        if (low === 'null' || s === '~') return null;
        if (NUM.test(s)) return Number(s);
        return s;
    }
    function parse(text) {
        var lines = [], raws = String(text).replace(/^\uFEFF/, '').split(/\r?\n/), i = 0;
        for (var k = 0; k < raws.length; k++) {
            if (/^ *\t/.test(raws[k])) throw yamlError('indent with spaces, not tabs', k + 1);
            var s = stripComment(raws[k]).replace(/\s+$/, ''), t = s.replace(/^\s+/, '');
            if (!t || t === '---' || t === '...') continue;
            lines.push({indent: s.length - s.replace(/^ +/, '').length, text: t, line: k + 1});
        }
        function isItem(t) { return t === '-' || t.slice(0, 2) === '- '; }
        function block() { return isItem(lines[i].text) ? seq(lines[i].indent) : map(lines[i].indent); }
        function map(indent) {
            var obj = {};
            while (i < lines.length) {
                var L = lines[i];
                if (L.indent < indent || (L.indent === indent && isItem(L.text))) break;
                if (L.indent > indent) throw yamlError('unexpected indentation', L.line);
                var m = KEY.exec(L.text);
                if (!m) throw yamlError('expected "key: value", got "' + L.text + '"', L.line);
                if (Object.prototype.hasOwnProperty.call(obj, m[1])) throw yamlError('"' + m[1] + '" appears twice', L.line);
                i++;
                if (m[2]) obj[m[1]] = value(m[2], L.line);
                else if (i < lines.length && lines[i].indent > indent) obj[m[1]] = block();
                else if (i < lines.length && lines[i].indent === indent && isItem(lines[i].text)) obj[m[1]] = seq(indent);
                else obj[m[1]] = null;
            }
            return obj;
        }
        function seq(indent) {
            var arr = [];
            while (i < lines.length) {
                var L = lines[i];
                if (L.indent > indent) throw yamlError('unexpected indentation', L.line);
                if (L.indent < indent || !isItem(L.text)) break;
                var after = L.text === '-' ? '' : L.text.slice(2), rest = after.replace(/^ +/, ''), inner = indent + 2 + (after.length - rest.length);
                if (!rest) { i++; arr.push(i < lines.length && lines[i].indent > indent ? block() : null); }
                else if (KEY.test(rest) || isItem(rest)) { lines[i] = {indent: inner, text: rest, line: L.line}; arr.push(block()); }
                else { i++; arr.push(value(rest, L.line)); }
            }
            return arr;
        }
        if (!lines.length) return null;
        if (lines.length === 1 && !isItem(lines[0].text) && !KEY.test(lines[0].text)) return value(lines[0].text, lines[0].line);
        var doc = block();
        if (i < lines.length) throw yamlError('unexpected content "' + lines[i].text + '"', lines[i].line);
        return doc;
    }
    function quote(v) {
        var s = String(v);
        var plain = s !== '' && s === s.replace(/^\s+|\s+$/g, '') && !/^[-?:,\[\]{}#&*!|>'"%@`~]/.test(s) &&
            !/:(\s|$)|\s#|[\n\t\\"]/.test(s) && !/^(true|false|null|yes|no|on|off)$/i.test(s) && !NUM.test(s);
        return plain ? s : JSON.stringify(s);
    }
    function stringify(set) {
        var out = ['# Debarulers Stage Manager setlist: the same file for the web version and the Max for Live device',
            '# bpm: 20 to 999 / beats: beats per bar (default 4) / accent: false = no accent on beat 1',
            '# bars: bars before the next part starts (leave out to loop)',
            '# parts: sections played after the song, in order (tempo or time signature changes)',
            'version: ' + VERSION, 'accent: ' + (set.accent !== false), set.songs.length ? 'songs:' : 'songs: []'];
        function fields(o, pad) {
            out.push(pad + 'bpm: ' + o.bpm);
            if (o.beats !== 4) out.push(pad + 'beats: ' + o.beats);
            if (o.bars) out.push(pad + 'bars: ' + o.bars);
        }
        for (var i = 0; i < set.songs.length; i++) {
            var s = set.songs[i];
            out.push('  - name: ' + quote(s.name));
            fields(s, '    ');
            if (s.accent === false) out.push('    accent: false');
            if (s.parts.length) {
                out.push('    parts:');
                for (var k = 0; k < s.parts.length; k++) { out.push('      - name: ' + quote(s.parts[k].name)); fields(s.parts[k], '        '); }
            }
        }
        return out.join('\n') + '\n';
    }
    return {VERSION: VERSION, normalize: normalize, parse: parse, stringify: stringify};
})();

// Files: UTF-8 both ways (accents in song names), read and written as bytes.
function utf8(s) {
    var out = [];
    for (var i = 0; i < s.length; i++) {
        var c = s.charCodeAt(i);
        if (c >= 0xD800 && c < 0xDC00 && i + 1 < s.length) {
            var d = s.charCodeAt(i + 1);
            if (d >= 0xDC00 && d < 0xE000) { c = 0x10000 + ((c - 0xD800) << 10) + (d - 0xDC00); i++; }
        }
        if (c < 0x80) out.push(c);
        else if (c < 0x800) out.push(0xC0 | c >> 6, 0x80 | c & 63);
        else if (c < 0x10000) out.push(0xE0 | c >> 12, 0x80 | c >> 6 & 63, 0x80 | c & 63);
        else out.push(0xF0 | c >> 18, 0x80 | c >> 12 & 63, 0x80 | c >> 6 & 63, 0x80 | c & 63);
    }
    return out;
}
function unutf8(b) {
    var s = '', i = (b[0] & 255) === 0xEF && (b[1] & 255) === 0xBB && (b[2] & 255) === 0xBF ? 3 : 0;
    for (; i < b.length; i++) {
        var c = b[i] & 255, n = 0;
        if (c >= 0xF0) { n = 3; c &= 7; } else if (c >= 0xE0) { n = 2; c &= 15; } else if (c >= 0xC0) { n = 1; c &= 31; }
        else if (c >= 0x80) { s += String.fromCharCode(c); continue; }
        for (var k = 0; k < n && i + 1 < b.length; k++) c = (c << 6) | (b[++i] & 63);
        if (c >= 0x10000) { c -= 0x10000; s += String.fromCharCode(0xD800 + (c >> 10), 0xDC00 + (c & 1023)); }
        else s += String.fromCharCode(c);
    }
    return s;
}
function fileName(path) { return String(path).replace(/^.*[\/:]/, ''); }
function readText(path) {
    var f = new File(path, 'read'), bytes = [];
    if (!f.isopen) throw new Error('cannot open ' + fileName(path));
    try {
        while (f.position < f.eof) {
            var b = f.readbytes(Math.min(4096, f.eof - f.position));
            if (!b || !b.length) break;
            bytes = bytes.concat(b);
        }
    } finally { f.close(); }
    return unutf8(bytes);
}
function writeText(path, s) {
    var f = new File(path, 'write', 'TEXT');
    if (!f.isopen) throw new Error('cannot write ' + fileName(path));
    try {
        f.eof = 0; f.position = 0;
        var b = utf8(s);
        for (var i = 0; i < b.length; i += 4096) f.writebytes(b.slice(i, i + 4096));
    } finally { f.close(); }
}
function songCount(n) { return n + (n === 1 ? ' song' : ' songs'); }
// ACCENT 1, the global accent toggle, sits on the device face (the parent patcher).
function accentToggle() { var p = this.patcher.parentpatcher; return p ? p.getnamed('Accent') : null; }
function globalAccent() { try { var o = accentToggle(); return o ? Number(o.getvalueof()) !== 0 : true; } catch (e) { return true; } }
function setGlobalAccent(on) { try { var o = accentToggle(); if (o) o.setvalueof(on ? 1 : 0); } catch (e) {} }
// The click clip in scene row 'index' of the click track, or 0.
function clipAt(index) {
    reader.id = ids(track.get('clip_slots'))[index];
    if (Number(scalar(reader, 'has_clip')) !== 1) return 0;
    return ids(reader.get('clip'))[0] || 0;
}
// Length (in beats), beats per bar and accent of a click clip. Accent = a C1 note on beat 1.
function readClick(clip) {
    reader.id = clip;
    var o = {len: Number(scalar(reader, 'length')), beats: 0, accent: true};
    try { o.beats = Number(scalar(reader, 'signature_numerator')) || 0; } catch (e) {}
    try {
        var r = reader.call('get_notes_extended', ACCENT, 1, 0, 0.01), notes = JSON.parse(Object.prototype.toString.call(r) === '[object Array]' ? r.join(' ') : String(r)).notes;
        o.accent = !!(notes && notes.length);
    } catch (e) {}
    return o;
}
// What the file says about one scene: tempo (the song tempo when the scene has none), beats per bar from the
// scene's time signature (else the clip's), bars from a click clip longer than one bar.
function readSection(sc) {
    reader.id = sc.id;
    var o = {name: sc.name, bpm: Number(scalar(reader, 'tempo')), beats: 0, bars: null, accent: true}, sig = 0;
    try { if (Number(scalar(reader, 'time_signature_enabled')) === 1) sig = Number(scalar(reader, 'time_signature_numerator')) || 0; } catch (e) {}
    if (!(o.bpm > 0)) o.bpm = Number(scalar(song, 'tempo'));
    o.bpm = Math.round(o.bpm * 100) / 100;
    var clip = clipAt(sc.index), c = clip ? readClick(clip) : {len: 0, beats: 0, accent: true};
    o.beats = sig || c.beats || 4;
    if (c.len > o.beats) o.bars = Math.max(1, Math.round(c.len / o.beats));
    o.accent = c.accent;
    return o;
}
function setlistData() {
    scan();
    var data = {accent: globalAccent(), songs: []};
    for (var i = 0; i < scenes.length; i++) {
        var s = scenes[i], o = readSection(s);
        o.parts = [];
        for (var q = 0; q < s.parts.length; q++) { var p = readSection(s.parts[q]); delete p.accent; o.parts.push(p); }
        data.songs.push(o);
    }
    return data;
}
// One looped click clip: 'bars' bars of 'beats' beats, C1 (accent) or C#1 on beat 1, C#1 on the other beats.
function writeClick(slot, name, beats, bars, accent) {
    reader.id = slot;
    if (Number(scalar(reader, 'has_clip')) === 1) reader.call('delete_clip');
    reader.call('create_clip', beats * bars);
    reader.id = ids(reader.get('clip'))[0];
    reader.set('name', name); reader.set('looping', 1);
    if (beats !== 4) try { reader.set('signature_numerator', beats); } catch (e) {}
    var notes = [];
    for (var b = 0; b < bars; b++) for (var k = 0; k < beats; k++)
        notes.push({pitch: k || !accent ? BEAT : ACCENT, start_time: b * beats + k, duration: 0.25, velocity: k || !accent ? 100 : 127});
    reader.call('add_new_notes', {notes: notes});
}
// Writes one section of the file into scene row 'index': name, tempo, time signature, then the click clip,
// rewritten only when its length, beats or accent differ (other clips of the scene are never touched).
function writeSection(sceneId, index, name, sec, accent) {
    reader.id = sceneId;
    if (String(scalar(reader, 'name')) !== name) reader.set('name', name);
    reader.set('tempo_enabled', 1); reader.set('tempo', sec.bpm);
    try {
        if (sec.beats !== 4 || Number(scalar(reader, 'time_signature_enabled')) === 1) {
            reader.set('time_signature_numerator', sec.beats); reader.set('time_signature_denominator', 4); reader.set('time_signature_enabled', 1);
        }
    } catch (e) {}
    var bars = sec.bars || 1, clip = clipAt(index);
    if (clip) {
        var c = readClick(clip);
        if (c.len === sec.beats * bars && (c.beats || 4) === sec.beats && c.accent === accent) return;
    }
    writeClick(ids(track.get('clip_slots'))[index], name, sec.beats, bars, accent);
}
// Adds a scene at row i and writes the section into it; returns the scene id.
function newSection(i, name, sec, accent) {
    song.call('create_scene', i);
    var id = ids(song.get('scenes'))[i];
    writeSection(id, i, name, sec, accent);
    return id;
}
// IMPORT YAML never deletes anything: songs of the file found in the set (same name) are updated, the others are added,
// then the setlist is put in the file's order. Songs and parts that are not in the file stay, after the imported ones.
function applySetlist(data) {
    scan();
    var want = [], taken = {}, added = 0, extra = 0, t, k, s;
    for (t = 0; t < data.songs.length; t++) {
        var id = 0;
        for (k = 0; k < scenes.length && !id; k++) if (!taken[scenes[k].id] && String(scenes[k].name).trim() === data.songs[t].name) id = scenes[k].id;
        taken[id] = 1; want.push(id);
    }
    for (t = 0; t < data.songs.length; t++) {
        var d = data.songs[t];
        if (want[t]) { s = scenes[at(want[t])]; writeSection(s.id, s.index, d.name, d, d.accent); }
        else { want[t] = newSection(scenes.length ? lastIndex(scenes[scenes.length - 1]) + 1 : 0, d.name, d, d.accent); added++; }
        scan();
        for (var q = 0; q < d.parts.length; q++) {
            s = scenes[at(want[t])];
            if (q < s.parts.length) writeSection(s.parts[q].id, s.parts[q].index, '+' + d.parts[q].name, d.parts[q], d.accent);
            else newSection(lastIndex(s) + 1, '+' + d.parts[q].name, d.parts[q], d.accent);
            scan();
        }
        extra += Math.max(0, scenes[at(want[t])].parts.length - d.parts.length);
    }
    // File order: song t moves to position t. Moves keep scene rows, not ids, so track positions instead.
    var rank = [];
    for (k = 0; k < scenes.length; k++) rank.push(want.indexOf(scenes[k].id));
    for (t = 0; t < want.length; t++) {
        k = rank.indexOf(t);
        if (k === t) continue;
        if (!moveTo(k, t)) throw new Error('could not move ' + data.songs[t].name);
        rank.splice(t, 0, rank.splice(k, 1)[0]);
    }
    setGlobalAccent(data.accent);
    scan();
    return {added: added, others: scenes.length - want.length, extra: extra};
}
// 'exportfile <path>' and 'importfile <path>' come from the panel's savedialog and opendialog.
function exportfile() {
    var path = Array.prototype.slice.call(arguments).join(' ');
    if (!ready) { announce('Click REFRESH to connect'); return; }
    if (!path) return;
    if (!/\.ya?ml$/i.test(path)) path += '.yaml';
    try {
        var data = setlistData();
        writeText(path, SetlistFile.stringify(data));
        announce('Exported ' + songCount(data.songs.length) + ' to ' + fileName(path));
    } catch (e) { announce('Export failed: ' + e.message); }
}
function importfile() {
    var path = Array.prototype.slice.call(arguments).join(' '), data;
    if (!ready) { announce('Click REFRESH to connect'); return; }
    if (!path) return;
    if (pendingId || Number(scalar(song, 'is_playing')) === 1) { announce('Stop playback before importing a setlist'); return; }
    try { data = SetlistFile.normalize(SetlistFile.parse(readText(path))); }
    catch (e) { announce('Import failed: ' + e.message); return; }
    try {
        var r = applySetlist(data);
        currentId = scenes.length ? scenes[0].id : 0; viewId = 0; render();
        announce('Imported ' + songCount(data.songs.length) + ' from ' + fileName(path) + (r.added ? ' (' + r.added + ' new)' : '') +
            (r.others ? ' / ' + songCount(r.others) + ' not in the file kept at the end' : '') + (r.extra ? ' / ' + r.extra + ' extra parts kept' : ''));
    } catch (e) { announce('Import failed: ' + e.message); scan(); }
}
