# Checkpoint

## Agora
- Estado: robô SPE pronto, com aviso de falha no Telegram testado de ponta a ponta; /api/spe-aulas ainda não publicado na Vercel.
- Próximo passo: cadastrar SPE_ROBO_CHAVE na Vercel e fazer o deploy; no servidor, descompactar entregas/robo-spe.zip, preencher PAINEL_URL, rodar npm run login e npm run testar e agendar.
- Atualizado em: 2026-12-14

## Histórico
- 2026-12-14: avisos no Telegram quando o robô falha (bot próprio, no máximo 1 aviso a cada 6 h por falha, aviso de recuperação); saída sem process.exit para não derrubar o Node no Windows.
- 2026-12-14: robô SPE (robo-spe/) busca as aulas do dia no SPE (SQL/Horario.php, acao=12) com o login guardado no perfil do navegador e envia para /api/spe-aulas, protegido por chave. A planilha continua valendo quando o robô falha ou o SPE vem vazio; a importação da planilha preserva os dias trazidos pelo SPE.
