#!/usr/bin/env node
// Robô SPE → Painel de Aulas.
// Uso: node robo.mjs            busca as aulas e envia ao painel
//      node robo.mjs --testar   busca e mostra, sem enviar
//      node robo.mjs --testar-telegram   envia um aviso de teste
//      node robo.mjs --login    abre a janela para entrar com Office 365 (uma vez)
import { appendFileSync, existsSync, renameSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CODIGO, ErroRobo, diasParaBuscar, escolherConta, extrairAulas, lerEnv, montarConfig, montarTelegram, paraBR, pareceLogin, semAcento } from './lib/spe.mjs';
import { avisarResultado, enviarTelegram } from './lib/telegram.mjs';

const PASTA = dirname(fileURLToPath(import.meta.url));
const SPE = 'https://spe.findes.org.br';
const LOG = resolve(PASTA, 'robo.log');
const modo = ['login', 'testar', 'testar-telegram'].find(m => process.argv.includes(`--${m}`)) || 'sincronizar';
const esperar = ms => new Promise(r => setTimeout(r, ms));

function registrar(mensagem, mostrar = true) {
  const linha = `[${new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}] ${mensagem}`;
  if (mostrar) console.log(linha);
  try {
    if (existsSync(LOG) && statSync(LOG).size > 1024 * 1024) renameSync(LOG, `${LOG}.1`);
    appendFileSync(LOG, `${linha}\n`);
  } catch { /* registro em arquivo é opcional */ }
}

/** Leva a página até o SPE logado na unidade certa, passando pelo Office 365 quando dá. */
async function garantirLogin(page, { unidade, conta }, interativo) {
  const prazo = Date.now() + (interativo ? 5 * 60_000 : 90_000);
  let avisou = false;
  await page.goto(`${SPE}/load.php`, { waitUntil: 'domcontentloaded' });
  while (Date.now() < prazo) {
    await page.waitForLoadState('domcontentloaded').catch(() => {});
    const url = new URL(page.url());

    if (url.host === 'spe.findes.org.br') {
      if (await page.locator('a[href="logout.php"]').count()) return;
      if (url.pathname.includes('/auth/selectFilial')) {
        const opcoes = await page.locator('select option').evaluateAll(os => os.map(o => ({ valor: o.value, texto: o.textContent })));
        const alvo = opcoes.find(o => semAcento(o.texto) === semAcento(unidade));
        if (!alvo) throw new ErroRobo(`Unidade "${unidade}" não encontrada no SPE. Confira SPE_UNIDADE no .env.`, CODIGO.CONFIG);
        await page.locator('select').first().selectOption(alvo.valor);
        await Promise.all([page.waitForURL(u => !u.pathname.includes('selectFilial'), { timeout: 30_000 }).catch(() => {}),
          page.locator('button[type="submit"], input[type="submit"]').first().click()]);
        continue;
      }
      const entrar = page.getByText('Entrar com Office 365');
      if (await entrar.count()) {
        await Promise.all([page.waitForURL(u => u.host !== 'spe.findes.org.br' || u.pathname.includes('selectFilial'), { timeout: 30_000 }).catch(() => {}),
          entrar.first().click()]);
        continue;
      }
    } else if (/login\.(microsoftonline|live)\.com$/.test(url.host)) {
      // "Continuar conectado?": aceitar mantém a sessão viva para as próximas execuções.
      const sim = page.locator('#idSIButton9');
      if (await page.locator('#KmsiDescription, #kmsiTitle, [data-viewid="kmsi"]').count() && await sim.count()) {
        await sim.click(); await esperar(1500); continue;
      }
      // "Escolha uma conta": usa a de SPE_CONTA; sem ela, a única marcada como conectada.
      if (!interativo) {
        const contas = await page.locator('#tilesHolder [data-test-id]').evaluateAll(es => es
          .map(e => ({ id: e.getAttribute('data-test-id'), texto: e.innerText }))
          .filter(c => c.id && !c.id.endsWith('-menu-dots')));
        if (contas.length) {
          const alvo = escolherConta(contas, conta);
          if (!alvo) {
            throw new ErroRobo(conta
              ? `A conta ${conta} não aparece na lista da Microsoft. Rode "npm run login" com ela.`
              : 'A Microsoft pediu para escolher entre várias contas. Defina SPE_CONTA no .env com o e-mail usado no SPE.', CODIGO.LOGIN);
          }
          await page.locator(`#tilesHolder [data-test-id="${alvo.id}"]`).click();
          await esperar(3000);
          continue;
        }
      }
      if (!interativo) {
        await esperar(4000); // dá tempo a um redirecionamento automático do Office 365
        if (/login\.(microsoftonline|live)\.com$/.test(new URL(page.url()).host)) {
          throw new ErroRobo('A sessão do Office 365 expirou. Rode "npm run login" e entre de novo.', CODIGO.LOGIN);
        }
        continue;
      }
      if (!avisou) { registrar('Entre com sua conta Microsoft na janela aberta (marque "Manter conectado").'); avisou = true; }
    }
    await esperar(1000);
  }
  throw new ErroRobo(interativo ? 'Tempo esgotado esperando o login.' : 'Não foi possível entrar no SPE. Rode "npm run login".', CODIGO.LOGIN);
}

/** Busca as aulas de um dia pela mesma chamada que a tela "Horário Geral da Unidade" usa. */
async function buscarDia(page, dataISO) {
  const br = paraBR(dataISO);
  const corpo = new URLSearchParams({ acao: '12', docente: '', disciplina: '', sala: '', turma: '', dataInicio: br, dataFim: br,
    matutino: '0', vespertino: '1', noturno: '2', integral: '3', reservas: 'false' }).toString();
  const { status, texto } = await page.evaluate(async corpo => {
    const r = await fetch('SQL/Horario.php', { method: 'POST', body: corpo, credentials: 'same-origin',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest' } });
    return { status: r.status, texto: await r.text() };
  }, corpo);
  if (status !== 200 || pareceLogin(texto)) throw new ErroRobo('O SPE recusou a consulta (sessão perdida). Rode "npm run login".', CODIGO.LOGIN);
  return extrairAulas(texto).filter(a => a.data === br);
}

async function enviar(config, dataISO, linhas) {
  for (let tentativa = 1; ; tentativa++) {
    let resposta;
    try {
      resposta = await fetch(`${config.painel}/api/spe-aulas`, {
        method: 'POST', signal: AbortSignal.timeout(30_000),
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${config.chave}` },
        body: JSON.stringify({ data: dataISO, linhas }),
      });
    } catch (erro) {
      if (tentativa < 3) { await esperar(tentativa * 5000); continue; }
      throw new ErroRobo(`Painel fora do ar ou sem rede: ${erro.cause?.code || erro.message}`);
    }
    const json = await resposta.json().catch(() => ({}));
    if (resposta.ok) return json;
    if (resposta.status === 401) throw new ErroRobo('O painel recusou a chave. Confira SPE_ROBO_CHAVE aqui e na Vercel.', CODIGO.CONFIG);
    if (resposta.status >= 500 && tentativa < 3) { await esperar(tentativa * 5000); continue; }
    throw new ErroRobo(`O painel respondeu ${resposta.status}: ${json.error || 'erro desconhecido'}`);
  }
}

/**
 * Abre o navegador com o perfil guardado. Em "auto" usa o Edge ou o Chrome já instalados (máquinas
 * corporativas costumam bloquear o Chromium baixado pelo Playwright) e só então o Chromium próprio.
 */
async function abrirNavegador(chromium, perfil, escolha, headless) {
  const opcoes = { headless, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', viewport: { width: 1366, height: 800 } };
  const canais = escolha === 'auto' ? ['msedge', 'chrome', 'chromium'] : [escolha];
  const falhas = [];
  for (const canal of canais) {
    try {
      return await chromium.launchPersistentContext(perfil, canal === 'chromium' ? opcoes : { ...opcoes, channel: canal });
    } catch (erro) {
      falhas.push(`${canal}: ${erro.message.split('\n')[0]}`);
    }
  }
  throw new ErroRobo(`Não consegui abrir nenhum navegador (${falhas.join(' | ')}). Instale o Edge ou o Chrome, ou rode "npm run instalar-navegador".`, CODIGO.CONFIG);
}

async function principal(config) {
  let chromium;
  try { ({ chromium } = await import('playwright')); }
  catch { throw new ErroRobo('Playwright não instalado. Rode "npm install" e "npm run instalar-navegador".', CODIGO.CONFIG); }

  const interativo = modo === 'login';
  const contexto = await abrirNavegador(chromium, resolve(PASTA, config.perfil), config.navegador, !interativo);
  try {
    const page = contexto.pages()[0] || await contexto.newPage();
    page.setDefaultTimeout(30_000);
    await garantirLogin(page, config, interativo);
    if (interativo) {
      registrar('Login concluído. Pode fechar; o robô já consegue rodar sozinho.');
      await esperar(3000);
      return;
    }
    let resumoHoje;
    for (const dia of diasParaBuscar(config.dias)) {
      const linhas = await buscarDia(page, dia);
      if (modo === 'testar') {
        registrar(`${paraBR(dia)}: ${linhas.length} aulas encontradas (nada foi enviado).`);
        for (const a of linhas) console.log(`  ${a.inicios[0]}–${a.fins.at(-1) || '?'}  ${a.turma.padEnd(16)} ${a.sala}`);
        continue;
      }
      const r = await enviar(config, dia, linhas);
      const linha = r.alterado
        ? `${paraBR(dia)}: ${r.inseridas} aulas do SPE no painel (${r.removidas} substituídas, ${r.preservadas} ajustes manuais mantidos).`
        : `${paraBR(dia)}: SPE sem aulas; o painel manteve a planilha.`;
      registrar(linha);
      resumoHoje ??= linha;
    }
    return resumoHoje;
  } finally {
    await contexto.close().catch(() => {});
  }
}

async function executar() {
  let telegram, falha, resumo;
  try {
    const arquivo = lerEnv(resolve(PASTA, '.env'));
    // Um erro na configuração do painel também precisa chegar ao Telegram.
    telegram = montarTelegram(arquivo);
    if (modo === 'testar-telegram') {
      if (!telegram) throw new ErroRobo('Preencha TELEGRAM_BOT_TOKEN e TELEGRAM_CHAT_ID no .env.', CODIGO.CONFIG);
      await enviarTelegram(telegram, '🔔 Teste do Robô SPE: avisos chegando aqui.');
      return CODIGO.OK;
    }
    resumo = await principal(montarConfig(arquivo));
  } catch (erro) {
    const codigo = erro instanceof ErroRobo ? erro.codigo : CODIGO.ERRO;
    const mensagem = telegram ? erro.message.replaceAll(telegram.token, '[oculto]') : erro.message;
    falha = { codigo, mensagem };
    registrar(modo === 'testar-telegram' && codigo === CODIGO.ERRO
      ? `Não consegui avisar no Telegram: ${mensagem}` : `ERRO: ${mensagem}`);
  }
  if (modo === 'sincronizar' && telegram) {
    try { await avisarResultado(telegram, resolve(PASTA, 'estado.json'), falha, resumo); }
    catch (erro) { registrar(`Não consegui avisar no Telegram: ${erro.message.replaceAll(telegram.token, '[oculto]')}`, false); }
  }
  return falha?.codigo ?? CODIGO.OK;
}

// Sem process.exit(): no Windows ele derruba o Node se uma conexão ainda estiver fechando.
process.exitCode = await executar();
