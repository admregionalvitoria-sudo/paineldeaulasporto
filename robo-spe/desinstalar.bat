@echo off
setlocal EnableExtensions DisableDelayedExpansion
chcp 65001 >nul
echo Removendo o agendamento do Robô SPE...
schtasks /Delete /F /TN "Robo SPE - Painel de Aulas"
if errorlevel 1 (
    echo O Windows não conseguiu remover a tarefa. Confira a mensagem acima.
    pause
    exit /b 1
)
echo Agendamento removido. Os arquivos do robô continuam na pasta.
pause
exit /b 0
