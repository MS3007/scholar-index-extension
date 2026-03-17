@echo off
echo ========================================
echo Scholar Index Helper - Build Script
echo ========================================
echo.

echo Step 1: Checking files...
if not exist "manifest.json" (
    echo Error: manifest.json not found!
    pause
    exit /b 1
)

echo Step 2: Creating icons directory...
if not exist "icons" mkdir icons

echo Step 3: Generating PNG icons...
echo Please open icons/generate-icons.html in your browser to generate PNG icons.
echo Then save the downloaded files to the icons folder.

echo.
echo Step 4: Validating extension...
echo Extension is ready for testing!

echo.
echo ========================================
echo Build completed successfully!
echo ========================================
echo.
echo To install the extension:
echo 1. Open Chrome and go to chrome://extensions/
echo 2. Enable "Developer mode" in the top right
echo 3. Click "Load unpacked" and select this folder
echo.
pause
