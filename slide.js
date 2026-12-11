/* Element documents also work as standalone pages. Hashes address works in the table. */
const tablePage = document.querySelector(".table-page");
const reader = document.querySelector(".slide-reader");
const rail = document.querySelector(".work-dots");
const returnLink = document.querySelector(".return-table");
const cells = new Map();
const works = {
  stigmergy:"boron", "skin-dealer":"silicon", "in-the-outer-hallway":"silicon",
  "in-the-outer-hallway-film":"silicon", organelle:"germanium", parent:"arsenic",
  wolf:"antimony", "rare-as-a-stars-kiss":"tellurium", "sense-of-place-sense-of-body":"polonium"
};
for (const link of tablePage.querySelectorAll(".table a")) {
  const name = link.querySelector(".name").textContent.trim();
  const key = name.toLowerCase();
  cells.set(key, {name, link, url:link.href});
  link.href = "#" + key;
  link.removeAttribute("target");
}

let current = "";
let frame;
let pieces = [];
let selected = -1;

function updateDots() {
  if (!current || !pieces.length) return;
  const i = Math.max(0, pieces.findLastIndex(piece => piece.getBoundingClientRect().top <= 100));
  if (i === selected) return;
  for (const [index, dot] of [...rail.children].entries()) {
    if (index === i) dot.setAttribute("aria-current","location");
    else dot.removeAttribute("aria-current");
  }
  if (selected >= 0 && pieces.length > 1) history.replaceState(history.state,"","#" + pieces[i].id);
  selected = i;
}

function positionReader() {
  const doc = frame?.contentDocument;
  if (!doc || !pieces.length) return;
  const target = doc.getElementById(location.hash.slice(1));
  selected = -1;
  if (target) target.scrollIntoView({block:"start"});
  else frame.contentWindow.scrollTo(0,0);
  updateDots();
}

function loaded(event) {
  if (!current || event.target !== frame) return;
  const doc = frame.contentDocument;
  pieces = [...doc.querySelectorAll(".piece[id],section[aria-labelledby='piece-title']")];
  rail.replaceChildren(...pieces.map(piece => {
    const link = document.createElement("a");
    link.href = "#" + piece.id;
    const label = document.createElement("span");
    label.textContent = piece.querySelector("h2").textContent;
    link.append(label);
    return link;
  }));
  rail.hidden = pieces.length < 2;
  doc.addEventListener("scroll",updateDots,{passive:true});
  doc.addEventListener("click", e => {
    const link = e.target.closest('a[href^="./#"]');
    if (!link || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (location.hash === link.hash) positionReader();
    else location.hash = link.hash;
  });
  positionReader();
}

function navigate() {
  const id = location.hash.slice(1);
  const key = cells.has(id) ? id : works[id];
  const cell = cells.get(key);
  document.body.classList.toggle("reading",!!cell);
  returnLink.hidden = !cell;
  tablePage.inert = !!cell;
  reader.inert = !cell;
  if (cell && current === key) return positionReader();
  rail.hidden = true;
  pieces = [];
  selected = -1;
  if (cell) {
    current = key;
    frame = document.createElement("iframe");
    frame.title = cell.name;
    frame.allow = "fullscreen; encrypted-media; picture-in-picture";
    frame.onload = loaded;
    frame.src = cell.url;
    reader.replaceChildren(frame);
    frame.focus({preventScroll:true});
  } else {
    cells.get(current)?.link.focus({preventScroll:true});
    current = "";
    const oldFrame = frame;
    frame = null;
    setTimeout(() => oldFrame?.remove(), 560);
  }
}
window.addEventListener("hashchange",navigate);
navigate();
requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add("slide-ready")));
