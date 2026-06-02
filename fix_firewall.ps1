# ============================================================
# Script de déblocage du pare-feu pour FinTech P2P
# Exécuter en tant qu'Administrateur !
# ============================================================

Write-Host "Ouverture du pare-feu Windows pour Expo + Backend..." -ForegroundColor Cyan

# Port 8081 — Expo Metro Bundler (le serveur de dev React Native)
netsh advfirewall firewall add rule name="Expo Metro 8081" dir=in action=allow protocol=TCP localport=8081
netsh advfirewall firewall add rule name="Expo Metro 8082" dir=in action=allow protocol=TCP localport=8082

# Port 3000 — Backend Node.js / Express
netsh advfirewall firewall add rule name="Backend Node 3000" dir=in action=allow protocol=TCP localport=3000

# Port 19000 / 19001 / 19002 — Expo Go (ancienne version)
netsh advfirewall firewall add rule name="Expo Go 19000" dir=in action=allow protocol=TCP localport=19000
netsh advfirewall firewall add rule name="Expo Go 19001" dir=in action=allow protocol=TCP localport=19001
netsh advfirewall firewall add rule name="Expo Go 19002" dir=in action=allow protocol=TCP localport=19002

Write-Host ""
Write-Host "✅ Pare-feu configuré avec succès !" -ForegroundColor Green
Write-Host "Vous pouvez maintenant relancer Expo et tester sur votre iPhone." -ForegroundColor Yellow
Write-Host ""
Read-Host "Appuyez sur Entrée pour fermer"
