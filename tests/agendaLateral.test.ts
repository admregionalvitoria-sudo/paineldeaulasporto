import { describe, expect, it } from 'vitest';
import { organizarAgenda } from '../utils/agendaLateral';
import type { CompromissoPorto } from '../utils/administrativo';

const evento = (id: string, data: string, inicio: string, fim: string): CompromissoPorto =>
  ({ id, titulo: id, data, inicio, fim, local: '', descricao: '' });

describe('agenda lateral', () => {
  const itens = [
    evento('amanha', '2026-11-17', '08:00', '10:00'),
    evento('manha', '2026-11-16', '08:00', '09:00'),
    evento('agora', '2026-11-16', '13:00', '17:00'),
    evento('noite', '2026-11-16', '19:00', '21:00'),
    evento('ontem', '2026-11-15', '08:00', '18:00'),
  ];

  it('separa o que acontece agora, o que falta hoje e os próximos dias', () => {
    const agenda = organizarAgenda(itens, '2026-11-16', '14:30');
    expect(agenda.agora.map(e => e.id)).toEqual(['agora']);
    expect(agenda.hoje.map(e => e.id)).toEqual(['noite']);
    expect(agenda.proximos.map(e => e.id)).toEqual(['amanha']);
  });

  it('evento que já terminou some e o que termina agora não conta como em andamento', () => {
    const agenda = organizarAgenda(itens, '2026-11-16', '17:00');
    expect(agenda.agora).toEqual([]);
    expect(agenda.hoje.map(e => e.id)).toEqual(['noite']);
  });

  it('limita os próximos eventos', () => {
    const muitos = Array.from({ length: 8 }, (_, i) => evento(`e${i}`, `2026-11-2${i}`, '08:00', '09:00'));
    expect(organizarAgenda(muitos, '2026-11-16', '10:00').proximos).toHaveLength(5);
  });
});
