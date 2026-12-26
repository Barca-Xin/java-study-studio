# Backwards-compatible entry point for developers who prefer PowerShell.
$ErrorActionPreference = 'Stop'
Push-Location (Split-Path $PSScriptRoot -Parent)
try {
    npm.cmd ci --no-audit --no-fund
    if ($LASTEXITCODE) { throw 'npm ci failed' }
    node scripts/bootstrap.cjs
    if ($LASTEXITCODE) { throw 'Preparing the Java classroom failed' }
} finally {
    Pop-Location
}
