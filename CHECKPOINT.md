# Checkpoint

## Agora
- Estado: robô SPE pronto e testado de ponta a ponta contra o SPE real e um painel local com banco em memória; o endereço /api/spe-aulas ainda não foi publicado na Vercel.
- Próximo passo: cadastrar SPE_ROBO_CHAVE na Vercel, fazer o deploy, preencher PAINEL_URL no .env do robô, rodar `npm run login` e `npm run testar` no servidor e agendar.
- Atualizado em: 2026-12-14

## Histórico
- 2026-12-14: robô SPE (robo-spe/) busca as aulas do dia no SPE (SQL/Horario.php, acao=12) com o login guardado no perfil do navegador e envia para /api/spe-aulas, protegido por chave. A planilha continua valendo quando o robô falha ou o SPE vem vazio; a importação da planilha preserva os dias trazidos pelo SPE.
