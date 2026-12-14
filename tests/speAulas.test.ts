import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Aula } from '../types';
import { chaveConfere, hojeEmVitoria, montarAulas, planejarSincronizacaoDia, validarLote } from '../lib/speAulas.mjs';
import { planejarImportacaoAulas } from '../utils/importacaoAulas';

const CHAVE = 'k'.repeat(40);
const linha = (patch: Record<string, unknown> = {}) => ({
  data: '14/12/2026', inicios: ['18:00', '19:00'], fins: ['19:00', '22:00'], turma: 'QGR-PPHP-02',
  instrutor: 'FULANO', unidade_curricular: 'PHP (CH: 40.0000)', sala: 'PORTO-1-1E-LAB09', tipo: 'Aula', ...patch,
});

describe('regras do SPE', () => {
  it('confere a chave só quando é idêntica e a configurada é longa', () => {
    expect(chaveConfere(CHAVE, CHAVE)).toBe(true);
    expect(chaveConfere(CHAVE + 'x', CHAVE)).toBe(false);
    expect(chaveConfere('', CHAVE)).toBe(false);
    expect(chaveConfere('curta', 'curta')).toBe(false);
    expect(chaveConfere(undefined, CHAVE)).toBe(false);
  });

  it('calcula hoje no fuso de Vitória, não em UTC', () => {
    expect(hojeEmVitoria(new Date('2026-12-15T02:30:00Z'))).toBe('2026-12-14');
  });

  it('valida o lote: período aceito, data das linhas, horários e tamanhos', () => {
    const hoje = '2026-12-14';
    expect(validarLote({ data: hoje, linhas: [linha()] }, hoje).linhas[0].turma).toBe('QGR-PPHP-02');
    expect(validarLote({ data: '2026-12-13', linhas: [] }, hoje).linhas).toEqual([]);
    for (const corpo of [
      null, [], { data: '14/12/2026', linhas: [] }, { data: '2026-12-12', linhas: [] }, { data: '2026-12-22', linhas: [] },
      { data: hoje, linhas: 'x' }, { data: hoje, linhas: Array(241).fill(linha()) },
      { data: hoje, linhas: [linha({ data: '15/12/2026' })] }, { data: hoje, linhas: [linha({ inicios: ['18h'] })] },
      { data: hoje, linhas: [linha({ inicios: [] })] }, { data: hoje, linhas: [linha({ turma: ' ' })] },
      { data: hoje, linhas: [linha({ instrutor: 'x'.repeat(201) })] }, { data: hoje, linhas: [linha({ sala: 3 })] },
    ]) expect(() => validarLote(corpo, hoje), JSON.stringify(corpo)?.slice(0, 80)).toThrow();
  });

  it('monta aulas com primeiro início, último fim, turno e origem spe; ignora reservas', () => {
    const [aula, ...resto] = montarAulas(validarLote({ data: '2026-12-14', linhas: [
      linha({ inicios: ['8:00'], fins: ['12:00'] }), linha({ tipo: 'Reserva' }), linha(),
    ] }, '2026-12-14').linhas);
    expect(aula).toMatchObject({ data: '14/12/2026', dataIso: '2026-12-14', inicio: '08:00', fim: '12:00',
      turno: 'Matutino', origem: 'spe', modificadoManualmente: false, ordem: 0 });
    expect(resto).toHaveLength(1);
    expect(resto[0]).toMatchObject({ inicio: '18:00', fim: '22:00', turno: 'Noturno', ordem: 1 });
  });

  it('grava só o que diverge: mantém iguais, insere novas, remove sumidas e preserva ajustes', () => {
    const [igual, nova, ajustada] = montarAulas([linha(), linha({ turma: 'NOVA' }), linha({ turma: 'AJUSTADA' })] as any);
    // A aula da planilha está gravada como a importação grava (com outro id e origem csv).
    const atuais = [
      { ...igual, id: 'planilha-igual', origem: 'csv' },
      { ...igual, id: 'sumiu', turma: 'SUMIU', origem: 'csv' },
      { id: 'ajuste', modificadoManualmente: true, sala: 'Outra sala', chaveOriginalCsv: ajustada.chaveOriginalCsv },
    ];
    const plano = planejarSincronizacaoDia(atuais, [igual, nova, ajustada]);
    expect(plano).toMatchObject({ excluirIds: ['sumiu'], mantidas: 1, preservadas: 1, igual: false });
    expect(plano.inserir.map(a => a.turma)).toEqual(['NOVA']);
  });

  it('tudo igual ao SPE: nada a gravar', () => {
    const novas = montarAulas([linha(), linha({ turma: 'B' })] as any);
    const atuais = novas.map((a, i) => ({ ...a, id: 'p' + i, origem: 'csv' }));
    expect(planejarSincronizacaoDia(atuais, novas)).toMatchObject({ excluirIds: [], inserir: [], mantidas: 2, igual: true });
  });

  it('aula antiga sem formatação não parece diferente', () => {
    const [aula] = montarAulas([linha()] as any);
    const antiga = { ...aula, id: 'antiga', sala: linha().sala, unidade_curricular: linha().unidade_curricular };
    expect(antiga.sala).not.toBe(aula.sala);
    expect(planejarSincronizacaoDia([antiga], [aula]).igual).toBe(true);
  });

  it('aula repetida no SPE só casa com uma do painel', () => {
    const [a] = montarAulas([linha()] as any);
    const plano = planejarSincronizacaoDia([{ ...a, id: 'um' }], [a, a]);
    expect(plano).toMatchObject({ mantidas: 1, excluirIds: [] });
    expect(plano.inserir).toHaveLength(1);
  });

  it('sem aulas do SPE, não apaga nada (a planilha continua valendo)', () => {
    expect(planejarSincronizacaoDia([{ id: 'planilha', origem: 'csv' }], [])).toMatchObject({ excluirIds: [], inserir: [], igual: true });
  });
});

describe('planilha depois do robô', () => {
  const aula = (patch: Partial<Aula> = {}): Aula => ({ id: 'a', sala: 'Sala 1', data: '14/12/2026', turno: 'Noturno',
    inicio: '18:00', fim: '22:00', turma: 'T1', instrutor: 'P', unidade_curricular: 'UC', origem: 'csv', ...patch });
  it('mantém os dias que o SPE já trouxe e importa os demais', () => {
    const atuais = [aula({ id: 'spe', origem: 'spe' }), aula({ id: 'csv-amanha', data: '15/12/2026' })];
    const plano = planejarImportacaoAulas(atuais, [aula({ turma: 'CSV hoje' }), aula({ data: '15/12/2026', turma: 'CSV amanhã' })], '2026-12-14');
    expect(plano.excluirIds).toEqual(['csv-amanha']);
    expect(plano.inserir.map(a => a.turma)).toEqual(['CSV amanhã']);
    expect(plano.diasSpe).toBe(1);
  });
  it('aula do SPE de dia passado não bloqueia a importação', () => {
    const plano = planejarImportacaoAulas([aula({ id: 'spe-ontem', origem: 'spe', data: '13/12/2026' })], [aula({ turma: 'CSV hoje' })], '2026-12-14');
    expect(plano.inserir.map(a => a.turma)).toEqual(['CSV hoje']);
    expect(plano.diasSpe).toBe(0);
  });
});

const fs = vi.hoisted(() => ({ consultas: [] as any[], docsIso: [] as any[], docsData: [] as any[], ops: [] as any[], commit: vi.fn() }));
vi.mock('firebase-admin/app', () => ({ getApps: () => [{}], initializeApp: () => {}, cert: () => ({}) }));
vi.mock('firebase-admin/firestore', () => {
  const colecao = (nome: string): any => ({
    doc: (id = 'novo') => ({ id, nome, collection: colecao }),
    where: (campo: string, _op: string, valor: string) => ({ get: async () => {
      fs.consultas.push([campo, valor]);
      return { docs: campo === 'dataIso' ? fs.docsIso : fs.docsData };
    } }),
  });
  const getFirestore = () => ({
    collection: colecao,
    batch: () => ({ delete: (ref: any) => fs.ops.push(['delete', ref.id]), set: (ref: any, dados: any) => fs.ops.push(['set', ref.nome, dados]), commit: fs.commit }),
  });
  return { getFirestore, FieldValue: { serverTimestamp: () => 'agora' } };
});
import handler from '../api/spe-aulas.js';

describe('endereço /api/spe-aulas', () => {
  const res = () => ({ setHeader: vi.fn(), status: vi.fn().mockReturnThis(), json: vi.fn().mockReturnThis() });
  const hoje = hojeEmVitoria();
  const req = (patch: Record<string, unknown> = {}) => ({ method: 'POST', headers: { authorization: `Bearer ${CHAVE}` },
    body: { data: hoje, linhas: [linha({ data: hoje.split('-').reverse().join('/') })] }, ...patch });
  const doc = (id: string, dados: any) => ({ id, data: () => dados });
  beforeEach(() => {
    process.env.SPE_ROBO_CHAVE = CHAVE;
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY = '{}';
    fs.consultas = []; fs.ops = []; fs.docsIso = []; fs.docsData = []; fs.commit.mockReset().mockResolvedValue(undefined);
  });

  it('recusa sem chave configurada, com chave errada e com método errado', async () => {
    let r = res(); await handler(req({ method: 'GET' }), r); expect(r.status).toHaveBeenCalledWith(405);
    r = res(); await handler(req({ headers: { authorization: 'Bearer errada' } }), r); expect(r.status).toHaveBeenCalledWith(401);
    r = res(); await handler(req({ headers: {} }), r); expect(r.status).toHaveBeenCalledWith(401);
    delete process.env.SPE_ROBO_CHAVE;
    r = res(); await handler(req(), r); expect(r.status).toHaveBeenCalledWith(503);
    expect(fs.commit).not.toHaveBeenCalled();
  });

  it('rejeita lote inválido sem gravar', async () => {
    const r = res(); await handler(req({ body: { data: hoje, linhas: [linha({ data: '01/01/2020' })] } }), r);
    expect(r.status).toHaveBeenCalledWith(400);
    expect(fs.commit).not.toHaveBeenCalled();
  });

  it('lote vazio não toca no banco', async () => {
    const r = res(); await handler(req({ body: { data: hoje, linhas: [] } }), r);
    expect(r.json).toHaveBeenCalledWith(expect.objectContaining({ ok: true, alterado: false }));
    expect(fs.consultas).toEqual([]);
  });

  it('grava só a diferença num único lote, com registro, lendo o dia com uma consulta', async () => {
    fs.docsIso = [doc('planilha', { origem: 'csv' }), doc('manual', { modificadoManualmente: true })];
    const r = res(); await handler(req(), r);
    expect(r.json).toHaveBeenCalledWith({ ok: true, alterado: true, igual: false, inseridas: 1, removidas: 1, mantidas: 0, preservadas: 1 });
    expect(fs.consultas).toEqual([['dataIso', hoje]]);
    expect(fs.ops.filter(o => o[0] === 'delete').map(o => o[1])).toEqual(['planilha']);
    expect(fs.ops.find(o => o[1] === 'aulas')[2]).toMatchObject({ origem: 'spe', criadaEm: 'agora', turma: 'QGR-PPHP-02' });
    expect(fs.ops.find(o => o[1] === 'logs')[2]).toMatchObject({ acao: 'SINCRONIZAR_SPE', actorNome: 'Robô SPE' });
    expect(fs.commit).toHaveBeenCalledTimes(1);
  });

  it('tudo igual ao SPE: responde igual e não escreve nada', async () => {
    const [aula] = montarAulas([linha({ data: hoje.split('-').reverse().join('/') })] as any);
    fs.docsIso = [doc('planilha', { ...aula, origem: 'csv' })];
    const r = res(); await handler(req(), r);
    expect(r.json).toHaveBeenCalledWith({ ok: true, alterado: false, igual: true, inseridas: 0, removidas: 0, mantidas: 1, preservadas: 0 });
    expect(fs.ops).toEqual([]);
    expect(fs.commit).not.toHaveBeenCalled();
  });

  it('falha ao gravar responde 500 sem detalhes internos', async () => {
    fs.commit.mockRejectedValue(new Error('segredo interno'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const r = res(); await handler(req(), r);
    expect(r.status).toHaveBeenCalledWith(500);
    expect(JSON.stringify(r.json.mock.calls)).not.toContain('segredo');
  });
});
