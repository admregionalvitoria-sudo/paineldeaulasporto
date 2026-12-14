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
| 2026-12-14 | Gravação em produção (porto-gold-two.vercel.app) | `node robo.mjs` | antes: 503 "reading 'cert'" (import padrão do firebase-admin 14 sem credential); depois dos imports modulares: 11 aulas gravadas, 1 ajuste manual mantido |
| 2026-12-14 | Padrão do painel nas aulas do SPE | `npx vitest run` | 29 arquivos de teste, 331 testes; sala/UC/turno/identidade iguais aos da planilha; gerado em dia |
| 2026-12-14 | robo.bat como o agendador | `cmd /c robo.bat` | saída 0; segunda execução substitui as mesmas 11 aulas (sem duplicar) |
| 2026-12-14 | Agendamento seg–sex 06:00 (tarefa de teste, apagada depois) | `schtasks /Create … /D MON,TUE,WED,THU,FRI /ST 06:00 /IT` | criada; próxima execução 15/12/2026 06:00; caminho com espaços ok |
| 2026-12-14 | Não verificado | instalar.bat completo num servidor limpo | depende do servidor do usuário |
| 2026-12-14 | Sincronização só do que diverge, em produção | `node robo.mjs` | "tudo igual ao SPE (11 aulas)", nenhuma escrita; resumo "tudo igual" recebido no Telegram |
| 2026-12-14 | Regra de divergência | `npx vitest run` | 338 testes: iguais mantidas, novas inseridas, sumidas removidas, ajuste manual preservado, aula antiga sem formatação não parece diferente, tudo igual sem escrita |
| 2026-12-14 | Firebase Admin em usuarios/agendamento-planilha (Codex, revisado) | `npx vitest run` + `npm run lint` | 338 testes, lint ok; regressão falha com o import antigo |
| 2026-12-14 | /api/usuarios em produção | `curl /api/usuarios` | antes: 500 FUNCTION_INVOCATION_FAILED; com firebase-admin/auth carregado sob demanda: 401 JSON |
| 2026-12-14 | Não verificado | criar/ativar/excluir usuário em produção | precisa de login de administrador no painel |
| 2026-12-14 | Erro meu, corrigido | commit cbb7d37 | enviado com 2 testes falhando (troca de import não aplicada por CRLF); revertido em f75d9ee e refeito em aeeb939 |
