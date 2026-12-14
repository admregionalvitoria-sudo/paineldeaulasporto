# Checkpoint

## Agora
- Estado: robô SPE em produção gravando só o que diverge do SPE, com resumo diário no Telegram; cadastro de usuários voltou a responder (Firebase Admin modular).
- Próximo passo: no servidor, descompactar entregas/robo-spe.zip e rodar instalar.bat; testar criar/excluir usuário no painel em produção.
- Atualizado em: 2026-12-14

## Histórico
- 2026-12-14: sincronização por divergência (1 leitura do dia, escrita só do que mudou, "tudo igual" sem escrita); Firebase Admin modular em usuarios e agendamento-planilha; Auth carregado sob demanda (importado no topo derrubava a função na Vercel).
- 2026-12-14: produção funcionando (imports modulares do firebase-admin), aulas no padrão do painel via lib/padraoAulas.gerado.mjs, instalar.bat/robo.bat/desinstalar.bat (Codex, revisados), uma execução seg–sex 06:00.
- 2026-12-14: avisos no Telegram quando o robô falha (bot próprio, no máximo 1 aviso a cada 6 h por falha, aviso de recuperação); saída sem process.exit para não derrubar o Node no Windows.
- 2026-12-14: robô SPE (robo-spe/) busca as aulas do dia no SPE (SQL/Horario.php, acao=12) com o login guardado no perfil do navegador e envia para /api/spe-aulas, protegido por chave. A planilha continua valendo quando o robô falha ou o SPE vem vazio; a importação da planilha preserva os dias trazidos pelo SPE.
