import { readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { setTimeout as esperar } from 'node:timers/promises';
import { deveAvisar, textoFalha, textoRecuperacao, textoResumo } from './spe.mjs';

export async function enviarTelegram({ token, chatId }, texto) {
  let motivo;
  for (let tentativa = 0; tentativa < 2; tentativa++) {
    try {
      const resposta = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST', signal: AbortSignal.timeout(15_000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text: texto, disable_web_page_preview: true }),
      });
      if (resposta.ok && (await resposta.json()).ok === true) return;
      motivo = `mensagem recusada (HTTP ${resposta.status}).`;
    } catch (erro) {
      // Um erro do fetch pode conter a URL com o token.
      motivo = erro.name === 'TimeoutError' ? 'tempo esgotado (15 s).' : 'falha na comunicação com o Telegram.';
    }
  }
  throw new Error(motivo);
}

// Duas execuções sobrepostas precisam conferir o estado uma de cada vez.
async function obterTrava(trava) {
  for (;;) {
    try { writeFileSync(trava, '', { flag: 'wx' }); return; }
    catch (erro) { if (erro.code !== 'EEXIST') throw erro; }
    const info = statSync(trava, { throwIfNoEntry: false });
    if (!info) continue;
    // Uma execução interrompida pode deixar a trava. As duas tentativas levam até 30 s.
    if (Date.now() - info.mtimeMs > 60_000) rmSync(trava, { force: true });
    else await esperar(200);
  }
}

async function atualizarEstado(telegram, caminho, falha, resumo) {
  let estado;
  try { estado = JSON.parse(readFileSync(caminho, 'utf8')); }
  catch (erro) { if (erro.code !== 'ENOENT' && !(erro instanceof SyntaxError)) throw erro; }

  if (falha) {
    const agora = new Date();
    if (!deveAvisar(estado, falha, agora)) return;
    await enviarTelegram(telegram, textoFalha(falha, agora));
    const temporario = `${caminho}.${process.pid}.tmp`;
    try {
      writeFileSync(temporario, JSON.stringify({ ...falha, em: new Date().toISOString() }));
      renameSync(temporario, caminho);
    } finally { rmSync(temporario, { force: true }); }
  } else if (estado) {
    await enviarTelegram(telegram, textoRecuperacao(resumo));
    rmSync(caminho, { force: true });
  } else if (resumo) {
    // Roda uma vez por dia: o resumo diz se estava tudo igual ou o que mudou.
    await enviarTelegram(telegram, textoResumo(resumo));
  }
}

export async function avisarResultado(telegram, caminho, falha, resumo) {
  const trava = `${caminho}.trava`;
  await obterTrava(trava);
  try { await atualizarEstado(telegram, caminho, falha, resumo); }
  finally { rmSync(trava, { force: true }); }
}
