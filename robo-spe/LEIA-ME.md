# Robô SPE → Painel de Aulas

O robô abre o SPE com o seu login, lê o "Horário Geral da Unidade" e manda as aulas do dia inteiro para o painel de uma vez (manhã, tarde, noite e integral).
Se ele não conseguir (sem internet, sessão expirada, SPE fora do ar), não manda nada e **a planilha que você sobe continua valendo**.

## 1. Instalar (uma vez)

**Jeito fácil (Windows): dê dois cliques em instalar.bat** na pasta do robô.

O instalador confere o Node.js e abre o Bloco de Notas se precisar criar o arquivo `.env`. Preencha os dados da seção 2, salve e feche o editor. Depois ele instala o que o robô precisa, orienta o login no SPE e mostra as aulas encontradas. Se você configurou o Telegram, ele também envia um aviso de teste.

Ao final, ele agenda a execução das 6h e pergunta se você quer enviar as aulas ao painel agora.

**Jeito manual:** instale o Node.js 20 ou mais novo ([site do Node.js](https://nodejs.org)). Na pasta do robô, rode `npm install`. Se o computador estiver sem Edge e sem Chrome, rode também `npm run instalar-navegador`. Siga as seções abaixo para configurar, entrar no SPE e testar.

## 2. Configurar

Copie `.env.exemplo` para `.env` (se o `.env` já veio pronto, só confira) e preencha:

- `PAINEL_URL`: endereço do painel na Vercel, sem barra no final.
- `SPE_ROBO_CHAVE`: a mesma chave cadastrada na Vercel (veja a seção 6).
- `DIAS`: `1` busca só hoje; até `7` busca também os próximos dias.
- `SPE_CONTA` (opcional): e-mail da conta Microsoft do SPE. Só é necessário se a Microsoft mostrar várias contas e nenhuma marcada como "Entrou".
- `NAVEGADOR`: deixe `auto`. O robô usa o Edge ou o Chrome instalados (máquinas corporativas costumam bloquear o Chromium baixado) e, sem eles, o do Playwright.

## 3. Entrar no SPE (uma vez, e de novo quando a sessão expirar)

```
npm run login
```

Abre uma janela. Entre com o Office 365, **marque "Manter conectado"** e espere aparecer o SPE. A janela fecha sozinha.
O login fica guardado na pasta `perfil/`. Ela vale como a sua senha: não copie para outros lugares nem compartilhe.

Servidor sem tela (Linux sem interface): faça o `npm run login` num computador com tela e copie a pasta `perfil/` para o servidor, no mesmo lugar.

## 4. Testar

```
npm run testar
```

Mostra as aulas encontradas sem enviar nada. Para enviar de verdade: `npm run sincronizar`.

## Avisos no Telegram

Para ativar os avisos, preencha no `.env` as duas variáveis: `TELEGRAM_BOT_TOKEN` com o token do bot e `TELEGRAM_CHAT_ID` com o ID numérico do chat onde quer receber as mensagens (pode ser negativo). Para um chat privado, abra a conversa com o bot e toque em **Iniciar**. Rode `npm run testar-telegram` e confira se chegou a mensagem de teste.

Os avisos automáticos valem só para a sincronização. Se ela falhar, o robô manda o motivo e o que fazer. Enquanto o motivo continuar igual, repete o aviso no máximo uma vez a cada 6 horas. Quando a sincronização voltar a funcionar depois de uma falha avisada, envia uma única mensagem com o resumo do dia.

Quando dá certo, chega um resumo por dia: "tudo igual ao SPE" (nada foi gravado e a planilha continua valendo) ou quantas aulas foram atualizadas, removidas e mantidas.

## 5. Agendar

O robô roda uma vez por dia, de segunda a sexta, às **06:00**. O computador precisa estar ligado nesse horário.

**Windows:** o `instalar.bat` já cria a tarefa **Robo SPE - Painel de Aulas**. Deixe conectada ao Windows a conta que fez a instalação, pois é ela que usa o login salvo do SPE. Para antecipar uma execução, digite `schtasks /Run /TN "Robo SPE - Painel de Aulas"` no Prompt de Comando. Para cancelar o agendamento, dê dois cliques em `desinstalar.bat`.

Se você já usava o agendamento do guia anterior, desative as tarefas antigas do robô no Agendador de Tarefas do Windows para evitar execuções extras.

**Linux** (abra `crontab -e`, substitua as entradas antigas do robô pela linha abaixo e ajuste o caminho):

```
0 6 * * 1-5 cd /caminho/robo-spe && node robo.mjs
```

O histórico de cada execução fica em `robo.log`.

## 6. Chave na Vercel

No projeto do painel na Vercel: Settings → Environment Variables → adicione `SPE_ROBO_CHAVE` com o mesmo valor do `.env` (Production) e faça um novo deploy.
O painel também precisa da `FIREBASE_SERVICE_ACCOUNT_KEY`, que já é usada pelo cadastro de usuários.
Para trocar a chave: gere outra (`node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`), atualize nos dois lugares e faça o deploy.

## O que o robô faz no painel

- Compara as aulas do dia no painel com as do SPE e grava só o que diverge (aula nova, alterada ou que saiu). O que já está igual não é regravado, para economizar leituras e escritas no banco.
- Se estiver tudo igual, não grava nada: a planilha continua valendo.
- Mantém aulas editadas à mão e reservas aprovadas no painel.
- Se o SPE vier sem nenhuma aula no dia, não apaga nada.
- Se você subir a planilha depois, os dias que o robô já trouxe ficam como estão; os outros dias vêm da planilha.

## Códigos de saída

| Código | Significado | O que fazer |
|---|---|---|
| 0 | Tudo certo | Nada |
| 1 | Erro de rede, do SPE ou do painel | Veja `robo.log`; na próxima execução tenta de novo |
| 2 | Sessão do Office 365 expirou | `npm run login` |
| 3 | Configuração faltando ou chave recusada | Confira o `.env` e a chave na Vercel |
