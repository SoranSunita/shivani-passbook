@echo off
chcp 65001 >nul
title SHIVANI Passbook - GitHub par Push
cd /d "%~dp0"
echo ==================================================
echo   SHIVANI Passbook : ek click mein GitHub par push
echo ==================================================
echo.

where git >nul 2>nul
if errorlevel 1 (
  echo [!] Is computer mein Git nahi hai.
  echo     Git install karke yeh file dobara chalayein.
  start "" "https://git-scm.com/download/win"
  pause
  exit /b 1
)

if not exist ".git" (
  echo Pehli baar setup ho raha hai.
  echo Apni GitHub repo ka link paste karein
  echo   jaise: https://github.com/aapka-naam/shivani-passbook.git
  echo.
  set /p REPO=Repo link: 
  call :firsttime
  if errorlevel 1 goto fail
)

git config user.name >nul 2>nul || git config user.name "SHIVANI Passbook"
git config user.email >nul 2>nul || git config user.email "soransunita98@gmail.com"

echo.
echo GitHub se taza jaankari le rahe hain...
git fetch -q origin main
if errorlevel 1 goto fail
git reset -q --soft origin/main
git reset -q
echo Badlav jod rahe hain...
git add -A
git diff --cached --quiet
if not errorlevel 1 (
  echo Koi naya badlav nahi mila. Site pehle se updated hai.
  pause
  exit /b 0
)
git commit -q -m "Update %date% %time%"

echo GitHub par bhej rahe hain... (pehli baar browser mein GitHub login khulega)
git push -u origin HEAD:main
if errorlevel 1 goto fail

echo.
echo ==================================================
echo   HO GAYA! 1-2 minute mein shgapps.pages.dev update ho jayega.
echo ==================================================
pause
exit /b 0

:firsttime
git init -q
git checkout -q -b main 2>nul
git remote add origin "%REPO%"
git fetch -q origin main 2>nul
if not errorlevel 1 git reset -q origin/main
exit /b 0

:fail
echo.
echo [!] Push nahi ho paya. Upar ka laal sandesh ka photo bhejein.
pause
exit /b 1
