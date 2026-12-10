
const SUPABASE_URL = "https://mssqhqaahrcszafupllb.supabase.co";
const SUPABASE_KEY = "sb_publishable_g3Dp_Bfg2qzo3FoD9m8kDw_WKLYqMfM";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const FORMULAS = [
  "National Bangers",
  "ProStocks",
  "Stockrods",
  "Saloon Stockcars"
];

let data = {
  drivers: [],
  events: [],
  results: [],
  rivalries: [],
  photos: [],
  news: [],
  honours: []
};

let currentFormula = "";

const $ = (id) => document.getElementById(id);

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function pointsFor(position, raceType = "Final") {
  const heatPoints = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
  const finalPoints = [20, 18, 16, 14, 12, 10, 8, 6, 4, 2];

  const pointsTable = raceType === "Heat" ? heatPoints : finalPoints;
  return pointsTable[position - 1] || 0;
}

function driver(id) {
  return data.drivers.find(d => d.id === id);
}

function meeting(id) {
  return data.events.find(e => e.id === id);
}

function show(view) {
  document.querySelectorAll("[id^='view-']").forEach(section => {
    section.classList.toggle("hidden", section.id !== `view-${view}`);
  });

  document.querySelectorAll(".nav-link").forEach(button => {
    button.classList.toggle("active", button.dataset.view === view);
  });

  $("main-nav")?.classList.remove("open");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function message(text, isError = false) {
  const target = $("login-message");
  if (target) {
    target.textContent = text;
    target.style.color = isError ? "#ff6b6b" : "";
  }
}

async function loadData() {
  const tables = [
    ["drivers", "drivers"],
    ["events", "race_meetings"],
    ["results", "results"],
    ["rivalries", "rivalries"],
    ["photos", "photos"],
    ["news", "news"],
    ["honours", "championship_honours"]
  ];

  for (const [key, table] of tables) {
    let query = db.from(table).select("*");

    if (table === "news") {
      query = query.eq("published", true);
    }
    if (table === "championship_honours") {
      query = query.order("season", { ascending: false });
    }

    if (table === "race_meetings") {
      query = query.order("meeting_date", { ascending: true });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    const { data: rows, error } = await query;

    if (error) {
      console.error(`Could not load ${table}:`, error.message);
      throw new Error(`Could not load ${table}. ${error.message}`);
    }

    if (key === "drivers") {
      data.drivers = rows.map(row => ({
        id: row.id,
        name: row.name,
        number: row.car_number,
        team: row.team,
        formula: row.formula,
        town: row.hometown,
        photo: row.photo_url,
        carPhoto: row.car_image_url
      }));
    } else if (key === "events") {
      data.events = rows.map(row => ({
        id: row.id,
        name: row.title,
        date: row.meeting_date,
        venue: row.venue,
        formula: row.formula,
        time: row.start_time,
        description: row.description
      }));
} else if (key === "results") {
  data.results = rows.map(row => ({
    id: row.id,
    event: row.meeting_id,
    driver: row.driver_id,
    position: row.finishing_position,
    points: row.points,
    raceType: row.race_type || "Final"
  }));
} else if (key === "rivalries") {
      data.rivalries = rows.map(row => ({
        id: row.id,
        title: row.title,
        driverOne: row.driver_one,
        driverTwo: row.driver_two,
        story: row.description
      }));
    } else if (key === "photos") {
      data.photos = rows.map(row => ({
        id: row.id,
        src: row.image_url,
        caption: row.caption,
        title: row.title
      }));
    } else if (key === "news") {
      data.news = rows.map(row => ({
        id: row.id,
        title: row.title,
        body: row.content,
        date: row.created_at
      }));
    } else if (key === "honours") {
      data.honours = rows.map(row => ({id:row.id,formula:row.formula,year:row.season,name:row.champion_name,achievement:row.achievement,image:row.image_url}));
    }
  }

  render();
}

function standings() {
  const totals = {};

  data.drivers.forEach(d => {
    totals[d.id] = {
      driver: d,
      starts: 0,
      wins: 0,
      points: 0
    };
  });

  data.results.forEach(result => {
    const row = totals[result.driver];
    if (!row) return;

    row.starts++;
    if (Number(result.position) === 1) row.wins++;
    row.points += Number(result.points) || pointsFor(Number(result.position), result.raceType);
  });

  return Object.values(totals).sort((a, b) =>
    b.points - a.points || b.wins - a.wins || a.driver.name.localeCompare(b.driver.name)
  );
}

function renderDrivers() {
  const filter = $("formula-filter")?.value || currentFormula;
  const search = ($("driver-search")?.value || "").toLowerCase();

  const drivers = data.drivers.filter(d => {
    const matchesFormula = !filter || d.formula === filter;
    const matchesSearch =
      d.name.toLowerCase().includes(search) ||
      String(d.number || "").toLowerCase().includes(search);

    return matchesFormula && matchesSearch;
  });

  $("driver-count").textContent = `${drivers.length} DRIVER${drivers.length === 1 ? "" : "S"}`;

  $("drivers-grid").innerHTML = drivers.length
    ? drivers.map(d => `
      <article class="driver-card">
        ${d.photo ? `<img class="driver-portrait" src="${esc(d.photo)}" alt="${esc(d.name)} portrait">` : ""}
        <div class="driver-card-body">
          <span class="eyebrow">${esc(d.formula)}</span>
          <h3>${esc(d.name)}</h3>
          <p class="driver-number">#${esc(d.number)}</p>
          <p>${esc(d.team || "")}</p>
          <small>${esc(d.town || "")}</small>
          ${d.carPhoto ? `<div class="driver-car-wrap"><span class="eyebrow">RACE CAR</span><img class="driver-car-photo" src="${esc(d.carPhoto)}" alt="${esc(d.name)}'s race car"></div>` : ""}
        </div>
      </article>
    `).join("")
    : `<p class="muted">No drivers have been added yet.</p>`;
}

function renderStandings() {
  const rows = standings();

  if ($("standings-body")) $("standings-body").innerHTML = rows.map((row, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${esc(row.driver.name)}</td>
      <td>${esc(row.driver.formula)}</td>
      <td>${esc(row.driver.number)}</td>
      <td>${row.starts}</td>
      <td>${row.wins}</td>
      <td><b>${row.points}</b></td>
    </tr>
  `).join("");

  $("home-top-three").innerHTML = rows.slice(0, 3).map((row, index) => `
    <div class="podium-row">
      <b>${index + 1}</b>
      <span>${esc(row.driver.name)}</span>
      <small>${esc(row.driver.formula)}</small>
      <strong>${row.points} PTS</strong>
    </div>
  `).join("") || `<p class="muted">Championship standings will appear here.</p>`;

  $("stat-leader").textContent = rows[0]?.driver.name || "—";
}

function renderResults() {
  const sorted = [...data.results].sort((a, b) =>
    String(b.event).localeCompare(String(a.event)) ||
    Number(a.position) - Number(b.position)
  );

  $("results-list").innerHTML = sorted.map(r => {
    const d = driver(r.driver);
    const e = meeting(r.event);
    if (!d || !e) return "";

    return `
      <article class="data-item">
        <div>
          <span class="eyebrow">${esc(e.name)} · ${esc(e.date)}</span>
          <h3>${esc(d.name)}</h3>
          <small>${esc(d.formula)} · Car ${esc(d.number)} · ${esc(r.raceType)}</small>
        </div>
        <strong>P${Number(r.position)} · ${Number(r.points) || pointsFor(Number(r.position), r.raceType)} PTS</strong>
      </article>
    `;
  }).join("") || `<p class="muted">Race results will appear here.</p>`;
}

function renderCalendar() {
  const selectedFormula = $("fixture-formula-filter")?.value || "";
  const events = [...data.events]
    .filter(event => !selectedFormula || event.formula === selectedFormula)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));

  const dateLabel = value => {
    if (!value) return "TBC";
    const date = new Date(`${value}T12:00:00`);
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-GB");
  };

  $("calendar-list").innerHTML = events.length ? `
    <table class="fixtures-table">
      <thead><tr><th>Date / Start Time</th><th>Information</th></tr></thead>
      <tbody>${events.map(event => `
        <tr>
          <td class="fixture-date-cell"><b>${esc(dateLabel(event.date))}</b><span>${esc(event.time || "Time TBC")}</span></td>
          <td class="fixture-info-cell">
            <span class="fixture-formula">${esc(event.formula || "All formulas")}</span>
            <strong>${esc(event.name)}</strong>
            ${event.description ? `<span>${esc(event.description)}</span>` : ""}
            ${event.venue ? `<small>${esc(event.venue)}</small>` : ""}
          </td>
        </tr>`).join("")}</tbody>
    </table>` : `<p class="empty">No fixtures have been added${selectedFormula ? ` for ${esc(selectedFormula)}` : ""} yet.</p>`;
}

function renderRivalries() {
  $("rivalries-list").innerHTML = data.rivalries.map(r => {
    const one = driver(r.driverOne);
    const two = driver(r.driverTwo);

    return `
      <article class="data-item">
        <h3>${esc(r.title)}</h3>
        <p>${esc(one?.name || "Driver")} vs ${esc(two?.name || "Driver")}</p>
        <small>${esc(r.story || "")}</small>
      </article>
    `;
  }).join("") || `<p class="muted">Rivalries will appear here.</p>`;
}

function renderNews() {
  $("news-list").innerHTML = data.news.map(n => `
    <article class="data-item">
      <h3>${esc(n.title)}</h3>
      <p>${esc(n.body)}</p>
    </article>
  `).join("") || `<p class="muted">League news will appear here.</p>`;
}

const BSA_CONTENT_KEY = "bsa-extra-content-v1";
function readExtra() {
  try { return JSON.parse(localStorage.getItem(BSA_CONTENT_KEY) || "{}"); }
  catch { return {}; }
}
function saveExtra(extra) { localStorage.setItem(BSA_CONTENT_KEY, JSON.stringify(extra)); }
function renderGallery() {
  const extra = readExtra();
  const photoMeetings = extra.photoMeetings || {};
  const byMeeting = new Map();
  data.events.forEach(e => byMeeting.set(String(e.id), []));
  const general = [];
  data.photos.forEach(photo => {
    const eventId = photoMeetings[photo.src];
    if (eventId && byMeeting.has(String(eventId))) byMeeting.get(String(eventId)).push(photo);
    else general.push(photo);
  });
  const meetingSections = data.events.map(e => {
    const photos = byMeeting.get(String(e.id)) || [];
    if (!photos.length) return "";
    return `<section class="meeting-gallery"><div class="meeting-gallery-heading"><div><span class="eyebrow">${esc(e.date)} · ${esc(e.venue)}</span><h3>${esc(e.name)}</h3></div><span class="muted">${photos.length} PHOTOS · SWIPE TO BROWSE</span></div><div class="gallery-strip">${photos.map((p,i)=>`<button class="gallery-slide" type="button" data-gallery-image="${esc(p.src)}" aria-label="Open photo ${i+1}"><img src="${esc(p.src)}" alt="${esc(p.caption || p.title || e.name)}"><span>${esc(p.caption || "")}</span></button>`).join("")}</div></section>`;
  }).join("");
  $("gallery-meetings").innerHTML = meetingSections || "";
  $("gallery-grid").innerHTML = general.map(p => `<article class="gallery-item"><button class="gallery-open" type="button" data-gallery-image="${esc(p.src)}"><img src="${esc(p.src)}" alt="${esc(p.caption || p.title || "BSA race photo")}"></button><p>${esc(p.caption || p.title || "")}</p></article>`).join("");
  const adminList = $("gallery-admin-list");
  if (adminList) {
    const groups = new Map();
    data.photos.forEach(photo => {
      const meetingId = photoMeetings[photo.src];
      const key = meetingId && byMeeting.has(String(meetingId)) ? String(meetingId) : "general";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(photo);
    });
    adminList.innerHTML = Array.from(groups.entries()).map(([key, photos]) => {
      const title = key === "general" ? "General gallery" : (meeting(key)?.name || "Race meeting gallery");
      return `<section class="gallery-admin-group"><div class="gallery-admin-group-heading"><b>${esc(title)}</b><button type="button" class="button button-outline" data-delete-gallery="${esc(key)}">REMOVE ENTIRE GALLERY (${photos.length})</button></div>${photos.map(photo => `<div class="gallery-admin-row"><img src="${esc(photo.src)}" alt=""><span>${esc(photo.caption || photo.title || "Untitled photo")}</span><button type="button" class="button button-outline" data-delete-photo="${esc(photo.id)}">REMOVE PHOTO</button></div>`).join("")}</section>`;
    }).join("") || `<p class="muted">No gallery photos uploaded yet.</p>`;
  }
  document.querySelectorAll("[data-gallery-image]").forEach(button => button.addEventListener("click", () => openPhoto(button.dataset.galleryImage)));
  document.querySelectorAll("[data-delete-photo]").forEach(button => button.addEventListener("click", () => deleteGalleryPhoto(button.dataset.deletePhoto)));
  document.querySelectorAll("[data-delete-gallery]").forEach(button => button.addEventListener("click", () => deleteGalleryGroup(button.dataset.deleteGallery)));
}
async function uploadPublicImage(file, prefix) {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const path = `${prefix}/${Date.now()}-${Math.random().toString(36).slice(2)}-${safeName}`;
  const { error } = await db.storage.from("bsa-photos").upload(path, file);
  if (error) throw error;
  return db.storage.from("bsa-photos").getPublicUrl(path).data.publicUrl;
}

async function deleteGalleryGroup(groupId) {
  const extra = readExtra(); const photoMeetings = extra.photoMeetings || {};
  const photos = data.photos.filter(photo => {
    const meetingId = photoMeetings[photo.src];
    const key = meetingId && data.events.some(event => String(event.id) === String(meetingId)) ? String(meetingId) : "general";
    return key === String(groupId);
  });
  if (!photos.length || !confirm(`Remove this entire gallery and all ${photos.length} photo${photos.length === 1 ? "" : "s"}? This cannot be undone.`)) return;
  try {
    const { error } = await db.from("photos").delete().in("id", photos.map(photo => photo.id));
    if (error) throw error;
    const marker = "/storage/v1/object/public/bsa-photos/";
    const paths = photos.map(photo => {
      try { const url = new URL(photo.src); return url.pathname.includes(marker) ? decodeURIComponent(url.pathname.split(marker)[1]) : null; }
      catch { return null; }
    }).filter(Boolean);
    if (paths.length) {
      const { error: storageError } = await db.storage.from("bsa-photos").remove(paths);
      if (storageError) console.warn("Gallery records removed, but some stored files could not be deleted:", storageError.message);
    }
    photos.forEach(photo => delete photoMeetings[photo.src]);
    extra.photoMeetings = photoMeetings; saveExtra(extra);
    await loadData(); alert("Gallery removed.");
  } catch (error) { alert(`Could not remove gallery: ${error.message}`); }
}

async function deleteGalleryPhoto(id) {
  const photo = data.photos.find(item => String(item.id) === String(id));
  if (!photo || !confirm("Remove this photo from the gallery? This cannot be undone.")) return;
  try {
    const url = new URL(photo.src);
    const marker = "/storage/v1/object/public/bsa-photos/";
    const path = url.pathname.includes(marker) ? decodeURIComponent(url.pathname.split(marker)[1]) : null;
    const { error } = await db.from("photos").delete().eq("id", id);
    if (error) throw error;
    if (path) {
      const { error: storageError } = await db.storage.from("bsa-photos").remove([path]);
      if (storageError) console.warn("Photo record removed, but storage cleanup failed:", storageError.message);
    }
    const extra = readExtra();
    if (extra.photoMeetings) delete extra.photoMeetings[photo.src];
    saveExtra(extra);
    await loadData();
    alert("Gallery photo removed.");
  } catch (error) { alert(`Could not remove photo: ${error.message}`); }
}

function openPhoto(src) {
  let viewer = $("photo-viewer");
  if (!viewer) {
    viewer = document.createElement("div"); viewer.id = "photo-viewer"; viewer.className = "photo-viewer";
    viewer.innerHTML = `<button class="photo-viewer-close" aria-label="Close">×</button><img alt="Expanded race photo">`;
    document.body.append(viewer);
    viewer.addEventListener("click", e => { if (e.target === viewer || e.target.closest(".photo-viewer-close")) viewer.classList.remove("open"); });
  }
  viewer.querySelector("img").src = src; viewer.classList.add("open");
}
function renderExtraPages() {
  const extra = readExtra();
  const reports = extra.reports || [];
  $("meeting-reports").innerHTML = reports.slice().reverse().map(r => {
    const e = meeting(r.meetingId);
    return `<article class="report-card"><span class="eyebrow">${esc(e?.date || "BSA REPORT")} · ${esc(e?.venue || "")}</span><h3>${esc(r.title)}</h3><p class="report-meeting-name">${esc(e?.name || "Race meeting")}</p><div class="report-copy">${esc(r.body).replace(/\n/g,"<br>")}</div></article>`;
  }).join("") || `<p class="muted">Meeting reports will be published here after race nights.</p>`;
  const honour = data.honours || [];
  const selectedFormula = $("honour-formula-filter")?.value || "";
  const visibleFormulas = selectedFormula ? [selectedFormula] : FORMULAS;
  $("honour-content").innerHTML = visibleFormulas.map(formula => {
    const rows = honour.filter(h => h.formula === formula).sort((a,b)=>String(b.year).localeCompare(String(a.year)));
    return `<section class="honour-card"><p class="eyebrow">BSA FORMULA</p><h3>${esc(formula)}</h3>${rows.map(h=>`<div class="honour-row"><b>${esc(h.year)}</b><span>${esc(h.name)}</span><small>${esc(h.achievement || "Champion")}</small>${h.image ? `<img class="honour-trophy-image" src="${esc(h.image)}" alt="${esc(h.name)} championship trophy">` : ""}</div>`).join("") || `<p class="muted">Honours to be added.</p>`}</section>`;
  }).join("");
  const links = extra.links || {};
  const sheet = links.sheet || "";
  $("points-sheet-view").innerHTML = sheet ? `<iframe title="BSA championship points" src="${esc(sheet)}" loading="lazy"></iframe><p class="small-note">If the spreadsheet does not display, check that its Google Sheets sharing setting is set to publish to the web.</p>` : `<p class="muted">The league points spreadsheet link will appear here once added by an administrator.</p>`;
  const social = [["Facebook",links.facebook],["Instagram",links.instagram],["YouTube",links.youtube],["TikTok",links.tiktok]].filter(x=>x[1]);
  $("social-links").innerHTML = social.map(([name,url])=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(name)}</a>`).join("");
}

function fillSelects() {
  const driverOptions = data.drivers.map(d =>
    `<option value="${esc(d.id)}">${esc(d.name)} (#${esc(d.number)})</option>`
  ).join("");

  ["rivalry-driver-one", "rivalry-driver-two", "result-driver"].forEach(id => {
    const select = $(id);
    if (select) select.innerHTML = driverOptions;
  });

  ["photo-meeting", "report-meeting"].forEach(id => {
    const select = $(id); if (!select) return;
    select.innerHTML = `<option value="">Choose a meeting</option>` + data.events.map(e => `<option value="${esc(e.id)}">${esc(e.name)} — ${esc(e.date)}</option>`).join("");
  });
  const eventSelect = $("result-event");
  if (eventSelect) {
    eventSelect.innerHTML = data.events.map(e =>
      `<option value="${esc(e.id)}">${esc(e.name)} — ${esc(e.date)}</option>`
    ).join("");
  }
}

function render() {
  renderDrivers();
  renderStandings();
  renderResults();
  renderCalendar();
  renderRivalries();
  renderNews();
  renderGallery();
  renderExtraPages();
  fillSelects();

  $("stat-drivers").textContent = data.drivers.length;
  $("stat-races").textContent = data.events.length;
}

async function checkAdmin() {
  const { data: result, error } = await db.rpc("is_bsa_admin");

  if (error || result !== true) {
    await db.auth.signOut();
    showLogin();
    message("This account is not registered as a BSA administrator.", true);
    return false;
  }

  $("admin-login").classList.add("hidden");
  $("admin-controls").classList.remove("hidden");
  $("admin-panels").classList.remove("hidden");
  $("admin-settings").classList.add("hidden");

  const heading = document.querySelector("#view-admin .section-note");
  if (heading) heading.textContent = "SECURE ADMIN AREA";

  let logout = $("admin-logout");
  if (!logout) {
    logout = document.createElement("button");
    logout.id = "admin-logout";
    logout.className = "button button-outline";
    logout.textContent = "LOG OUT";
    $("admin-controls").before(logout);

    logout.addEventListener("click", async () => {
      await db.auth.signOut();
      showLogin();
      message("You have been logged out.");
    });
  }

  return true;
}

function showLogin() {
  $("admin-login").classList.remove("hidden");
  $("admin-controls").classList.add("hidden");
  $("admin-panels").classList.add("hidden");
  $("admin-settings").classList.add("hidden");
  $("admin-logout")?.remove();

  const heading = document.querySelector("#view-admin .section-note");
  if (heading) heading.textContent = "ADMIN AREA · LOGIN REQUIRED";
}

async function handleForm(id, table, makeRow, successText) {
  const form = $(id);
  if (!form) return;

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const button = form.querySelector("button[type='submit'], button:not([type])");
    if (button) button.disabled = true;

    try {
      const row = makeRow(new FormData(form));
      const { error } = await db.from(table).insert(row);

      if (error) throw error;

      form.reset();
      await loadData();
      alert(successText);
    } catch (error) {
      alert(`Could not save this entry: ${error.message}`);
    } finally {
      if (button) button.disabled = false;
    }
  });
}

function setupForms() {
  $("driver-form").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget; const f = new FormData(form); const button = form.querySelector("button[type='submit'],button:not([type])");
    if (button) button.disabled = true;
    try {
      let carImageUrl = null;
      const carImage = form.elements.carPhoto.files[0];
      if (carImage) carImageUrl = await uploadPublicImage(carImage, "driver-cars");
      const { error } = await db.from("drivers").insert({name:f.get("name").trim(),formula:f.get("formula"),car_number:f.get("number").trim(),team:f.get("team").trim(),hometown:f.get("town").trim(),car_image_url:carImageUrl});
      if (error) throw error;
      form.reset(); await loadData(); alert("Driver profile created.");
    } catch (error) { alert(`Could not add driver: ${error.message}`); }
    finally { if (button) button.disabled = false; }
  });

  handleForm("event-form", "race_meetings", f => ({
    title: f.get("name").trim(),
    meeting_date: f.get("date"),
    venue: f.get("venue").trim(),
    formula: f.get("formula"),
    start_time: f.get("time") || null,
    description: f.get("description").trim() || null
  }), "Fixture added successfully.");

  handleForm("rivalry-form", "rivalries", f => ({
    title: f.get("title").trim(),
    driver_one: f.get("driverOne"),
    driver_two: f.get("driverTwo"),
    description: f.get("story").trim()
  }), "Rivalry published successfully.");

  handleForm("news-form", "news", f => ({
    title: f.get("title").trim(),
    content: f.get("body").trim(),
    published: true
  }), "News update published successfully.");

  $("result-form").addEventListener("submit", async event => {
    event.preventDefault();

    const form = event.currentTarget;
    const f = new FormData(form);
    const position = Number(f.get("position"));
    const raceType = f.get("raceType");

    const row = {
      meeting_id: f.get("event"),
      driver_id: f.get("driver"),
      finishing_position: position,
      race_type: raceType,
      points: pointsFor(position, raceType)
    };

    try {
      const { error } = await db.from("results").upsert(row, {
        onConflict: "meeting_id,driver_id,race_type"
      });

      if (error) throw error;

      form.reset();
      await loadData();
      alert("Race result saved successfully.");
    } catch (error) {
      alert(`Could not save the result: ${error.message}`);
    }
  });


$("gallery-form").addEventListener("submit", async event => {
  event.preventDefault();

  const form = event.currentTarget;
  const files = Array.from(form.elements.photo.files);
  const caption = form.elements.caption.value.trim();
  const meetingId = form.elements.meeting.value;

  if (!files.length) {
    alert("Please choose at least one image.");
    return;
  }

  const button = form.querySelector("button");
  if (button) button.disabled = true;

  try {
    for (const file of files) {
      const publicUrl = await uploadPublicImage(file, "gallery");

      const { error } = await db.from("photos").insert({
        title: caption || "BSA race photo",
        caption,
        image_url: publicUrl
      });
      if (error) throw error;
      if (meetingId) {
        const extra = readExtra(); extra.photoMeetings = extra.photoMeetings || {};
        extra.photoMeetings[publicUrl] = meetingId; saveExtra(extra);
      }
    }

    form.reset();
    await loadData();
    alert(`${files.length} photo${files.length === 1 ? "" : "s"} added to the gallery.`);
  } catch (error) {
    alert(`Photo upload failed. Details: ${error.message}`);
  } finally {
    if (button) button.disabled = false;
  }
});


  const reportForm = $("report-form");
  reportForm?.addEventListener("submit", event => {
    event.preventDefault(); const f = new FormData(reportForm); const extra = readExtra();
    extra.reports = extra.reports || []; extra.reports.push({meetingId:f.get("meeting"),title:f.get("title").trim(),body:f.get("body").trim()});
    saveExtra(extra); reportForm.reset(); renderExtraPages(); alert("Meeting report published on this browser.");
  });
  const honourForm = $("honour-form");
  honourForm?.addEventListener("submit", async event => {
    event.preventDefault(); const f = new FormData(honourForm); const button = honourForm.querySelector("button[type='submit'],button:not([type])");
    if (button) button.disabled = true;
    try {
      const trophy = honourForm.elements.trophyImage.files[0];
      const image = trophy ? await uploadPublicImage(trophy, "honour-trophies") : null;
      const { error } = await db.from("championship_honours").insert({formula:f.get("formula"),season:f.get("year").trim(),champion_name:f.get("name").trim(),achievement:f.get("achievement").trim(),image_url:image});
      if (error) throw error;
      honourForm.reset(); await loadData(); alert("Roll of Honour entry added.");
    } catch (error) { alert(`Could not add honour entry: ${error.message}`); }
    finally { if (button) button.disabled = false; }
  });
  $("honour-formula-filter")?.addEventListener("change", renderExtraPages);
  const linksForm = $("links-form");
  linksForm?.addEventListener("submit", event => {
    event.preventDefault(); const f = new FormData(linksForm); const extra = readExtra();
    extra.links = Object.fromEntries(["sheet","facebook","instagram","youtube","tiktok"].map(k=>[k,String(f.get(k)||"").trim()]));
    saveExtra(extra); renderExtraPages(); alert("Points and social links saved on this browser.");
  });
  const registerForm = $("public-register-form");
  registerForm?.addEventListener("submit", async event => {
    event.preventDefault(); const f = new FormData(registerForm);
    try {
      const { error } = await db.from("drivers").insert({name:String(f.get("name")).trim(),formula:f.get("formula"),car_number:String(f.get("number")).trim(),team:String(f.get("team")||"").trim(),hometown:String(f.get("town")||"").trim()});
      if (error) throw error; registerForm.reset(); alert("Registration submitted. The league can review it in the driver list."); await loadData();
    } catch (error) { alert(`Registration could not be submitted: ${error.message}`); }
  });

}

const BSA_CUSTOM_KEY = "bsa-site-customisation-v1";
const DEFAULT_CUSTOM = {
  theme: "retro-red", accent: "#f23b36", background: "#08090b", font: "condensed",
  retro: "subtle", leagueName: "BSA MOTORSPORTS", season: "2026",
  ticker: ["🏁 Welcome to BSA Motorsports", "🏆 Follow the championship standings", "🚗 Four formulas. One racing community."], speed: 28
};

function readCustomisation() {
  try { return { ...DEFAULT_CUSTOM, ...(JSON.parse(localStorage.getItem(BSA_CUSTOM_KEY) || "{}")) }; }
  catch { return { ...DEFAULT_CUSTOM }; }
}

function paintCustomisation(settings) {
  const root = document.documentElement;
  const presets = {
    "retro-red": { panel: "#111316", line: "#393033", text: "#f6f3ef", muted: "#aaa3a0" },
    "modern-red": { panel: "#111316", line: "#272a30", text: "#f6f6f7", muted: "#9b9da3" },
    "race-blue": { panel: "#111820", line: "#293b4d", text: "#f4f7fa", muted: "#a5b3c0" },
    "classic-light": { panel: "#ffffff", line: "#d9d9d9", text: "#202020", muted: "#666666" }
  };
  const preset = presets[settings.theme] || presets["retro-red"];
  root.style.setProperty("--red", settings.accent || DEFAULT_CUSTOM.accent);
  root.style.setProperty("--bg", settings.background || DEFAULT_CUSTOM.background);
  root.style.setProperty("--panel", preset.panel);
  root.style.setProperty("--panel2", preset.panel);
  root.style.setProperty("--line", preset.line);
  root.style.setProperty("--text", preset.text);
  root.style.setProperty("--muted", preset.muted);
  document.body.classList.toggle("font-impact", settings.font === "impact");
  document.body.classList.toggle("font-arial", settings.font === "arial");
  document.body.classList.toggle("retro-balanced", settings.retro === "balanced");
  document.body.classList.toggle("retro-strong", settings.retro === "strong");
  document.body.style.backgroundColor = settings.background || DEFAULT_CUSTOM.background;
  const league = settings.leagueName || DEFAULT_CUSTOM.leagueName;
  if ($("league-name")) $("league-name").textContent = league;
  if ($("footer-name")) $("footer-name").textContent = league;
  if ($("season-label")) $("season-label").textContent = `${settings.season || DEFAULT_CUSTOM.season} SEASON`;
  if ($("ticker-track")) {
    const items = (settings.ticker || DEFAULT_CUSTOM.ticker).filter(Boolean);
    const safeItems = items.length ? items : DEFAULT_CUSTOM.ticker;
    const tickerHTML = safeItems.map(item => `<span>${esc(item)}</span>`).join("");
    $("ticker-track").innerHTML = tickerHTML + tickerHTML;
    $("ticker-track").style.animationDuration = `${Math.max(12, Math.min(55, Number(settings.speed) || 28))}s`;
  }
  const preview = $("custom-preview");
  if (preview) {
    preview.style.setProperty("--red", settings.accent || DEFAULT_CUSTOM.accent);
    preview.style.background = settings.background || DEFAULT_CUSTOM.background;
    preview.style.borderColor = settings.accent || DEFAULT_CUSTOM.accent;
  }
}

function setupCustomiser() {
  const settings = readCustomisation();
  paintCustomisation(settings);
  const fields = {
    theme: "custom-theme", accent: "custom-accent", background: "custom-background",
    font: "custom-font", retro: "custom-retro", leagueName: "custom-league-name",
    season: "custom-season", speed: "custom-ticker-speed"
  };
  Object.entries(fields).forEach(([key, id]) => { if ($(id)) $(id).value = settings[key] ?? DEFAULT_CUSTOM[key]; });
  $("custom-ticker-text").value = (settings.ticker || DEFAULT_CUSTOM.ticker).join("\n");
  $("custom-speed-value").textContent = `${settings.speed || 28} seconds`;

  const collect = () => ({
    theme: $("custom-theme").value, accent: $("custom-accent").value,
    background: $("custom-background").value, font: $("custom-font").value,
    retro: $("custom-retro").value, leagueName: $("custom-league-name").value.trim() || DEFAULT_CUSTOM.leagueName,
    season: $("custom-season").value || DEFAULT_CUSTOM.season,
    ticker: $("custom-ticker-text").value.split("\n").map(line => line.trim()).filter(Boolean),
    speed: Number($("custom-ticker-speed").value)
  });
  ["custom-theme", "custom-accent", "custom-background", "custom-font", "custom-retro", "custom-league-name", "custom-season", "custom-ticker-text", "custom-ticker-speed"].forEach(id => {
    $(id).addEventListener("input", () => {
      const next = collect(); paintCustomisation(next);
      $("custom-speed-value").textContent = `${next.speed} seconds`;
    });
    $(id).addEventListener("change", () => paintCustomisation(collect()));
  });
  $("customiser-form").addEventListener("submit", event => {
    event.preventDefault();
    const next = collect();
    localStorage.setItem(BSA_CUSTOM_KEY, JSON.stringify(next));
    paintCustomisation(next);
    alert("Your website customisation has been saved in this browser.");
  });
  $("custom-reset").addEventListener("click", () => {
    localStorage.removeItem(BSA_CUSTOM_KEY);
    Object.entries(fields).forEach(([key, id]) => { $(id).value = DEFAULT_CUSTOM[key]; });
    $("custom-ticker-text").value = DEFAULT_CUSTOM.ticker.join("\n");
    $("custom-speed-value").textContent = `${DEFAULT_CUSTOM.speed} seconds`;
    paintCustomisation(DEFAULT_CUSTOM);
  });
}

function setupNavigation() {
  document.querySelectorAll("[data-view]").forEach(button => {
    button.addEventListener("click", () => show(button.dataset.view));
  });

  document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => show(button.dataset.go));
  });

  document.querySelectorAll("[data-formula-nav], [data-formula-card]").forEach(button => {
    button.addEventListener("click", () => {
      currentFormula = button.dataset.formulaNav || button.dataset.formulaCard;
      $("formula-filter").value = currentFormula;
      renderDrivers();
      show("drivers");
    });
  });

  $("formula-filter").addEventListener("change", () => {
    currentFormula = $("formula-filter").value;
    renderDrivers();
  });

  $("driver-search").addEventListener("input", renderDrivers);
  $("fixture-formula-filter")?.addEventListener("change", renderCalendar);

  $("menu-toggle").addEventListener("click", () => {
    $("main-nav").classList.toggle("open");
  });

  document.querySelectorAll("[data-admin-tab]").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".admin-panel").forEach(panel =>
        panel.classList.add("hidden")
      );

      $(button.dataset.adminTab).classList.remove("hidden");
    });
  });

  document.querySelectorAll("[data-admin-close]").forEach(button => {
    button.addEventListener("click", () => {
      button.closest(".admin-panel").classList.add("hidden");
    });
  });
}

async function setupLogin() {
  $("login-form").addEventListener("submit", async event => {
    event.preventDefault();

    const email = $("admin-email").value.trim();
    const password = $("admin-password").value;

    message("Logging in…");

    const { error } = await db.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      message(error.message, true);
      return;
    }

    const isAdmin = await checkAdmin();
    if (isAdmin) {
      message("Welcome to the BSA control centre.");
    }
  });

  const { data: sessionData } = await db.auth.getSession();

  if (sessionData.session) {
    await checkAdmin();
  } else {
    showLogin();
  }

  db.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_OUT" || !session) {
      showLogin();
    }
  });
}

async function start() {
  setupNavigation();
  setupCustomiser();
  setupForms();
  show("home");

  try {
    await loadData();
  } catch (error) {
    console.error(error);
    alert(`The website could not load its shared league data. Please check your Supabase setup. ${error.message}`);
  }

  await setupLogin();
}

start();
