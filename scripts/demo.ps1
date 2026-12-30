param([switch]$PauseForScreenshots)
$ErrorActionPreference = "Stop"
Set-Location (Split-Path -Parent $PSScriptRoot)
$database = "mongodb://localhost:27017/hotel_booking"
$evidence = "docs/midterm/evidence"
New-Item -ItemType Directory -Force $evidence | Out-Null
function Save-Result {
    param([string]$Command,[string[]]$Arguments,[string]$Name)
    Write-Host "`n=== $Name ===" -ForegroundColor Cyan
    & $Command @Arguments 2>&1 | Tee-Object -FilePath (Join-Path $evidence "$Name.txt")
    if ($LASTEXITCODE -ne 0) { throw "$Name failed ($LASTEXITCODE)." }
    if ($PauseForScreenshots) { Read-Host "Capture actual output as $Name.png (Win+Shift+S), then press Enter" | Out-Null }
}
Save-Result mongosh @($database,"--quiet","--file","schema/test_validation.js") "validation"
Save-Result mongosh @($database,"--quiet","--file","data/check_references.js") "data-before"
$queries = Get-ChildItem "queries/midterm/q*.js" | Sort-Object Name
foreach ($q in $queries) {
    Save-Result mongosh @($database,"--quiet","--file",$q.FullName) $q.BaseName
}
Save-Result node @("--env-file=.env","app/read.js") "node-read"
Save-Result node @("--env-file=.env","app/write.js") "node-write"
Save-Result mongosh @($database,"--quiet","--file","data/check_references.js") "data-after"
Write-Host "All demonstration logs saved in $evidence." -ForegroundColor Green
