@echo off
setlocal EnableExtensions DisableDelayedExpansion
cd /d "%~dp0"
if errorlevel 1 exit /b %ERRORLEVEL%
where /Q node
if errorlevel 1 goto nodePadrao
node robo.mjs
exit /b %ERRORLEVEL%

:nodePadrao
"%ProgramFiles%\nodejs\node.exe" robo.mjs
exit /b %ERRORLEVEL%
