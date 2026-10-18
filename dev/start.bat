@echo off
rem Lanovin - spusteni vyvojoveho serveru na http://localhost:8000
rem Pouziva PHP z winget instalace vcetne rozsireni (gd, curl, openssl...).
setlocal
set PHPDIR=%LOCALAPPDATA%\Microsoft\WinGet\Packages\PHP.PHP.8.4_Microsoft.Winget.Source_8wekyb3d8bbwe
if not exist "%PHPDIR%\php.exe" (
    for %%P in (php.exe) do set PHPDIR=%%~dp$PATH:P
)
cd /d "%~dp0.."
echo Lanovin bezi na http://localhost:8000  (admin: http://localhost:8000/admin, admin / admin)
echo Ukoncete klavesou Ctrl+C.
set LANOVIN_DEBUG=1
"%PHPDIR%\php.exe" -c "%~dp0php.ini" -S localhost:8000 "%~dp0router.php"
