// Site de Paulo & Ana Meire · https://missaoadois.com.br
// Campos vazios ("") ficam escondidos. *texto* = destaque em itálico.
export default {
  slug: "missaoadois",
  dominio: "missaoadois.com.br",
  tema: { ink: "#2B1D14", accent: "#E9A23B", accent2: "#F5C36B", sand: "#F4EBDD", sand2: "#E8D8C0", clay: "#9A4A26", paper: "#FFFAF2", fotoHero: "360px" },
  nomeMensagem: "Paulo e Ana Meire",
  marca: { nome: "Missão a Dois", sub: "Paulo & Ana Meire", inicial: "M" },
  seo: {
    titulo: "Missão a Dois · Paulo & Ana Meire no Sertão",
    ogTitulo: "Missão a Dois · Há 5 mil povoados sem igreja. Nós vamos.",
    descricao: "Paulo e Ana Meire, missionários da Comunidade Amar no Projeto Radical Sertão 2026/2027. Seja mantenedor, ore e acompanhe o campo.",
  },
  contato: {
    whatsapp: "5547997586908",
    whatsappExibido: "(47) 99758-6908",
    email: "",
    instagram: ["paulo.alves.digla", "ana.meirealves"],
  },
  pix: {
    chave: "+5547997586908", chaveExibida: "(47) 99758-6908",
    titular: "Ana Meire Rodrigues Silva", cidade: "ITAJAI",
    banco: "Sicredi", agencia: "2606", conta: "37536-2 (corrente)",
  },
  supabase: { url: "https://uployotkybhafxhtpxib.supabase.co", key: "sb_publishable_4-5rkev6-InWuLJXbLTprQ_uwGFQDXc" },

  hero: {
    tag: "Projeto Radical Sertão 2026/2027",
    titulo: "Há 5 mil povoados sem igreja. *Nós vamos.*",
    lead: "Somos Paulo e Ana Meire, missionários da Comunidade Amar (Itajaí/SC). Você vem com a gente? Orando, cuidando e ofertando todo mês.",
    foto: "img/casal-formal.jpg", fotoW: 416, fotoH: 348,
    fotoAlt: "Paulo e Ana Meire, missionários do Projeto Radical Sertão",
    selo: "Missão a dois",
  },
  verso: {
    texto: "A obediência é melhor do que o sacrifício.",
    ref: "1 Samuel 15:22",
    papeis: [
      ["Orando", "por nós, pelo município e pela equipe em campo."],
      ["Cuidando", "com uma palavra, uma ligação, amizade."],
      ["Ofertando", "todo mês, para permanecermos no campo."],
    ],
    nota: "Missionário no campo e mantenedor em casa fazem parte da mesma obra.",
  },
  campo: {
    menu: "A missão",
    tag: "Radical Sertão",
    titulo: "Milhares de sertanejos nunca ouviram o evangelho.",
    sub: "O Radical Sertão (JUVEP) envia missionários para morar nos povoados, servir e anunciar Jesus onde ainda não há igreja. Em 2026 e 2027, esse é o nosso endereço.",
    fatos: [["~5.000", "povoados sem igreja no Nordeste"], ["2 anos", "de campo, 2026/2027"], ["4", "projetos de férias vividos"]],
    fotos: [
      { src: "img/2025-1.jpg", w: 278, h: 210, legenda: "Águas Belas/PE · 2025", alt: "Equipe missionária em Águas Belas, 2025" },
      { src: "img/2023-2.jpg", w: 274, h: 250, legenda: "Ibimirim/PE · 2023", alt: "Projeto missionário em Ibimirim, 2023" },
      { src: "img/2022-4.jpg", w: 268, h: 266, legenda: "Carnaubeira da Penha · 2022", alt: "Projeto missionário em Carnaubeira da Penha, 2022" },
      { src: "img/2020-1.jpg", w: 284, h: 210, legenda: "Porto da Folha/SE · 2020", alt: "Projeto missionário em Porto da Folha, 2020" },
    ],
  },
  chamado: {
    tag: "Nosso chamado",
    titulo: "Um sonho que Deus *confirmou nos dois*.",
    texto: "No primeiro Projeto de Férias, Deus despertou na Ana o desejo do Radical. Anos depois, já com o Paulo, o Senhor falou fortemente com ele também. Hoje entendemos: o Radical é parte do propósito de Deus para nós.",
    passos: [
      { quando: "Jan 2020", onde: "Porto da Folha/SE", texto: "71º Projeto Missionário da JUVEP." },
      { quando: "Jan 2022", onde: "Carnaubeira da Penha/PE", texto: "73º Projeto Missionário." },
      { quando: "Jan 2023", onde: "Ibimirim/PE", texto: "75º Projeto Missionário." },
      { quando: "Jul 2025", onde: "Águas Belas/PE", texto: "80º PM. Onde Deus falou fortemente com o Paulo." },
      { quando: "2026–2027", onde: "Radical Sertão", texto: "Dois anos vivendo no campo. Começa com a sua parceria.", atual: true },
    ],
  },
  diario: {
    titulo: "Notícias e prestação de contas",
    sub: "Todo mês: o que Deus fez no campo, fotos e como o sustento foi aplicado.",
    vazio: "O primeiro relato do campo chega em breve.",
    inicial: [],
  },
  apoio: {
    titulo: "R$ 5.000 por mês. *Cada um carrega uma parte.*",
    sub: "Precisamos de um sustento mensal recebido até o dia 10. Escolha um valor e a gente continua a conversa no WhatsApp.",
    valores: [30, 50, 100, 200, 500],
    padrao: 100,
    meta: "R$ 5.000/mês, até o dia 10",
    dica: "Dica: no app do seu banco, agende um Pix recorrente até o dia 10. Depois, nos avise no WhatsApp para te incluirmos nas notícias do campo.",
  },
  oracao: {
    tag: "Ore conosco",
    titulo: "Sua oração já faz de você *parte desta missão*.",
    itens: [
      "Por este novo ciclo em nossas vidas.",
      "Pelo município onde vamos atuar e pelos povos originários da região.",
      "Pela equipe que já está em campo.",
      "Pelo levantamento do sustento mensal até o dia 10.",
    ],
  },
  final: {
    grande: "Ninguém vai ao campo sozinho.",
    versiculo: "E este evangelho do Reino será pregado em todo o mundo, em testemunho a todas as nações.",
    ref: "Mateus 24:14",
    cta: "Caminhe com a gente",
  },
  rodape: "Paulo & Ana Meire · Comunidade Amar, Itajaí/SC · Projeto Radical Sertão, Missão JUVEP",
};
