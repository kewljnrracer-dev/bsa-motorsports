const KEY = "stockCarLeagueStarter_v1";
const initial = {
  leagueName:"BSA MOTORSPORTS", season:2026,
  drivers:[
    {id:1,name:"Alex Turner",number:"247",team:"Turner Motorsport",formula:"National Bangers",town:"Belfast"},
    {id:2,name:"Jamie Wilson",number:"18",team:"JW Racing",formula:"ProStocks",town:"Derry"},
    {id:3,name:"Morgan Reid",number:"63",team:"Reid Racing",formula:"Stockrods",town:"Antrim"},
    {id:4,name:"Sam Campbell",number:"105",team:"Campbell Autosport",formula:"Saloon Stockcars",town:"Lisburn"}
  ],
  events:[
    {id:1,name:"Season Opener",date:"2026-04-18",venue:"The Raceway"},
    {id:2,name:"Spring Trophy",date:"2026-05-09",venue:"The Raceway"}
  ],
  results:[
    {id:1,event:1,driver:1,position:1},{id:2,event:1,driver:2,position:2},{id:3,event:1,driver:3,position:3},
    {id:4,event:2,driver:2,position:1},{id:5,event:2,driver:1,position:2},{id:6,event:2,driver:4,position:3}
  ],
  photos:[],
  rivalries:[],
  news:[]
};
let data;
try { data = JSON.parse(localStorage.getItem(KEY)) || structuredClone(initial); } catch { data = structuredClone(initial); }
data.rivalries ||= []; data.news ||= []; data.photos ||= [];
const pointsFor = p => p===1?25:p===2?22:p===3?20:p===4?18:p===5?16:Math.max(0,15-(p-6));
const save = () => localStorage.setItem(KEY,JSON.stringify(data));
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const driver = id => data.drivers.find(d=>d.id===Number(id));
const event = id => data.events.find(e=>e.id===Number(id));
function standings(){
  return data.drivers.map(d=>{
    const rs=data.results.filter(r=>r.driver===d.id);
    return {...d,starts:rs.length,wins:rs.filter(r=>r.position===1).length,points:rs.reduce((s,r)=>s+pointsFor(Number(r.position)),0)};
  }).sort((a,b)=>b.points-a.points||b.wins-a.wins||a.name.localeCompare(b.name));
}
function show(view){
  document.querySelectorAll(".page-section").forEach(s=>s.classList.add("hidden"));
  $("#view-"+view).classList.remove("hidden");
  document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
  $("#main-nav").classList.remove("open");
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>show(b.dataset.view)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>show(b.dataset.go)));
$("#menu-toggle").addEventListener("click",()=>$("#main-nav").classList.toggle("open"));
function render(){
  $("#league-name").textContent=data.leagueName.toUpperCase();
  $("#footer-name").textContent=data.leagueName.toUpperCase();
  $("#season-label").textContent=data.season+" SEASON";
  $("#stat-drivers").textContent=data.drivers.length;
  $("#stat-races").textContent=data.events.length;
  const table=standings();
  $("#stat-leader").textContent=table[0]?.name.split(" ")[0]||"—";
  $("#home-top-three").innerHTML=table.slice(0,3).map((d,i)=>`<div class="podium-row"><span class="rank">0${i+1}</span><div><b>${esc(d.name)}</b><small>CAR #${esc(d.number)} · ${esc(d.team||"Independent")}</small></div><strong>${d.points} PTS</strong></div>`).join("")||'<div class="empty">Add drivers and results to see the championship.</div>';
  const q=($("#driver-search")?.value||"").toLowerCase();
  const chosenFormula=$("#formula-filter")?.value||"";
  const filtered=data.drivers.filter(d=>(!chosenFormula||d.formula===chosenFormula)&&(d.name+" "+d.number+" "+d.team).toLowerCase().includes(q));
  $("#driver-count").textContent=filtered.length+" DRIVERS";
  $("#drivers-grid").innerHTML=filtered.map(d=>{const s=table.find(x=>x.id===d.id);return `<article class="driver-card"><div class="driver-points"><b>${s?.points||0}</b><small>POINTS</small></div><div class="driver-number">#${esc(d.number)}</div><h3>${esc(d.name)}</h3><p>${esc(d.team||"Independent driver")}</p><p>${esc(d.town||"")}</p><span class="formula-tag">${esc(d.formula||"Formula not set")}</span></article>`}).join("")||'<div class="empty">No drivers found. Add drivers in Admin.</div>';
  $("#standings-body").innerHTML=table.map((d,i)=>`<tr><td>${String(i+1).padStart(2,"0")}</td><td><b>${esc(d.name)}</b></td><td>${esc(d.formula||"—")}</td><td>#${esc(d.number)}</td><td>${d.starts}</td><td>${d.wins}</td><td><b>${d.points}</b></td></tr>`).join("")||'<tr><td colspan="6">No drivers yet.</td></tr>';
  $("#results-list").innerHTML=[...data.results].reverse().map(r=>`<div class="data-row"><div><b>${esc(driver(r.driver)?.name||"Unknown driver")}</b><br><small>${esc(event(r.event)?.name||"Race meeting")} · ${esc(event(r.event)?.venue||"")}</small></div><small>${event(r.event)?.date||""}</small><strong>P${r.position} · ${pointsFor(Number(r.position))} PTS</strong></div>`).join("")||'<div class="empty">No results entered yet.</div>';
  $("#calendar-list").innerHTML=[...data.events].sort((a,b)=>a.date.localeCompare(b.date)).map(e=>{const dt=e.date?new Date(e.date+"T12:00:00"):null;return `<div class="calendar-item"><div class="calendar-date"><b>${dt?dt.getDate():"—"}</b><small>${dt?dt.toLocaleString("en-GB",{month:"short"}).toUpperCase():"DATE"}</small></div><div><h3>${esc(e.name)}</h3><p>${esc(e.venue)} · ${dt?dt.getFullYear():""}</p></div><span class="calendar-status">RACE MEETING</span></div>`}).join("")||'<div class="empty">No race meetings scheduled yet.</div>';
  $("#gallery-grid").innerHTML=data.photos.map(p=>`<div class="gallery-item"><img src="${p.src}" alt="${esc(p.caption)}"><p>${esc(p.caption||"Race day")}</p></div>`).join("")||'<div class="empty">Your race photos will appear here. Add one in Admin.</div>';
  $("#rivalries-list").innerHTML=data.rivalries.map(r=>`<div class="data-row"><div><b>${esc(r.title)}</b><br><small>${esc(driver(r.driverOne)?.name||"Driver")} vs ${esc(driver(r.driverTwo)?.name||"Driver")}</small><p>${esc(r.story||"")}</p></div></div>`).join("")||'<div class="empty">Rivalry stories will appear here.</div>';
  $("#news-list").innerHTML=[...data.news].reverse().map(n=>`<div class="data-row"><div><b>${esc(n.title)}</b><p>${esc(n.body)}</p><small>${esc(n.date||"")}</small></div></div>`).join("")||'<div class="empty">League news will appear here.</div>';
  const driverOptions=data.drivers.map(d=>`<option value="${d.id}">#${esc(d.number)} ${esc(d.name)}</option>`).join("");
  $("#rivalry-driver-one").innerHTML=driverOptions;
  $("#rivalry-driver-two").innerHTML=driverOptions;
  $("#result-event").innerHTML=data.events.map(e=>`<option value="${e.id}">${esc(e.name)}</option>`).join("");
  $("#result-driver").innerHTML=data.drivers.map(d=>`<option value="${d.id}">#${esc(d.number)} ${esc(d.name)}</option>`).join("");
}
$("#driver-search").addEventListener("input",render);
$("#formula-filter").addEventListener("change",render);
document.querySelectorAll("[data-formula-nav],[data-formula-card]").forEach(b=>b.addEventListener("click",()=>{
  const formula=b.dataset.formulaNav||b.dataset.formulaCard;
  $("#formula-filter").value=formula;
  show("drivers");
  render();
}));
$("#formula-filter").addEventListener("change",render);
$("#driver-form").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target);data.drivers.push({id:Date.now(),name:f.get("name"),number:f.get("number"),team:f.get("team"),formula:f.get("formula"),town:f.get("town")});save();e.target.reset();render();alert("Driver added.");});
$("#event-form").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target);data.events.push({id:Date.now(),name:f.get("name"),date:f.get("date"),venue:f.get("venue")});save();e.target.reset();render();alert("Race meeting added.");});
$("#result-form").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target);data.results.push({id:Date.now(),event:Number(f.get("event")),driver:Number(f.get("driver")),position:Number(f.get("position"))});save();e.target.reset();render();alert("Result saved and points recalculated.");});
$("#gallery-form").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target),file=f.get("photo");if(!file||!file.size)return;const reader=new FileReader();reader.onload=()=>{data.photos.push({id:Date.now(),caption:f.get("caption"),src:reader.result});try{save();render();e.target.reset();alert("Photo added.");}catch{data.photos.pop();alert("That image is too large for browser storage. Try a smaller image.");}};reader.readAsDataURL(file);});
$("#save-settings").addEventListener("click",()=>{data.leagueName=$("#setting-name").value.trim()||"BSA MOTORSPORTS";data.season=Number($("#setting-season").value)||2026;save();render();alert("League settings saved.");});
$("#reset-demo").addEventListener("click",()=>{if(confirm("Reset all local demo data?")){data=structuredClone(initial);save();render();}});

$("#rivalry-form").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target);if(f.get("driverOne")===f.get("driverTwo")){alert("Choose two different drivers for a rivalry.");return;}data.rivalries.push({id:Date.now(),title:f.get("title"),driverOne:Number(f.get("driverOne")),driverTwo:Number(f.get("driverTwo")),story:f.get("story")});save();e.target.reset();render();alert("Rivalry published.");});
$("#news-form").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target);data.news.push({id:Date.now(),title:f.get("title"),body:f.get("body"),date:new Date().toLocaleDateString("en-GB")});save();e.target.reset();render();alert("News update published.");});
document.querySelectorAll("[data-admin-tab]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".admin-panel").forEach(p=>p.classList.add("hidden"));$("#"+b.dataset.adminTab).classList.remove("hidden");$("#"+b.dataset.adminTab).scrollIntoView({behavior:"smooth",block:"start"});}));
document.querySelectorAll("[data-admin-close]").forEach(b=>b.addEventListener("click",()=>b.closest(".admin-panel").classList.add("hidden")));

render();