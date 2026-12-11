// Gera o HTML estático de um site de missionário a partir do seu site.mjs.
// Seções sem dados no config simplesmente não aparecem.

const e = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// *texto* vira destaque <em>
const em = (s = "") => e(s).replace(/\*(.+?)\*/g, "<em>$1</em>");
const img = (src, alt, w, h, extra = "") =>
  `<img src="${e(src)}" alt="${e(alt)}"${w ? ` width="${w}" height="${h}"` : ""} ${extra}>`;

function head(c) {
  const t = c.tema;
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(c.seo.titulo)}</title>
<meta name="description" content="${e(c.seo.descricao)}">
<meta name="theme-color" content="${e(t.ink)}">
<link rel="canonical" href="https://${e(c.dominio)}/">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:url" content="https://${e(c.dominio)}/">
<meta property="og:title" content="${e(c.seo.ogTitulo || c.seo.titulo)}">
<meta property="og:description" content="${e(c.seo.descricao)}">
<meta property="og:image" content="https://${e(c.dominio)}/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Fraunces:ital,opsz,wght@0,9..144,500;1,9..144,400;1,9..144,600&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="styles.css">
<style>:root{--ink:${t.ink};--accent:${t.accent};--accent-2:${t.accent2};--sand:${t.sand};--sand-2:${t.sand2};--clay:${t.clay};--paper:${t.paper};--hero-photo-w:${t.fotoHero || "420px"}}</style>
</head>`;
}

function nav(c) {
  const links = [
    c.campo && ["#campo", c.campo.menu || "O campo"],
    c.chamado && ["#chamado", "Chamado"],
    ["#diario", "Diário"],
    c.futuro && ["#futuro", "Próximos passos"],
  ].filter(Boolean);
  return `<header class="nav">
  <div class="wrap nav__in">
    <a class="logo" href="#top">${e(c.marca.nome)}<span>${e(c.marca.sub)}</span></a>
    <nav class="nav__links" aria-label="Seções">${links.map(([h, l]) => `<a href="${h}">${e(l)}</a>`).join("")}</nav>
    <a class="btn btn--y btn--sm" href="#apoiar" data-wa="apoiar">Quero apoiar</a>
  </div>
</header>`;
}

const hero = (h) => `<section class="hero">
  <div class="wrap hero__grid">
    <div class="hero__copy">
      <p class="tag">${e(h.tag)}</p>
      <h1>${em(h.titulo)}</h1>
      <p class="hero__lead">${e(h.lead)}</p>
      <div class="ctas">
        <a class="btn btn--y" href="#apoiar" data-wa="mantenedor">Quero ser mantenedor</a>
        <a class="btn btn--line" href="#oracao" data-wa="orar">Quero orar</a>
      </div>
    </div>
    <figure class="hero__photo">
      ${img(h.foto, h.fotoAlt, h.fotoW, h.fotoH, 'fetchpriority="high"')}
      ${h.selo ? `<figcaption>${e(h.selo)}</figcaption>` : ""}
    </figure>
  </div>
</section>`;

const verso = (v) => `<section class="verse-band">
  <div class="wrap">
    <blockquote>“${e(v.texto)}”</blockquote>
    <p class="ref">${e(v.ref)}</p>
    ${v.papeis ? `<div class="roles">${v.papeis.map(([b, s]) => `<div class="role"><b>${e(b)}</b><span>${e(s)}</span></div>`).join("")}</div>` : ""}
    ${v.nota ? `<p class="roles__note">${e(v.nota)}</p>` : ""}
  </div>
</section>`;

const campo = (c) => `<section class="sec" id="campo">
  <div class="wrap">
    <div class="head">
      <p class="tag tag--dark">${e(c.tag)}</p>
      <h2>${e(c.titulo)}</h2>
      <p class="head__sub">${e(c.sub)}</p>
    </div>
    ${c.fatos ? `<ul class="facts">${c.fatos.map(([b, s]) => `<li><b>${e(b)}</b><span>${e(s)}</span></li>`).join("")}</ul>` : ""}
    ${c.fotos ? `<div class="mosaic">${c.fotos.map((f) => `<figure class="m${f.forma ? " m--" + f.forma : ""}">${img(f.src, f.alt, f.w, f.h, 'loading="lazy"')}${f.legenda ? `<figcaption>${e(f.legenda)}</figcaption>` : ""}</figure>`).join("")}</div>` : ""}
  </div>
</section>`;

const chamado = (c) => `<section class="sec sec--sand" id="chamado">
  <div class="wrap split">
    <div>
      <p class="tag tag--dark">${e(c.tag || "Chamado")}</p>
      <h2>${em(c.titulo)}</h2>
      <p class="lead">${e(c.texto)}</p>
      ${c.foto ? `<figure class="chamado__photo">${img(c.foto, c.fotoAlt, c.fotoW, c.fotoH, 'loading="lazy"')}</figure>` : ""}
    </div>
    <ol class="steps">${c.passos.map((p) => `<li${p.atual ? ' class="now"' : ""}><span>${e(p.quando)}</span><b>${e(p.onde)}</b><p>${e(p.texto)}</p></li>`).join("")}</ol>
  </div>
</section>`;

const diario = (d = {}) => `<section class="sec" id="diario">
  <div class="wrap">
    <div class="head">
      <p class="tag tag--dark">Diário de campo</p>
      <h2>${e(d.titulo || "Notícias do campo")}</h2>
      <p class="head__sub">${e(d.sub || "Todo mês, um relato do que Deus tem feito no campo.")}</p>
    </div>
    <div class="diary" id="diary"><p class="diary__empty">${e(d.vazio || "Em breve, o primeiro relato do campo.")}</p></div>
  </div>
</section>`;

const futuro = (f) => `<section class="sec sec--ink" id="futuro">
  <div class="wrap">
    <div class="head">
      <p class="tag">${e(f.tag || "Próximos passos")}</p>
      <h2>${em(f.titulo)}</h2>
      <p class="head__sub">${e(f.sub)}</p>
    </div>
    <div class="road">${f.etapas.map((x) => `<div class="road__item"><span>${e(x.quando)}</span><b>${e(x.titulo)}</b><p>${e(x.texto)}</p></div>`).join("")}</div>
    ${f.foto ? `<figure class="futuro__photo">${img(f.foto, f.fotoAlt, f.fotoW, f.fotoH, 'loading="lazy"')}</figure>` : ""}
  </div>
</section>`;

const apoio = (a, nome) => `<section class="sec" id="apoiar">
  <div class="wrap">
    <div class="head">
      <p class="tag tag--dark">Seja mantenedor</p>
      <h2>${em(a.titulo)}</h2>
      <p class="head__sub">${e(a.sub)}</p>
    </div>
    <div class="give">
      <div class="card card--pick">
        <p class="card__label" id="amtLabel">Quanto por mês?</p>
        <div class="amts" role="radiogroup" aria-labelledby="amtLabel">
          ${a.valores.map((v) => `<button class="amt${v === a.padrao ? " is-on" : ""}" role="radio" aria-checked="${v === a.padrao}" data-v="${v}">R$ ${v}</button>`).join("")}
          <label class="amt amt--other"><span>Outro</span><input id="amtOther" type="number" inputmode="numeric" min="5" placeholder="R$" aria-label="Outro valor mensal"></label>
        </div>
        <label class="field" for="pName">Seu nome</label>
        <input class="input" id="pName" autocomplete="name" placeholder="Como podemos te chamar?">
        <button class="btn btn--y btn--block" id="pBtn">Quero ser mantenedor</button>
        <p class="tiny">Abre uma conversa no WhatsApp com ${e(nome)}. Você não paga nada agora.</p>
        ${a.meta ? `<p class="goal">${e(a.metaRotulo || "Meta de sustento mensal")}: <b>${e(a.meta)}</b></p>` : ""}
      </div>
      <div class="card card--pix" id="pixCard" hidden>
        <p class="card__label">Ofertar via Pix</p>
        <div class="qr" id="qr" aria-label="QR Code Pix"></div>
        <div class="row"><div><span>Chave Pix</span><b id="pixKeyTxt"></b></div><button class="copy" id="copyKey">Copiar</button></div>
        <div class="row"><div><span>Pix copia e cola</span><b class="mono" id="pixCodeTxt"></b></div><button class="copy" id="copyCode">Copiar</button></div>
        <details class="bank" id="bank"><summary>Dados bancários</summary><dl id="bankList"></dl></details>
        ${a.dica ? `<p class="pix__tip">${e(a.dica)}</p>` : ""}
        <a class="btn btn--y btn--block" href="#contact" data-wa="ofertei" hidden>Avisar que ofertei</a>
      </div>
      <div class="card card--pix card--pending" id="pixPending">
        <p class="card__label">Fazer uma oferta</p>
        <p class="pend__wa" hidden>Me chama no WhatsApp que eu te passo os dados para a oferta, única ou mensal.</p>
        <p class="pend__no">Os dados para oferta estarão aqui em breve. Enquanto isso, fale conosco pelos contatos abaixo.</p>
        <a class="btn btn--y btn--block" href="#contact" data-wa="ofertar" hidden>Quero ofertar pelo WhatsApp</a>
      </div>
    </div>
    <ul class="contact" id="contact"></ul>
  </div>
</section>`;

const oracao = (o) => `<section class="sec sec--sand" id="oracao">
  <div class="wrap split split--pray">
    <div>
      <p class="tag tag--dark">${e(o.tag || "Ore conosco")}</p>
      <h2>${em(o.titulo)}</h2>
    </div>
    <ul class="pray">${o.itens.map((i) => `<li>${e(i)}</li>`).join("")}</ul>
  </div>
</section>`;

const final = (f) => `<section class="final">
  <div class="wrap">
    <p class="final__big">${e(f.grande)}</p>
    <blockquote>“${e(f.versiculo)}”</blockquote>
    <p class="ref">${e(f.ref)}</p>
    <a class="btn btn--y" href="#apoiar" data-wa="apoiar">${e(f.cta || "Caminhe conosco")}</a>
  </div>
</section>`;

export function renderSite(c) {
  // Só o que o navegador precisa em tempo de execução
  const runtime = {
    slug: c.slug, nome: c.marca.nome, nomeMsg: c.nomeMensagem || c.marca.nome, contato: c.contato, pix: c.pix,
    padrao: c.apoio.padrao, supabase: c.supabase, diarioInicial: (c.diario && c.diario.inicial) || [],
  };
  return `${head(c)}
<body>
${nav(c)}
<main id="top">
${hero(c.hero)}
${c.verso ? verso(c.verso) : ""}
${c.campo ? campo(c.campo) : ""}
${c.chamado ? chamado(c.chamado) : ""}
${diario(c.diario)}
${c.futuro ? futuro(c.futuro) : ""}
${apoio(c.apoio, c.marca.nome)}
${c.oracao ? oracao(c.oracao) : ""}
${c.final ? final(c.final) : ""}
</main>
<footer class="foot">
  <div class="wrap foot__in">
    <p><b>${e(c.marca.nome)}</b> · ${e(c.rodape)}</p>
    <p id="footContact"></p>
  </div>
</footer>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script id="site-data" type="application/json">${JSON.stringify(runtime).replace(/</g, "\\u003c")}</script>
<script src="vendor/qrcode.js"></script>
<script src="app.js"></script>
</body>
</html>
`;
}

export function renderAdmin(c) {
  const runtime = { slug: c.slug, nome: c.marca.nome, dominio: c.dominio, supabase: c.supabase };
  return `${head({ ...c, seo: { ...c.seo, titulo: `Atualizar diário · ${c.marca.nome}` } }).replace("<meta name=\"description\"", '<meta name="robots" content="noindex, nofollow">\n<meta name="description"')}
<body class="admin">
<header class="nav solid"><div class="wrap nav__in"><a class="logo" href="./">${e(c.marca.nome)}<span>diário</span></a><a class="btn btn--line btn--sm" href="./#diario">Ver o site</a></div></header>
<main class="wrap admin__main">
  <section id="login" class="admin__card">
    <h1>Atualizar o diário de campo</h1>
    <p class="muted">Digite a chave de edição de ${e(c.marca.nome)}. Ela fica salva neste aparelho.</p>
    <form id="loginForm">
      <label class="field" for="chave">Chave de edição</label>
      <input class="input" id="chave" autocomplete="current-password" autocapitalize="off" spellcheck="false" placeholder="xxxx-xxxx-xxxx" required>
      <button class="btn btn--y btn--block" type="submit">Entrar</button>
      <p class="err" id="loginErr" role="alert"></p>
    </form>
  </section>

  <section id="editor" class="admin__card" hidden>
    <div class="admin__top"><h1 id="formTitle">Novo relato do mês</h1><button class="linkbtn" id="logout" type="button">Sair</button></div>
    <form id="entryForm">
      <label class="field" for="fMes">Mês</label>
      <input class="input" id="fMes" type="month" required>
      <label class="field" for="fTitulo">Título</label>
      <input class="input" id="fTitulo" maxlength="120" placeholder="Ex.: A primeira célula no povoado" required>
      <label class="field" for="fTexto">Relato <span class="muted" id="count">0/1200</span></label>
      <textarea class="input" id="fTexto" rows="7" maxlength="1200" placeholder="O que Deus fez este mês? O que Ele tem falado ao seu coração? Escreva curto: 4 a 6 frases." required></textarea>
      <label class="field" for="fFoto">Foto (opcional)</label>
      <input class="input" id="fFoto" type="file" accept="image/*">
      <img id="fPreview" class="admin__preview" alt="" hidden>
      <label class="field" for="fVideo">Vídeo (opcional): link do YouTube ou Instagram</label>
      <input class="input" id="fVideo" type="url" placeholder="https://youtu.be/...">
      <button class="btn btn--y btn--block" type="submit" id="saveBtn">Publicar no site</button>
      <button class="linkbtn" type="button" id="cancelEdit" hidden>Cancelar edição</button>
      <p class="err" id="saveErr" role="alert"></p>
    </form>
    <h2 class="admin__h2">Publicados</h2>
    <ul class="admin__list" id="list"><li class="muted">Carregando…</li></ul>
  </section>
</main>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script id="site-data" type="application/json">${JSON.stringify(runtime).replace(/</g, "\\u003c")}</script>
<script src="atualizar.js"></script>
</body>
</html>
`;
}
