import { describe, expect, it } from 'vitest';
import type { AgendamentoSala, LogEntry } from '../types';
import { horarioAuditoria, linhaDoTempo, pedidoAuditoria } from '../utils/auditoria';

const reserva: AgendamentoSala = {
  id: 'r', solicitante: 'Professor', emailSolicitante: '', notificarWhatsapp: false, sala: 'Laboratório 04',
  data: '11/12/2026', horarioInicio: '13:00', horarioFim: '17:30', turno: 'Vespertino',
  criadoEm: { toDate: () => new Date('2026-12-11T16:30:33.492Z') }, status: 'aprovado',
};
const decisao: LogEntry = { id: 'd', acao: 'APROVAR_AGENDAMENTO', entidadeTipo: 'agendamento', entidadeId: 'r',
  actorUid: 'gestor', actorEmail: '', actorNome: 'Gestor', detalhes: 'Aprovação pelo gestor', timestamp: '2026-12-11T16:30:39Z' };

describe('auditoria de reservas', () => {
  it('separa o pedido da decisão e do intervalo de uso em Brasília', () => {
    const [aprovacao, pedido] = linhaDoTempo([decisao], [reserva]);
    expect(aprovacao.actorNome).toBe('Gestor');
    expect(aprovacao.detalhes).toContain('13:30:33');
    expect(pedido.actorNome).toBe('Professor');
    expect(pedido.detalhes).toContain('13:00 – 17:30');
    expect(horarioAuditoria(pedido.timestamp)).toBe('11/12/2026, 13:30:33');
  });
  it('mantém o pedido arquivado após exclusão e evita duplicações durante a transição', () => {
    const logs = [decisao, pedidoAuditoria(reserva)];
    expect(linhaDoTempo(logs, [])).toEqual(linhaDoTempo(logs, [reserva]));
    expect(linhaDoTempo(logs, [])).toHaveLength(2);
  });
  it('não atribui o horário da decisão a um pedido antigo sem data de criação', () => {
    expect(horarioAuditoria(pedidoAuditoria({ ...reserva, criadoEm: null }).timestamp)).toBe('Horário não registrado');
  });
});
