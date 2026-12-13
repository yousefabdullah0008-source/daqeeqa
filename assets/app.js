(function () {
  const D = window.DAQEEQA;
  const $ = (s) => document.querySelector(s);
  const STATUS = { now: "يحدث الآن", upcoming: "قادمة", past: "أرشيف" };
  const ICONS = ["✦", "★", "▣", "◎", "◈", "❖", "◇", "✧"];
  const fmt = (d) => new Date(d + "T00:00:00").toLocaleDateString("ar-JO", { day: "numeric", month: "long", year: "numeric" });
  let state = { s: "all", q: "", g: "", c: "" };

  D.governorates.forEach((g) => $("#fg").insertAdjacentHTML("beforeend", `<option>${g}</option>`));
  D.categories.forEach((c) => $("#fc").insertAdjacentHTML("beforeend", `<option>${c}</option>`));

  function render() {
    const items = D.events.filter((e) =>
      (state.s === "all" || e.status === state.s) &&
      (!state.g || e.governorate === state.g) &&
      (!state.c || e.category === state.c) &&
      (!state.q || (e.title + e.venue + e.governorate).includes(state.q))
    );
    $("#list").innerHTML = items.map((e) => `
      <article class="card">
        <div class="top"><span class="cat">${e.category}</span><span class="badge b-${e.status}">${STATUS[e.status]}</span></div>
        <h4>${e.title}</h4>
        <p class="meta">📍 ${e.governorate} · ${e.venue}</p>
        <p class="meta">🗓 ${fmt(e.start)}${e.end !== e.start ? " — " + fmt(e.end) : ""}</p>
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
  $("#yr").textContent = new Date().getFullYear();
  render();
})();
