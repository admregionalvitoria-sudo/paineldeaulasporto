import type { Aula } from '../types';
import { dataISO } from './datas';
import { horarioUso } from './limpeza';

const semAcento = (texto: string) => (texto || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();

/** "AIB ALOG 01", "aib-alog-01" e "AIB-ALOG-01" viram a mesma turma. */
export const chaveTurma = (turma: string) => semAcento(turma).replace(/[^A-Z0-9]/g, '');

/** Busca parcial por código, aceitando variações de separador e zeros à esquerda. */
export function correspondeTurma(turma: string, busca: string): boolean {
  if ((turma || '').toLowerCase().includes(busca.toLowerCase())) return true;
  const tokens = (texto: string) => (semAcento(texto).match(/[A-Z]+|[0-9]+/g) || [])
    .map(token => token.replace(/^0+(?=\d)/, ''));
  const codigo = tokens(turma);
  const filtro = tokens(busca);
  return filtro.length > 0 && codigo.some((_, inicio) =>
    filtro.every((token, i) => token === codigo[inicio + i]));
}

/** Mesmo instrutor quando um nome contém todas as palavras do outro ("NICOLAU" e "Nicolau Tecianelli Coutinho"). */
export function mesmoInstrutor(a: string, b: string): boolean {
  const palavras = (nome: string) => semAcento(nome).split(/[^A-Z]+/).filter(p => p.length > 1);
  const [curto, longo] = [palavras(a), palavras(b)].sort((x, y) => x.length - y.length);
  if (curto.length === 0) return false;
  const conjunto = new Set(longo);
  return curto.every(p => conjunto.has(p));
}

const turnoDa = (aula: Aula) => horarioUso(aula.inicio, aula.turno, aula.fim).turno;

/**
 * Quando uma reserva aprovada é da mesma turma e do mesmo instrutor de uma aula do cronograma,
 * no mesmo dia e turno, a reserva sobrepõe a aula: fica uma linha só, no ambiente reservado,
 * com instrutor, unidade curricular e horário do cronograma. Nada é apagado do banco.
 */
export function sobreporReservas(aulas: Aula[]): Aula[] {
  const reservas = aulas.filter(a => a.origem === 'reserva');
  if (reservas.length === 0) return aulas;
  const substituidas = new Map<string, Aula>();
  const absorvidas = new Set<string>();
  for (const reserva of reservas) {
    const original = aulas.find(a =>
      a.origem !== 'reserva' && !substituidas.has(a.id) &&
      dataISO(a.data) === dataISO(reserva.data) && turnoDa(a) === turnoDa(reserva) &&
      chaveTurma(a.turma) !== '' && chaveTurma(a.turma) === chaveTurma(reserva.turma) &&
      mesmoInstrutor(a.instrutor, reserva.instrutor));
    if (!original) continue;
    substituidas.set(original.id, { ...original, sala: reserva.sala });
    absorvidas.add(reserva.id);
  }
  return aulas.filter(a => !absorvidas.has(a.id)).map(a => substituidas.get(a.id) || a);
}
