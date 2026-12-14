import { describe, expect, it, vi } from 'vitest';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { montarAulas } from '../lib/speAulas.mjs';
import { formatarNomeSala } from '../utils/roomFormatter';
import { formatarUnidadeCurricular } from '../utils/curricularUnits';
import { calcularTurnoPorHorario } from '../utils/turnos';
import { identidadeLinha } from '../utils/importacaoAulas';

const linha = (patch: Record<string, unknown> = {}) => ({
  data: '14/12/2026', inicios: ['18:00'], fins: ['22:00'], turma: 'QGR-PPHP-02', instrutor: 'FULANO',
  unidade_curricular: 'PROGRAMAÇÃO EM LINGUAGEM PHP (CH: 40.0000)', sala: 'PORTO-1-1E-LAB09', tipo: 'Aula', ...patch,
});

describe('aulas do SPE no padrão do painel', () => {
  it('sala, unidade curricular, turno e identidade iguais aos da importação da planilha', () => {
    const casos = [linha(), linha({ inicios: ['07:30'], fins: ['11:30'], sala: 'PORTO-2-2D-SALA10' }),
      linha({ inicios: ['13:30'], fins: ['17:30'], sala: 'PORTO-1-1D-LAB03', unidade_curricular: 'TRANSFORMAÇÃO DIGITAL (CH: 20.0000)' })];
    for (const [aula, l] of montarAulas(casos as any).map((a, i) => [a, casos[i]] as const)) {
      expect(aula.sala).toBe(formatarNomeSala(l.sala as string) || l.sala);
      expect(aula.unidade_curricular).toBe(formatarUnidadeCurricular(l.unidade_curricular as string));
      expect(aula.descricao).toBe(aula.unidade_curricular);
      expect(aula.turno).toBe(calcularTurnoPorHorario((l.inicios as string[])[0]));
      expect(aula.chaveOriginalCsv).toBe(identidadeLinha(aula as any));
    }
    expect(montarAulas(casos as any).map(a => a.turno)).toEqual(['Noturno', 'Matutino', 'Vespertino']);
  });

  it('o arquivo gerado para o servidor está em dia com as regras do painel', () => {
    const saida = join(mkdtempSync(join(tmpdir(), 'padrao-')), 'gerado.mjs');
    execFileSync(process.execPath, [join('node_modules', 'esbuild', 'bin', 'esbuild'), 'lib/padraoAulas.ts', '--bundle',
      '--format=esm', '--platform=neutral', `--outfile=${saida}`,
      '--banner:js=// GERADO por npm run gerar:padrao a partir de lib/padraoAulas.ts. Não edite à mão.'], { stdio: 'pipe' });
    const lf = (t: string) => t.replace(/\r\n/g, '\n'); // o Git no Windows pode trocar o fim de linha
    expect(lf(readFileSync('lib/padraoAulas.gerado.mjs', 'utf8')), 'rode npm run gerar:padrao').toBe(lf(readFileSync(saida, 'utf8')));
  });
});

describe('credencial do Firestore', () => {
  it.each([
    ['não é JSON', 'abc', 'não é um JSON válido'],
    ['JSON sem conta de serviço', '{"project_id":"x"}', 'não é uma conta de serviço'],
  ])('%s: 503 explicando o que corrigir, sem mostrar o valor', async (_nome, valor, esperado) => {
    vi.resetModules();
    vi.doMock('firebase-admin', () => ({ default: { apps: [], initializeApp: vi.fn(), credential: { cert: vi.fn() }, firestore: vi.fn() } }));
    const { default: handler } = await import('../api/spe-aulas.js');
    const { hojeEmVitoria } = await import('../lib/speAulas.mjs');
    process.env.SPE_ROBO_CHAVE = 'k'.repeat(40);
    process.env.FIREBASE_SERVICE_ACCOUNT_KEY = valor;
    const hoje = hojeEmVitoria();
    const res = { setHeader: vi.fn(), status: vi.fn().mockReturnThis(), json: vi.fn().mockReturnThis() };
    await handler({ method: 'POST', headers: { authorization: `Bearer ${'k'.repeat(40)}` },
      body: { data: hoje, linhas: [linha({ data: hoje.split('-').reverse().join('/') })] } }, res);
    expect(res.status).toHaveBeenCalledWith(503);
    expect(res.json.mock.calls[0][0].error).toContain(esperado);
    expect(JSON.stringify(res.json.mock.calls)).not.toContain(valor === 'abc' ? '"abc"' : 'project_id');
    vi.doUnmock('firebase-admin');
  });
});
