/* =========================================================
   CONFIGURAÇÃO — edite aqui sem mexer no resto do site
   ========================================================= */
const CONFIG = {
  whatsapp: "5547997586908",        // DDI + DDD + número, só dígitos
  metaMensal: 5000,                 // sustento mensal necessário (R$)
  // Quanto já está comprometido por mês pelos mantenedores.
  // Deixe null para esconder a barra de progresso. Ex.: 1850
  comprometidoMensal: null,
  // Código Pix "copia e cola" (gerado para a chave +55 47 99758-6908)
  pixCopiaECola: "00020126360014br.gov.bcb.pix0114+55479975869085204000053039865802BR5925ANA MEIRE RODRIGUES SILVA6006ITAJAI62070503***63041BCC",
};

/* ========================================================= */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const wa = (msg) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;

/* ---------- links de WhatsApp ---------- */
$("#waAfter").href = wa("Olá, Paulo e Ana! Acabei de fazer uma oferta para o Projeto Radical Sertão. 🙏");
$("#waPrayer").href = wa("Olá, Paulo e Ana! Quero receber os motivos de oração e as notícias do Radical Sertão.");
$("#waIntl").href = wa("Hi Paulo and Ana! I live outside Brazil and would like to support the Radical Sertão project. How can I give?");
$("#waFooter").href = wa("Olá, Paulo e Ana! Vim pelo site do Radical Sertão.");

/* ---------- Pix ---------- */
$("#pixCode").textContent = CONFIG.pixCopiaECola;
$("#copyPixCode").dataset.copy = CONFIG.pixCopiaECola;

const toast = $("#toast");
let toastT;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("is-on");
  clearTimeout(toastT);
  toastT = setTimeout(() => toast.classList.remove("is-on"), 2400);
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand("copy"); ta.remove(); return ok;
  }
}
$$(".copy").forEach((btn) => btn.addEventListener("click", async () => {
  const ok = await copyText(btn.dataset.copy);
  if (!ok) return showToast("Não foi possível copiar. Selecione e copie manualmente.");
  btn.textContent = "Copiado ✓"; btn.classList.add("is-done");
  showToast("Copiado! Agora é só colar no app do seu banco.");
  setTimeout(() => { btn.textContent = "Copiar"; btn.classList.remove("is-done"); }, 2200);
}));

/* ---------- meta de sustento (opcional) ---------- */
if (typeof CONFIG.comprometidoMensal === "number") {
  const pct = Math.min(100, (CONFIG.comprometidoMensal / CONFIG.metaMensal) * 100);
  $("#goal").hidden = false;
  $("#goalText").textContent = `${brl(CONFIG.comprometidoMensal)} de ${brl(CONFIG.metaMensal)}`;
  requestAnimationFrame(() => setTimeout(() => { $("#goalBar").style.width = pct + "%"; }, 200));
}

/* ---------- seletor de valor + impacto ---------- */
let valor = 100;
const tiers = $$(".tier[data-v]");
const other = $("#otherValue");
const otherWrap = $(".tier--other");
const ring = $("#ring");
const CIRC = 2 * Math.PI * 52;

function render() {
  const v = Math.max(0, Math.round(valor || 0));
  const pctRaw = (v / CONFIG.metaMensal) * 100;
  const pct = pctRaw >= 10 ? Math.round(pctRaw) : Math.round(pctRaw * 10) / 10;
  const pessoas = v > 0 ? Math.ceil(CONFIG.metaMensal / v) : 0;
  $("#impactPct").textContent = `${String(pct).replace(".", ",")}%`;
  ring.style.strokeDashoffset = CIRC * (1 - Math.min(pctRaw, 100) / 100);
  $("#impactText").innerHTML = v > 0
    ? `Com <strong>${brl(v)}/mês</strong> você sustenta <strong>${String(pct).replace(".", ",")}%</strong> da missão. ` +
      (pessoas > 1 ? `São necessários <strong>${pessoas} mantenedores</strong> como você para completar o sustento.` : `Você completaria todo o sustento mensal. Que bênção!`)
    : `Escolha um valor para ver o impacto da sua parceria.`;
  $("#pledgeBtn").textContent = v > 0 ? `Quero ser mantenedor com ${brl(v)}/mês` : "Quero ser mantenedor";
}

function select(el) {
  tiers.forEach((t) => { t.classList.toggle("is-on", t === el); t.setAttribute("aria-checked", String(t === el)); });
  otherWrap.classList.toggle("is-on", !el);
}
tiers.forEach((t) => t.addEventListener("click", () => { select(t); valor = +t.dataset.v; other.value = ""; render(); }));
other.addEventListener("input", () => { select(null); valor = +other.value; render(); });
other.addEventListener("focus", () => { if (other.value) { select(null); valor = +other.value; render(); } });
ring.style.strokeDasharray = CIRC;
render();

/* ---------- formulário → WhatsApp ---------- */
$("#pledgeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#fName");
  const city = $("#fCity").value.trim();
  if (!name.value.trim()) {
    name.setAttribute("aria-invalid", "true"); name.focus();
    return showToast("Conta pra gente o seu nome 🙂");
  }
  name.removeAttribute("aria-invalid");
  const v = Math.round(valor || 0);
  const msg =
    `Olá, Paulo e Ana! Meu nome é ${name.value.trim()}${city ? ` (${city})` : ""}.\n` +
    `Quero ser mantenedor do Projeto Radical Sertão` + (v > 0 ? ` com ${brl(v)} por mês.` : ".") +
    `\nComo seguimos?`;
  const a = document.createElement("a");
  a.href = wa(msg); a.target = "_blank"; a.rel = "noopener";
  document.body.appendChild(a); a.click(); a.remove();
});

/* ---------- nav / barra mobile ---------- */
const nav = $(".nav");
const mbar = $("#mbar");
const pledgeSec = $("#mantenedor");
const ofertarSec = $("#ofertar");
function onScroll() {
  const y = window.scrollY;
  nav.classList.toggle("is-scrolled", y > 8);
  const inPledge = [pledgeSec, ofertarSec].some((s) => {
    const r = s.getBoundingClientRect(); return r.top < innerHeight * .8 && r.bottom > innerHeight * .2;
  });
  mbar.classList.toggle("is-on", y > innerHeight * .8 && !inPledge);
}
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- lightbox ---------- */
const lb = $("#lightbox");
const lbImg = $("#lightboxImg");
$$(".ph").forEach((b) => b.addEventListener("click", () => {
  const img = $("img", b);
  lbImg.src = b.dataset.full; lbImg.alt = img.alt;
  lb.showModal();
}));
$(".lightbox__close").addEventListener("click", () => lb.close());
lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });

/* ---------- reveal on scroll ---------- */
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const els = $$(".section__head, .pillar, .story, .person, .verse, .tl, .way, .pledge, .pixcard, .promise, .prayer__list li, .faq__list details, .stat");
  els.forEach((el) => el.classList.add("reveal"));
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  els.forEach((el) => io.observe(el));
}
