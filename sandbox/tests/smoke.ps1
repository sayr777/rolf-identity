$ErrorActionPreference = "Stop"

$services = docker compose ps --format json | ConvertFrom-Json
if (-not $services) {
    throw "Compose services are not running"
}

$keycloak = $services | Where-Object Service -eq "keycloak"
$webClient = $services | Where-Object Service -eq "web-client"

if ($keycloak.Health -ne "healthy") {
    throw "Keycloak is not healthy: $($keycloak.Health)"
}

if ($webClient.State -ne "running") {
    throw "Web client is not running: $($webClient.State)"
}

$discovery = Invoke-RestMethod `
    -Uri "http://localhost:8080/auth/realms/rolf-local/.well-known/openid-configuration"
if ($discovery.issuer -ne "http://localhost:8080/auth/realms/rolf-local") {
    throw "Unexpected OIDC issuer: $($discovery.issuer)"
}

$response = Invoke-WebRequest -Uri "http://localhost:3000/" -UseBasicParsing
if ($response.StatusCode -ne 200 -or $response.Content -notmatch "Auth Sandbox") {
    throw "Web client smoke check failed"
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
