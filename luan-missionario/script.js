(() => {
  const C = window.SITE || {};
  const $ = (s) => document.querySelector(s);
  const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const wa = (msg) => C.whatsapp ? `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}` : null;
  const mail = (subj, body) => C.email ? `mailto:${C.email}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}` : null;

  /* ---------- toast + copiar ---------- */
  const toast = $("#toast"); let tt;
  const say = (m) => { toast.textContent = m; toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("on"), 2400); };
  async function copy(text, btn) {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; }
    catch { const t = document.createElement("textarea"); t.value = text; document.body.append(t); t.select(); ok = document.execCommand("copy"); t.remove(); }
    if (!ok) return say("Não deu para copiar. Selecione e copie manualmente.");
    btn.textContent = "Copiado ✓"; say("Copiado! Cole no app do seu banco.");
    setTimeout(() => (btn.textContent = "Copiar"), 2000);
  }

  /* ---------- Pix (BR Code estático) ---------- */
  const norm = (s, n) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z0-9 ]/g, "").slice(0, n).trim();
  const f = (id, v) => id + String(v.length).padStart(2, "0") + v;
  function crc16(s) {
    let c = 0xffff;
    for (const b of new TextEncoder().encode(s)) {
      c ^= b << 8;
      for (let i = 0; i < 8; i++) c = (c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1) & 0xffff;
    }
    return c.toString(16).toUpperCase().padStart(4, "0");
  }
  function pixCode(key, name, city) {
    const p = f("00", "01") + f("26", f("00", "br.gov.bcb.pix") + f("01", key)) + f("52", "0000") + f("53", "986") +
      f("58", "BR") + f("59", norm(name, 25)) + f("60", norm(city, 15)) + f("62", f("05", "***")) + "6304";
    return p + crc16(p);
  }

  if (C.pixChave) {
    const code = pixCode(C.pixChave.trim(), C.titular || "", C.cidadePix || "BRASIL");
    $("#pixKeyTxt").textContent = C.pixChave;
    $("#pixCodeTxt").textContent = code;
    $("#copyKey").onclick = (e) => copy(C.pixChave, e.currentTarget);
    $("#copyCode").onclick = (e) => copy(code, e.currentTarget);
    if (window.qrcode) { const q = qrcode(0, "M"); q.addData(code); q.make(); $("#qr").innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
    const rows = [["Titular", C.titular], ["Banco", C.banco], ["Agência", C.agencia], ["Conta", C.conta]].filter((r) => r[1]);
    if (rows.length > 1) $("#bankList").innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");
    else $("#bank").hidden = true;
  } else {
    $("#pixCard").hidden = true;
    $("#pixPending").hidden = false;
  }

  /* ---------- contatos ---------- */
  const items = [];
  if (C.whatsapp) items.push(`<li><a href="${wa("Olá, Luan! Vim pelo seu site.")}" target="_blank" rel="noopener"><span>WhatsApp</span>+${C.whatsapp.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, "55 ($1) $2-$3")}</a></li>`);
  if (C.email) items.push(`<li><a href="mailto:${esc(C.email)}"><span>E-mail</span>${esc(C.email)}</a></li>`);
  if (C.instagram) items.push(`<li><a href="https://instagram.com/${esc(C.instagram)}" target="_blank" rel="noopener"><span>Instagram</span>@${esc(C.instagram)}</a></li>`);
  $("#contact").innerHTML = items.join("");
  $("#footContact").innerHTML = items.map((i) => i.replace(/<\/?li>/g, "")).join(" · ");

  /* ---------- valor + mantenedor ---------- */
  let valor = 50;
  const amts = [...document.querySelectorAll(".amt[data-v]")];
  const other = $("#amtOther"), otherWrap = $(".amt--other"), btn = $("#pBtn");
  const pick = (el) => { amts.forEach((a) => { a.classList.toggle("is-on", a === el); a.setAttribute("aria-checked", a === el); }); otherWrap.classList.toggle("is-on", !el); };
  const label = () => (btn.textContent = valor > 0 ? `Quero ser mantenedor com ${brl(valor)}/mês` : "Quero ser mantenedor");
  amts.forEach((a) => a.addEventListener("click", () => { pick(a); valor = +a.dataset.v; other.value = ""; label(); }));
  other.addEventListener("input", () => { pick(null); valor = Math.round(+other.value || 0); label(); });

  btn.addEventListener("click", () => {
    const name = $("#pName").value.trim();
    const msg = `Olá, Luan! ${name ? `Meu nome é ${name}. ` : ""}Quero ser mantenedor da sua missão${valor > 0 ? ` com ${brl(valor)} por mês` : ""}. Como seguimos?`;
    const url = wa(msg) || mail("Quero ser mantenedor", msg);
    if (!url) return say("Contato em breve.");
    const a = document.createElement("a"); a.href = url; a.target = "_blank"; a.rel = "noopener";
    document.body.append(a); a.click(); a.remove();
  });

  /* ---------- diário ---------- */
  const vid = (u) => {
    if (!u) return "";
    const y = u.match(/(?:youtu\.be\/|v=|shorts\/)([\w-]{11})/);
    if (y) return `<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/${y[1]}" title="Vídeo do diário" loading="lazy" allowfullscreen></iframe></div>`;
    return `<a class="vidlink" href="${esc(u)}" target="_blank" rel="noopener">▶ Assistir ao vídeo</a>`;
  };
  $("#diary").innerHTML = (C.diario || []).map((d, i) => `
    <article class="entry${i === 0 ? " entry--new" : ""}">
      ${d.foto ? `<img src="${esc(d.foto)}" alt="" loading="lazy">` : ""}
      <div class="entry__body">
        <span class="entry__m">${esc(d.mes)}${i === 0 ? " · mais recente" : ""}</span>
        <h3>${esc(d.titulo)}</h3>
        <p>${esc(d.texto)}</p>
        ${vid(d.video)}
      </div>
    </article>`).join("");

  /* ---------- nav ---------- */
  const nav = $(".nav");
  addEventListener("scroll", () => nav.classList.toggle("solid", scrollY > 10), { passive: true });
})();
