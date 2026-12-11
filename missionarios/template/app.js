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
    const code = pixCode(P.chave.trim(), P.nomePix || P.titular || "", P.cidade || "BRASIL");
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

  /* informativo do mês: abas por mês, a mais recente aberta */
  const MESES = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
  const mesNome = (iso) => MESES[+iso.slice(5, 7) - 1];
  const cap = (t) => t[0].toUpperCase() + t.slice(1);
  const mesLabel = (iso) => `${cap(mesNome(iso))} ${iso.slice(0, 4)}`;
  const safeUrl = (u) => (/^(https?:\/\/|img\/)/.test(u || "") ? u : "");
  const paras = (t) => String(t || "").split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean).map((x) => `<p>${esc(x)}</p>`).join("");
  const vid = (u) => {
    if (!safeUrl(u)) return "";
    const y = u.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
    if (y) return `<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/${y[1]}" title="Vídeo do mês" loading="lazy" allowfullscreen></iframe></div>`;
    return `<a class="vidlink" href="${esc(u)}" target="_blank" rel="noopener">▶ Assistir ao vídeo</a>`;
  };
  const fotosDe = (d) => { const f = (d.fotos || []).map(safeUrl).filter(Boolean); const c = safeUrl(d.foto_url); return f.length ? f : c ? [c] : []; };
  const SHOWF = 8;
  let lista = [], fotosAtuais = [], lbI = 0;

  function artigo(d) {
    const fotos = fotosAtuais = fotosDe(d);
    const capa = fotos[0], gal = fotos.slice(1);
    const lst = (t, arr, cls) => (arr && arr.length ? `<div class="mes__list ${cls}"><h4>${t}</h4><ul>${arr.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "");
    const ref = d.reflexao_texto ? (() => {
      const ps = String(d.reflexao_texto).split(/\n\s*\n/).filter((x) => x.trim());
      return `<div class="mes__ref"><span class="mes__k">Reflexão</span><h4>${esc(d.reflexao_titulo || "Reflexão do mês")}</h4>${paras(ps.slice(0, 2).join("\n\n"))}${ps.length > 2 ? `<details><summary>Ler reflexão completa</summary>${paras(ps.slice(2).join("\n\n"))}</details>` : ""}</div>`;
    })() : "";
    return `<article class="mes__art">
      <div class="mes__top${capa ? "" : " mes__top--nofoto"}">
        <div class="mes__txt">
          <span class="mes__badge">${esc(mesLabel(d.mes))}</span>
          <h3>${esc(d.titulo)}</h3>
          ${(() => { const ps = String(d.texto || "").split(/\n\s*\n/).filter((x) => x.trim()); return paras(ps.slice(0, 3).join("\n\n")) + (ps.length > 3 ? `<details class="mes__mais"><summary>Continuar lendo</summary>${paras(ps.slice(3).join("\n\n"))}</details>` : ""); })()}
          ${vid(d.video_url)}
        </div>
        ${capa ? `<button class="mes__capa" data-i="0" aria-label="Ampliar foto"><img src="${esc(capa)}" alt="Foto de ${esc(mesLabel(d.mes))}" loading="lazy"></button>` : ""}
      </div>
      ${gal.length ? `<div class="mes__gal">${gal.map((f, i) => `<button class="mes__ph" data-i="${i + 1}"${i >= SHOWF ? " hidden" : ""} aria-label="Ampliar foto"><img src="${esc(f)}" alt="" loading="lazy"></button>`).join("")}</div>
        ${gal.length > SHOWF ? `<button class="more" id="galMore">Ver todas as ${fotos.length} fotos</button>` : ""}` : ""}
      ${d.versiculo ? `<blockquote class="mes__vers">“${esc(d.versiculo)}”${d.versiculo_ref ? `<cite>${esc(d.versiculo_ref)}</cite>` : ""}</blockquote>` : ""}
      ${ref}
      ${(d.gratidao || []).length || (d.oracao || []).length ? `<div class="mes__lists">${lst("Motivos de gratidão", d.gratidao, "is-grat")}${lst("Motivos de oração", d.oracao, "is-orac")}</div>` : ""}
    </article>`;
  }
  function abrir(i, rolar) {
    const d = lista[i]; if (!d) return;
    document.querySelectorAll(".mes__tab").forEach((t, k) => { t.classList.toggle("is-on", k === i); t.setAttribute("aria-selected", k === i); });
    $("#mesH2").textContent = `Aconteceu em ${mesNome(d.mes)}`;
    $("#mesBody").innerHTML = artigo(d);
    const gm = $("#galMore"); if (gm) gm.onclick = () => { document.querySelectorAll(".mes__ph[hidden]").forEach((x) => (x.hidden = false)); gm.remove(); };
    if (rolar) $("#mes").scrollIntoView({ behavior: "smooth" });
  }
  function renderMes(rows) {
    if (!rows.length) return;
    lista = rows;
    $("#mesTabs").innerHTML = rows.map((d, i) => `<button class="mes__tab" role="tab" data-k="${i}">${i === 0 ? "<i>Novo</i>" : ""}${esc(cap(mesNome(d.mes)))} <small>${d.mes.slice(0, 4)}</small></button>`).join("");
    $("#mesTabs").hidden = rows.length < 2;
    $("#mesTabs").onclick = (e) => { const b = e.target.closest(".mes__tab"); if (b) abrir(+b.dataset.k); };
    abrir(0);
    const nome = cap(mesNome(rows[0].mes));
    const nm = $("#navMes"); if (nm) nm.textContent = nome;
    const chip = $("#mesChip"); if (chip) { chip.querySelector("span").textContent = `Informativo de ${mesNome(rows[0].mes)}`; chip.hidden = false; }
  }
  // lightbox
  const lb = $("#lb");
  const lbShow = (i) => { lbI = (i + fotosAtuais.length) % fotosAtuais.length; $("#lbImg").src = fotosAtuais[lbI]; $("#lbN").textContent = `${lbI + 1} / ${fotosAtuais.length}`; };
  $("#mesBody").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (!b || !lb.showModal) return; lbShow(+b.dataset.i); lb.showModal(); });
  $("#lbX").onclick = () => lb.close();
  $("#lbP").onclick = () => lbShow(lbI - 1); $("#lbN2").onclick = () => lbShow(lbI + 1);
  lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") lbShow(lbI - 1); if (e.key === "ArrowRight") lbShow(lbI + 1); });

  renderMes(C.diarioInicial || []);
  const S = C.supabase;
  if (S && S.url) {
    fetch(`${S.url}/rest/v1/missao_diario?site=eq.${encodeURIComponent(C.slug)}&select=mes,titulo,texto,foto_url,video_url,fotos,versiculo,versiculo_ref,reflexao_titulo,reflexao_texto,gratidao,oracao&order=mes.desc,created_at.desc&limit=24`, { headers: { apikey: S.key } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((rows) => { if (rows.length) renderMes(rows); })
      .catch(() => {});
  }

  /* nav */
  const nav = $(".nav");
  const onScroll = () => nav.classList.toggle("solid", scrollY > 10);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
})();
