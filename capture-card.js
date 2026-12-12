/* Duet capture card v3.4. Draws a Todoist-style task card from JSON in #ccd. Code only: no personal data lives here. */
(function () {
  var TC = {berry_red:"#b8255f",red:"#db4035",orange:"#ff9933",yellow:"#fad000",olive_green:"#afb83b",lime_green:"#7ecc49",green:"#299438",mint_green:"#6accbc",teal:"#158fad",sky_blue:"#14aaf5",light_blue:"#96c3eb",blue:"#4073ff",grape:"#884dff",violet:"#af38eb",lavender:"#eb96eb",magenta:"#e05194",salmon:"#ff8d85",charcoal:"#808080",grey:"#b8b8b8",taupe:"#ccac93"};
  var PC = {1:"#de4c4a",2:"#eb8909",3:"#2f7ce0",4:"#9a9a9a"};
  var OVR = "#2563eb";
  function hex(c){return TC[c]||c||"#808080";}
  function mix(a,b,t){a=hex(a);var p=function(h,i){return parseInt(h.substr(1+i*2,2),16)};var r=[0,1,2].map(function(i){return Math.round(p(a,i)*(1-t)+p(b,i)*t)});return "rgb("+r.join(",")+")";}
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
  function ymd(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
  function rel(v){var t=new Date();t.setHours(0,0,0,0);var x=new Date(t);
    if(v==="Today")return ymd(t);if(v==="Tomorrow"){x.setDate(t.getDate()+1);return ymd(x);}
    if(v==="This weekend"){x.setDate(t.getDate()+((6-t.getDay()+7)%7||7));return ymd(x);}
    if(v==="Next week"){x.setDate(t.getDate()+((8-t.getDay())%7||7));return ymd(x);}
    if(v==="No date")return "";return v;}
  function niceDate(s){if(!s)return "";var p=s.split("-");var d=new Date(p[0],p[1]-1,p[2]);var t=new Date();t.setHours(0,0,0,0);var diff=Math.round((d-t)/864e5);
    if(diff===0)return "Today";if(diff===1)return "Tomorrow";if(diff<0)return d.toLocaleDateString("en-US",{month:"short",day:"numeric"})+" (Overdue)";
    if(diff<7)return d.toLocaleDateString("en-US",{weekday:"long"});return d.toLocaleDateString("en-US",{month:"short",day:"numeric"});}
  function dcol(s){if(!s)return "#9a9a9a";var p=s.split("-");var d=new Date(p[0],p[1]-1,p[2]);var t=new Date();t.setHours(0,0,0,0);var n=Math.round((d-t)/864e5);if(n<0)return "#ff7066";if(n===0)return "#25b84c";if(n===1)return "#ff9a14";if(n<=7)return "#a970ff";return "#9a9a9a";}
  function niceTime(t){if(!t)return "";var h=+t.split(":")[0],m=t.split(":")[1];var ap=h>=12?"PM":"AM";h=h%12||12;return h+":"+m+" "+ap;}
  var CSS = "#cc{font-family:system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',sans-serif;background:#1f1f1f;color:#f2f2f2;border-radius:16px;padding:10px;font-size:15px}"
   +"#cc *{box-sizing:border-box}#cc button{font-family:inherit}"
   +".cc-crumb{all:unset;cursor:pointer;display:flex;align-items:center;gap:8px;padding:6px 8px 10px;color:#cfcfcf;font-size:15px}.cc-crumb b{font-weight:700;font-size:17px}"
   +".cc-box{background:#282828;border-radius:12px;margin-bottom:3px}"
   +".cc-row{all:unset;cursor:pointer;display:flex;align-items:center;gap:14px;width:100%;padding:13px 14px;min-height:50px}"
   +".cc-ico{width:24px;display:flex;justify-content:center;flex:none}.cc-ico svg{width:22px;height:22px}"
   +".cc-title{display:flex;gap:14px;align-items:flex-start;padding:14px}.cc-ck{width:22px;height:22px;border-radius:50%;border:2.5px solid;flex:none;margin-top:3px}"
   +".cc-ti{all:unset;font-size:19px;font-weight:600;color:#fff;width:100%;line-height:1.3;white-space:pre-wrap;word-break:break-word}"
   +".cc-chip{display:inline-block;padding:4px 12px;border-radius:999px;font-size:14px;margin:2px 6px 2px 0}"
   +".cc-bar{display:flex;gap:8px;overflow-x:auto;padding:10px;-webkit-overflow-scrolling:touch;scrollbar-width:none}.cc-bar::-webkit-scrollbar{display:none}"
   +".cc-bb{all:unset;cursor:pointer;white-space:nowrap;background:#3a3a3a;border-radius:10px;padding:9px 13px;font-size:14px;display:flex;gap:7px;align-items:center;color:#eee}"
   +".cc-ed{padding:4px 14px 12px 52px;display:none}.cc-ed.open{display:block}"
   +".cc-ps{display:flex;flex-wrap:wrap;gap:6px}.cc-pl{all:unset;cursor:pointer;font-size:13.5px;padding:6px 12px;border-radius:999px;border:1.5px solid #555;color:#d6d6d6}"
   +".cc-pl.on{color:#fff;font-weight:600}.cc-pl.chg{outline:2px solid "+OVR+";outline-offset:2px}"
   +".cc-in{all:unset;display:block;width:100%;margin-top:8px;padding:8px 10px;border:1px solid #4a4a4a;border-radius:8px;background:#1a1a1a;color:#eee;font-size:14px}"
   +".cc-in[type=date],.cc-in[type=time]{display:inline-block;width:auto;margin-right:6px;color-scheme:dark}"
   +".cc-lb{font-size:12px;color:#9a9a9a;margin:10px 0 5px}"
   +".cc-ft{display:flex;gap:8px;margin-top:10px}.cc-go{all:unset;cursor:pointer;flex:1;text-align:center;padding:13px;border-radius:12px;background:#16a34a;color:#fff;font-weight:600;font-size:16px}"
   +".cc-sb{all:unset;cursor:pointer;padding:13px 16px;border-radius:12px;border:1.5px solid;font-weight:600}"
   +".cc-note{font-size:12px;color:#9a9a9a;padding:8px 4px 0}.cc-done{padding:14px;text-align:center;color:#bbb}"
   +".cc-w{display:flex;gap:0;border-radius:12px;overflow:hidden;background:#282828}.cc-wl{flex:1;padding:14px;min-width:0}.cc-wr{width:240px;background:#232323;border-left:1px solid #333;padding:6px 14px}"
   +".cc-sl{font-size:12px;color:#9a9a9a;padding-top:10px}.cc-sv{all:unset;cursor:pointer;display:block;width:100%;font-size:14px;color:#f0f0f0;padding:4px 0 10px;border-bottom:1px solid #333}.cc-sv.act{color:#fff;box-shadow:inset 3px 0 0 #2f7ce0;padding-left:8px}"
   +".cc-panel{margin-top:14px;border-top:1px solid #3a3a3a;padding-top:10px}.cc-panel .cc-ed{padding:4px 0 0}.cc-ph{font-size:12px;color:#9a9a9a}"
   +".cc-desc{font-size:14px;color:#cfcfcf;white-space:pre-wrap;margin:6px 0 0 36px;cursor:pointer}";
  var I = {
    cal:function(c){return '<svg viewBox="0 0 24 24" fill="none" stroke="'+c+'" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="3"/><circle cx="8" cy="15" r="1.3" fill="'+c+'"/></svg>';},
    rep:'<svg viewBox="0 0 24 24" fill="none" stroke="#cfcfcf" stroke-width="2" style="width:16px;height:16px;vertical-align:-2px;margin-left:6px"><path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5"/></svg>',
    flag:function(c,fill){return '<svg viewBox="0 0 24 24" fill="'+(fill?c:"none")+'" stroke="'+c+'" stroke-width="2"><path d="M5 21V4h12l-2 4 2 4H5"/></svg>';},
    tag:'<svg viewBox="0 0 24 24" fill="none" stroke="#e6e6e6" stroke-width="2"><path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="8" cy="8" r="1.5"/></svg>',
    desc:'<svg viewBox="0 0 24 24" fill="none" stroke="#e6e6e6" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    alarm:'<svg viewBox="0 0 24 24" fill="none" stroke="#e6e6e6" stroke-width="2"><circle cx="12" cy="13" r="7"/><path d="M12 10v3l2 2M4 5l3-2M20 5l-3-2"/></svg>',
    dl:function(c){return '<svg viewBox="0 0 24 24" fill="none" stroke="'+c+'" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="'+c+'"/></svg>';},
    user:'<svg viewBox="0 0 24 24" fill="none" stroke="#e6e6e6" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    pin:'<svg viewBox="0 0 24 24" fill="none" stroke="#e6e6e6" stroke-width="2"><path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
    move:'<svg viewBox="0 0 24 24" fill="none" stroke="#e6e6e6" stroke-width="2"><path d="M5 9h12M4 15h10M10 3 8 21M16 3l-1 8"/><circle cx="18" cy="18" r="3.5"/></svg>'
  };
  function start(){
    var host=document.getElementById("cc"),src=document.getElementById("ccd");
    if(!host||!src||host.dataset.done)return;host.dataset.done="1";
    var D=JSON.parse(src.textContent);
    var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
    var O=JSON.parse(JSON.stringify(D.pick));var S=JSON.parse(JSON.stringify(D.pick));
    S.dateVal=rel(S.due);O.dateVal=S.dateVal;
    var colors=D.colors||{};
    function lc(n){return colors[n]||"charcoal";}
    var openKey=null;
    function pill(label,on,changed,color){var b=el("button","cc-pl"+(on?" on":"")+(on&&changed?" chg":""),label);var c=color||"#2f7ce0";if(on){b.style.background=c;b.style.borderColor=c;}return b;}
    function render(){
      if(host.clientWidth>=620)return renderWide();
      host.innerHTML="";
      var crumb=el("button","cc-crumb");var h=el("b",null,"#");h.style.color=hex(lc(S.place.split(" › ")[0]));crumb.appendChild(h);crumb.appendChild(el("span",null,S.place.replace(" › "," / ")));
      crumb.onclick=function(){toggle("place")};host.appendChild(crumb);host.appendChild(editor("place"));
      var tb=el("div","cc-box cc-title");var ck=el("div","cc-ck");ck.style.borderColor=PC[S.pri];ck.style.background=mix(PC[S.pri],"#000000",0.75).replace("rgb","rgb");tb.appendChild(ck);
      var ti=el("div","cc-ti",S.title);ti.contentEditable="true";ti.oninput=function(){S.title=ti.textContent};tb.appendChild(ti);host.appendChild(tb);
      var unset=[];
      function row(key,iconHtml,content){var box=el("div","cc-box");var r=el("button","cc-row");var ic=el("div","cc-ico");ic.innerHTML=iconHtml;r.appendChild(ic);var c=el("div");c.style.flex="1";if(typeof content==="string")c.textContent=content;else c.appendChild(content);r.appendChild(c);r.onclick=function(){toggle(key)};box.appendChild(r);box.appendChild(editor(key));host.appendChild(box);}
      if(S.desc){var dsp=el("div");dsp.style.whiteSpace="pre-wrap";dsp.style.color="#e6e6e6";dsp.textContent=S.desc;row("desc",I.desc,dsp);}else unset.push(["desc","Description",I.desc]);
      if(S.dateVal){var dd=el("span");dd.innerHTML="";dd.appendChild(document.createTextNode(niceDate(S.dateVal)+(S.time?" "+niceTime(S.time):"")));if(S.rec&&S.rec!=="None"){var rs=el("span");rs.innerHTML=I.rep;dd.appendChild(rs);}dd.style.color=dcol(S.dateVal);row("date",I.cal(dcol(S.dateVal)),dd);}else unset.push(["date","Date",I.cal("#e6e6e6")]);
      if(S.deadline)row("deadline",I.dl(dcol(S.deadline)),niceDate(S.deadline));else unset.push(["deadline","Deadline",I.dl("#e6e6e6")]);
      if(S.who&&S.who!=="No one")row("who",I.user,S.who);else unset.push(["who","Assignee",I.user]);
      row("pri",I.flag(PC[S.pri],S.pri<4),"Priority "+S.pri);
      var lw=el("div");S.labels.forEach(function(n){var ch=el("span","cc-chip",n);ch.style.background=mix(lc(n),"#1f1f1f",0.45);ch.style.color=mix(lc(n),"#ffffff",0.55);lw.appendChild(ch);});
      var cap=el("span","cc-chip","Captured");cap.style.background=mix(lc("Captured"),"#1f1f1f",0.45);cap.style.color=mix(lc("Captured"),"#ffffff",0.55);lw.appendChild(cap);row("labels",I.tag,lw);
      if(S.reminder)row("reminder",I.alarm,S.reminder);else unset.push(["reminder","Reminders",I.alarm]);
      if(S.location)row("location",I.pin,S.location);else unset.push(["location","Locations",I.pin]);
      var bb=el("div","cc-box");var bar=el("div","cc-bar");unset.forEach(function(u){var b=el("button","cc-bb");b.innerHTML=u[2].replace("<svg","<svg style=\"width:18px;height:18px\"");b.appendChild(document.createTextNode(u[1]));b.onclick=function(){toggle(u[0])};bar.appendChild(b);});bb.appendChild(bar);
      unset.forEach(function(u){if(u[0]!=="place")bb.appendChild(editor(u[0]));});host.appendChild(bb);
      var note=el("div","cc-note","Tap any line to change it. A blue ring means you changed my pick.");host.appendChild(note);
      foot();
    }

    function dateText(){if(!S.dateVal)return "No date";return niceDate(S.dateVal)+(S.time?" "+niceTime(S.time):"");}
    function renderWide(){
      host.innerHTML="";
      var crumb=el("button","cc-crumb");var h=el("b",null,"#");h.style.color=hex(lc(S.place.split(" › ")[0]));crumb.appendChild(h);crumb.appendChild(el("span",null,S.place.replace(" › "," / ")));crumb.onclick=function(){toggle("place")};host.appendChild(crumb);
      var w=el("div","cc-w");var L=el("div","cc-wl");var R=el("div","cc-wr");w.appendChild(L);w.appendChild(R);host.appendChild(w);
      var tt=el("div","cc-title");tt.style.padding="0";var ck=el("div","cc-ck");ck.style.borderColor=PC[S.pri];ck.style.background=mix(PC[S.pri],"#000000",0.75);tt.appendChild(ck);var ti=el("div","cc-ti",S.title);ti.contentEditable="true";ti.oninput=function(){S.title=ti.textContent};tt.appendChild(ti);L.appendChild(tt);
      var ds=el("div","cc-desc",S.desc||"+ Description");ds.onclick=function(){toggle("desc")};L.appendChild(ds);
      var pn=el("div","cc-panel");if(openKey){pn.appendChild(editor(openKey));}else{pn.appendChild(el("div","cc-ph","Tap a field on the right to change it. Its choices show here."));}L.appendChild(pn);
      function side(k,label,content){R.appendChild(el("div","cc-sl",label));var v=el("button","cc-sv"+(openKey===k?" act":""));if(typeof content==="string")v.textContent=content;else v.appendChild(content);v.onclick=function(){toggle(k)};R.appendChild(v);}
      var pv=el("span");var ph=el("b",null,"# ");ph.style.color=hex(lc(S.place.split(" › ")[0]));pv.appendChild(ph);pv.appendChild(document.createTextNode(S.place.replace(" › "," / ")));side("place","Project",pv);
      side("who","Assignee",S.who||"No one");
      var dv=el("span");var di=el("span");dv.style.color=dcol(S.dateVal);di.innerHTML=I.cal(dcol(S.dateVal)).replace("<svg","<svg style=\"width:15px;height:15px;vertical-align:-2px;margin-right:6px\"");dv.appendChild(di);dv.appendChild(document.createTextNode(dateText()));if(S.rec&&S.rec!=="None"){var rs=el("span");rs.innerHTML=I.rep;dv.appendChild(rs);}side("date","Date",dv);
      side("deadline","Deadline",S.deadline?niceDate(S.deadline):"None");
      var fv=el("span");var fi=el("span");fi.innerHTML=I.flag(PC[S.pri],S.pri<4).replace("<svg","<svg style=\"width:15px;height:15px;vertical-align:-2px;margin-right:6px\"");fv.appendChild(fi);fv.appendChild(document.createTextNode("P"+S.pri));side("pri","Priority",fv);
      var lw=el("div");S.labels.concat(["Captured"]).forEach(function(n){var ch=el("span","cc-chip",n);ch.style.background=mix(lc(n),"#1f1f1f",0.45);ch.style.color=mix(lc(n),"#ffffff",0.55);lw.appendChild(ch);});side("labels","Labels",lw);
      side("reminder","Reminders",S.reminder||"None");side("location","Location",S.location||"None");
      foot();
      host.appendChild(el("div","cc-note","A blue ring means you changed my pick."));
    }
    function changedList(){var NM={pri:"priority",dateVal:"date",time:"time",rec:"repeat",deadline:"deadline",place:"project",labels:"labels",who:"assignee",reminder:"reminder",location:"location",desc:"description",title:"title"};return Object.keys(O).filter(function(k){return NM[k]&&JSON.stringify(O[k])!==JSON.stringify(S[k])}).map(function(k){return NM[k]});}
    function foot(){var ch=changedList();if(D.oneTap&&!ch.length){host.appendChild(el("div","cc-note","Looks right? Tap File it, Inbox or Drop just below this card."));return;}
      var ft=el("div","cc-ft");var go=el("button","cc-go",D.oneTap?"File with my changes":"File it");go.onclick=function(){send("File it")};ft.appendChild(go);
      var ib=el("button","cc-sb","Inbox");ib.style.borderColor="#4f46e5";ib.style.color="#a5a0ff";ib.onclick=function(){send("Inbox")};ft.appendChild(ib);
      if(!D.oneTap){var dr=el("button","cc-sb","Drop");dr.style.borderColor="#de4c4a";dr.style.color="#ff8a88";dr.onclick=function(){send("Drop")};ft.appendChild(dr);}
      host.appendChild(ft);if(D.oneTap)host.appendChild(el("div","cc-note","You changed: "+ch.join(", ")+". These buttons send your version. The buttons below the card would send my original."));}
    function toggle(k){openKey=openKey===k?null:k;render();}
    function set(k,v){S[k]=v;if(k!=="labels"&&k!=="desc"&&k!=="location")openKey=null;render();}
    function editor(k){
      var ed=el("div","cc-ed"+(openKey===k?" open":""));if(openKey!==k)return ed;
      var ps=el("div","cc-ps");ed.appendChild(ps);
      var A=D.alt||{};
      if(k==="pri"){[1,2,3,4].forEach(function(p){var b=pill("P"+p,S.pri===p,O.pri!==p,PC[p]);b.style.borderColor=PC[p];if(S.pri!==p)b.style.color=PC[p];b.onclick=function(){set("pri",p)};ps.appendChild(b);});}
      if(k==="date"){["Today","Tomorrow","This weekend","Next week","No date"].forEach(function(v){var on=S.dateVal===rel(v);var b=pill(v,on,O.dateVal!==S.dateVal);b.onclick=function(){S.due=v;S.dateVal=rel(v);openKey=null;render()};ps.appendChild(b);});
        var di=el("input","cc-in");di.type="date";di.value=S.dateVal||"";di.onchange=function(){S.dateVal=di.value;S.due=di.value;render()};ed.appendChild(di);
        var tm=el("input","cc-in");tm.type="time";tm.value=S.time||"";tm.onchange=function(){S.time=tm.value;render()};ed.appendChild(tm);
        ed.appendChild(el("div","cc-lb","Repeat"));var rp=el("div","cc-ps");["None","Every day","Every weekday","Every week","Every month","Every year"].forEach(function(v){var cur=S.rec||"None";var b=pill(v,cur===v,(O.rec||"None")!==cur);b.onclick=function(){set("rec",v)};rp.appendChild(b);});ed.appendChild(rp);
        var rc=el("input","cc-in");rc.placeholder="Or type it, like every 2 weeks on Saturday";rc.onchange=function(){if(rc.value.trim())set("rec",rc.value.trim())};ed.appendChild(rc);}
      if(k==="deadline"){var dl=el("input","cc-in");dl.type="date";dl.value=S.deadline||"";dl.onchange=function(){set("deadline",dl.value)};ed.appendChild(dl);var cl=pill("No deadline",!S.deadline,!!O.deadline!==!!S.deadline);cl.onclick=function(){set("deadline","")};ps.appendChild(cl);}
      if(k==="place"){var opts=[O.place].concat(A.place||[]);if(opts.indexOf(S.place)<0)opts.push(S.place);opts.forEach(function(v){var c=hex(lc(v.split(" › ")[0]));var b=pill(v.replace(/^(Family|Finances) - /,""),S.place===v,O.place!==S.place,c);b.onclick=function(){set("place",v)};ps.appendChild(b);});
        var pi=el("input","cc-in");pi.placeholder="Other project or section (I'll match it)";pi.onchange=function(){if(pi.value.trim())set("place",pi.value.trim())};ed.appendChild(pi);}
      if(k==="labels"){var all=O.labels.concat(A.labels||[]);S.labels.forEach(function(n){if(all.indexOf(n)<0)all.push(n)});all.forEach(function(n){var on=S.labels.indexOf(n)>-1;var b=pill(n,on,on!==(O.labels.indexOf(n)>-1),hex(lc(n)));b.onclick=function(){var i=S.labels.indexOf(n);if(i>-1)S.labels.splice(i,1);else S.labels.push(n);render()};ps.appendChild(b);});
        var li=el("input","cc-in");li.placeholder="Other label (I'll match it)";li.onchange=function(){var v=li.value.trim();if(v&&S.labels.indexOf(v)<0){S.labels.push(v);render()}};ed.appendChild(li);}
      if(k==="who"){["No one","Me"].concat(A.who||[]).forEach(function(v){var b=pill(v,(S.who||"No one")===v,(O.who||"No one")!==(S.who||"No one"));b.onclick=function(){set("who",v)};ps.appendChild(b);});}
      if(k==="desc"){var ta=el("textarea","cc-in");ta.rows=3;ta.value=S.desc||"";ta.onchange=function(){set("desc",ta.value)};ed.appendChild(ta);}
      if(k==="reminder"){["None","At time of task","10 minutes before","30 minutes before","1 hour before"].forEach(function(v){var b=pill(v,(S.reminder||"None")===v,(O.reminder||"None")!==(S.reminder||"None"));b.onclick=function(){set("reminder",v==="None"?"":v)};ps.appendChild(b);});}
      if(k==="location"){var lo=el("input","cc-in");lo.placeholder="Place name or address";lo.value=S.location||"";lo.onchange=function(){set("location",lo.value.trim())};ed.appendChild(lo);}
      return ed;
    }
    function send(a){
      var parts=[a,"title: "+S.title,"P"+S.pri,"date: "+(S.dateVal||"none")+(S.time?" "+S.time:"")+(S.rec&&S.rec!=="None"?" repeat: "+S.rec:""),"deadline: "+(S.deadline||"none"),"place: "+S.place,"labels: "+S.labels.concat(["Captured"]).join(", "),"assignee: "+(S.who||"No one"),"reminder: "+(S.reminder||"none"),"location: "+(S.location||"none"),"description: "+(S.desc||"").replace(/\n/g," / ")];
      var changed=changedList();
      host.innerHTML="";host.appendChild(el("div","cc-done",a+" sent"+(changed.length?" with your changes to "+changed.join(", "):" as proposed")+"."));
      if(typeof sendPrompt==="function")sendPrompt((D.tag||"Capture card")+" — "+parts.join(" · "));
    }
    host._r=render;render();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
  setTimeout(start,50);
  var lastW=0;window.addEventListener("resize",function(){var h=document.getElementById("cc");if(h&&h.dataset.done&&h._r&&Math.abs(h.clientWidth-lastW)>40){lastW=h.clientWidth;h._r();}});
})();
