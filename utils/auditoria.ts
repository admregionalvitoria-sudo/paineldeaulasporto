import type { AgendamentoSala, Aula, LogEntry } from '../types';

export function instanteAuditoria(valor: unknown): number | null {
  if (!valor) return null;
  let data: Date;
  if (typeof valor === 'object' && 'toDate' in valor && typeof valor.toDate === 'function') data = valor.toDate();
  else if (valor instanceof Date) data = valor;
  else if (typeof valor === 'number' || (typeof valor === 'string' && /^\d{4}-\d\d-\d\dT/.test(valor))) data = new Date(valor);
  else return null;
  return Number.isFinite(data.getTime()) ? data.getTime() : null;
}

const formato = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short', timeStyle: 'medium', timeZone: 'America/Sao_Paulo',
});

export function horarioAuditoria(valor: unknown): string {
  const instante = instanteAuditoria(valor);
  return instante === null ? 'Horário não registrado' : formato.format(instante);
}

export function descricaoReserva(r: AgendamentoSala): string {
  const horario = [r.horarioInicio, r.horarioFim].filter(Boolean).join(' – ');
  return [r.solicitante, r.sala, 'Uso em ' + r.data, r.turno, horario,
    r.turma && 'Turma ' + r.turma, r.disciplina].filter(Boolean).join(' · ');
}

export function pedidoAuditoria(r: AgendamentoSala): LogEntry {
  return {
    id: 'pedido-' + r.id, entidadeTipo: 'agendamento', entidadeId: r.id, acao: 'SOLICITAR_AGENDAMENTO',
    actorNome: r.solicitante || 'Solicitante não informado', actorUid: '', actorEmail: '',
    timestamp: r.criadoEm ?? null, detalhes: descricaoReserva(r),
  };
}

export function camposAula(aula?: Partial<Aula>) {
  if (!aula) return null;
  const { turma, instrutor, sala, data, turno, inicio, fim, unidade_curricular, ativa } = aula;
  return Object.fromEntries(Object.entries({ turma, instrutor, sala, data, turno, inicio, fim, unidade_curricular, ativa })
    .filter(([, valor]) => valor !== undefined));
}

export function professorRegistrado(campos?: Partial<Aula> | null): string {
  if (typeof campos?.instrutor !== 'string') return 'Não registrado';
  return campos.instrutor.trim() || 'Sem professor informado';
}

export function textoCampos(campos: unknown): string {
  if (!campos || typeof campos !== 'object') return '';
  return Object.entries(campos).filter(([, v]) => ['string', 'boolean', 'number'].includes(typeof v))
    .map(([k, v]) => k.replace(/_/g, ' ') + ': ' + (v === true ? 'Sim' : v === false ? 'Não' : String(v))).join(' · ');
}

export function nomeAcao(acao: string): string {
  const nomes: Record<string, string> = {
    SOLICITAR_AGENDAMENTO: 'Reserva solicitada', APROVAR_AGENDAMENTO: 'Reserva aprovada',
    REJEITAR_AGENDAMENTO: 'Reserva recusada', EXCLUIR_AGENDAMENTO: 'Reserva excluída',
    CRIAR_AULA: 'Aula criada', EDITAR_AULA: 'Aula editada', EXCLUIR_AULA: 'Aula excluída',
    SINCRONIZAR_SPE: 'Aulas atualizadas pelo SPE',
  };
  const texto = acao.toLowerCase().replace(/_/g, ' ');
  return nomes[acao] || texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function linhaDoTempo(logs: LogEntry[], reservas: AgendamentoSala[]) {
  const pedidos = new Map(reservas.map(r => [r.id, pedidoAuditoria(r)]));
  for (const log of logs) {
    if (log.acao === 'SOLICITAR_AGENDAMENTO') pedidos.set(log.entidadeId, log);
  }
  const eventos = logs.filter(log => log.acao !== 'SOLICITAR_AGENDAMENTO').map(log => {
    const pedido = log.entidadeTipo === 'agendamento' && pedidos.get(log.entidadeId);
    if (!pedido) return log;
    return { ...log, detalhes: [log.detalhes, pedido.detalhes, 'Solicitação: ' + horarioAuditoria(pedido.timestamp)].filter(Boolean).join('\n') };
  });
  return [...eventos, ...pedidos.values()].sort((a, b) =>
    (instanteAuditoria(b.timestamp) ?? -Infinity) - (instanteAuditoria(a.timestamp) ?? -Infinity));
}
