param(
  [string]$Profile = 'desktop',
  [string]$Destination = ''
)

$ErrorActionPreference = 'Stop'
$repo = Split-Path $PSScriptRoot -Parent
if (-not $Destination) {
  $dshHome = if ($env:DSH_HOME) { $env:DSH_HOME } else { Join-Path $env:USERPROFILE '.dsh' }
  $Destination = Join-Path $dshHome "profiles\$Profile\node_modules\@local\dsh-homebody-university"
}
if (-not (Test-Path $Destination)) {
  throw "Installed plugin directory not found: $Destination"
}

Push-Location $repo
try {
  npm run build
  $files = @('client.js', 'index.js', 'tts.js', 'tts_server.py', 'package.json', 'README.md', 'LICENSE', 'cordis.patch.yml', 'icon.svg')
  foreach ($file in $files) {
    $source = Join-Path $repo $file
    if (Test-Path $source) { Copy-Item -LiteralPath $source -Destination $Destination -Force }
  }
  foreach ($dir in @('locale', 'docs', 'src')) {
    $source = Join-Path $repo $dir
    if (Test-Path $source) { Copy-Item -LiteralPath $source -Destination $Destination -Recurse -Force }
  }
  Write-Host "Synced to $Destination"
  Write-Host "Reload the DSH window (Ctrl+R) for the new client bundle. A Host change (index.js / tts.js / src/host) needs a full DSH restart."
} finally {
  Pop-Location
}
