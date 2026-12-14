// Funções puras do robô: configuração, datas e leitura da resposta do SPE. Sem navegador aqui.
import { existsSync, readFileSync } from 'node:fs';

export const CODIGO = { OK: 0, ERRO: 1, LOGIN: 2, CONFIG: 3 };

export class ErroRobo extends Error {
  constructor(mensagem, codigo = CODIGO.ERRO) { super(mensagem); this.codigo = codigo; }
}

/** Lê um arquivo .env simples (CHAVE=valor, # comentário, aspas opcionais). */
export function lerEnv(caminho) {
  if (!existsSync(caminho)) return {};
  const valores = {};
  for (const linha of readFileSync(caminho, 'utf8').split(/\r?\n/)) {
    const m = linha.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!m) continue;
    let valor = m[2];
    if (/^(["']).*\1$/.test(valor)) valor = valor.slice(1, -1);
    else valor = valor.replace(/\s+#.*$/, '');
    valores[m[1]] = valor;
  }
  return valores;
}

export function montarTelegram(arquivo, ambiente = process.env) {
  const token = (ambiente.TELEGRAM_BOT_TOKEN ?? arquivo.TELEGRAM_BOT_TOKEN ?? '').trim();
  const chatId = (ambiente.TELEGRAM_CHAT_ID ?? arquivo.TELEGRAM_CHAT_ID ?? '').trim();
  if (!token && !chatId) return null;
  const invalidas = [];
  if (!/^\d+:[A-Za-z0-9_-]+$/.test(token)) invalidas.push('TELEGRAM_BOT_TOKEN');
  if (!/^-?\d+$/.test(chatId)) invalidas.push('TELEGRAM_CHAT_ID');
  if (invalidas.length) throw new ErroRobo(`Confira no .env: ${invalidas.join(', ')}.`, CODIGO.CONFIG);
  return { token, chatId };
}

/** Junta .env e variáveis do sistema (o sistema vence) e valida. */
export function montarConfig(arquivo, ambiente = process.env) {
  const telegram = montarTelegram(arquivo, ambiente);
  const v = nome => (ambiente[nome] ?? arquivo[nome] ?? '').trim();
  const faltando = [];
  const painel = v('PAINEL_URL').replace(/\/+$/, '');
  if (!/^https?:\/\/[^\s/]+/.test(painel)) faltando.push('PAINEL_URL');
  const chave = v('SPE_ROBO_CHAVE');
  if (chave.length < 32) faltando.push('SPE_ROBO_CHAVE (mínimo 32 caracteres)');
  const dias = Number(v('DIAS') || 1);
  if (!Number.isInteger(dias) || dias < 1 || dias > 7) faltando.push('DIAS (de 1 a 7)');
  const navegador = (v('NAVEGADOR') || 'auto').toLowerCase();
  if (!['auto', 'msedge', 'chrome', 'chromium'].includes(navegador)) faltando.push('NAVEGADOR (auto, msedge, chrome ou chromium)');
  if (faltando.length) throw new ErroRobo(`Configuração incompleta no .env: ${faltando.join(', ')}.`, CODIGO.CONFIG);
  return { painel, chave, dias, navegador, telegram, conta: v('SPE_CONTA'), unidade: v('SPE_UNIDADE') || 'SENAI PORTO', perfil: v('PERFIL') || './perfil' };
}

const ORIENTACAO = {
  [CODIGO.ERRO]: 'Tento de novo no próximo horário. Se repetir, veja o robo.log.',
  [CODIGO.LOGIN]: 'Entre de novo: npm run login no servidor.',
  [CODIGO.CONFIG]: 'Confira o .env do robô e a chave na Vercel.',
};

export function textoFalha({ codigo, mensagem }, agora) {
  const quando = agora.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
  return `⚠️ Robô SPE não atualizou o painel\nQuando: ${quando}\nMotivo: ${mensagem}\nO que fazer: ${ORIENTACAO[codigo]}\nEnquanto isso, o painel usa a planilha.`;
}

export const textoRecuperacao = resumo => `✅ Robô SPE voltou a funcionar\n${resumo}`;

/** Resumo diário enviado ao Telegram quando a sincronização dá certo. */
export const textoResumo = resumo => `📋 Robô SPE\n${resumo}`;

/** Uma linha por dia, a partir da resposta do painel. */
export function textoDia(data, r) {
  if (r.vazio) return `${data}: o SPE não trouxe aulas; a planilha continua valendo.`;
  if (r.igual) return `${data}: tudo igual ao SPE (${r.mantidas} aulas). Nada foi gravado; a planilha continua valendo.`;
  const partes = [
    r.inseridas && `${r.inseridas} ${r.inseridas === 1 ? 'aula nova ou alterada' : 'aulas novas ou alteradas'}`,
    r.removidas && `${r.removidas} ${r.removidas === 1 ? 'removida' : 'removidas'}`,
    `${r.mantidas} ${r.mantidas === 1 ? 'igual mantida' : 'iguais mantidas'}`,
    r.preservadas && `${r.preservadas} ${r.preservadas === 1 ? 'ajuste manual preservado' : 'ajustes manuais preservados'}`,
  ].filter(Boolean);
  return `${data}: painel atualizado pelo SPE — ${partes.join(', ')}.`;
}

export function deveAvisar(estado, falha, agora) {
  const ultima = Date.parse(estado?.em);
  return estado?.mensagem !== falha.mensagem || !Number.isFinite(ultima) || agora - ultima >= 6 * 60 * 60_000;
}

/** Datas (AAAA-MM-DD) de hoje em diante no fuso de Vitória. */
export function diasParaBuscar(quantidade, agora = new Date()) {
  const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(agora);
  const [a, m, d] = hoje.split('-').map(Number);
  return Array.from({ length: quantidade }, (_, i) => new Date(Date.UTC(a, m - 1, d + i)).toISOString().slice(0, 10));
}

export const paraBR = iso => iso.split('-').reverse().join('/');

export function semAcento(texto) {
  return String(texto).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim().toUpperCase();
}

const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'", nbsp: ' ' };
function decodificar(texto) {
  return texto.replace(/&(#x[0-9a-f]+|#\d+|[a-z0-9]+);/gi, (bruto, nome) => {
    const n = nome.toLowerCase();
    if (n.startsWith('#x')) return String.fromCodePoint(parseInt(n.slice(2), 16));
    if (n.startsWith('#') && n !== '#39') return String.fromCodePoint(Number(n.slice(1)));
    return ENTIDADES[n] ?? bruto;
  });
}

const limpar = html => decodificar(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
const horas = html => html.split(/<br\s*\/?>/i).map(limpar).filter(h => /^\d{1,2}:\d{2}$/.test(h)).map(h => h.padStart(5, '0'));

/**
 * Extrai as aulas da resposta de SQL/Horario.php (uma sequência de <tr>).
 * As colunas são localizadas a partir da primeira célula com data, sem depender de índice fixo.
 */
export function extrairAulas(html) {
  const aulas = [];
  for (const [, tr] of String(html).matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const celulas = [...tr.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(m => m[1]);
    const i = celulas.findIndex(c => /^\d{2}\/\d{2}\/\d{4}$/.test(limpar(c)));
    if (i < 0 || celulas.length < i + 9) continue;
    const [data, , ini, fim, turma, instrutor, uc, sala, tipo] = celulas.slice(i, i + 9);
    const aula = { data: limpar(data), inicios: horas(ini), fins: horas(fim), turma: limpar(turma),
      instrutor: limpar(instrutor), unidade_curricular: limpar(uc), sala: limpar(sala), tipo: limpar(tipo) };
    if (aula.turma && aula.inicios.length) aulas.push(aula);
  }
  return aulas;
}

/** Diz se a resposta do SPE é a página de login (sessão perdida) em vez das linhas da tabela. */
export function pareceLogin(html) {
  return /Entrar com Office 365|<html|<form/i.test(String(html));
}

/**
 * Escolhe a conta na tela "Escolha uma conta" da Microsoft: a de SPE_CONTA, ou a única conta,
 * ou a única marcada como conectada. Devolve null quando não dá para decidir com segurança.
 */
export function escolherConta(contas, preferida = '') {
  if (preferida) return contas.find(c => c.id.toLowerCase() === preferida.toLowerCase()) || null;
  if (contas.length === 1) return contas[0];
  const conectadas = contas.filter(c => /\b(Entrou|Signed in|Conectado)\b/i.test(c.texto));
  return conectadas.length === 1 ? conectadas[0] : null;
}
