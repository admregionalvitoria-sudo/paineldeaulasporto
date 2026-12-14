# Alterações

## 2026-12-14
- Robô SPE grava só as aulas que divergem do SPE; se estiver tudo igual, não grava nada e avisa no Telegram.
- Cadastro de usuários do painel voltou a funcionar em produção.
- Robô SPE: uma execução de segunda a sexta às 6h, com instalador de dois cliques (instalar.bat); aulas gravadas no mesmo padrão da planilha.
- Aviso no Telegram quando o robô não atualiza as aulas, e quando volta a funcionar.
- Aulas do dia atualizadas automaticamente a partir do SPE por um robô agendado (pasta robo-spe/).
- Novo endereço /api/spe-aulas, protegido pela chave SPE_ROBO_CHAVE.
- A planilha continua valendo quando o robô não atualiza; ao subir a planilha, os dias já trazidos pelo SPE são mantidos e o aviso informa isso.
- Auditoria mostra "Aulas atualizadas pelo SPE" a cada sincronização.
