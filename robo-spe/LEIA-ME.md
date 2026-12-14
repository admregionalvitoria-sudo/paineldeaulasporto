# Robô SPE → Painel de Aulas

Todo dia o robô abre o SPE com o seu login, lê o "Horário Geral da Unidade" e manda as aulas do dia para o painel.
Se ele não conseguir (sem internet, sessão expirada, SPE fora do ar), não manda nada e **a planilha que você sobe continua valendo**.

## 1. Instalar (uma vez)

Precisa do Node.js 20 ou mais novo (https://nodejs.org). Na pasta do robô:

```
npm install
```

Se o servidor não tiver Edge nem Chrome, rode também `npm run instalar-navegador`.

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

## 5. Agendar

Rodar três vezes por dia deixa o painel em dia com mudanças feitas no SPE ao longo do dia.

**Windows** (Prompt de Comando, dentro da pasta do robô):

```
schtasks /Create /TN "Robo SPE 06h" /SC DAILY /ST 06:00 /TR "cmd /c cd /d \"%CD%\" && node robo.mjs"
schtasks /Create /TN "Robo SPE 11h30" /SC DAILY /ST 11:30 /TR "cmd /c cd /d \"%CD%\" && node robo.mjs"
schtasks /Create /TN "Robo SPE 17h30" /SC DAILY /ST 17:30 /TR "cmd /c cd /d \"%CD%\" && node robo.mjs"
```

**Linux** (`crontab -e`, troque o caminho):

```
0 6 * * *   cd /caminho/robo-spe && node robo.mjs
30 11 * * * cd /caminho/robo-spe && node robo.mjs
30 17 * * * cd /caminho/robo-spe && node robo.mjs
```

O histórico de cada execução fica em `robo.log`.

## 6. Chave na Vercel

No projeto do painel na Vercel: Settings → Environment Variables → adicione `SPE_ROBO_CHAVE` com o mesmo valor do `.env` (Production) e faça um novo deploy.
O painel também precisa da `FIREBASE_SERVICE_ACCOUNT_KEY`, que já é usada pelo cadastro de usuários.
Para trocar a chave: gere outra (`node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`), atualize nos dois lugares e faça o deploy.

## O que o robô faz no painel

- Troca as aulas do dia pelas do SPE.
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
