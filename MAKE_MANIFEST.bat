@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js 가 필요해요: https://nodejs.org 에서 LTS 설치 & pause & exit /b)
node make_manifest.js
echo.
echo 이제 깃허브 데스크톱에서 커밋 + 푸시(Push) 하면 유저 접속기가 다음 실행 때 자동 업데이트돼요.
pause
