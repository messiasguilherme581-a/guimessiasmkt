(() => {
  const C = JSON.parse(document.getElementById("site-data").textContent);
  const S = C.supabase;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const KEY = `missao-chave-${C.slug}`;
  const store = { get: () => { try { return localStorage.getItem(KEY) || ""; } catch { return ""; } }, set: (v) => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch {} } };
  const toast = $("#toast"); let tt;
  const say = (m) => { toast.textContent = m; toast.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("on"), 3000); };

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
  const mesLabel = (iso) => { const d = new Date(iso + "T12:00:00"); const s = d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }).replace(" de ", " "); return s[0].toUpperCase() + s.slice(1); };
  async function load() {
    const r = await fetch(`${S.url}/rest/v1/missao_diario?site=eq.${C.slug}&select=id,mes,titulo,texto,foto_url,video_url&order=mes.desc,created_at.desc`, { headers: { apikey: S.key } });
    entries = r.ok ? await r.json() : [];
    $("#list").innerHTML = entries.length ? entries.map((x) => `<li>
      ${x.foto_url ? `<img src="${esc(/^img\//.test(x.foto_url) ? "./" + x.foto_url : x.foto_url)}" alt="">` : ""}
      <div><b>${esc(x.titulo)}</b><small>${esc(mesLabel(x.mes))}</small></div>
      <span class="acts"><button class="linkbtn" data-edit="${x.id}">Editar</button><button class="linkbtn" data-del="${x.id}">Apagar</button></span>
    </li>`).join("") : `<li class="muted">Nenhum relato publicado ainda.</li>`;
  }
  $("#list").addEventListener("click", async (e) => {
    const ed = e.target.dataset.edit, del = e.target.dataset.del;
    if (ed) {
      const x = entries.find((y) => y.id === ed); if (!x) return;
      editId = x.id; $("#formTitle").textContent = "Editar relato";
      $("#fMes").value = x.mes.slice(0, 7); $("#fTitulo").value = x.titulo; $("#fTexto").value = x.texto; $("#fVideo").value = x.video_url || "";
      keepFoto = x.foto_url || ""; preview(keepFoto ? (/^img\//.test(keepFoto) ? "./" + keepFoto : keepFoto) : "");
      $("#saveBtn").textContent = "Salvar alterações"; $("#cancelEdit").hidden = false; count();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    if (del) {
      if (e.target.dataset.armed !== "1") { e.target.dataset.armed = "1"; e.target.textContent = "Confirmar?"; setTimeout(() => { e.target.dataset.armed = ""; e.target.textContent = "Apagar"; }, 4000); return; }
      try { await rpc("missao_apagar", { p_site: C.slug, p_chave: chave, p_id: del }); say("Relato apagado."); load(); }
      catch (err) { say(err.message); }
    }
  });

  /* formulário */
  let fotoBlob = null, keepFoto = "";
  const thisMonth = () => new Date().toISOString().slice(0, 7);
  function resetForm() {
    editId = null; fotoBlob = null; keepFoto = "";
    $("#entryForm").reset(); $("#fMes").value = thisMonth(); preview("");
    $("#formTitle").textContent = "Novo relato do mês"; $("#saveBtn").textContent = "Publicar no site"; $("#cancelEdit").hidden = true; count();
  }
  $("#cancelEdit").onclick = resetForm;
  const count = () => ($("#count").textContent = `${$("#fTexto").value.length}/1200`);
  $("#fTexto").addEventListener("input", count);
  function preview(src) { const p = $("#fPreview"); if (src) { p.src = src; p.hidden = false; } else { p.removeAttribute("src"); p.hidden = true; } }

  // reduz a foto no próprio celular antes de enviar (máx. 1600 px, JPEG)
  $("#fFoto").addEventListener("change", async (e) => {
    const file = e.target.files[0]; fotoBlob = null; if (!file) return;
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      const s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const cv = document.createElement("canvas"); cv.width = Math.round(bmp.width * s); cv.height = Math.round(bmp.height * s);
      cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
      fotoBlob = await new Promise((res) => cv.toBlob(res, "image/jpeg", 0.85));
      preview(URL.createObjectURL(fotoBlob));
    } catch { $("#saveErr").textContent = "Não consegui abrir essa foto. Tente outra (JPG ou PNG)."; }
  });

  $("#entryForm").addEventListener("submit", async (e) => {
    e.preventDefault(); $("#saveErr").textContent = "";
    const btn = $("#saveBtn"); btn.disabled = true; const old = btn.textContent; btn.textContent = "Publicando…";
    try {
      let foto = keepFoto;
      if (fotoBlob) {
        const fd = new FormData(); fd.append("site", C.slug); fd.append("chave", chave); fd.append("foto", fotoBlob, "foto.jpg");
        const r = await fetch(`${S.url}/functions/v1/missao-upload`, { method: "POST", headers: { apikey: S.key }, body: fd });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || "Falha ao enviar a foto.");
        foto = j.url;
      }
      await rpc("missao_salvar", {
        p_site: C.slug, p_chave: chave, p_id: editId, p_mes: $("#fMes").value + "-01",
        p_titulo: $("#fTitulo").value, p_texto: $("#fTexto").value, p_foto_url: foto || null, p_video_url: $("#fVideo").value || null,
      });
      say(editId ? "Alterações salvas. Já estão no site." : "Publicado! Já está no site.");
      resetForm(); load();
    } catch (err) { $("#saveErr").textContent = err.message; }
    finally { btn.disabled = false; if (btn.textContent === "Publicando…") btn.textContent = old; }
  });
})();
