import { correspondeTurma } from '../utils/sobreposicaoReservas';
import { describe, expect, it } from 'vitest';
import { chaveTurma, mesmoInstrutor, sobreporReservas } from '../utils/sobreposicaoReservas';
import type { Aula } from '../types';

const aula = (id: string, campos: Partial<Aula>): Aula => ({
  id, data: '16/11/2026', turno: 'Vespertino', inicio: '13:30', fim: '17:30',
  sala: 'Sala de Aula 08', turma: 'AIB-OPMAF-01', instrutor: 'NICOLAU TECIANELLI COUTINHO',
  unidade_curricular: 'PRÉ PROJETO', origem: 'csv', ...campos,
} as Aula);

describe('sobreposição de reservas aprovadas', () => {
  it('reserva da mesma turma e instrutor substitui a sala da aula do cronograma', () => {
    const lista = [
      aula('csv', {}),
      aula('res', { origem: 'reserva', sala: 'Laboratório 09', instrutor: 'NICOLAU', inicio: '13:00', unidade_curricular: 'Projeto Integrador' }),
    ];
    const resultado = sobreporReservas(lista);
    expect(resultado).toHaveLength(1);
    expect(resultado[0]).toMatchObject({ id: 'csv', sala: 'Laboratório 09', instrutor: 'NICOLAU TECIANELLI COUTINHO', inicio: '13:30', unidade_curricular: 'PRÉ PROJETO' });
  });

  it('aceita turma escrita com espaço e nome abreviado do instrutor', () => {
    const lista = [
      aula('csv', { turma: 'AIB-ALOG-01', instrutor: 'CYNTHIA LOUISE RIBEIRO FERREIRA', sala: 'Laboratório 10' }),
      aula('res', { origem: 'reserva', turma: 'AIB ALOG 01', instrutor: 'Cynthia Ribeiro', sala: 'Laboratório 01' }),
    ];
    expect(sobreporReservas(lista).map(a => a.sala)).toEqual(['Laboratório 01']);
  });

  it('não sobrepõe quando o instrutor, o turno ou o dia são outros', () => {
    const base = aula('csv', {});
    expect(sobreporReservas([base, aula('r1', { origem: 'reserva', instrutor: 'Angela Cardoso', sala: 'Lab 09' })])).toHaveLength(2);
    expect(sobreporReservas([base, aula('r2', { origem: 'reserva', turno: 'Noturno', inicio: '18:30', fim: '22:00', sala: 'Lab 09' })])).toHaveLength(2);
    expect(sobreporReservas([base, aula('r3', { origem: 'reserva', data: '17/11/2026', sala: 'Lab 09' })])).toHaveLength(2);
  });

  it('normaliza turma e compara nomes sem acento', () => {
    expect(chaveTurma('aib opmaf-01')).toBe('AIBOPMAF01');
    expect(mesmoInstrutor('Ângela Barcelos', 'ANGELA BARCELOS TOSTA CARDOSO')).toBe(true);
    expect(mesmoInstrutor('', 'ANGELA')).toBe(false);
  });
});

it('localiza o código da DDS da planilha com os zeros usados na busca', () => {
  expect(correspondeTurma('HTC-DDS-2-01', 'DDS-02-01')).toBe(true);
  expect(correspondeTurma('HTC-DDS-2-01', 'dds 2 1')).toBe(true);
  expect(correspondeTurma('HTC-DDS-20-1', 'DDS-02-01')).toBe(false);
});
