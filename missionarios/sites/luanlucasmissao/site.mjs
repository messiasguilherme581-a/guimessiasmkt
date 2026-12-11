// Site de Luan Lucas · https://luanlucasmissao.com.br
// Campos vazios ("") ficam escondidos. *texto* = destaque em itálico.
import novembro from "./informativo-2026-11.mjs";

export default {
  slug: "luanlucasmissao",
  dominio: "luanlucasmissao.com.br",
  tema: { ink: "#141210", accent: "#F2B705", accent2: "#FFD24A", sand: "#F2EADC", sand2: "#E6D9C2", clay: "#A9502A", paper: "#FFFBF4", fotoHero: "420px" },
  marca: { nome: "Luan Lucas", sub: "missionário", inicial: "L" },
  seo: {
    titulo: "Luan Lucas · Missionário no Sertão",
    ogTitulo: "Luan Lucas · Até o último povoado",
    descricao: "Missionário do Projeto Radical Sertão (JUVEP) em Piedade do Ouro, Itapetim/PE. Ore, oferte e caminhe comigo.",
  },
  contato: {
    whatsapp: "5547991173357",   // DDI+DDD+número, só dígitos
    whatsappExibido: "(47) 99117-3357",
    email: "luanlucas1875@gmail.com",
    instagram: ["luanlucasmissao"],
  },
  pix: {
    chave: "+5547991173357", chaveExibida: "(47) 99117-3357 (celular)",
    titular: "Luan Lucas Rodrigues Dimas", nomePix: "Luan Lucas R Dimas", cidade: "ITAJAI",
    banco: "Santander", agencia: "", conta: "",
  },
  supabase: { url: "https://uployotkybhafxhtpxib.supabase.co", key: "sb_publishable_4-5rkev6-InWuLJXbLTprQ_uwGFQDXc" },

  hero: {
    tag: "Projeto Radical Sertão · Missão JUVEP",
    titulo: "Você também faz parte da *missão de Deus*.",
    lead: "Sou o Luan, missionário da Comunidade Amar (Itajaí/SC) em Piedade do Ouro, no Sertão de Pernambuco. Quem ora, quem oferta e quem vai planta a mesma semente.",
    foto: "img/luan-hero.jpg", fotoW: 960, fotoH: 1280,
    fotoAlt: "Luan Lucas sorrindo no sertão, com a camiseta 'Até o último povoado'",
    selo: "Até o último povoado",
  },
  verso: {
    texto: "Eu plantei, Apolo regou; mas Deus deu o crescimento.",
    ref: "1 Coríntios 3:6",
    papeis: [
      ["Quem ora", "sustenta o campo de joelhos, de casa."],
      ["Quem oferta", "mantém o missionário no povoado."],
      ["Quem vai", "anuncia onde ainda não há igreja."],
    ],
    nota: "Ninguém é maior ou menor. A missão é do Senhor, e Ele nos dá a graça de fazer parte.",
  },
  campo: {
    menu: "O campo",
    tag: "Onde estou hoje",
    titulo: "Piedade do Ouro, Itapetim/PE",
    sub: "Um povoado do Sertão sem igreja estabelecida. Desde julho de 2026, a 13ª equipe do Radical Sertão vive ali e nos sítios do Santo Agostinho para ver nascer uma igreja.",
    fatos: [["2 anos", "de projeto no campo"], ["13ª", "equipe do Radical Sertão"], ["6 meses", "no povoado em dez/2026"]],
    fotos: [
      { src: "img/pregacao.jpg", w: 789, h: 1400, forma: "tall", legenda: "Pregação", alt: "Luan lendo a Bíblia em um culto à noite no povoado" },
      { src: "img/louvor.jpg", w: 1400, h: 1050, forma: "wide", legenda: "Cultos nas casas", alt: "Culto na porta de uma casa com cadeiras na rua" },
      { src: "img/visita-dona.jpg", w: 1050, h: 1400, legenda: "Visitas", alt: "Luan abraçado a uma senhora do povoado" },
      { src: "img/culto-quintal.jpg", w: 960, h: 1280, legenda: "Cultos no quintal", alt: "Culto à noite em um quintal de terra" },
      { src: "img/criancas-casa.jpg", w: 1050, h: 1400, legenda: "Crianças", alt: "Crianças reunidas em uma casa com fantasias de frutas" },
      { src: "img/estudo-homens.jpg", w: 1050, h: 1400, legenda: "Discipulado", alt: "Homens reunidos em cadeiras para estudo bíblico" },
    ],
  },
  chamado: {
    tag: "Meu chamado",
    titulo: "“Senhor, *eis-me aqui*.”",
    texto: "Nasci em São Paulo e cresci em Itajaí/SC. Na conversão, Deus deixou claro: eu viveria integralmente para os propósitos dEle. Servi como líder de célula e de evangelismo até o Sertão me encontrar.",
    foto: "img/povos.jpg", fotoW: 1050, fotoH: 1400, fotoAlt: "Luan ao lado de um indígena, ambos com cocares",
    passos: [
      { quando: "Jul 2024", onde: "Solidão/PE", texto: "Primeiro projeto da JUVEP. Deus fala ao meu coração sobre o Nordeste." },
      { quando: "Jan 2025", onde: "Prata/PB", texto: "A confirmação que eu buscava em oração." },
      { quando: "Jul–Dez 2025", onde: "Águas Belas/PE", texto: "Seis meses servindo com a 12ª equipe do Radical Sertão." },
      { quando: "Jan 2026", onde: "13ª equipe", texto: "Preparo teológico e missiológico em Serra Talhada/PE. Projetos em Água Branca/PB e Riacho do Meio/PE." },
      { quando: "Jul 2026", onde: "Piedade do Ouro", texto: "Chegada ao campo para plantar uma igreja.", atual: true },
    ],
  },
  diario: {
    sub: "Todo mês, o informativo de campo: o que Deus fez, fotos, reflexão e motivos de oração.",
    // Reserva caso o banco esteja fora do ar. Os meses entram pelo painel /atualizar.
    inicial: [novembro],
  },
  futuro: {
    titulo: "Um chamado para a *vida inteira*.",
    sub: "Não são dois anos. É uma vida servindo no campo, aqui ou entre povos que ainda não conhecem o Evangelho.",
    etapas: [
      { quando: "2026–2027", titulo: "Radical Sertão", texto: "Plantio de igreja em Piedade do Ouro." },
      { quando: "2028", titulo: "Preparação", texto: "Seminário e curso transcultural da JUVEP, inglês, ministério prisional e trabalho com crianças na região de João Pessoa." },
      { quando: "2029 em diante", titulo: "Transcultural", texto: "Formação acadêmica e missionária para servir entre povos não alcançados e a Igreja perseguida." },
    ],
    foto: "img/estrada.jpg", fotoW: 828, fotoH: 463, fotoAlt: "Luan de chapéu em uma estrada de terra do sertão ao entardecer",
  },
  apoio: {
    titulo: "Não existe *valor fixo*.",
    sub: "R$ 20, R$ 50, R$ 100: o que Deus colocar no seu coração, todo mês. E me chama, quero te conhecer e orar com você.",
    valores: [20, 50, 100],
    padrao: 50,
    meta: "R$ 4.000/mês",
    metaRotulo: "Meta de sustento para a próxima etapa",
    dica: "Dica: no app do seu banco, agende um Pix recorrente todo mês.",
  },
  oracao: {
    tag: "Ore comigo",
    titulo: "15 minutos de oração já fazem de você *parte do campo*.",
    itens: [
      "Pelo povo de Piedade, do Sítio Santo Agostinho e pela igreja que vai nascer ali.",
      "Pela 13ª equipe do Radical Sertão: unidade e direção de Deus.",
      "Pela minha família, especialmente pelos meus pais.",
      "Por direção de Deus em cada decisão da próxima etapa.",
      "Por provisão para estudos, capacitação e preparo transcultural.",
    ],
  },
  final: {
    grande: "A missão será cumprida.",
    versiculo: "E este evangelho do Reino será pregado em todo o mundo, em testemunho a todas as nações.",
    ref: "Mateus 24:14",
    cta: "Caminhe comigo",
  },
  rodape: "Luan Lucas Rodrigues Dimas · Missionário da Comunidade Amar (Itajaí/SC) · 13ª equipe do Projeto Radical Sertão, Missão JUVEP",
};
