(() => {
  const C = JSON.parse(document.getElementById("site-data").textContent);
  const S = C.supabase;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const KEY = `missao-chave-${C.slug}`;
  const store = { get: () => { try { return localStorage.getItem(KEY) || ""; } catch { return ""; } }, set: (v) => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch {} } };
  const toast = $("#toast"); let tt;
  const say = (m) => { toast.textContent = m; toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("on"), 3000); };
  const src = (u) => (/^img\//.test(u) ? "./" + u : u);

  const rpc = async (fn, body) => {
    const r = await fetch(`${S.url}/rest/v1/rpc/${fn}`, { method: "POST", headers: { apikey: S.key, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await r.json().catch(() => null);
    if (!r.ok) throw new Error(data && /chave/.test(data.message || "") ? "Chave inválida." : "Não foi possível salvar. Tente de novo.");
    return data;
  };
  let chave = "", entries = [], editId = null;

  /* login */
  async function enter(k) {
    $("#loginErr").textContent = "";
    const ok = await rpc("missao_chave_ok", { p_site: C.slug, p_chave: k }).catch(() => false);
    if (!ok) { store.set(""); $("#loginErr").textContent = "Chave inválida. Confira e tente de novo."; return; }
    chave = k; store.set(k);
    $("#login").hidden = true; $("#editor").hidden = false;
    resetForm(); load();
  }
  $("#loginForm").addEventListener("submit", (e) => { e.preventDefault(); enter($("#chave").value.trim()); });
  $("#logout").onclick = () => { store.set(""); chave = ""; $("#editor").hidden = true; $("#login").hidden = false; $("#chave").value = ""; };
  const saved = store.get(); if (saved) enter(saved);

  /* lista */
  const MESES = ["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
  const mesLabel = (iso) => { const m = MESES[+iso.slice(5, 7) - 1]; return `${m[0].toUpperCase() + m.slice(1)} ${iso.slice(0, 4)}`; };
  const COLS = "id,mes,titulo,texto,foto_url,video_url,fotos,versiculo,versiculo_ref,reflexao_titulo,reflexao_texto,gratidao,oracao";
  async function load() {
    const r = await fetch(`${S.url}/rest/v1/missao_diario?site=eq.${C.slug}&select=${COLS}&order=mes.desc,created_at.desc`, { headers: { apikey: S.key } });
    entries = r.ok ? await r.json() : [];
    $("#list").innerHTML = entries.length ? entries.map((x) => {
      const capa = (x.fotos && x.fotos[0]) || x.foto_url;
      return `<li>
      ${capa ? `<img src="${esc(src(capa))}" alt="">` : ""}
      <div><b>${esc(x.titulo)}</b><small>${esc(mesLabel(x.mes))}${x.fotos && x.fotos.length ? ` · ${x.fotos.length} fotos` : ""}</small></div>
      <span class="acts"><button class="linkbtn" data-edit="${x.id}">Editar</button><button class="linkbtn" data-del="${x.id}">Apagar</button></span>
    </li>`; }).join("") : `<li class="muted">Nenhum informativo publicado ainda.</li>`;
  }
  $("#list").addEventListener("click", async (e) => {
    const ed = e.target.dataset.edit, del = e.target.dataset.del;
    if (ed) {
      const x = entries.find((y) => y.id === ed); if (!x) return;
      editId = x.id; $("#formTitle").textContent = "Editar informativo";
      $("#fMes").value = x.mes.slice(0, 7); $("#fTitulo").value = x.titulo; $("#fTexto").value = x.texto; $("#fVideo").value = x.video_url || "";
      $("#fVers").value = x.versiculo || ""; $("#fVersRef").value = x.versiculo_ref || "";
      $("#fRefT").value = x.reflexao_titulo || ""; $("#fRefX").value = x.reflexao_texto || "";
      $("#fGrat").value = (x.gratidao || []).join("\n"); $("#fOrac").value = (x.oracao || []).join("\n");
      $("#moreBox").open = !!(x.versiculo || x.reflexao_texto || (x.gratidao || []).length || (x.oracao || []).length);
      fotos = ((x.fotos && x.fotos.length) ? x.fotos : x.foto_url ? [x.foto_url] : []).map((url) => ({ url, view: src(url) }));
      drawFotos();
      $("#saveBtn").textContent = "Salvar alterações"; $("#cancelEdit").hidden = false; count();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    if (del) {
      if (e.target.dataset.armed !== "1") { e.target.dataset.armed = "1"; e.target.textContent = "Confirmar?"; setTimeout(() => { e.target.dataset.armed = ""; e.target.textContent = "Apagar"; }, 4000); return; }
      try { await rpc("missao_apagar", { p_site: C.slug, p_chave: chave, p_id: del }); say("Informativo apagado."); load(); }
      catch (err) { say(err.message); }
    }
  });

  /* fotos: {url} já enviada ou {blob} nova; a primeira é a capa */
  let fotos = [];
  const MAXF = 24;
  function drawFotos() {
    $("#fFotosList").innerHTML = fotos.map((f, i) => `<li><img src="${esc(f.view)}" alt=""><button type="button" data-rm="${i}" aria-label="Remover foto">×</button>${i ? `<button type="button" class="mv" data-cap="${i}" aria-label="Usar como capa">★</button>` : ""}</li>`).join("");
  }
  $("#fFotosList").addEventListener("click", (e) => {
    const rm = e.target.dataset.rm, cp = e.target.dataset.cap;
    if (rm != null) { fotos.splice(+rm, 1); drawFotos(); }
    if (cp != null) { const [f] = fotos.splice(+cp, 1); fotos.unshift(f); drawFotos(); }
  });
  // reduz cada foto no próprio celular antes de enviar (máx. 1600 px, JPEG)
  async function shrink(file) {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const cv = document.createElement("canvas"); cv.width = Math.round(bmp.width * s); cv.height = Math.round(bmp.height * s);
    cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
    return new Promise((res) => cv.toBlob(res, "image/jpeg", 0.85));
  }
  $("#fFotos").addEventListener("change", async (e) => {
    $("#saveErr").textContent = "";
    for (const file of [...e.target.files]) {
      if (fotos.length >= MAXF) { $("#saveErr").textContent = `Máximo de ${MAXF} fotos por mês.`; break; }
      try { const blob = await shrink(file); fotos.push({ blob, view: URL.createObjectURL(blob) }); }
      catch { $("#saveErr").textContent = "Uma das fotos não abriu. Tente JPG ou PNG."; }
      drawFotos();
    }
    e.target.value = "";
  });

  /* formulário */
  const thisMonth = () => new Date().toISOString().slice(0, 7);
  function resetForm() {
    editId = null; fotos = []; drawFotos();
    $("#entryForm").reset(); $("#fMes").value = thisMonth(); $("#moreBox").open = false;
    $("#formTitle").textContent = "Informativo do mês"; $("#saveBtn").textContent = "Publicar no site"; $("#cancelEdit").hidden = true; count();
  }
  $("#cancelEdit").onclick = resetForm;
  const count = () => ($("#count").textContent = `${$("#fTexto").value.length}/4000`);
  $("#fTexto").addEventListener("input", count);
  const linhas = (id) => $(id).value.split("\n").map((x) => x.replace(/^\s*[*•\-–]\s*/, "").trim()).filter(Boolean).slice(0, 15);

  $("#entryForm").addEventListener("submit", async (e) => {
    e.preventDefault(); $("#saveErr").textContent = "";
    const btn = $("#saveBtn"); btn.disabled = true; const old = btn.textContent;
    try {
      const urls = [];
      for (let i = 0; i < fotos.length; i++) {
        const f = fotos[i];
        if (f.url) { urls.push(f.url); continue; }
        btn.textContent = `Enviando foto ${i + 1} de ${fotos.length}…`;
        const fd = new FormData(); fd.append("site", C.slug); fd.append("chave", chave); fd.append("foto", f.blob, "foto.jpg");
        const r = await fetch(`${S.url}/functions/v1/missao-upload`, { method: "POST", headers: { apikey: S.key }, body: fd });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || "Falha ao enviar uma das fotos.");
        f.url = j.url; urls.push(j.url);
      }
      btn.textContent = "Publicando…";
      await rpc("missao_salvar", {
        p_site: C.slug, p_chave: chave, p_id: editId, p_mes: $("#fMes").value + "-01",
        p_titulo: $("#fTitulo").value, p_texto: $("#fTexto").value, p_foto_url: urls[0] || null, p_video_url: $("#fVideo").value || null,
        p_fotos: urls, p_versiculo: $("#fVers").value || null, p_versiculo_ref: $("#fVersRef").value || null,
        p_reflexao_titulo: $("#fRefT").value || null, p_reflexao_texto: $("#fRefX").value || null,
        p_gratidao: linhas("#fGrat"), p_oracao: linhas("#fOrac"),
      });
      say(editId ? "Alterações salvas. Já estão no site." : "Publicado! Já está no site.");
      resetForm(); load();
    } catch (err) { $("#saveErr").textContent = err.message; }
    finally { btn.disabled = false; if (/…$/.test(btn.textContent)) btn.textContent = old; }
  });
})();
