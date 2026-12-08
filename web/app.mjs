import { norm, key, matches, comparison } from "./model.mjs";
import { $, el, link, read } from "./ui.mjs";
const base = "/recallradar/vehicle-history/",
  store = "coolcode:noticegarage:vehicles",
  files = new Map();
let vehicles = [],
  index,
  paint = 0;
function persist() {
  try {
    if ($("keep").checked)
      localStorage.setItem(store, JSON.stringify(vehicles));
    else localStorage.removeItem(store);
  } catch {
    $("status").textContent =
      "Browser storage unavailable. You can still compare in this tab.";
  }
}
function file(make) {
  const x = index.makes.find((r) => norm(r.make) === norm(make));
  if (!x || !/^\w+\.json$/.test(x.file)) throw Error("Choose a listed make.");
  if (!files.has(x.file))
    files.set(
      x.file,
      read(base + "data/" + x.file).catch((e) => {
        files.delete(x.file);
        throw e;
      }),
    );
  return files.get(x.file);
}
async function suggest() {
  const m = $("make").value;
  $("models").replaceChildren();
  try {
    const rows = await file(m);
    if (m !== $("make").value) return;
    for (const model of [
      ...new Set(rows.flatMap((r) => r.variants.map((v) => v[0]))),
    ].sort())
      $("models").append(new Option(model, model));
  } catch {}
}
async function draw() {
  const id = ++paint;
  const groups = await Promise.all(
    vehicles.map(async (v) => {
      try {
        return matches(await file(v.make), v.model, v.year);
      } catch {
        return null;
      }
    }),
  );
  if (id !== paint) return;
  const counts = comparison(groups.filter(Boolean)),
    shared = [...counts.values()].filter((n) => n > 1).length,
    max = Math.max(1, ...groups.map((g) => g?.length || 0));
  $("summary").textContent = vehicles.length
    ? counts.size +
      " different notices across loaded vehicles · " +
      shared +
      " shared by two or more. Bars use the highest loaded count."
    : "Add a vehicle or try the comparison.";
  $("results").replaceChildren();
  vehicles.forEach((v, i) => {
    const rows = groups[i],
      a = el("article"),
      remove = el("button", "Remove", "light");
    remove.onclick = () => {
      vehicles.splice(i, 1);
      persist();
      draw();
    };
    a.append(
      el("h2", v.year + " " + v.make + " " + v.model),
      remove,
      el(
        "p",
        rows ? rows.length + " matching notices" : "Make file unavailable",
        "number",
      ),
    );
    if (rows) {
      const bar = el("progress");
      bar.max = max;
      bar.value = rows.length;
      bar.setAttribute("aria-label", "Matching notices");
      a.append(bar);
    }
    const p = el("p");
    p.append(
      link(
        "Check variants and manufacturer links",
        base + "?" + new URLSearchParams(v),
      ),
    );
    a.append(p);
    if (!rows?.length)
      a.append(
        el(
          "p",
          "Check spelling, model variants and the official register. An empty or unavailable result cannot rule out a recall.",
        ),
      );
    for (const r of rows || []) {
      const d = el("details"),
        s = el(
          "summary",
          (r.date || "Undated") + " · " + r.system + " · " + r.number,
        );
      if (counts.get(r.number) > 1)
        s.append(" ", el("span", "Shared notice", "tag"));
      d.append(
        s,
        el("p", r.description || "Read the original notice."),
        link(
          "Check number " + r.number + " on the official portal",
          "https://recalls-rappels.canada.ca/en/search/site?search_api_fulltext=" +
            encodeURIComponent(r.number),
        ),
      );
      a.append(d);
    }
    $("results").append(a);
  });
}
$("add").onsubmit = async (e) => {
  e.preventDefault();
  const v = {
    make: norm($("make").value),
    model: norm($("model").value),
    year: $("year").value,
  };
  try {
    await file(v.make);
  } catch {
    $("status").textContent = "Choose a listed make or retry the file.";
    return;
  }
  if (!vehicles.some((x) => key(x) === key(v))) vehicles.push(v);
  $("status").textContent =
    "Check exact model spelling and confirm with the manufacturer.";
  persist();
  draw();
};
$("keep").onchange = persist;
$("clear").onclick = () => {
  vehicles = [];
  persist();
  draw();
};
$("example").onclick = () => {
  for (const year of ["2016", "2017"]) {
    const v = { make: "HONDA", model: "CIVIC", year };
    if (!vehicles.some((x) => key(x) === key(v))) vehicles.push(v);
  }
  persist();
  draw();
};
$("make").oninput = suggest;
try {
  index = await read(base + "data/index.json");
  for (const m of index.makes) $("makes").append(new Option(m.make, m.make));
  $("edition").textContent =
    "Transport Canada file retrieved " +
    index.retrieved +
    " by Recall Radar. This history can lag recent notices.";
  $("status").textContent =
    "Choose a make, then pick the exact model spelling. The Civic is an editable example.";
  try {
    const saved = JSON.parse(localStorage.getItem(store));
    if (Array.isArray(saved)) {
      vehicles = saved.filter(
        (v) =>
          v &&
          typeof v.make === "string" &&
          typeof v.model === "string" &&
          /^\d{4}$/.test(v.year),
      );
      $("keep").checked = true;
    }
  } catch {}
  suggest();
  draw();
} catch {
  $("status").textContent =
    "Make directory unavailable. Use the official links below.";
}
