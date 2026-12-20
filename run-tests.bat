@echo off
setlocal enabledelayedexpansion

cd /d "%~dp0"

set "MVN_CMD="
where mvn >nul 2>nul
if %errorlevel%==0 (
    set "MVN_CMD=mvn"
) else (
    for /d %%D in ("%USERPROFILE%\.m2\wrapper\dists\apache-maven-*") do (
        for /d %%H in ("%%D\*") do (
            if exist "%%H\bin\mvn.cmd" (
                set "MVN_CMD=%%H\bin\mvn.cmd"
            )
        )
    )
)

if "%MVN_CMD%"=="" (
    if exist "mvnw.cmd" (
        set "MVN_CMD=mvnw.cmd"
    ) else (
        echo Maven was not found on PATH or in %USERPROFILE%\.m2\wrapper\dists.
        exit /b 1
    )
)

echo Running Hospital Management tests using: %MVN_CMD%
call "%MVN_CMD%" test -o
set "EXIT_CODE=%errorlevel%"

if %EXIT_CODE% neq 0 (
    echo.
    echo Offline test run failed. Retrying in online mode...
    call "%MVN_CMD%" test
    set "EXIT_CODE=%errorlevel%"
)

exit /b %EXIT_CODE%
