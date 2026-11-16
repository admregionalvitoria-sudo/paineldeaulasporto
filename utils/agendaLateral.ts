import type { CompromissoPorto } from './administrativo';

export interface AgendaOrganizada {
  agora: CompromissoPorto[];
  hoje: CompromissoPorto[];
  proximos: CompromissoPorto[];
}

/** Separa os compromissos em "acontecendo agora", "ainda hoje" e "próximos dias". */
export function organizarAgenda(itens: CompromissoPorto[], hoje: string, horaAgora: string, limiteProximos = 5): AgendaOrganizada {
  const ordenados = [...itens].sort((a, b) => a.data.localeCompare(b.data) || a.inicio.localeCompare(b.inicio));
  const doDia = ordenados.filter(item => item.data === hoje);
  return {
    agora: doDia.filter(item => item.inicio <= horaAgora && horaAgora < item.fim),
    hoje: doDia.filter(item => item.inicio > horaAgora),
    proximos: ordenados.filter(item => item.data > hoje).slice(0, limiteProximos),
  };
}
