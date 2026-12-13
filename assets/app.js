(function () {
  const D = window.DAQEEQA;
  const $ = (s) => document.querySelector(s);
  const STATUS = { now: "يحدث الآن", upcoming: "قادمة", past: "أرشيف" };
  const ICONS = ["✦", "★", "▣", "◎", "◈", "❖", "◇", "✧"];
  const fmt = (d) => new Date(d + "T00:00:00").toLocaleDateString("ar-JO", { day: "numeric", month: "long", year: "numeric" });
  let state = { s: "all", q: "", g: "", c: "" };
  const t = new Date(); const today = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  D.events.forEach((e) => { e.status = e.end < today ? "past" : e.start > today ? "upcoming" : "now"; });
  const esc = (v) => String(v).replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const order = { now: 0, upcoming: 1, past: 2 };
  D.events.sort((a, b) => order[a.status] - order[b.status] || (a.status === "past" ? b.start.localeCompare(a.start) : a.start.localeCompare(b.start)));
  const cnt = (s) => D.events.filter((e) => e.status === s).length;
  $("#s-all").textContent = D.events.length; $("#s-up").textContent = cnt("upcoming"); $("#s-now").textContent = cnt("now");
  if (D.updated) $("#upd").textContent = fmt(D.updated);

  D.governorates.forEach((g) => $("#fg").insertAdjacentHTML("beforeend", `<option>${g}</option>`));
  D.categories.forEach((c) => $("#fc").insertAdjacentHTML("beforeend", `<option>${c}</option>`));

  function render() {
    const items = D.events.filter((e) =>
      (state.s === "all" || e.status === state.s) &&
      (!state.g || e.governorate === state.g) &&
      (!state.c || e.category === state.c) &&
      (!state.q || (e.title + e.venue + e.governorate).includes(state.q))
    );
    $("#list").innerHTML = items.map((e, i) => `
      <article class="card" style="--i:${i}">
        <div class="top"><span class="cat">${esc(e.category)}</span><span class="badge b-${e.status}">${STATUS[e.status]}</span></div>
        <h4>${esc(e.title)}</h4>
        <p class="meta">📍 ${esc(e.governorate)}${e.venue !== e.governorate ? " · " + esc(e.venue) : ""}</p>
        <p class="meta">🗓 ${fmt(e.start)}${e.end !== e.start ? " — " + fmt(e.end) : ""}</p>
        ${e.source_url ? `<p class="src">المصدر: <a href="${esc(e.source_url)}" target="_blank" rel="noopener">${esc(e.source)}</a></p>` : ""}
      </article>`).join("");
    $("#empty").hidden = items.length > 0;
  }

  $("#tabs").addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    document.querySelectorAll("#tabs button").forEach((x) => x.classList.toggle("on", x === b));
    state.s = b.dataset.s; render();
  });
  $("#q").addEventListener("input", (e) => { state.q = e.target.value.trim(); render(); });
  $("#fg").addEventListener("change", (e) => { state.g = e.target.value; render(); });
  $("#fc").addEventListener("change", (e) => { state.c = e.target.value; render(); });

  $("#govs").innerHTML = D.governorates.map((g) => {
    const n = D.events.filter((e) => e.governorate === g).length;
    return `<button class="gov" data-g="${g}"><b>${g}</b><span>${n} فعالية</span></button>`;
  }).join("");
  $("#govs").addEventListener("click", (ev) => {
    const b = ev.target.closest(".gov"); if (!b) return;
    state.g = b.dataset.g; $("#fg").value = state.g; render();
    document.getElementById("events").scrollIntoView();
  });
  $("#cats").innerHTML = D.categories.map((c, i) => `<div><i>${ICONS[i % ICONS.length]}</i>${c}</div>`).join("");

  // Share link + QR (always points to the live address of the site)
  const url = location.href.split("#")[0];
  $("#url").textContent = url; $("#url").href = url;
  $("#copy").onclick = () => navigator.clipboard && navigator.clipboard.writeText(url).then(() => ($("#copy").textContent = "تم النسخ ✓"));
  if (window.QRCode) {
    new QRCode($("#qr"), { text: url, width: 440, height: 440, colorDark: "#0B1B3A", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H });
    setTimeout(() => { const c = $("#qr canvas"); if (c) $("#dl").href = c.toDataURL("image/png"); }, 300);
  } else {
    $("#qr").innerHTML = '<img src="assets/qr.png" alt="QR">'; $("#dl").href = "assets/qr.png";
  }
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: 0.12 }) : null;
  document.querySelectorAll(".rv").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));
  addEventListener("scroll", () => document.querySelector(".nav").classList.toggle("sc", scrollY > 20), { passive: true });
  document.querySelectorAll(".links a").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("menu")));
  $("#yr").textContent = new Date().getFullYear();
  render();
})();
