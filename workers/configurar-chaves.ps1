# Voce so cola e aperta Enter. Nada aqui grava chave em arquivo.
$ErrorActionPreference = 'Continue'
$site = Split-Path -Parent $PSScriptRoot
Set-Location $site
function Read-Sim($texto) { (Read-Host "$texto  [Enter = sim, N = pular]") -notmatch '^[nN]' }

Write-Host "`n=== Vinculo Astral: chaves ===" -ForegroundColor Green
Write-Host "Para colar: clique com o botão DIREITO do mouse na janela e aperte Enter. O texto não aparece, é normal.`n"

if (Read-Sim "1/5  Chave do Gemini (a do Google AI Studio)") { wrangler pages secret put GEMINI_API_KEY --project-name vinculoastral }
Write-Host "`nNa aba da Kiwify (Webhooks), clique nos três pontinhos > Editar para ver o Token."
if (Read-Sim "2/5  Token do webhook 'Area de membros - Clube'") { wrangler pages secret put KIWIFY_WEBHOOK_TOKEN --project-name vinculoastral }
if (Read-Sim "3/5  Token do webhook 'Area de membros - Colecao'") { wrangler pages secret put KIWIFY_WEBHOOK_TOKEN_2 --project-name vinculoastral }

if (Read-Sim "4/5  Gerar e gravar as chaves do aviso diário (nada para colar)") {
  $linhas = node (Join-Path $site 'workers\avisos\gerar-chaves.mjs')
  $publica = ($linhas | Where-Object { $_ -like 'VAPID_PUBLIC_KEY=*' }) -replace '^VAPID_PUBLIC_KEY=', ''
  $privada = ($linhas | Where-Object { $_ -like 'VAPID_PRIVATE_KEY=*' }) -replace '^VAPID_PRIVATE_KEY=', ''
  $publica | wrangler pages secret put VAPID_PUBLIC_KEY --project-name vinculoastral
  Push-Location (Join-Path $site 'workers\avisos')
  $publica | wrangler secret put VAPID_PUBLIC_KEY
  $privada | wrangler secret put VAPID_PRIVATE_KEY
  Pop-Location
  Remove-Variable publica, privada, linhas
}

if (Read-Sim "5/5  Criar o seu acesso de teste (plano Clube) e abrir no navegador") {
  $email = Read-Host "Seu e-mail para o teste"
  $email = $email.Trim().ToLower()
  if ($email -notmatch '^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$') { Write-Host "E-mail inválido, pulei este passo." -ForegroundColor Yellow }
  else {
    $bytes = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
    $token = -join ($bytes | ForEach-Object { $_.ToString('x2') })
    $hash = -join ([Security.Cryptography.SHA256]::Create().ComputeHash([Text.Encoding]::UTF8.GetBytes($token)) | ForEach-Object { $_.ToString('x2') })
    $sql = "INSERT OR IGNORE INTO members(id,email,name,created_at) VALUES('teste-dono','$email','',unixepoch()); " +
      "INSERT OR REPLACE INTO subscriptions(id,member_id,status,started_at,access_until,updated_at) SELECT 'teste-dono',id,'active',unixepoch()-30*86400,unixepoch()+365*86400,unixepoch() FROM members WHERE email='$email'; " +
      "INSERT INTO login_links(token_hash,member_id,expires_at,created_at) SELECT '$hash',id,unixepoch()+600,unixepoch() FROM members WHERE email='$email';"
    wrangler d1 execute vinculo-astral --remote -y --command $sql | Out-Null
    if ($LASTEXITCODE -eq 0) { Start-Process "https://vinculoastral.pages.dev/membros/#acesso=$token" } else { Write-Host "Não consegui criar o acesso." -ForegroundColor Red }
    Remove-Variable token
  }
}
Write-Host "`nPronto. Volte na conversa e diga: feito" -ForegroundColor Green
Read-Host "Aperte Enter para fechar"
