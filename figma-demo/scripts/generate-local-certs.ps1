$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$output = Join-Path $root ".local-certs"
New-Item -ItemType Directory -Force -Path $output | Out-Null

$caKey = Join-Path $output "ca.key"
$caCert = Join-Path $output "ca.crt"
$serverKey = Join-Path $output "server.key"
$serverCsr = Join-Path $output "server.csr"
$serverCert = Join-Path $output "server.crt"
$extensions = Join-Path $output "server.ext"
$config = Join-Path $output "openssl.cnf"

@"
[req]
distinguished_name=req_distinguished_name
prompt=no

[req_distinguished_name]
CN=Auth Sandbox

[v3_ca]
basicConstraints=critical,CA:true,pathlen:0
keyUsage=critical,keyCertSign,cRLSign
subjectKeyIdentifier=hash
authorityKeyIdentifier=keyid:always,issuer
"@ | Set-Content -Encoding ascii $config

@"
subjectAltName=IP:192.168.1.24,DNS:localhost
basicConstraints=critical,CA:false
keyUsage=critical,digitalSignature,keyEncipherment
extendedKeyUsage=serverAuth
"@ | Set-Content -Encoding ascii $extensions

openssl req -x509 -newkey rsa:3072 -sha256 -days 3650 -nodes `
  -config $config -extensions v3_ca `
  -keyout $caKey -out $caCert `
  -subj "/CN=Auth Sandbox Local CA/O=Auth Sandbox"
if ($LASTEXITCODE -ne 0) { throw "Failed to create local CA" }

openssl req -newkey rsa:2048 -sha256 -nodes `
  -config $config `
  -keyout $serverKey -out $serverCsr `
  -subj "/CN=192.168.1.24/O=Auth Sandbox"
if ($LASTEXITCODE -ne 0) { throw "Failed to create server certificate request" }

openssl x509 -req -sha256 -days 825 `
  -in $serverCsr -CA $caCert -CAkey $caKey -CAcreateserial `
  -out $serverCert -extfile $extensions
if ($LASTEXITCODE -ne 0) { throw "Failed to sign server certificate" }

Remove-Item $serverCsr, $extensions, $config -ErrorAction SilentlyContinue
Write-Host "Local HTTPS certificates created in $output"
