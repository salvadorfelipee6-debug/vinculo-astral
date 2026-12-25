# Cria um comprador de teste "zerado" e abre o primeiro acesso numa janela anonima.
# Mexe somente no membro 'teste-novo'. Nao usa a sua conta.
$ErrorActionPreference = 'Continue'
Set-Location (Split-Path -Parent $PSScriptRoot)
Write-Host "`n=== Comprador de teste (do zero) ===" -ForegroundColor Green
Write-Host "1 = Clube anual    2 = Coleção R`$ 27,90"
$opcao = Read-Host "Qual plano? [Enter = Clube]"
$bytes = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$token = -join ($bytes | ForEach-Object { $_.ToString('x2') })
$hash = -join ([Security.Cryptography.SHA256]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes($token)) | ForEach-Object { $_.ToString('x2') })
$compra = if ($opcao -eq '2') {
  "INSERT INTO orders(id,member_id,product_id,plan,status,purchased_at,updated_at) VALUES('teste-novo','teste-novo','teste','entrada','active',unixepoch(),unixepoch());"
} else {
  "INSERT INTO subscriptions(id,member_id,status,started_at,access_until,updated_at) VALUES('teste-novo','teste-novo','active',unixepoch(),unixepoch()+365*86400,unixepoch());"
}
$sql = "DELETE FROM members WHERE id='teste-novo'; " +
  "INSERT INTO members(id,email,name,created_at) VALUES('teste-novo','teste-novo@example.test','Ana',unixepoch()); " +
  $compra +
  " INSERT INTO login_links(token_hash,member_id,expires_at,created_at) VALUES('$hash','teste-novo',unixepoch()+600,unixepoch());"
wrangler d1 execute vinculo-astral --remote -y --command $sql | Out-Null
if ($LASTEXITCODE -eq 0) {
  $url = "https://vinculoastral.pages.dev/membros/#acesso=$token"
  $chrome = "$env:ProgramFiles\Google\Chrome\Application\chrome.exe"
  if (-not (Test-Path $chrome)) { $chrome = "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe" }
  if (Test-Path $chrome) { Start-Process $chrome "--incognito", $url } else { Start-Process $url }
  Write-Host "Aberto. Você agora é a Ana, que acabou de comprar." -ForegroundColor Green
} else { Write-Host "Não consegui criar o comprador de teste." -ForegroundColor Red }
Remove-Variable token
Read-Host "Aperte Enter para fechar"
