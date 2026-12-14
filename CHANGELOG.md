# Alterações

## 2026-12-14
- Aviso no Telegram quando o robô não atualiza as aulas, e quando volta a funcionar.
- Aulas do dia atualizadas automaticamente a partir do SPE por um robô agendado (pasta robo-spe/).
- Novo endereço /api/spe-aulas, protegido pela chave SPE_ROBO_CHAVE.
- A planilha continua valendo quando o robô não atualiza; ao subir a planilha, os dias já trazidos pelo SPE são mantidos e o aviso informa isso.
- Auditoria mostra "Aulas atualizadas pelo SPE" a cada sincronização.
