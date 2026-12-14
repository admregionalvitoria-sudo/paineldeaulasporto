@echo off
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0"
if errorlevel 1 goto erroPasta
chcp 65001 >nul
if errorlevel 1 goto erroAcentos

echo [1/8] Conferindo o Node.js...
where node >nul 2>&1
if errorlevel 1 goto erroNode
node -e "process.exit(+process.versions.node.split('.')[0]>=20?0:1)"
if errorlevel 1 goto erroNode

echo [2/8] Conferindo o arquivo de configuração .env...
if exist ".env" goto dependencias
copy /Y ".env.exemplo" ".env" >nul
if errorlevel 1 (
    echo Não consegui criar o .env. Confira se .env.exemplo está na pasta do robô.
    goto falha
)
echo No Bloco de Notas, preencha os dados do painel. Salve o arquivo e feche o editor para continuar.
start "" /wait notepad.exe .env
if errorlevel 1 (
    echo Não consegui abrir o .env no Bloco de Notas. Confira o arquivo antes de tentar de novo.
    goto falha
)

:dependencias
echo [3/8] Instalando os pacotes de que o robô precisa...
call npm install --no-audit --no-fund
if errorlevel 1 (
    echo A instalação dos pacotes falhou. Confira a mensagem acima e a conexão com a internet.
    goto falha
)

echo [4/8] Procurando o Edge ou o Chrome...
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" goto navegadorEncontrado
if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" goto navegadorEncontrado
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" goto navegadorEncontrado
if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" goto navegadorEncontrado
if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" goto navegadorEncontrado
echo Vou instalar o navegador do robô.
call npm run instalar-navegador
if errorlevel 1 (
    echo A instalação do navegador falhou. Confira a mensagem acima e a conexão com a internet.
    goto falha
)
goto verificarPerfil

:navegadorEncontrado
echo Vou usar o navegador já instalado.

:verificarPerfil
echo [5/8] Conferindo o login do SPE...
if not exist "perfil\" goto login
choice /C SN /M "Já existe um perfil do SPE. Quer entrar de novo?"
if "%errorlevel%"=="2" goto testar
if not "%errorlevel%"=="1" goto erroEscolha

:login
echo Vai abrir uma janela: entre com o Office 365 e marque Manter conectado.
call npm run login
if errorlevel 1 (
    echo Não consegui concluir o login no SPE.
    goto falha
)

:testar
echo [6/8] Consultando as aulas de hoje sem enviar ao painel...
call npm run testar
if errorlevel 1 (
    echo A consulta das aulas falhou. Veja a mensagem acima.
    goto falha
)

echo [7/8] Conferindo os avisos do Telegram...
findstr /R "^TELEGRAM_BOT_TOKEN=..*" .env >nul
if errorlevel 2 (
    echo Não consegui ler o .env para conferir a configuração do Telegram.
    goto falha
)
if errorlevel 1 (
    echo Telegram sem token. Vou pular o aviso de teste.
) else (
    call npm run testar-telegram
    if errorlevel 1 (
        echo O aviso de teste falhou. Confira os dados do Telegram no .env. A instalação vai continuar.
    ) else (
        echo Aviso de teste enviado. Confira o Telegram.
    )
)

echo [8/8] Agendando o robô de segunda a sexta às 06:00...
schtasks /Create /F /TN "Robo SPE - Painel de Aulas" /SC WEEKLY /D MON,TUE,WED,THU,FRI /ST 06:00 /IT /TR "\"%~dp0robo.bat\""
if errorlevel 1 (
    echo O Windows não conseguiu criar a tarefa. Confira a mensagem acima.
    goto falha
)
echo Próxima execução e dados da tarefa
schtasks /Query /TN "Robo SPE - Painel de Aulas" /FO LIST
if errorlevel 1 (
    echo A tarefa foi criada, mas o Windows não conseguiu consultar a próxima execução.
    goto falha
)

echo.
echo A instalação terminou. O computador precisa estar ligado às 6h.
echo Deixe seu usuário conectado ao Windows. A tarefa usa o login do SPE salvo no perfil desse usuário.
echo Para rodar agora pelo Prompt de Comando, digite:
echo   schtasks /Run /TN "Robo SPE - Painel de Aulas"
echo Para remover o agendamento, dê dois cliques em desinstalar.bat.
echo.
choice /C SN /M "Quer fazer a primeira sincronização e enviar as aulas ao painel agora?"
if "%errorlevel%"=="2" goto concluido
if not "%errorlevel%"=="1" goto erroEscolha
call node robo.mjs
set "resultado=%errorlevel%"
echo Código de saída da sincronização: %resultado%
if not "%resultado%"=="0" echo A sincronização falhou. Veja os detalhes em robo.log.
pause
exit /b %resultado%

:concluido
pause
exit /b 0

:erroPasta
echo Falha ao abrir a pasta do instalador.
goto falha

:erroAcentos
echo Falha ao preparar o Prompt de Comando para mostrar os acentos.
goto falha

:erroNode
echo O robô precisa do Node.js 20 ou mais novo.
echo Baixe a versão LTS em https://nodejs.org e instale no computador.
goto falha

:erroEscolha
echo Não consegui ler sua resposta.

:falha
echo Depois de corrigir o problema, você pode rodar instalar.bat de novo.
pause
exit /b 1
