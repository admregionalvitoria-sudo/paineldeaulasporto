import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { CODIGO, diasParaBuscar, escolherConta, extrairAulas, lerEnv, montarConfig, pareceLogin, semAcento } from '../lib/spe.mjs';

const HTML = ` <tr>
                    <td   > X2</td>
                    <td  >14/12/2026</td>
                    <td>Seg</td>
                    <td>18:00 <br> 19:00 <br> 20:00 <br> 21:00 <br> </td>
                    <td>19:00 <br> 20:00 <br> 21:00 <br> 22:00 <br> </td>
                    <td>QGR-PPHP-02</td>
                    <td>FULANO DE TAL</td>
                    <td>PROGRAMAÇÃO EM LINGUAGEM PHP (CH: 40.0000)</td>
                    <td>PORTO-1-1E-LAB09</td>
                    <td ><font color="#0040ff"> <b>Aula </b></font></td>
                    <td></td> </tr> <tr>
                    <td>14/12/2026</td>
                    <td>Seg</td>
                    <td>7:30<br/>8:30</td>
                    <td>8:30<br/>11:30</td>
                    <td>AIB-ALOG-03</td>
                    <td>CICLANA &amp; SILVA&#39;S</td>
                    <td>TRANSFORMAÇÃO&nbsp;DIGITAL</td>
                    <td>PORTO-1-1E-LAB06</td>
                    <td>Aula</td></tr>
  <tr><td>15/12/2026</td><td>Ter</td><td></td><td></td><td>SEM-HORARIO</td><td>X</td><td>Y</td><td>Z</td><td>Aula</td></tr>
  <tr><td colspan="11">Nenhum registro encontrado</td></tr>`;

test('extrai as aulas sem depender da posição da primeira coluna', () => {
  const aulas = extrairAulas(HTML);
  assert.equal(aulas.length, 2);
  assert.deepEqual(aulas[0], { data: '14/12/2026', inicios: ['18:00', '19:00', '20:00', '21:00'], fins: ['19:00', '20:00', '21:00', '22:00'],
    turma: 'QGR-PPHP-02', instrutor: 'FULANO DE TAL', unidade_curricular: 'PROGRAMAÇÃO EM LINGUAGEM PHP (CH: 40.0000)',
    sala: 'PORTO-1-1E-LAB09', tipo: 'Aula' });
  assert.deepEqual(aulas[1].inicios, ['07:30', '08:30']);
  assert.equal(aulas[1].instrutor, "CICLANA & SILVA'S");
  assert.equal(aulas[1].unidade_curricular, 'TRANSFORMAÇÃO DIGITAL');
});

test('resposta vazia ou sem registros vira lista vazia', () => {
  assert.deepEqual(extrairAulas(''), []);
  assert.deepEqual(extrairAulas('<tr><td colspan="11">Nenhum registro encontrado</td></tr>'), []);
});

test('reconhece a página de login no lugar da tabela', () => {
  assert.equal(pareceLogin('<!DOCTYPE html><html><body>Entrar com Office 365</body></html>'), true);
  assert.equal(pareceLogin(HTML), false);
});

test('hoje é calculado no fuso de Vitória', () => {
  assert.deepEqual(diasParaBuscar(1, new Date('2026-12-15T02:30:00Z')), ['2026-12-14']);
  assert.deepEqual(diasParaBuscar(3, new Date('2026-12-31T12:00:00Z')), ['2026-12-31', '2027-01-01', '2027-01-02']);
});

test('lê o .env e o sistema vence', () => {
  const pasta = mkdtempSync(join(tmpdir(), 'robo-spe-'));
  const arquivo = join(pasta, '.env');
  writeFileSync(arquivo, '# comentário\nPAINEL_URL=https://painel.exemplo/  \nSPE_ROBO_CHAVE="' + 'a'.repeat(40) + '"\nDIAS=2 # dois dias\n');
  const env = lerEnv(arquivo);
  const config = montarConfig(env, { DIAS: '3' });
  assert.equal(config.painel, 'https://painel.exemplo');
  assert.equal(config.chave.length, 40);
  assert.equal(config.dias, 3);
  assert.equal(config.unidade, 'SENAI PORTO');
  assert.equal(config.navegador, 'auto');
  assert.deepEqual(lerEnv(join(pasta, 'nao-existe')), {});
});

test('configuração incompleta sai com o código de configuração', () => {
  assert.throws(() => montarConfig({ PAINEL_URL: 'painel', SPE_ROBO_CHAVE: 'curta', DIAS: '9', NAVEGADOR: 'firefox' }, {}),
    e => e.codigo === CODIGO.CONFIG && /PAINEL_URL.*SPE_ROBO_CHAVE.*DIAS.*NAVEGADOR/.test(e.message));
});

test('compara unidade sem acento nem caixa', () => {
  assert.equal(semAcento(' senai  vitória '), 'SENAI VITORIA');
});

test('escolhe a conta da Microsoft só quando é seguro', () => {
  const contas = [{ id: 'a@empresa.br', texto: 'A a@empresa.br Entrou' }, { id: 'b@escola.br', texto: 'b@escola.br' }];
  assert.equal(escolherConta(contas)?.id, 'a@empresa.br');
  assert.equal(escolherConta(contas, 'B@escola.br')?.id, 'b@escola.br');
  assert.equal(escolherConta(contas, 'c@outra.br'), null);
  assert.equal(escolherConta([{ id: 'x', texto: '' }, { id: 'y', texto: '' }]), null);
  assert.equal(escolherConta([{ id: 'x', texto: '' }])?.id, 'x');
});
