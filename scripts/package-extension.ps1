$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$dist = Join-Path $root "dist"
$package = Join-Path $dist "smart-email-sorter-1.0.0.zip"
$staging = Join-Path $dist "smart-email-sorter-1.0.0"

if (Test-Path $staging) {
  Remove-Item -LiteralPath $staging -Recurse -Force
}

New-Item -ItemType Directory -Path $staging | Out-Null

$items = @(
  "manifest.json",
  "src"
)

foreach ($item in $items) {
  $source = Join-Path $root $item
  $target = Join-Path $staging $item
  if (Test-Path $source -PathType Container) {
    Copy-Item -LiteralPath $source -Destination $target -Recurse
  } else {
    Copy-Item -LiteralPath $source -Destination $target
  }
}

$iconsTarget = Join-Path $staging "icons"
New-Item -ItemType Directory -Path $iconsTarget | Out-Null
Copy-Item -LiteralPath (Join-Path $root "icons/icon16.png") -Destination (Join-Path $iconsTarget "icon16.png")
Copy-Item -LiteralPath (Join-Path $root "icons/icon48.png") -Destination (Join-Path $iconsTarget "icon48.png")
Copy-Item -LiteralPath (Join-Path $root "icons/icon128.png") -Destination (Join-Path $iconsTarget "icon128.png")

$docsTarget = Join-Path $staging "docs"
New-Item -ItemType Directory -Path $docsTarget | Out-Null
Copy-Item -LiteralPath (Join-Path $root "docs/privacy-policy.html") -Destination (Join-Path $docsTarget "privacy-policy.html")

if (Test-Path $package) {
  Remove-Item -LiteralPath $package -Force
}

Compress-Archive -Path (Join-Path $staging "*") -DestinationPath $package -CompressionLevel Optimal
Write-Output "Created $package"
