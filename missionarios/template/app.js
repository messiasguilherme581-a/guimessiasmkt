(() => {
  const C = JSON.parse(document.getElementById("site-data").textContent);
  const $ = (s) => document.querySelector(s);
  const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const K = C.contato || {}, P = C.pix || {};
  const wa = (msg) => (K.whatsapp ? `https://wa.me/${K.whatsapp}?text=${encodeURIComponent(msg)}` : null);

  /* toast + copiar */
  const toast = $("#toast"); let tt;
  const say = (m) => { toast.textContent = m; toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("on"), 2600); };
  async function copy(text, btn) {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; }
    catch { const t = document.createElement("textarea"); t.value = text; document.body.append(t); t.select(); ok = document.execCommand("copy"); t.remove(); }
    if (!ok) return say("Não deu para copiar. Selecione e copie manualmente.");
    btn.textContent = "Copiado ✓"; say("Copiado! Cole no app do seu banco.");
    setTimeout(() => (btn.textContent = "Copiar"), 2000);
  }
  const open = (url) => { const a = document.createElement("a"); a.href = url; a.target = "_blank"; a.rel = "noopener"; document.body.append(a); a.click(); a.remove(); };

  /* Pix: BR Code estático gerado a partir da chave */
  const norm = (s, n) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z0-9 ]/g, "").slice(0, n).trim();
  const f = (id, v) => id + String(v.length).padStart(2, "0") + v;
  function crc16(s) {
    let c = 0xffff;
    for (const b of new TextEncoder().encode(s)) { c ^= b << 8; for (let i = 0; i < 8; i++) c = (c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1) & 0xffff; }
    return c.toString(16).toUpperCase().padStart(4, "0");
  }
  const pixCode = (key, name, city) => {
    const p = f("00", "01") + f("26", f("00", "br.gov.bcb.pix") + f("01", key)) + f("52", "0000") + f("53", "986") +
      f("58", "BR") + f("59", norm(name, 25)) + f("60", norm(city, 15)) + f("62", f("05", "***")) + "6304";
    return p + crc16(p);
  };
  if (P.chave) {
    const code = pixCode(P.chave.trim(), P.titular || "", P.cidade || "BRASIL");
    $("#pixCard").hidden = false; $("#pixPending").hidden = true;
    $("#pixKeyTxt").textContent = P.chaveExibida || P.chave;
    $("#pixCodeTxt").textContent = code;
    $("#copyKey").onclick = (ev) => copy(P.chave, ev.currentTarget);
    $("#copyCode").onclick = (ev) => copy(code, ev.currentTarget);
    if (window.qrcode) { const q = qrcode(0, "M"); q.addData(code); q.make(); $("#qr").innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
    const rows = [["Titular", P.titular], ["Banco", P.banco], ["Agência", P.agencia], ["Conta", P.conta]].filter((r) => r[1]);
    if (rows.length > 1) $("#bankList").innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("");
    else $("#bank").hidden = true;
  }

  /* contatos */
  const items = [];
  if (K.whatsapp) items.push(`<li><a href="${wa(`Olá! Vim pelo site de ${C.nome}.`)}" target="_blank" rel="noopener"><span>WhatsApp</span>${esc(K.whatsappExibido || "+" + K.whatsapp)}</a></li>`);
  if (K.email) items.push(`<li><a href="mailto:${esc(K.email)}"><span>E-mail</span>${esc(K.email)}</a></li>`);
  (K.instagram || []).forEach((ig) => items.push(`<li><a href="https://instagram.com/${esc(ig)}" target="_blank" rel="noopener"><span>Instagram</span>@${esc(ig)}</a></li>`));
  $("#contact").innerHTML = items.join("");
  $("#footContact").innerHTML = items.map((i) => i.replace(/<\/?li>/g, "")).join(" · ");

  /* botões que levam ao WhatsApp (data-wa) — sem número, continuam rolando a página */
  const N = C.nomeMsg || C.nome;
  const MSG = {
    apoiar: `Olá! Vim pelo site e quero apoiar a missão de ${N}. Como posso ajudar?`,
    mantenedor: `Olá! Vim pelo site e quero ser mantenedor da missão de ${N}. Como seguimos?`,
    orar: `Olá! Vim pelo site e quero orar pela missão de ${N}. Pode me mandar os pedidos de oração?`,
    ofertar: `Olá! Vim pelo site e quero fazer uma oferta para a missão de ${N}. Pode me passar os dados?`,
    ofertei: `Olá! Acabei de fazer uma oferta pelo Pix para a missão de ${N}.`,
  };
  document.querySelectorAll("[data-wa]").forEach((a) => {
    const url = wa(MSG[a.dataset.wa] || MSG.apoiar);
    if (!url) return;
    a.href = url; a.target = "_blank"; a.rel = "noopener"; a.hidden = false;
  });
  if (K.whatsapp) { const w = $(".pend__wa"), n = $(".pend__no"); if (w) w.hidden = false; if (n) n.hidden = true; }

  /* valor + mantenedor */
  let valor = C.padrao || 50;
  const amts = [...document.querySelectorAll(".amt[data-v]")];
  const other = $("#amtOther"), otherWrap = $(".amt--other"), btn = $("#pBtn");
  const pick = (el) => { amts.forEach((a) => { a.classList.toggle("is-on", a === el); a.setAttribute("aria-checked", a === el); }); otherWrap.classList.toggle("is-on", !el); };
  const label = () => (btn.textContent = valor > 0 ? `Quero ser mantenedor com ${brl(valor)}/mês` : "Quero ser mantenedor");
  amts.forEach((a) => a.addEventListener("click", () => { pick(a); valor = +a.dataset.v; other.value = ""; label(); }));
  other.addEventListener("input", () => { pick(null); valor = Math.round(+other.value || 0); label(); });
  label();
  btn.addEventListener("click", () => {
    const name = $("#pName").value.trim();
    const msg = `Olá! ${name ? `Meu nome é ${name}. ` : ""}Quero ser mantenedor da missão de ${N}${valor > 0 ? ` com ${brl(valor)} por mês` : ""}. Como seguimos?`;
    const url = wa(msg) || (K.email ? `mailto:${K.email}?subject=${encodeURIComponent("Quero ser mantenedor")}&body=${encodeURIComponent(msg)}` : null);
    if (!url) return say("Contato em breve.");
    open(url);
  });

  /* diário de campo (Supabase, com o config como reserva) */
  const mesLabel = (iso) => { const d = new Date(iso + "T12:00:00"); const s = d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }).replace(" de ", " "); return s[0].toUpperCase() + s.slice(1); };
  const safeUrl = (u) => (/^(https?:\/\/|img\/)/.test(u || "") ? u : "");
  const vid = (u) => {
    if (!safeUrl(u)) return "";
    const y = u.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
    if (y) return `<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/${y[1]}" title="Vídeo do diário" loading="lazy" allowfullscreen></iframe></div>`;
    return `<a class="vidlink" href="${esc(u)}" target="_blank" rel="noopener">▶ Assistir ao vídeo</a>`;
  };
  const SHOW = 3;
  function renderDiary(list) {
    const box = $("#diary");
    if (!list.length) return;
    const html = list.map((d, i) => {
      const foto = safeUrl(d.foto_url);
      return `<article class="entry${foto ? "" : " entry--nofoto"}"${i >= SHOW ? " hidden" : ""}>
        ${foto ? `<img src="${esc(foto)}" alt="" loading="lazy">` : ""}
        <div class="entry__body">
          <span class="entry__m">${esc(mesLabel(d.mes))}${i === 0 ? " · mais recente" : ""}</span>
          <h3>${esc(d.titulo)}</h3>
          <p>${esc(d.texto)}</p>
          ${vid(d.video_url)}
        </div>
      </article>`;
    }).join("");
    box.innerHTML = html + (list.length > SHOW ? `<button class="more" id="more">Ver meses anteriores (${list.length - SHOW})</button>` : "");
    const more = $("#more");
    if (more) more.onclick = () => { box.querySelectorAll(".entry[hidden]").forEach((x) => (x.hidden = false)); more.remove(); };
  }
  renderDiary(C.diarioInicial || []);
  const S = C.supabase;
  if (S && S.url) {
    fetch(`${S.url}/rest/v1/missao_diario?site=eq.${encodeURIComponent(C.slug)}&select=mes,titulo,texto,foto_url,video_url&order=mes.desc,created_at.desc&limit=36`, { headers: { apikey: S.key } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((rows) => { if (rows.length) renderDiary(rows); })
      .catch(() => {});
  }

  /* nav */
  const nav = $(".nav");
  const onScroll = () => nav.classList.toggle("solid", scrollY > 10);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
})();
