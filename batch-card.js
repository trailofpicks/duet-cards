/* Duet batch card v1.5. Draws Todoist-style task rows from JSON in #bcd for batch review. Code only: no personal data lives here. */
(function(){
var TC={berry_red:"#b8255f",red:"#db4035",orange:"#ff9933",yellow:"#fad000",olive_green:"#afb83b",lime_green:"#7ecc49",green:"#299438",mint_green:"#6accbc",teal:"#158fad",sky_blue:"#14aaf5",light_blue:"#96c3eb",blue:"#4073ff",grape:"#884dff",violet:"#af38eb",lavender:"#eb96eb",magenta:"#e05194",salmon:"#ff8d85",charcoal:"#808080",grey:"#b8b8b8",taupe:"#ccac93"};
var PC={1:"#de4c4a",2:"#eb8909",3:"#2f7ce0",4:"#9a9a9a"};
function hex(c){return TC[c]||c||"#808080"}
function mix(a,b,t){a=hex(a);b=hex(b);var p=function(h,i){return parseInt(h.substr(1+i*2,2),16)};return "rgb("+[0,1,2].map(function(i){return Math.round(p(a,i)*(1-t)+p(b,i)*t)}).join(",")+")"}
function el(g,c,x){var e=document.createElement(g);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function pd(s){var p=s.split("-");return new Date(p[0],p[1]-1,p[2])}
function ymd(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function today(){var t=new Date();t.setHours(0,0,0,0);return t}
function addD(n){var t=today();t.setDate(t.getDate()+n);return ymd(t)}
function nextMon(){var t=today();var k=(8-t.getDay())%7||7;t.setDate(t.getDate()+k);return ymd(t)}
function first(n){var t=today();return ymd(new Date(t.getFullYear(),t.getMonth()+n,1))}
function niceDate(s){var d=pd(s),n=Math.round((d-today())/864e5);if(n===0)return "Today";if(n===1)return "Tomorrow";var f=d.toLocaleDateString("en-US",{month:"short",day:"numeric",year:d.getFullYear()!==today().getFullYear()?"numeric":undefined});return n<0?f+" (Overdue)":f}
function dcol(s){var n=Math.round((pd(s)-today())/864e5);if(n<0)return "#ff7066";if(n===0)return "#25b84c";if(n===1)return "#ff9a14";if(n<=7)return "#a970ff";return "#9a9a9a"}
var CSS="#bc{font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#f2f2f2;background:#1f1f1f}#bc *{box-sizing:border-box}#bc button{font-family:inherit}"
+".bc-hd{font-size:15px;color:#cfcfcf;padding:4px 6px 10px;font-weight:600}.bc-box{background:#282828;border-radius:12px;margin-bottom:6px}.bc-dim{opacity:.5}.bc-held{box-shadow:inset 3px 0 0 #eab308}"
+".bc-top{display:flex;align-items:center}.bc-row{all:unset;cursor:pointer;display:flex;gap:12px;align-items:flex-start;flex:1;min-width:0;padding:12px 6px 12px 14px}"
+".bc-ok{all:unset;cursor:pointer;flex:none;display:flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:50%;border:2.5px solid #16a34a;color:#4ade80}.bc-ok svg{width:30px;height:30px}.bc-ok.on{background:#16a34a;color:#fff}"
+".bc-ok.nt{border-color:#eab308;color:#facc15;font-size:14px;font-weight:700}.bc-side{flex:none;display:flex;flex-direction:column;align-items:center;gap:6px;margin-right:10px;padding:8px 0}.bc-bc{all:unset;cursor:pointer;font-size:12px;font-weight:600;padding:5px 9px;border-radius:999px;border:1.5px solid #25b84c;color:#4ade80;white-space:nowrap}.bc-bc.on{background:#25b84c;color:#fff}.bc-okd{flex:none;margin-right:14px;font-size:12px;color:#4ade80;font-weight:600}"
+".bc-ck{width:20px;height:20px;border-radius:50%;border:2.5px solid;flex:none;margin-top:2px;font-size:12px;text-align:center;line-height:16px;color:#fff}.bc-body{flex:1;min-width:0}"
+".bc-ti{font-size:16px;color:#fff;line-height:1.3;word-break:break-word}.bc-meta{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px;font-size:13px}"
+".bc-chip{padding:2px 10px;border-radius:999px;font-size:12.5px}.bc-new{font-weight:700}.bc-chg{outline:2px solid #2563eb;outline-offset:1px;border-radius:999px}"
+".bc-tag{padding:2px 10px;border-radius:999px;font-size:12.5px;background:#444;color:#ddd}.bc-pl{font-size:12.5px;color:#9a9a9a;margin-top:6px}"
+".bc-ed{padding:0 14px 14px 46px}.bc-why{font-size:13px;color:#cfcfcf;margin-bottom:8px}.bc-lb{font-size:12px;color:#9a9a9a;margin:10px 0 5px}"
+".bc-ps{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.bc-p{all:unset;cursor:pointer;font-size:13.5px;padding:6px 12px;border-radius:999px;border:1.5px solid #555;color:#d6d6d6}.bc-p.on{color:#fff;font-weight:600}"
+".bc-pk{position:relative;display:inline-flex;align-items:center;gap:6px;cursor:pointer;font-size:13.5px;padding:6px 12px;border-radius:999px;border:1.5px solid #2f7ce0;color:#9cc2ff}.bc-pk.on{background:#2f7ce0;color:#fff}.bc-pk svg{width:16px;height:16px}.bc-pk input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer}"
+".bc-in{all:unset;display:block;width:100%;margin-top:10px;padding:9px 10px;border:1px solid #4a4a4a;border-radius:8px;background:#1a1a1a;color:#eee;font-size:14px}"
+".bc-lk{display:inline-block;margin-top:10px;font-size:13px;color:#7aa7ff}.bc-go{all:unset;cursor:pointer;display:block;text-align:center;margin-top:12px;padding:14px;border-radius:12px;background:#16a34a;color:#fff;font-weight:600;font-size:16px}.bc-note{font-size:12px;color:#9a9a9a;padding:8px 4px 0}";
var CAL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>';
var CHK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
function start(){
var host=document.getElementById("bc"),src=document.getElementById("bcd");
if(!host||!src||host.dataset.done)return;host.dataset.done="1";
var D=JSON.parse(src.textContent);var G="";
var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
var C=D.colors||{};function lc(n){return C[n]||"charcoal"}
var N=D.tasks.length;
var S=D.tasks.map(function(t){var dn=t.pick==="Done already";return {act:dn?"done":"apply",lab:dn?null:t.pick,pri:t.pri,date:null,note:"",open:false,sent:false,ok:false,who:(t.whoPick!=null?t.whoPick:(t.who||""))}});
function dlabel(s){return s==="postpone"?"Postponed to next repeat":niceDate(s)}
function line(i,held){var t=D.tasks[i],s=S[i],a;
 if(s.act==="apply")a="+"+s.lab+(s.lab!==t.pick?" (changed)":"");else if(s.act==="done")a="Done already"+(t.pick!=="Done already"?" (changed)":"");else a="Skip";
 if(s.pri!==t.pri)a+=" · P"+s.pri;if(s.date)a+=" · date: "+s.date;if(s.who!==(t.who||""))a+=" · who: "+(s.who||"nobody");if(s.note)a+=" · note: "+s.note;
 return (held?"HOLD ":"")+(i+1)+" "+t.title+" ["+t.id+"]: "+a}
var LAST="";function trySend(txt,idx){LAST=txt;var undo=function(){idx.forEach(function(i){S[i].sent=false});FAIL=true;render()};FAIL=false;try{if(typeof sendPrompt!=="function"){undo();return}var r=sendPrompt(txt);if(r&&typeof r.then==="function")r.then(function(v){if(v===false)undo()},undo);else if(r===false)undo()}catch(e){undo()}}var FAIL=false;
function chip(meta,txt,col){var c=el("span","bc-chip",txt);c.style.background=mix(lc(col),"#1f1f1f",0.5);c.style.color=mix(lc(col),"#ffffff",0.55);meta.appendChild(c)}
function render(){
 host.innerHTML="";host.appendChild(el("div","bc-hd",D.head));var left=0,notes=0;
 var picked=0;D.tasks.forEach(function(t,i){var s=S[i];if(!s.sent){left++;if(s.note)notes++;else if(s.ok)picked++}
  var box=el("div","bc-box"+(s.act==="skip"||s.sent?" bc-dim":"")+(s.note&&!s.sent?" bc-held":""));
  var top=el("div","bc-top");var row=el("button","bc-row");
  var ck=el("div","bc-ck",s.act==="done"?"✓":"");ck.style.borderColor=PC[s.pri];ck.style.background=mix(PC[s.pri],"#000000",0.75);row.appendChild(ck);
  var body=el("div","bc-body");var ti=el("div","bc-ti",t.title);if(s.act==="done")ti.style.textDecoration="line-through";body.appendChild(ti);
  var meta=el("div","bc-meta");
  if(s.date){var d=el("span","bc-chg",dlabel(s.date)+(t.rec?" ↻":""));d.style.padding="1px 8px";d.style.color=s.date==="postpone"?"#9cc2ff":dcol(s.date);meta.appendChild(d)}
  else if(t.due){var d2=el("span",null,niceDate(t.due)+(t.rec?" ↻":""));d2.style.color=dcol(t.due);meta.appendChild(d2)}
  (t.labels||[]).forEach(function(n){chip(meta,n,n)});
  if(s.act==="apply"&&s.lab){var c=el("span","bc-chip bc-new"+(s.lab!==t.pick?" bc-chg":""),"+ "+s.lab);c.style.background=mix(lc(s.lab),"#1f1f1f",0.3);c.style.color="#fff";meta.appendChild(c)}
  if(s.act==="skip")meta.appendChild(el("span","bc-tag","Skip"));
  if(s.act==="done")meta.appendChild(el("span","bc-tag"+(t.pick!=="Done already"?" bc-chg":""),"Done already"));
  if(s.pri!==t.pri)meta.appendChild(el("span","bc-tag bc-chg","P"+s.pri));
  if(s.who||t.who){var wc=s.who!==(t.who||"");meta.appendChild(el("span","bc-tag"+(wc?" bc-chg":""),"👤 "+(s.who||"Nobody")+(wc&&t.who?" (was "+t.who+")":"")))}
  if(s.note&&!s.sent)meta.appendChild(el("span","bc-tag","Note, waits for me"));
  body.appendChild(meta);
  var pl=el("div","bc-pl");var h=el("b",null,"# ");h.style.color=hex(lc(t.place.split(" - ")[0]));pl.appendChild(h);pl.appendChild(document.createTextNode(t.place));body.appendChild(pl);
  row.appendChild(body);if(!s.sent)row.onclick=function(){s.open=!s.open;render()};top.appendChild(row);
  if(s.sent){top.appendChild(el("span","bc-okd",s.note?"Sent to me":"Sent"))}
  else{var side=el("div","bc-side");var ok=el("button","bc-ok"+(s.note?" nt":(s.ok?" on":"")));if(s.note)ok.textContent="Note";else ok.innerHTML=CHK;ok.setAttribute("aria-label",s.note?"This task goes with your note":(s.ok?"Checked; tap to uncheck":"Check this task as good"));if(s.ok&&!s.note){ok.style.setProperty("background","#16a34a","important");ok.style.setProperty("color","#ffffff","important");ok.style.setProperty("border-color","#16a34a","important");box.style.setProperty("box-shadow","inset 0 0 0 2px #16a34a","important")}ok.onclick=function(){if(!s.note){s.ok=!s.ok;render()}};side.appendChild(ok);if(s.ok&&!s.note){var gl=el("span",null,"Good");gl.style.cssText="font-size:12px;font-weight:700;color:#4ade80";side.appendChild(gl)}
   if(t.due&&pd(t.due)<today()&&s.act!=="done"){var tdy=addD(0),on=s.date===tdy;var bcb=el("button","bc-bc"+(on?" on":""),on?"✓ Today":"Bring current");bcb.setAttribute("aria-label","Move this task's date to today");bcb.onclick=function(){s.date=on?null:tdy;render()};side.appendChild(bcb)}
   top.appendChild(side)}
  box.appendChild(top);
  if(s.open&&!s.sent){var ed=el("div","bc-ed");if(t.why)ed.appendChild(el("div","bc-why",t.why));
   ed.appendChild(el("div","bc-lb","Matrix label"));var ps=el("div","bc-ps");
   (t.opts||[]).forEach(function(o){var on=s.act==="apply"&&s.lab===o;var b=el("button","bc-p"+(on?" on":""),o);if(on){b.style.background=hex(lc(o));b.style.borderColor=hex(lc(o))}b.onclick=function(){s.act="apply";s.lab=o;render()};ps.appendChild(b)});ed.appendChild(ps);
   ed.appendChild(el("div","bc-lb","Date"+(t.rec?" (repeats; the pattern stays)":"")));var dr=el("div","bc-ps");
   var DO=[[null,"Keep"],[addD(0),"Today"],[addD(1),"Tomorrow"],[nextMon(),"Next week"],[first(1),"1st of next month"],[first(2),"1st in 2 months"]];if(t.rec)DO.push(["postpone","Postpone"]);
   DO.forEach(function(o){var on=s.date===o[0];var b=el("button","bc-p"+(on?" on":""),o[1]);if(on)b.style.background="#2f7ce0";b.onclick=function(){s.date=o[0];render()};dr.appendChild(b)});
   var custom=s.date&&s.date!=="postpone"&&DO.every(function(o){return o[0]!==s.date});
   var pk=el("label","bc-pk"+(custom?" on":""));pk.innerHTML=CAL;pk.appendChild(el("span",null,custom?niceDate(s.date):"Pick a date"));
   var di=el("input");di.type="date";di.setAttribute("aria-label","Pick a date");di.value=custom?s.date:"";di.onchange=function(){if(di.value){s.date=di.value;render()}};di.onclick=function(){try{di.showPicker&&di.showPicker()}catch(e){}};pk.appendChild(di);dr.appendChild(pk);ed.appendChild(dr);
   ed.appendChild(el("div","bc-lb","Who"+(t.who?" (now: "+t.who+")":" (now: nobody)")));var wr=el("div","bc-ps");
   ["Me","Kasey",""].forEach(function(w){var on=s.who===w;var b=el("button","bc-p"+(on?" on":""),w||"Nobody");if(on)b.style.background="#2f7ce0";b.onclick=function(){s.who=w;render()};wr.appendChild(b)});ed.appendChild(wr);
   ed.appendChild(el("div","bc-lb","Priority"));var pp=el("div","bc-ps");
   [1,2,3,4].forEach(function(p){var on=s.pri===p;var b=el("button","bc-p"+(on?" on":""),"P"+p);b.style.borderColor=PC[p];if(on)b.style.background=PC[p];else b.style.color=PC[p];b.onclick=function(){s.pri=p;render()};pp.appendChild(b)});ed.appendChild(pp);
   ed.appendChild(el("div","bc-lb","Or"));var ap=el("div","bc-ps");
   [["done","Done already"],["skip","Skip for now"]].forEach(function(a){var on=s.act===a[0];var b=el("button","bc-p"+(on?" on":""),a[1]);if(on)b.style.background="#555";b.onclick=function(){if(on){s.act="apply";if(!s.lab)s.lab=(t.opts||[])[0]}else s.act=a[0];render()};ap.appendChild(b)});ed.appendChild(ap);
   var ni=el("input","bc-in");ni.placeholder="Note to Claude (holds this task for my reply)";ni.value=s.note;ni.onchange=function(){s.note=ni.value.trim();render()};ed.appendChild(ni);
   var lk=el("a","bc-lk","Open in Todoist");lk.href="https://app.todoist.com/app/task/"+t.id;ed.appendChild(lk);box.appendChild(ed)}
  host.appendChild(box)});
 if(left){var gn=el("input","bc-in");gn.placeholder="Note on how I'm judging these (optional)";gn.value=G;gn.oninput=function(){G=gn.value};host.appendChild(gn);
  var lbl=picked||notes?("Send "+picked+" checked"+(notes?" · "+notes+" with notes":"")):(left===N?"Approve all "+left:"Approve the other "+left);
  var go=el("button","bc-go",lbl);go.onclick=sendRest;host.appendChild(go);
  host.appendChild(el("div","bc-note","Tap a task to change it. Bring current moves an overdue task to today. The check only marks a task as good; nothing goes to me until you press the green button. With none checked, it sends all. Unchecked tasks stay here. A task with a note waits for my reply."))}
 else{host.appendChild(el("div","bc-note","All "+N+" sent. If my reply doesn't show your changes, tap Send again."));var ag=el("button","bc-go","Send again");ag.onclick=function(){if(LAST)trySend(LAST,[])};host.appendChild(ag)}
 if(FAIL)host.appendChild(el("div","bc-note","That send didn't go through. Your rows are open again; wait for my reply, then send."))}
function sendRest(){var L=[],idx=[];var any=S.some(function(s){return !s.sent&&(s.ok||s.note)});S.forEach(function(s,i){if(!s.sent&&(!any||s.ok||s.note)){L.push(line(i,!!s.note));idx.push(i);s.sent=true;s.open=false}});if(G)L.push("General: "+G);render();if(L.length)trySend((D.tag||"Batch card")+" — "+L.join(" | "),idx)}
render()}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
setTimeout(start,50);
})();
