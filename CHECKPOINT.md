# Checkpoint

## Agora
- Estado: robô SPE em produção: grava as aulas do dia no padrão do painel; pacote com instalar.bat (agenda seg–sex 06:00) em entregas/robo-spe.zip.
- Próximo passo: no servidor, descompactar o zip e dar dois cliques em instalar.bat; corrigir o mesmo import do firebase-admin em api/usuarios.js e api/agendamento-planilha.js.
- Atualizado em: 2026-12-14

## Histórico
- 2026-12-14: produção funcionando (imports modulares do firebase-admin), aulas no padrão do painel via lib/padraoAulas.gerado.mjs, instalar.bat/robo.bat/desinstalar.bat (Codex, revisados), uma execução seg–sex 06:00.
- 2026-12-14: avisos no Telegram quando o robô falha (bot próprio, no máximo 1 aviso a cada 6 h por falha, aviso de recuperação); saída sem process.exit para não derrubar o Node no Windows.
- 2026-12-14: robô SPE (robo-spe/) busca as aulas do dia no SPE (SQL/Horario.php, acao=12) com o login guardado no perfil do navegador e envia para /api/spe-aulas, protegido por chave. A planilha continua valendo quando o robô falha ou o SPE vem vazio; a importação da planilha preserva os dias trazidos pelo SPE.
