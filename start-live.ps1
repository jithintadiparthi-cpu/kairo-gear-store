Set-Location -Path $PSScriptRoot
Write-Host "Starting Kairo Gear live frontend & backend server at http://127.0.0.1:3000" -ForegroundColor Cyan
Write-Host "Auto-reloads on edits to server.js, index.html, style.css, and script.js" -ForegroundColor DarkGray
node --watch server.js
