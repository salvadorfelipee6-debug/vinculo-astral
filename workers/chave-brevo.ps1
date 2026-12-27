# Voce cola a chave do Brevo e aperta Enter. Ela vai direto para a Cloudflare; nada grava em arquivo.
Set-Location (Split-Path -Parent $PSScriptRoot)
Write-Host "`n=== Chave do Brevo ===" -ForegroundColor Green
Write-Host "1. No Brevo (aba aberta no navegador): Gerar uma nova chave de API, copiar."
Write-Host "2. Aqui: clique com o botao DIREITO para colar e aperte Enter. O texto nao aparece, e normal.`n"
npx wrangler pages secret put BREVO_API_KEY --project-name vinculoastral
Write-Host "`nPronto. Volte na conversa e diga: feito" -ForegroundColor Green
Read-Host "Aperte Enter para fechar"
