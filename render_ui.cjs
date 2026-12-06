// Draws docs/panel.svg from the patch's presentation layout, with the text filled in
// by running stage_click.js against a mock set. A preview, not a Max screenshot.
const fs=require('fs'),vm=require('vm'),path=require('path');
const setlist=[['Intro',92],['Stream',120],['Fantasy',135],['Nightdrive',104],['Hollow',88],['Paper Kites',126],['Low Tide',98],['Signal',140],['Encore',118],['Outro',90]];
const scenes=setlist.map(([name,bpm],i)=>({id:10+i,name,bpm}));
let slot=-1,playing=0;
class LiveAPI {
 constructor(cb,p){this.id=1;this.type=p==='this_device canonical_parent'?'Track':'Song';}
 get(k){const s=scenes.find(s=>s.id===this.id);
  return {scenes:scenes.flatMap(s=>['id',s.id]),clip_slots:scenes.flatMap((s,i)=>['id',100+i]),has_clip:[1],selected_scene:['id',10],
   name:[s?s.name:'Click'],tempo:[s?s.bpm:slot>=0?scenes[slot].bpm:120],is_playing:[playing],playing_slot_index:[slot]}[k];}
 call(fn){if(fn==='fire'){slot=scenes.findIndex(s=>s.id===this.id);playing=1;}}
}
// Fixed wall-clock time, so the preview (header clock) is the same on every run and CI can compare it.
const FIXED=new Date(2026,0,1,15,7,21).getTime();
class FixedDate extends Date { constructor(...a){super(...(a.length?a:[FIXED]));} static now(){return FIXED;} }
const text={},c={LiveAPI,Task:function(){this.repeat=()=>{};this.cancel=()=>{};},Date:FixedDate,Math,Number,String,Error,
 patcher:{message(){},getnamed:n=>({message:(k,...v)=>{if(k==='set'||k==='setlist')text[n]=v[0];}})}};
vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(__dirname,'stage_click.js'),'utf8'),c);
c.init();c.choose(1);c.poll();
text.newname='Paper Kites';text.newbpm='126.';

const top=JSON.parse(fs.readFileSync(path.join(__dirname,'Debarulers-Stage-Manager.maxpat'),'utf8')).patcher;
const panel=top.boxes.find(b=>b.box.patcher).box.patcher,[,,W,H]=panel.rect;
const rgb=a=>`rgb(${a.slice(0,3).map(v=>Math.round(v*255))})`,esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const out=[`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Arial, Helvetica, sans-serif" xml:space="preserve" style="white-space:pre">`,
 `<rect width="${W}" height="${H}" fill="${rgb(panel.bgcolor)}"/>`];
// The setlist view is a jsui: run setlist_ui.js against a mock mgraphics that writes SVG.
function jsui(b) {
 const [x,y,w,h]=b.presentation_rect,o=[];let col='',font=16,at=[0,0],shape=null,pts=[];
 const mg={size:[w,h],init(){},redraw(){},set_source_rgba:(r,g,bl,a)=>col=`fill="${rgb([r,g,bl])}"${a<1?` fill-opacity="${a}"`:''}`,
  rectangle:(rx,ry,rw,rh)=>shape=`<rect x="${x+rx}" y="${y+ry}" width="${rw}" height="${rh}"`,
  rectangle_rounded:(rx,ry,rw,rh,r)=>shape=`<rect x="${+(x+rx).toFixed(2)}" y="${+(y+ry).toFixed(2)}" width="${+rw.toFixed(2)}" height="${+rh.toFixed(2)}" rx="${r}"`,
  fill:()=>{o.push(shape?`${shape} ${col}/>`:`<polygon points="${pts.map(q=>q.map(n=>+n.toFixed(2)).join(',')).join(' ')}" ${col}/>`);shape=null;pts=[];},
  line_to:(tx,ty)=>pts.push([x+tx,y+ty]),close_path(){},select_font_face(){},set_font_size:f=>font=f,
  text_measure:t=>[t.length*font*0.52,font],move_to:(tx,ty)=>{at=[x+tx,y+ty];pts=[at];},show_text:t=>o.push(`<text x="${+at[0].toFixed(2)}" y="${+at[1].toFixed(2)}" font-size="${font}" ${col}>${esc(t)}</text>`)};
 const v={mgraphics:mg,outlet(){},JSON,Math,String};vm.createContext(v);
 vm.runInContext(fs.readFileSync(path.join(__dirname,b.filename),'utf8'),v);v.setlist(text[b.varname]);v.paint();
 return o;
}
for(const {box:b} of panel.boxes) {
 if(!b.presentation_rect||b.hidden) continue;
 if(b.maxclass==='jsui') { out.push(...jsui(b)); continue; }
 if(b.maxclass==='panel') continue;
 const [x,y,w,h]=b.presentation_rect,t=esc(b.varname in text?text[b.varname]:b.text||''),f=b.fontsize||panel.default_fontsize,col=rgb(b.textcolor||[1,1,1,1]);
 if(b.maxclass==='textbutton') out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${b.rounded||0}" fill="${rgb(b.bgcolor)}"/>`,
  `<text x="${x+w/2}" y="${y+h/2}" font-size="${f}" fill="${col}" text-anchor="middle" dominant-baseline="central">${t}</text>`);
 else {
  if(b.maxclass==='textedit'||b.maxclass==='flonum') out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${rgb(b.bgcolor)}"/>`);
  // textjustification 2 = right-aligned (the header clock).
  out.push(b.textjustification===2?`<text x="${x+w-4}" y="${y+4+f*0.9}" font-size="${f}" fill="${col}" text-anchor="end">${t}</text>`:`<text x="${x+4}" y="${y+4+f*0.9}" font-size="${f}" fill="${col}">${t}</text>`);
 }
}
fs.mkdirSync(path.join(__dirname,'docs'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'docs','panel.svg'),out.join('\n')+'\n</svg>\n');
console.log('Wrote docs/panel.svg');
