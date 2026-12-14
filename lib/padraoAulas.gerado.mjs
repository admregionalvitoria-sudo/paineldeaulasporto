// GERADO por npm run gerar:padrao a partir de lib/padraoAulas.ts. Não edite à mão.

// utils/roomFormatter.ts
var CANONICAL_SALAS = [
  "Sala de Aula 01 \u2014 Espa\xE7o Defini\xE7\xE3o \u2014 Sala Estruturar",
  "Sala de Aula 02 \u2014 Espa\xE7o Defini\xE7\xE3o \u2014 Sala Aprimorar",
  "Sala de Aula 03 \u2014 Espa\xE7o Defini\xE7\xE3o \u2014 Sala Fortalecer",
  "Sala de Aula 04 \u2014 Espa\xE7o Defini\xE7\xE3o \u2014 Sala Explorar",
  "Sala de Aula 05 \u2014 Espa\xE7o Empatia \u2014 Sala Observar",
  "Sala de Aula 06 \u2014 Espa\xE7o Empatia \u2014 Sala Compreender",
  "Sala de Aula 07 \u2014 Espa\xE7o Empatia \u2014 Sala Conectar",
  "Sala de Aula 08 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Inovar",
  "Sala de Aula 09 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Inspirar",
  "Sala de Aula 10 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Evoluir",
  "Sala de Aula 11 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Expandir",
  "Sala de Aula 12 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Criar",
  "Sala de Aula 13 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Planejar",
  "Sala de Aula 14 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Organizar",
  "Laborat\xF3rio 01 \u2014 Espa\xE7o Prototipagem \u2014 Lab. Prototipar",
  "Laborat\xF3rio 02 \u2014 Espa\xE7o Log\xEDstica \u2014 Lab. Movimentar",
  "Laborat\xF3rio 03 \u2014 Espa\xE7o Prototipagem \u2014 Lab. Integrar",
  "Laborat\xF3rio 04 \u2014 Espa\xE7o Teste e Implementa\xE7\xE3o \u2014 Lab. Impulsionar",
  "Laborat\xF3rio 05 \u2014 Espa\xE7o Teste e Implementa\xE7\xE3o \u2014 Lab. Valorizar",
  "Laborat\xF3rio 06 \u2014 Espa\xE7o Prototipagem \u2014 Lab. Transformar",
  "Laborat\xF3rio 07 \u2014 Espa\xE7o Prototipagem \u2014 Lab. Experimentar",
  "Laborat\xF3rio 08 \u2014 Espa\xE7o Teste e Implementa\xE7\xE3o \u2014 Lab. Otimizar",
  "Laborat\xF3rio 09 \u2014 Espa\xE7o Teste e Implementa\xE7\xE3o \u2014 Lab. Validar",
  "Laborat\xF3rio 10 \u2014 Espa\xE7o Empatia \u2014 Sala Compartilhar",
  "Laborat\xF3rio 11 \u2014 Espa\xE7o Empatia \u2014 Sala Colaborar",
  "SENAI LAB \u2014 SENAI LAB \u2014 SENAI LAB"
];
var SALAS_MAP = {
  1: "Sala de Aula 01 \u2014 Espa\xE7o Defini\xE7\xE3o \u2014 Sala Estruturar",
  2: "Sala de Aula 02 \u2014 Espa\xE7o Defini\xE7\xE3o \u2014 Sala Aprimorar",
  3: "Sala de Aula 03 \u2014 Espa\xE7o Defini\xE7\xE3o \u2014 Sala Fortalecer",
  4: "Sala de Aula 04 \u2014 Espa\xE7o Defini\xE7\xE3o \u2014 Sala Explorar",
  5: "Sala de Aula 05 \u2014 Espa\xE7o Empatia \u2014 Sala Observar",
  6: "Sala de Aula 06 \u2014 Espa\xE7o Empatia \u2014 Sala Compreender",
  7: "Sala de Aula 07 \u2014 Espa\xE7o Empatia \u2014 Sala Conectar",
  8: "Sala de Aula 08 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Inovar",
  9: "Sala de Aula 09 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Inspirar",
  10: "Sala de Aula 10 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Evoluir",
  11: "Sala de Aula 11 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Expandir",
  12: "Sala de Aula 12 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Criar",
  13: "Sala de Aula 13 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Planejar",
  14: "Sala de Aula 14 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Organizar"
};
var LABS_MAP = {
  1: "Laborat\xF3rio 01 \u2014 Espa\xE7o Prototipagem \u2014 Lab. Prototipar",
  2: "Laborat\xF3rio 02 \u2014 Espa\xE7o Log\xEDstica \u2014 Lab. Movimentar",
  3: "Laborat\xF3rio 03 \u2014 Espa\xE7o Prototipagem \u2014 Lab. Integrar",
  4: "Laborat\xF3rio 04 \u2014 Espa\xE7o Teste e Implementa\xE7\xE3o \u2014 Lab. Impulsionar",
  5: "Laborat\xF3rio 05 \u2014 Espa\xE7o Teste e Implementa\xE7\xE3o \u2014 Lab. Valorizar",
  6: "Laborat\xF3rio 06 \u2014 Espa\xE7o Prototipagem \u2014 Lab. Transformar",
  7: "Laborat\xF3rio 07 \u2014 Espa\xE7o Prototipagem \u2014 Lab. Experimentar",
  8: "Laborat\xF3rio 08 \u2014 Espa\xE7o Teste e Implementa\xE7\xE3o \u2014 Lab. Otimizar",
  9: "Laborat\xF3rio 09 \u2014 Espa\xE7o Teste e Implementa\xE7\xE3o \u2014 Lab. Validar",
  10: "Laborat\xF3rio 10 \u2014 Espa\xE7o Empatia \u2014 Sala Compartilhar",
  11: "Laborat\xF3rio 11 \u2014 Espa\xE7o Empatia \u2014 Sala Colaborar"
};
var KEYWORD_MAP = [
  // Nomes conceituais de salas
  { regex: /ESTRUTURAR/i, canonical: "Sala de Aula 01 \u2014 Espa\xE7o Defini\xE7\xE3o \u2014 Sala Estruturar" },
  { regex: /APRIMORAR/i, canonical: "Sala de Aula 02 \u2014 Espa\xE7o Defini\xE7\xE3o \u2014 Sala Aprimorar" },
  { regex: /FORTALECER/i, canonical: "Sala de Aula 03 \u2014 Espa\xE7o Defini\xE7\xE3o \u2014 Sala Fortalecer" },
  { regex: /EXPLORAR/i, canonical: "Sala de Aula 04 \u2014 Espa\xE7o Defini\xE7\xE3o \u2014 Sala Explorar" },
  { regex: /OBSERVAR/i, canonical: "Sala de Aula 05 \u2014 Espa\xE7o Empatia \u2014 Sala Observar" },
  { regex: /COMPREENDER/i, canonical: "Sala de Aula 06 \u2014 Espa\xE7o Empatia \u2014 Sala Compreender" },
  { regex: /CONECTAR/i, canonical: "Sala de Aula 07 \u2014 Espa\xE7o Empatia \u2014 Sala Conectar" },
  { regex: /INOVAR/i, canonical: "Sala de Aula 08 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Inovar" },
  { regex: /INSPIRAR/i, canonical: "Sala de Aula 09 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Inspirar" },
  { regex: /EVOLUIR/i, canonical: "Sala de Aula 10 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Evoluir" },
  { regex: /EXPANDIR/i, canonical: "Sala de Aula 11 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Expandir" },
  { regex: /CRIAR/i, canonical: "Sala de Aula 12 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Criar" },
  { regex: /PLANEJAR/i, canonical: "Sala de Aula 13 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Planejar" },
  { regex: /ORGANIZAR/i, canonical: "Sala de Aula 14 \u2014 Espa\xE7o Idea\xE7\xE3o \u2014 Sala Organizar" },
  // Nomes conceituais de laboratórios
  { regex: /PROTOTIPAR/i, canonical: "Laborat\xF3rio 01 \u2014 Espa\xE7o Prototipagem \u2014 Lab. Prototipar" },
  { regex: /MOVIMENTAR|LOG[IÍ]STICA/i, canonical: "Laborat\xF3rio 02 \u2014 Espa\xE7o Log\xEDstica \u2014 Lab. Movimentar" },
  { regex: /INTEGRAR/i, canonical: "Laborat\xF3rio 03 \u2014 Espa\xE7o Prototipagem \u2014 Lab. Integrar" },
  { regex: /IMPULSIONAR/i, canonical: "Laborat\xF3rio 04 \u2014 Espa\xE7o Teste e Implementa\xE7\xE3o \u2014 Lab. Impulsionar" },
  { regex: /VALORIZAR/i, canonical: "Laborat\xF3rio 05 \u2014 Espa\xE7o Teste e Implementa\xE7\xE3o \u2014 Lab. Valorizar" },
  { regex: /TRANSFORMAR/i, canonical: "Laborat\xF3rio 06 \u2014 Espa\xE7o Prototipagem \u2014 Lab. Transformar" },
  { regex: /EXPERIMENTAR/i, canonical: "Laborat\xF3rio 07 \u2014 Espa\xE7o Prototipagem \u2014 Lab. Experimentar" },
  { regex: /OTIMIZAR/i, canonical: "Laborat\xF3rio 08 \u2014 Espa\xE7o Teste e Implementa\xE7\xE3o \u2014 Lab. Otimizar" },
  { regex: /VALIDAR/i, canonical: "Laborat\xF3rio 09 \u2014 Espa\xE7o Teste e Implementa\xE7\xE3o \u2014 Lab. Validar" },
  { regex: /COMPARTILHAR/i, canonical: "Laborat\xF3rio 10 \u2014 Espa\xE7o Empatia \u2014 Sala Compartilhar" },
  { regex: /COLABORAR/i, canonical: "Laborat\xF3rio 11 \u2014 Espa\xE7o Empatia \u2014 Sala Colaborar" },
  // SENAI LAB
  { regex: /SENAI\s*[-_]?\s*LAB/i, canonical: "SENAI LAB \u2014 SENAI LAB \u2014 SENAI LAB" }
];
function formatarNomeSala(salaRaw) {
  if (!salaRaw || typeof salaRaw !== "string") return "";
  const trimmed = salaRaw.trim();
  if (!trimmed) return "";
  const exactMatch = CANONICAL_SALAS.find((s) => s.toLowerCase() === trimmed.toLowerCase());
  if (exactMatch) return exactMatch;
  if (/SENAI\s*[-_]?\s*LAB/i.test(trimmed)) {
    return "SENAI LAB \u2014 SENAI LAB \u2014 SENAI LAB";
  }
  for (const item of KEYWORD_MAP) {
    if (item.regex.test(trimmed)) {
      return item.canonical;
    }
  }
  const labMatch = trimmed.match(/(?:LAB(?:ORAT[OÓ]RIO)?)\s*[-_.]?\s*(\d+)/i);
  if (labMatch) {
    const num = parseInt(labMatch[1], 10);
    if (LABS_MAP[num]) {
      return LABS_MAP[num];
    }
    const numPad = num < 10 ? `0${num}` : `${num}`;
    return `Laborat\xF3rio ${numPad}`;
  }
  const salaPrefixMatch = trimmed.match(/SALA(?:\s+DE\s+AULA)?\s*[-_.]?\s*(\d+)/i);
  if (salaPrefixMatch) {
    const num = parseInt(salaPrefixMatch[1], 10);
    if (SALAS_MAP[num]) {
      return SALAS_MAP[num];
    }
    const numPad = num < 10 ? `0${num}` : `${num}`;
    return `Sala de Aula ${numPad}`;
  }
  const sNumMatch = trimmed.match(/(?:^|[-_\s/°º])S\s*[-_.]?\s*(\d{1,2})(?:$|[-_\s/])/i);
  if (sNumMatch) {
    const num = parseInt(sNumMatch[1], 10);
    if (SALAS_MAP[num]) {
      return SALAS_MAP[num];
    }
    const numPad = num < 10 ? `0${num}` : `${num}`;
    return `Sala de Aula ${numPad}`;
  }
  if (trimmed.includes("-")) {
    const partes = trimmed.split("-").map((p) => p.trim()).filter(Boolean);
    if (partes.length > 1) {
      const ultimo = partes[partes.length - 1];
      const res = formatarNomeSala(ultimo);
      if (res && res !== ultimo.toUpperCase()) {
        return res;
      }
    }
  }
  const apenasNumero = trimmed.match(/^(\d{1,2})$/);
  if (apenasNumero) {
    const num = parseInt(apenasNumero[1], 10);
    if (SALAS_MAP[num]) {
      return SALAS_MAP[num];
    }
  }
  const ambienteEspecialMatch = trimmed.match(/(?:^|[-_\s/°º])((?:AUDIT[OÓ]RIO|OFICINA|BIBLIOTECA|GIN[AÁ]SIO|QUADRA|REFEIT[OÓ]RIO|FABLAB)[A-Za-z0-9\s]*)$/i);
  if (ambienteEspecialMatch) {
    return ambienteEspecialMatch[1].toUpperCase().trim();
  }
  return trimmed;
}

// utils/curricularUnits.ts
var CANONICAL_UNIDADES_CURRICULARES = [
  "PROJETO INTEGRADOR I: IDEA\xC7\xC3O",
  "PROJETO INTEGRADOR",
  "PR\xC9 PROJETO",
  "LOG\xCDSTICA E TRANSPORTE FERROVI\xC1RIO",
  "MANOBRA E COMUNICA\xC7\xC3O FERROVI\xC1RIA",
  "OPERA\xC7\xC3O E MANOBRA FERROVI\xC1RIA",
  "LOG\xCDSTICA INTEGRADA",
  "SA\xDADE E SEGURAN\xC7A DO TRABALHO",
  "FUNDAMENTOS DA COMUNICA\xC7\xC3O E INFORMA\xC7\xC3O",
  "FUNDAMENTOS COMUNICA\xC7\xC3O E INFORMA\xC7\xC3O",
  "TECNOLOGIAS APLICADAS AO AMBIENTE PORTU\xC1RIO",
  "CONTROLE E MANUTEN\xC7\xC3O DE EQUIPAMENTOS PORTU\xC1RIOS",
  "GEST\xC3O DE SUPRIMENTOS",
  "BANCO DE DADOS",
  "GEST\xC3O ORGANIZACIONAL",
  "GEST\xC3O DA PRODU\xC7\xC3O",
  "T\xC9CNICAS PARA OPERA\xC7\xD5ES DE DISTRIBUI\xC7\xC3O",
  "RACIOC\xCDNIO L\xD3GICO E AN\xC1LISE DE DADOS",
  "PROGRAMA\xC7\xC3O EM LINGUAGEM PYTHON",
  "PLANEJAMENTO E ORGANIZA\xC7\xC3O DO TRABALHO",
  "FUNDAMENTOS DE MEC\xC2NICA",
  "FUNDAMENTOS DE ELETRICIDADE",
  "FUNDAMENTOS DE TRANSPORTE",
  "FUNDAMENTOS PORTU\xC1RIOS",
  "FUNDAMENTOS DE ESTAT\xCDSTICA",
  "FUNDAMENTOS DE COM\xC9RCIO EXTERIOR",
  "INTRODU\xC7\xC3O \xC0 QUALIDADE E PRODUTIVIDADE",
  "INTRODU\xC7\xC3O \xC0 TECNOLOGIA DA INFORMA\xC7\xC3O E COMUNICA\xC7\xC3O",
  "INTRODU\xC7\xC3O \xC0 PROGRAMA\xC7\xC3O",
  "INTRODU\xC7\xC3O \xC0 LOG\xCDSTICA",
  "INTRODU\xC7\xC3O \xC0 IND\xDASTRIA 4.0",
  "INTRODU\xC7\xC3O \xC0 INTELIG\xCANCIA ARTIFICIAL",
  "L\xD3GICA DE PROGRAMA\xC7\xC3O",
  "RELA\xC7\xD5ES SOCIOPROFISSIONAIS, CIDADANIA E \xC9TICA",
  "VERSIONAMENTO",
  "TRANSFORMA\xC7\xC3O DIGITAL NO SETOR INDUSTRIAL",
  "CODIFICA\xC7\xC3O PARA FRONT-END",
  "TESTES DE FRONT-END",
  "INTERA\xC7\xC3O COM APIs",
  "OPERA\xC7\xD5ES EM TERMINAIS DE CARGA GERAL",
  "OPERA\xC7\xD5ES EM RETRO\xC1REAS",
  "ARMAZENAGEM",
  "CRIATIVIDADE E IDEA\xC7\xC3O EM PROJETOS DE INOVA\xC7\xC3O",
  "MODELAGEM DE PROJETOS DE INOVA\xC7\xC3O",
  "PROTOTIPAGEM DE NEG\xD3CIOS INOVADORES",
  "METODOLOGIAS \xC1GEIS"
];
var repararCaracteresCorrompidos = (str) => {
  if (!str) return "";
  let s = String(str);
  try {
    if (/[\u00C2-\u00C3][\u0080-\u00BF]/.test(s)) {
      const decoded = decodeURIComponent(escape(s));
      if (decoded && !decoded.includes("")) {
        s = decoded;
      }
    }
  } catch (_) {
  }
  s = s.replace(/Ã[\u0081\u00A1]/g, "\xC1").replace(/Ã[\u0082\u00A2]/g, "\xC2").replace(/Ã[\u0083\u00A3]/g, "\xC3").replace(/Ã[\u0087\u00A7]/g, "\xC7").replace(/Ã[\u0089\u00A9]/g, "\xC9").replace(/Ã[\u008A\u00AA]/g, "\xCA").replace(/Ã[\u008D\u00AD]/g, "\xCD").replace(/Ã[\u0093\u00B3]/g, "\xD3").replace(/Ã[\u0094\u00B4]/g, "\xD4").replace(/Ã[\u0095\u00B5]/g, "\xD5").replace(/Ã[\u009A\u00BA]/g, "\xDA").replace(/MECÃ[\s\S]{0,2}NICA/gi, "MEC\xC2NICA").replace(/FERROVIÃ[\s\S]{0,2}RIA/gi, "FERROVI\xC1RIA").replace(/FERROVIÃ[\s\S]{0,2}RIO/gi, "FERROVI\xC1RIO").replace(/COMUNICAÃ[\s\S]{0,3}O/gi, "COMUNICA\xC7\xC3O").replace(/LOGÃ[\s\S]{0,2}STICA/gi, "LOG\xCDSTICA").replace(/ORGANIZAÃ[\s\S]{0,3}O/gi, "ORGANIZA\xC7\xC3O").replace(/PRODUÃ[\s\S]{0,3}O/gi, "PRODU\xC7\xC3O").replace(/INSTALAÃ[\s\S]{0,3}O/gi, "INSTALA\xC7\xC3O").replace(/GESTÃ[\s\S]{0,2}O/gi, "GEST\xC3O").replace(/ELETRÃ[\s\S]{0,2}NICA/gi, "ELETR\xD4NICA").replace(/ELETRICIDÃ[\s\S]{0,2}DE/gi, "ELETRICIDADE").replace(/ESTATÃ[\s\S]{0,2}STICA/gi, "ESTAT\xCDSTICA").replace(/OPERAÃ[\s\S]{0,3}O/gi, "OPERA\xC7\xC3O").replace(/OPERAÃ[\s\S]{0,3}ES/gi, "OPERA\xC7\xD5ES").replace(/MANUTENÃ[\s\S]{0,3}O/gi, "MANUTEN\xC7\xC3O").replace(/PROGRAMAÃ[\s\S]{0,3}O/gi, "PROGRAMA\xC7\xC3O").replace(/PORTUÃ[\s\S]{0,2}RIO/gi, "PORTU\xC1RIO").replace(/PORTUÃ[\s\S]{0,2}RIA/gi, "PORTU\xC1RIA").replace(/PORTUÃ[\s\S]{0,2}RIOS/gi, "PORTU\xC1RIOS").replace(/PORTUÃ[\s\S]{0,2}RIAS/gi, "PORTU\xC1RIAS").replace(/SOCIOPROFISSIONÃ[\s\S]{0,2}IS/gi, "SOCIOPROFISSIONAIS").replace(/Ã[\s\S]{0,2}GEIS/gi, "\xC1GEIS").replace(/PRÃ[\s\S]{0,2}\s*PROJETO/gi, "PR\xC9 PROJETO").replace(/Ã[\u0080-\u009F\uFFFD]/g, "\xC3").replace(/[\uFFFD\u0000-\u001F\u007F-\u009F]/g, " ").replace(/ÃNICA\b/gi, "\xC2NICA").replace(/ÃRIA\b/gi, "\xC1RIA").replace(/ÃRIO\b/gi, "\xC1RIO").replace(/ÃÃO\b/gi, "\xC7\xC3O").replace(/ÃSTICA\b/gi, "\xCDSTICA");
  return s.replace(/\s+/g, " ").trim();
};
var RULES = [
  // 1. INTRODUÇÕES
  {
    checker: (norm, _, col) => col.includes("INTRODU") && (col.includes("TECNOLOG") || col.includes("INFORMA") && col.includes("COMUNICA")),
    canonical: "INTRODU\xC7\xC3O \xC0 TECNOLOGIA DA INFORMA\xC7\xC3O E COMUNICA\xC7\xC3O"
  },
  {
    checker: (norm, _, col) => col.includes("INTRODU") && col.includes("PROGRAMA"),
    canonical: "INTRODU\xC7\xC3O \xC0 PROGRAMA\xC7\xC3O"
  },
  {
    checker: (norm, _, col) => col.includes("INTRODU") && (col.includes("LOG") || col.includes("STICA")),
    canonical: "INTRODU\xC7\xC3O \xC0 LOG\xCDSTICA"
  },
  {
    checker: (norm, _, col) => col.includes("INTRODU") && col.includes("INTELIG"),
    canonical: "INTRODU\xC7\xC3O \xC0 INTELIG\xCANCIA ARTIFICIAL"
  },
  {
    checker: (norm, _, col) => col.includes("INTRODU") && (col.includes("INDUSTRIA") || col.includes("4")),
    canonical: "INTRODU\xC7\xC3O \xC0 IND\xDASTRIA 4.0"
  },
  {
    checker: (norm, _, col) => col.includes("INTRODU") && (col.includes("QUALIDADE") || col.includes("PRODUTIVIDADE")),
    canonical: "INTRODU\xC7\xC3O \xC0 QUALIDADE E PRODUTIVIDADE"
  },
  // 2. LOGÍSTICA & TRANSPORTE & FERROVIAS
  {
    checker: (norm, _, col) => col.includes("MANOBRA") || col.includes("FERROVI") && (col.includes("COMUNICA") || col.includes("MANOBRA")),
    canonical: "MANOBRA E COMUNICA\xC7\xC3O FERROVI\xC1RIA"
  },
  {
    checker: (norm, _, col) => (col.includes("LOG") || col.includes("TRANSPORTE")) && col.includes("FERROVI"),
    canonical: "LOG\xCDSTICA E TRANSPORTE FERROVI\xC1RIO"
  },
  {
    checker: (norm, _, col) => col.includes("LOG") && col.includes("INTEGRA"),
    canonical: "LOG\xCDSTICA INTEGRADA"
  },
  {
    checker: (norm, _, col) => col.includes("DISTRIBUI") || col.includes("TECNICA") && col.includes("OPERA"),
    canonical: "T\xC9CNICAS PARA OPERA\xC7\xD5ES DE DISTRIBUI\xC7\xC3O"
  },
  {
    checker: (norm, _, col) => col.includes("ARMAZEN"),
    canonical: "ARMAZENAGEM"
  },
  {
    checker: (norm, _, col) => col.includes("RETRO"),
    canonical: "OPERA\xC7\xD5ES EM RETRO\xC1REAS"
  },
  {
    checker: (norm, _, col) => col.includes("TERMINAI") || col.includes("TERMINAL") || col.includes("CARGA") && col.includes("GERAL"),
    canonical: "OPERA\xC7\xD5ES EM TERMINAIS DE CARGA GERAL"
  },
  {
    checker: (norm, _, col) => col.includes("CONTROLE") || col.includes("MANUTEN") && col.includes("PORTU"),
    canonical: "CONTROLE E MANUTEN\xC7\xC3O DE EQUIPAMENTOS PORTU\xC1RIOS"
  },
  {
    checker: (norm, _, col) => col.includes("TECNOLOGIA") && col.includes("PORTU"),
    canonical: "TECNOLOGIAS APLICADAS AO AMBIENTE PORTU\xC1RIO"
  },
  // 3. TI, DADOS E PROGRAMAÇÃO
  {
    checker: (norm, _, col) => col.includes("PYTHON"),
    canonical: "PROGRAMA\xC7\xC3O EM LINGUAGEM PYTHON"
  },
  {
    checker: (norm, _, col) => col.includes("LOGICA") && col.includes("PROGRAMA"),
    canonical: "L\xD3GICA DE PROGRAMA\xC7\xC3O"
  },
  {
    checker: (norm, _, col) => col.includes("BANCO") && col.includes("DADO"),
    canonical: "BANCO DE DADOS"
  },
  {
    checker: (norm, _, col) => col.includes("VERSIONA"),
    canonical: "VERSIONAMENTO"
  },
  {
    checker: (norm, _, col) => col.includes("FRONT") && col.includes("TESTE"),
    canonical: "TESTES DE FRONT-END"
  },
  {
    checker: (norm, _, col) => col.includes("FRONT"),
    canonical: "CODIFICA\xC7\xC3O PARA FRONT-END"
  },
  {
    checker: (norm, _, col) => col.includes("API"),
    canonical: "INTERA\xC7\xC3O COM APIs"
  },
  {
    checker: (norm, _, col) => col.includes("TRANSFORMA") && col.includes("DIGITAL"),
    canonical: "TRANSFORMA\xC7\xC3O DIGITAL NO SETOR INDUSTRIAL"
  },
  // 4. RELAÇÕES, ÉTICA E PROJETOS
  {
    checker: (norm, _, col) => col.includes("RELA") || col.includes("SOCIOPROF") || col.includes("CIOPROF") || col.includes("CIDADANIA") && col.includes("TICA"),
    canonical: "RELA\xC7\xD5ES SOCIOPROFISSIONAIS, CIDADANIA E \xC9TICA"
  },
  {
    checker: (norm, _, col) => col.includes("PROJETO") && col.includes("INTEGRADOR") && col.includes("IDEA"),
    canonical: "PROJETO INTEGRADOR I: IDEA\xC7\xC3O"
  },
  {
    checker: (norm, _, col) => col.includes("PROJETO") && col.includes("INTEGRADOR"),
    canonical: "PROJETO INTEGRADOR"
  },
  {
    checker: (norm, _, col) => col.includes("PRE") && col.includes("PROJETO"),
    canonical: "PR\xC9 PROJETO"
  },
  {
    checker: (norm, _, col) => col.includes("CRIATIVIDADE") && col.includes("IDEA"),
    canonical: "CRIATIVIDADE E IDEA\xC7\xC3O EM PROJETOS DE INOVA\xC7\xC3O"
  },
  {
    checker: (norm, _, col) => col.includes("MODELAGEM") && col.includes("INOVA"),
    canonical: "MODELAGEM DE PROJETOS DE INOVA\xC7\xC3O"
  },
  {
    checker: (norm, _, col) => col.includes("PROTOTIP"),
    canonical: "PROTOTIPAGEM DE NEG\xD3CIOS INOVADORES"
  },
  {
    checker: (norm, _, col) => col.includes("METODOLOG") || col.includes("AGIL") || col.includes("AGEIS"),
    canonical: "METODOLOGIAS \xC1GEIS"
  },
  {
    checker: (norm, _, col) => col.includes("PLANEJ") && col.includes("TRABALHO"),
    canonical: "PLANEJAMENTO E ORGANIZA\xC7\xC3O DO TRABALHO"
  },
  {
    checker: (norm, _, col) => col.includes("SAUDE") || col.includes("SEGURAN") && col.includes("TRABALHO"),
    canonical: "SA\xDADE E SEGURAN\xC7A DO TRABALHO"
  },
  {
    checker: (norm, _, col) => col.includes("RACIOC"),
    canonical: "RACIOC\xCDNIO L\xD3GICO E AN\xC1LISE DE DADOS"
  },
  // 5. GESTÃO
  {
    checker: (norm, _, col) => col.includes("SUPRIM"),
    canonical: "GEST\xC3O DE SUPRIMENTOS"
  },
  {
    checker: (norm, _, col) => col.includes("ORGANIZACIONAL"),
    canonical: "GEST\xC3O ORGANIZACIONAL"
  },
  {
    checker: (norm, _, col) => col.includes("GEST") && col.includes("PRODU"),
    canonical: "GEST\xC3O DA PRODU\xC7\xC3O"
  },
  // 6. FUNDAMENTOS
  {
    checker: (norm, _, col) => col.includes("MECANIC") || col.includes("FUNDAMENTO") && col.includes("MECAN"),
    canonical: "FUNDAMENTOS DE MEC\xC2NICA"
  },
  {
    checker: (norm, _, col) => col.includes("ELETRIC") || col.includes("FUNDAMENTO") && col.includes("ELETR"),
    canonical: "FUNDAMENTOS DE ELETRICIDADE"
  },
  {
    checker: (norm, _, col) => col.includes("FUNDAMENTO") && col.includes("TRANSPORTE"),
    canonical: "FUNDAMENTOS DE TRANSPORTE"
  },
  {
    checker: (norm, _, col) => col.includes("FUNDAMENTO") && col.includes("PORTU"),
    canonical: "FUNDAMENTOS PORTU\xC1RIOS"
  },
  {
    checker: (norm, _, col) => col.includes("ESTATIST") || col.includes("FUNDAMENTO") && col.includes("ESTAT"),
    canonical: "FUNDAMENTOS DE ESTAT\xCDSTICA"
  },
  {
    checker: (norm, _, col) => col.includes("COMERCIO") || col.includes("FUNDAMENTO") && col.includes("EXTERIOR"),
    canonical: "FUNDAMENTOS DE COM\xC9RCIO EXTERIOR"
  },
  {
    checker: (norm, _, col) => col.includes("FUNDAMENTO") && (col.includes("COMUNICA") || col.includes("INFORMA")),
    canonical: "FUNDAMENTOS DA COMUNICA\xC7\xC3O E INFORMA\xC7\xC3O"
  }
];
var normalizeTextForMatching = (text) => {
  if (!text) return "";
  const repaired = repararCaracteresCorrompidos(text);
  return repaired.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/\s*\(\s*CH\s*:[^)]*\)/gi, "").replace(/\s*\(CH\s*:[^)]*\)/gi, "").replace(/\s*CH\s*:\s*[\d.]+/gi, "").replace(/\s*\(CH\s*[\d.]+\)/gi, "").replace(/[^A-Z0-9]/g, " ").replace(/\s+/g, " ").trim();
};
var formatarUnidadeCurricular = (uc) => {
  if (!uc) return "Atividade SENAI";
  let raw = String(uc).trim();
  const oficial = ["Atividade SENAI", ...CANONICAL_UNIDADES_CURRICULARES].find((nome) => nome.toUpperCase() === raw.toUpperCase());
  if (oficial) return oficial;
  raw = repararCaracteresCorrompidos(raw);
  raw = raw.replace(/\s*\(\s*CH\s*:[^)]*\)/gi, "").replace(/\s*\(CH\s*:[^)]*\)/gi, "").replace(/\s*CH\s*:\s*[\d.]+/gi, "").replace(/\s*\(CH\s*[\d.]+\)/gi, "").trim();
  raw = raw.replace(/['"]/g, "").replace(/\s+/g, " ").trim();
  if (!raw) return "Atividade SENAI";
  if (raw.toUpperCase() === "ATIVIDADE SENAI") return "Atividade SENAI";
  const normalized = normalizeTextForMatching(raw);
  const collapsed = normalized.replace(/\s+/g, "");
  for (const rule of RULES) {
    if (rule.checker(normalized, raw, collapsed)) {
      return rule.canonical;
    }
  }
  for (const canonical of CANONICAL_UNIDADES_CURRICULARES) {
    const normCanonical = normalizeTextForMatching(canonical);
    const colCanonical = normCanonical.replace(/\s+/g, "");
    if (normalized === normCanonical || collapsed === colCanonical) {
      return canonical;
    }
  }
  let cleanFallback = raw.replace(/[\uFFFD\u0000-\u001F\u007F-\u009F]/g, "").replace(/['"]/g, "").replace(/\s+/g, " ").trim();
  return cleanFallback.toUpperCase() || "Atividade SENAI";
};

// utils/turnos.ts
var calcularTurnoPorHorario = (horarioStr) => {
  const turno = ["Matutino", "Vespertino", "Noturno"].find((t) => t.toLowerCase() === String(horarioStr).trim().toLowerCase());
  if (turno) return turno;
  if (!horarioStr) return "Vespertino";
  const cleaned = String(horarioStr).trim().toLowerCase().replace("h", ":");
  let horas = 0;
  let minutos2 = 0;
  if (cleaned.includes(":")) {
    const parts = cleaned.split(":").map((p) => parseInt(p, 10));
    horas = isNaN(parts[0]) ? 13 : parts[0];
    minutos2 = isNaN(parts[1]) ? 0 : parts[1];
  } else {
    horas = parseInt(cleaned, 10);
    if (isNaN(horas)) return "Vespertino";
  }
  const totalMinutos = horas * 60 + (minutos2 || 0);
  if (totalMinutos >= 360 && totalMinutos < 710) return "Matutino";
  if (totalMinutos >= 710 && totalMinutos < 1070) return "Vespertino";
  return "Noturno";
};

// utils/datas.ts
function dataISO(data) {
  if (!data?.includes("/")) return data || "";
  const [dia, mes, ano] = data.trim().split("/");
  return `${ano}-${mes.padStart(2, "0")}-${dia.padStart(2, "0")}`;
}

// utils/ambientes.ts
var normalizarNomeAmbiente = (nome) => (nome || "").trim().replace(/\s+/g, " ").toUpperCase();

// utils/limpeza.ts
var minutos = (hora) => {
  if (!hora || !/^\d{1,2}:\d{2}$/.test(hora.trim())) return null;
  const [h, m] = hora.trim().split(":").map(Number);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59 ? h * 60 + m : null;
};
function horarioUso(inicioInformado, turnoInformado, fimInformado) {
  const turnoNorm = (turnoInformado || "").trim().toLowerCase();
  const turnoPadrao = turnoNorm === "vespertino" || turnoNorm === "tarde" ? "Vespertino" : turnoNorm === "noturno" || turnoNorm === "noite" ? "Noturno" : "Matutino";
  const padrao = { Matutino: [420, 690], Vespertino: [780, 1050], Noturno: [1080, 1320] }[turnoPadrao];
  const inicioValido = minutos(inicioInformado);
  const start = inicioValido ?? padrao[0];
  const fimValido = minutos(fimInformado);
  const end = fimValido !== null && fimValido > start ? fimValido : inicioValido !== null ? start + 270 : padrao[1];
  const formatar = (valor) => `${String(Math.floor(valor / 60)).padStart(2, "0")}:${String(valor % 60).padStart(2, "0")}`;
  const turno = turnoInformado ? turnoPadrao : start >= 1080 ? "Noturno" : start >= 720 ? "Vespertino" : "Matutino";
  return { inicio: formatar(start), fim: formatar(end), start, end, turno };
}

// utils/importacaoAulas.ts
function chaveAula(aula) {
  return `${normalizarNomeAmbiente(aula.sala)}|${dataISO(aula.data)}|${horarioUso(aula.inicio, aula.turno, aula.fim).turno}`;
}
function identidadeLinha(a) {
  return JSON.stringify([chaveAula(a), a.turma, a.inicio, a.fim, a.instrutor, a.unidade_curricular].map((valor) => (valor || "").trim().toUpperCase()));
}
export {
  calcularTurnoPorHorario,
  formatarNomeSala,
  formatarUnidadeCurricular,
  identidadeLinha
};
