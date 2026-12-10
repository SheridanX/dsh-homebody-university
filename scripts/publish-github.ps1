param(
  [Parameter(Mandatory = $true)]
  [string]$RepoUrl
)

$ErrorActionPreference = 'Stop'
Push-Location (Join-Path $PSScriptRoot '..')
try {
  if (git remote get-url origin 2>$null) { git remote remove origin | Out-Null }
  git remote add origin $RepoUrl
  git push -u origin main
  git push origin v0.1.2
  Write-Host "Pushed main and v0.1.2. GitHub Actions will run CI and create the release."
} finally {
  Pop-Location
}
