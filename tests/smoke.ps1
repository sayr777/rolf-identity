$ErrorActionPreference = "Stop"

$origin = if ($env:IDENTITY_ORIGIN) { $env:IDENTITY_ORIGIN } else { "https://192.168.1.24" }

$services = docker compose ps --format json | ConvertFrom-Json
if (-not $services) {
    throw "Compose services are not running"
}

$keycloak = $services | Where-Object Service -eq "keycloak"
$backend = $services | Where-Object Service -eq "backend"
$webClient = $services | Where-Object Service -eq "web-client"

if ($keycloak.Health -ne "healthy") {
    throw "Keycloak is not healthy: $($keycloak.Health)"
}

if ($webClient.State -ne "running") {
    throw "Web client is not running: $($webClient.State)"
}
if ($backend.State -ne "running") {
    throw "Backend is not running: $($backend.State)"
}

$discovery = Invoke-RestMethod `
    -Uri "$origin/auth/realms/auth-sandbox/.well-known/openid-configuration"
if ($discovery.issuer -ne "$origin/auth/realms/auth-sandbox") {
    throw "Unexpected OIDC issuer: $($discovery.issuer)"
}

$response = Invoke-WebRequest -Uri "$origin/" -UseBasicParsing
if ($response.StatusCode -ne 200 -or $response.Content -notmatch 'id="root"') {
    throw "Web client smoke check failed"
}

$health = Invoke-RestMethod -Uri "$origin/api/health"
if ($health.status -ne "ok") {
    throw "Backend health check failed"
}

$wiki = Invoke-WebRequest -Uri "$origin/wiki/" -UseBasicParsing
if ($wiki.StatusCode -ne 200 -or $wiki.Content -notmatch 'id="wiki-navigation"') {
    throw "Wiki smoke check failed"
}

python "$PSScriptRoot/oidc_smoke.py"
if ($LASTEXITCODE -ne 0) {
    throw "OIDC end-to-end smoke check failed"
}

python "$PSScriptRoot/multi_user_smoke.py"
if ($LASTEXITCODE -ne 0) {
    throw "Concurrent multi-user smoke check failed"
}

Write-Host "Integration smoke test passed"
