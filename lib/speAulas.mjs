// Regras das aulas que o robô traz do SPE. Funções puras, sem Firestore, para testar à parte.
import { createHash, timingSafeEqual } from 'node:crypto';
import { calcularTurnoPorHorario, formatarNomeSala, formatarUnidadeCurricular, identidadeLinha } from './padraoAulas.gerado.mjs';

const HORA = /^\d{1,2}:\d{2}$/;
const DATA_ISO = /^\d{4}-\d{2}-\d{2}$/;
const MAX_LINHAS = 240; // cabe num único lote do Firestore (500 operações) com exclusões

export class ErroLote extends Error {}

/** Compara a chave enviada com a configurada sem vazar o tamanho nem o conteúdo pelo tempo. */
export function chaveConfere(recebida, configurada) {
  if (typeof recebida !== 'string' || typeof configurada !== 'string' || configurada.length < 32) return false;
  const a = createHash('sha256').update(recebida).digest();
  const b = createHash('sha256').update(configurada).digest();
  return timingSafeEqual(a, b);
}

/** Data de hoje em Vitória (YYYY-MM-DD), independente do fuso do servidor. */
export function hojeEmVitoria(agora = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(agora);
}

function somarDias(iso, dias) {
  const [a, m, d] = iso.split('-').map(Number);
  const data = new Date(Date.UTC(a, m - 1, d + dias));
  return data.toISOString().slice(0, 10);
}

export function isoParaBR(iso) {
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

function texto(valor, campo, max = 200) {
  if (typeof valor !== 'string') throw new ErroLote(`Campo ${campo} inválido.`);
  const limpo = valor.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  if (limpo.length > max) throw new ErroLote(`Campo ${campo} inválido (máximo ${max} caracteres).`);
  return limpo;
}

function horas(valor, campo) {
  if (!Array.isArray(valor) || valor.length > 24 || !valor.every(h => typeof h === 'string' && HORA.test(h.trim()))) {
    throw new ErroLote(`Campo ${campo} inválido.`);
  }
  return valor.map(h => h.trim().padStart(5, '0'));
}

/** Valida o lote enviado pelo robô. Só aceita um dia entre ontem e 7 dias à frente. */
export function validarLote(corpo, hoje = hojeEmVitoria()) {
  if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) throw new ErroLote('Corpo inválido.');
  const { data, linhas } = corpo;
  if (typeof data !== 'string' || !DATA_ISO.test(data)) throw new ErroLote('Data inválida (use AAAA-MM-DD).');
  if (data < somarDias(hoje, -1) || data > somarDias(hoje, 7)) throw new ErroLote('Data inválida: fora do período aceito.');
  if (!Array.isArray(linhas) || linhas.length > MAX_LINHAS) throw new ErroLote('Lista de aulas inválida.');
  const dataBR = isoParaBR(data);
  return {
    data,
    linhas: linhas.map((linha, i) => {
      if (!linha || typeof linha !== 'object') throw new ErroLote(`Aula ${i + 1} inválida.`);
      if (linha.data !== dataBR) throw new ErroLote(`Aula ${i + 1} inválida: data diferente do lote.`);
      const inicios = horas(linha.inicios, 'inicios');
      const fins = horas(linha.fins, 'fins');
      const turma = texto(linha.turma, 'turma');
      if (!inicios.length || !turma) throw new ErroLote(`Aula ${i + 1} inválida: sem turma ou horário.`);
      return {
        data: dataBR, inicios, fins, turma,
        instrutor: texto(linha.instrutor ?? '', 'instrutor'),
        unidade_curricular: texto(linha.unidade_curricular ?? '', 'unidade_curricular', 300),
        sala: texto(linha.sala ?? '', 'sala'),
        tipo: texto(linha.tipo ?? '', 'tipo', 40),
      };
    }),
  };
}

/** Converte as linhas do SPE em aulas no mesmo padrão da importação da planilha (sala, UC, turno, identidade). */
export function montarAulas(linhas) {
  return linhas.filter(l => !/reserva/i.test(l.tipo)).map((l, ordem) => {
    const inicio = l.inicios[0];
    const fim = l.fins.length ? l.fins[l.fins.length - 1] : (l.inicios.length > 1 ? l.inicios[l.inicios.length - 1] : '');
    const sala = formatarNomeSala(l.sala) || l.sala || 'Ambiente';
    const uc = formatarUnidadeCurricular(l.unidade_curricular);
    const aula = {
      data: l.data, dataIso: l.data.split('/').reverse().join('-'),
      sala, turma: l.turma, instrutor: l.instrutor, unidade_curricular: uc,
      inicio, fim, turno: calcularTurnoPorHorario(inicio),
      titulo: l.turma, descricao: uc, ativa: true, ordem,
      origem: 'spe', modificadoManualmente: false, conflitoImportacao: false,
    };
    return { ...aula, chaveOriginalCsv: identidadeLinha(aula) };
  });
}

function mesmaAula(chave, aula) {
  try {
    const [, turma, inicio, fim] = JSON.parse(chave || '[]');
    return !!turma && turma === aula.turma.toUpperCase() && inicio === aula.inicio && fim === String(aula.fim).toUpperCase();
  } catch { return false; }
}

/**
 * Compara o dia no painel com o SPE e planeja só o que diverge, para economizar escritas.
 * - Aula do painel igual à do SPE (mesma identidade da importação: sala, data, turno, turma,
 *   horários, professor e UC) fica como está, venha da planilha ou do robô.
 * - Aula do SPE sem par no painel é inserida; aula do painel sem par no SPE é removida.
 * - Ajustes manuais e reservas aprovadas (modificadoManualmente) nunca mudam; a aula do SPE
 *   que já tem ajuste manual correspondente não é recriada.
 * Sem nenhuma aula do SPE, nada muda: a planilha continua valendo.
 */
export function planejarSincronizacaoDia(atuais, novas) {
  const ajustes = atuais.filter(a => a.modificadoManualmente === true);
  if (!novas.length) return { excluirIds: [], inserir: [], mantidas: 0, preservadas: ajustes.length, igual: true };
  const livres = new Map();
  for (const a of atuais.filter(a => a.modificadoManualmente !== true)) {
    // Formata como a importação faz, para uma aula antiga ainda sem formatação não parecer diferente.
    const chave = identidadeLinha({ ...a, sala: formatarNomeSala(a.sala) || a.sala, unidade_curricular: formatarUnidadeCurricular(a.unidade_curricular) });
    livres.set(chave, [...(livres.get(chave) || []), a.id]);
  }
  const inserir = [];
  let mantidas = 0;
  for (const nova of novas.filter(n => !ajustes.some(a => mesmaAula(a.chaveOriginalCsv, n)))) {
    const pares = livres.get(nova.chaveOriginalCsv);
    if (pares?.length) { pares.shift(); mantidas++; } else inserir.push(nova);
  }
  const excluirIds = [...livres.values()].flat();
  return { excluirIds, inserir, mantidas, preservadas: ajustes.length, igual: !excluirIds.length && !inserir.length };
}
