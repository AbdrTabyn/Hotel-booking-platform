param([switch]$Reset)
$ErrorActionPreference = "Stop"
Set-Location (Split-Path -Parent $PSScriptRoot)
$database = "mongodb://localhost:27017/hotel_booking"
foreach ($tool in @("node", "mongosh", "mongoimport")) {
    if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) { throw "$tool is missing from PATH." }
}
function Invoke-Step {
    param([string]$Command, [string[]]$Arguments)
    & $Command @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Command failed ($LASTEXITCODE)." }
}
if ($Reset) {
    Write-Host "Resetting ONLY the local coursework database hotel_booking." -ForegroundColor Yellow
    Invoke-Step mongosh @($database, "--quiet", "--eval", "if (db.getName() !== 'hotel_booking') throw Error('Wrong DB'); printjson(db.dropDatabase())")
} else {
    Invoke-Step mongosh @($database, "--quiet", "--eval", "if (db.getCollectionNames().length) throw Error('Database is not empty. Use -Reset only if you intend to erase the coursework database.')")
}
Invoke-Step node @("data/generate_data.js")
Invoke-Step mongosh @($database, "--quiet", "--file", "schema/create_collections.js")
Invoke-Step mongoimport @("--uri", "mongodb://localhost:27017", "--db", "hotel_booking", "--collection", "hotels", "--file", "data/generated/hotels.json", "--jsonArray", "--stopOnError")
Invoke-Step mongosh @($database, "--quiet", "--file", "data/seed.js")
Invoke-Step mongosh @($database, "--quiet", "--file", "data/check_references.js")
Invoke-Step mongosh @($database, "--quiet", "--file", "schema/test_validation.js")
