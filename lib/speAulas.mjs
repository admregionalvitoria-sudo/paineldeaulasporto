// Regras das aulas que o robô traz do SPE. Funções puras, sem Firestore, para testar à parte.
import { createHash, timingSafeEqual } from 'node:crypto';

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

/** Mesma regra de utils/turnos.ts (06:00–11:49 manhã, 11:50–17:49 tarde, resto noite). */
export function turnoPorHorario(hora) {
  const [h, m] = hora.split(':').map(Number);
  const minutos = h * 60 + m;
  if (minutos >= 360 && minutos < 710) return 'Matutino';
  if (minutos >= 710 && minutos < 1070) return 'Vespertino';
  return 'Noturno';
}

export function identidadeSpe(a) {
  return JSON.stringify(['', a.turma, a.inicio, a.fim, a.instrutor, a.unidade_curricular]
    .map(v => String(v || '').trim().toUpperCase()));
}

/** Converte as linhas do SPE no formato de aula do painel. Reservas do SPE ficam de fora. */
export function montarAulas(linhas) {
  return linhas.filter(l => !/reserva/i.test(l.tipo)).map((l, ordem) => {
    const inicio = l.inicios[0];
    const fim = l.fins.length ? l.fins[l.fins.length - 1] : (l.inicios.length > 1 ? l.inicios[l.inicios.length - 1] : '');
    const aula = {
      data: l.data, dataIso: l.data.split('/').reverse().join('-'),
      sala: l.sala || 'Ambiente', turma: l.turma, instrutor: l.instrutor,
      unidade_curricular: l.unidade_curricular, inicio, fim, turno: turnoPorHorario(inicio),
      titulo: l.turma, descricao: l.unidade_curricular, ativa: true, ordem,
      origem: 'spe', modificadoManualmente: false, conflitoImportacao: false,
    };
    return { ...aula, chaveOriginalCsv: identidadeSpe(aula) };
  });
}

function mesmaAula(chave, aula) {
  try {
    const [, turma, inicio, fim] = JSON.parse(chave || '[]');
    return !!turma && turma === aula.turma.toUpperCase() && inicio === aula.inicio && fim === String(aula.fim).toUpperCase();
  } catch { return false; }
}

/**
 * Troca as aulas de um dia pelas do SPE. Ajustes manuais e reservas aprovadas (modificadoManualmente)
 * ficam; a aula do SPE que já tem um ajuste manual correspondente não é recriada.
 * Sem nenhuma aula do SPE, nada muda: a planilha continua valendo.
 */
export function planejarSubstituicaoDia(atuais, novas) {
  if (!novas.length) return { excluirIds: [], inserir: [], preservadas: 0 };
  const ajustes = atuais.filter(a => a.modificadoManualmente === true);
  const inserir = novas.filter(n => !ajustes.some(a => mesmaAula(a.chaveOriginalCsv, n)));
  return {
    excluirIds: atuais.filter(a => a.modificadoManualmente !== true).map(a => a.id),
    inserir,
    preservadas: ajustes.length,
  };
}
