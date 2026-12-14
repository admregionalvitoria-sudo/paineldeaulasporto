# Auditoria e evidências

Registre só o que foi executado de verdade: comando, resultado e data. Nunca marque como aprovado o que não rodou.

| Data | Verificação | Comando | Resultado |
|---|---|---|---|
| 2026-12-14 | Testes do painel (inclui 11 novos de tests/speAulas.test.ts) | `npx vitest run` | 28 arquivos, 326 testes passando |
| 2026-12-14 | Tipos | `npm run lint` | sem erros |
| 2026-12-14 | Testes do robô | `cd robo-spe && node --test` | 8 testes passando |
| 2026-12-14 | Robô contra o SPE real, sem enviar | `node robo.mjs --testar` | 11 aulas de 14/12/2026, iguais à tela "Horário Geral da Unidade" |
| 2026-12-14 | Ponta a ponta: robô → api/spe-aulas.js real com Firestore em memória | `node robo.mjs` | HTTP 200; 11 gravadas, 3 da planilha substituídas, 1 ajuste manual mantido; turnos certos |
| 2026-12-14 | Chave errada | `SPE_ROBO_CHAVE=xxx… node robo.mjs` | HTTP 401, saída 3, nada gravado |
| 2026-12-14 | Sem login (reserva da planilha) | `PERFIL=<vazio> node robo.mjs` | saída 2, nenhum envio |
| 2026-12-14 | Não verificado | gravação no Firestore de produção pela Vercel | depende do deploy com SPE_ROBO_CHAVE |
| 2026-12-14 | Testes do robô com avisos no Telegram (feito pelo Codex, revisado) | `cd robo-spe && node --test` | 14 testes passando |
| 2026-12-14 | Aviso de teste no Telegram | `node robo.mjs --testar-telegram` | saída 0; mensagem recebida no bot |
| 2026-12-14 | Falha avisa uma vez, repetida não reenvia, volta avisa | `PERFIL=<vazio> node robo.mjs` 2x, depois `node robo.mjs` | saídas 2, 2, 0; no Telegram: 1 aviso de falha e 1 "voltou a funcionar" |
| 2026-12-14 | Saída depois do aviso no Windows | `node robo.mjs` com recuperação | antes: crash do Node (127) com process.exit; depois de usar process.exitCode: 0 |
