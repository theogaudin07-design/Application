# Script pour connecter ce projet à GitHub
# 1. Créez un nouveau dépôt sur https://github.com/new (nom suggéré: Application)
# 2. Remplacez VOTRE_USERNAME et NOM_DU_REPO ci-dessous
# 3. Exécutez ce script: .\connect-github.ps1

$env:Path += ";C:\Program Files\Git\cmd"
Set-Location $PSScriptRoot

# REMPLACEZ par votre URL GitHub (ex: https://github.com/mon-username/Application.git)
$repoUrl = "https://github.com/VOTRE_USERNAME/NOM_DU_REPO.git"

git remote add origin $repoUrl 2>$null
if ($LASTEXITCODE -ne 0) {
    git remote set-url origin $repoUrl
}

Write-Host "Pousse vers GitHub..." -ForegroundColor Cyan
git push -u origin main
