import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CODIGO, deveAvisar, diasParaBuscar, escolherConta, extrairAulas, lerEnv, montarConfig, pareceLogin, semAcento, textoFalha, textoRecuperacao, textoResumo } from '../lib/spe.mjs';
import { avisarResultado, enviarTelegram } from '../lib/telegram.mjs';

function pastaTemporaria(t) {
  const pasta = mkdtempSync(fileURLToPath(new URL('./temporario-', import.meta.url)));
  t.after(() => rmSync(pasta, { recursive: true, force: true }));
  return pasta;
}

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

test('lê o .env e o sistema vence', t => {
  const pasta = pastaTemporaria(t);
  const arquivo = join(pasta, 'config-teste');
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

const painel = { PAINEL_URL: 'https://painel.exemplo', SPE_ROBO_CHAVE: 'a'.repeat(32) };
const token = '123456:abc_DEF-123';
const telegram = { token, chatId: '-123456' };

test('Telegram é opcional e aceita IDs numéricos positivos e negativos', () => {
  assert.equal(montarConfig(painel, {}).telegram, null);
  const arquivo = { ...painel, TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: '123456' };
  assert.equal(montarConfig(arquivo, {}).telegram.chatId, '123456');
  assert.deepEqual(montarConfig(arquivo, { TELEGRAM_CHAT_ID: '-123456' }).telegram, telegram);
});

test('variáveis do Telegram ausentes ou inválidas indicam qual corrigir sem expor o token', () => {
  for (const [valor, chat, nome] of [
    ['', '123', 'TELEGRAM_BOT_TOKEN'], [token, '', 'TELEGRAM_CHAT_ID'],
    ['abc:segredo', '123', 'TELEGRAM_BOT_TOKEN'], ['123:abc/def', '123', 'TELEGRAM_BOT_TOKEN'],
    [token, '@dono', 'TELEGRAM_CHAT_ID'], [token, '12.3', 'TELEGRAM_CHAT_ID'],
  ]) {
    assert.throws(() => montarConfig({ ...painel, TELEGRAM_BOT_TOKEN: valor, TELEGRAM_CHAT_ID: chat }, {}),
      e => e.codigo === CODIGO.CONFIG && e.message.includes(nome) && (!valor || !e.message.includes(valor)));
  }
});

test('texto de falha usa a hora de Vitória e a orientação de cada código', () => {
  const agora = new Date('2026-12-15T02:30:00Z');
  for (const [codigo, orientacao] of [
    [1, 'Tento de novo no próximo horário. Se repetir, veja o robo.log.'],
    [2, 'Entre de novo: npm run login no servidor.'],
    [3, 'Confira o .env do robô e a chave na Vercel.'],
  ]) {
    const texto = textoFalha({ codigo, mensagem: 'Erro de teste.' }, agora);
    assert.deepEqual(texto.split('\n'), ['⚠️ Robô SPE não atualizou o painel',
      `Quando: ${agora.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}`, 'Motivo: Erro de teste.',
      `O que fazer: ${orientacao}`, 'Enquanto isso, o painel usa a planilha.']);
    assert.match(texto, /14\/12\/2026.*23:30:00/);
  }
  const resumo = '14/12/2026: 11 aulas do SPE no painel';
  assert.equal(textoRecuperacao(resumo), `✅ Robô SPE voltou a funcionar\n${resumo}`);
});

test('reenvia conforme a mensagem da última falha avisada e o intervalo de 6 horas', () => {
  const falha = { codigo: 1, mensagem: 'Sem rede.' };
  const estado = { ...falha, em: '2026-12-14T10:00:00Z' };
  const antes = new Date('2026-12-14T15:59:59.999Z');
  assert.equal(deveAvisar(null, falha, antes), true);
  assert.equal(deveAvisar(estado, { ...falha, codigo: 3 }, antes), false);
  assert.equal(deveAvisar(estado, falha, new Date('2026-12-14T16:00:00Z')), true);
  assert.equal(deveAvisar(estado, falha, new Date('2026-12-15T10:00:00Z')), true);
  assert.equal(deveAvisar(estado, { ...falha, mensagem: 'Outra falha.' }, antes), true);
});

test('guarda só a falha aceita pelo Telegram, confirma a recuperação uma vez e manda o resumo diário', async t => {
  const caminho = join(pastaTemporaria(t), 'estado.json');
  const falha = { codigo: 2, mensagem: 'Sessão expirada.' };
  const resumo = '14/12/2026: 11 aulas do SPE no painel';
  let aceitar = false;
  const envios = [];
  t.mock.method(globalThis, 'fetch', async (url, opcoes) => {
    assert.equal(url, `https://api.telegram.org/bot${token}/sendMessage`);
    assert.equal(opcoes.method, 'POST');
    const corpo = JSON.parse(opcoes.body);
    assert.deepEqual(corpo, { chat_id: telegram.chatId, text: corpo.text, disable_web_page_preview: true });
    envios.push(corpo.text);
    return Response.json({ ok: aceitar });
  });

  // Sem falha anterior, o sucesso manda o resumo do dia (aqui recusado pelo Telegram: 2 tentativas).
  await assert.rejects(avisarResultado(telegram, caminho, null, resumo), /recusada/);
  assert.equal(envios.length, 2);
  assert.equal(envios.at(-1), textoResumo(resumo));
  await assert.rejects(avisarResultado(telegram, caminho, falha), /recusada/);
  assert.equal(envios.length, 4);
  assert.equal(existsSync(caminho), false);
  aceitar = true;
  await Promise.all([avisarResultado(telegram, caminho, falha), avisarResultado(telegram, caminho, falha)]);
  const estado = JSON.parse(readFileSync(caminho, 'utf8'));
  assert.deepEqual(estado, { ...falha, em: new Date(estado.em).toISOString() });
  await avisarResultado(telegram, caminho, falha);
  assert.equal(envios.length, 5);
  aceitar = false;
  await assert.rejects(avisarResultado(telegram, caminho, null, resumo), /recusada/);
  assert.equal(existsSync(caminho), true);
  aceitar = true;
  await Promise.all([avisarResultado(telegram, caminho, null, resumo), avisarResultado(telegram, caminho, null, resumo)]);
  assert.equal(existsSync(caminho), false);
  // A primeira confirma a recuperação; a segunda, já sem falha guardada, é um resumo comum.
  assert.equal(envios.length, 9);
  assert.deepEqual(envios.slice(-2), [textoRecuperacao(resumo), textoResumo(resumo)]);
});

test('erro de rede do Telegram esconde o token mesmo se o fetch incluir a URL', async t => {
  const fetch = t.mock.method(globalThis, 'fetch', url => { throw new Error(url); });
  await assert.rejects(enviarTelegram(telegram, 'Teste'), e => /comunicação/.test(e.message) && !e.message.includes(token));
  assert.equal(fetch.mock.callCount(), 2);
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

test('resumo do dia: vazio, tudo igual e com divergências', async () => {
  const { textoDia } = await import('../lib/spe.mjs');
  assert.match(textoDia('15/12/2026', { vazio: true }), /não trouxe aulas; a planilha continua valendo/);
  assert.equal(textoDia('15/12/2026', { igual: true, mantidas: 11 }), '15/12/2026: tudo igual ao SPE (11 aulas). Nada foi gravado; a planilha continua valendo.');
  assert.equal(textoDia('15/12/2026', { inseridas: 1, removidas: 2, mantidas: 9, preservadas: 0 }),
    '15/12/2026: painel atualizado pelo SPE — 1 aula nova ou alterada, 2 removidas, 9 iguais mantidas.');
});
