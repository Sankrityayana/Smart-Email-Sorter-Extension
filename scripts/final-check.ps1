$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$package = Join-Path $root "dist\smart-email-sorter-1.0.0.zip"
$manifest = Join-Path $root "manifest.json"
$checksums = Join-Path $root "dist\SHA256SUMS.txt"
$report = Join-Path $root "dist\release-report.md"

if (!(Test-Path $package)) {
  throw "Package not found: $package"
}

Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [System.IO.Compression.ZipFile]::OpenRead($package)
try {
  $entryNames = @($zip.Entries | ForEach-Object { $_.FullName -replace "\\", "/" })
  $required = @(
    "manifest.json",
    "src/background/service-worker.js",
    "src/content/mailContent.js",
    "src/shared/classifier.js",
    "src/popup/popup.html",
    "src/options/options.html",
    "src/onboarding/onboarding.html",
    "docs/privacy-policy.html",
    "icons/icon16.png",
    "icons/icon48.png",
    "icons/icon128.png"
  )

  foreach ($item in $required) {
    if ($entryNames -notcontains $item) {
      throw "Package is missing $item"
    }
  }

  $forbidden = @(
    "README.md",
    "package.json",
    "scripts/",
    "tests/",
    "qa/",
    "store-assets/",
    "docs/store-listing.md",
    "docs/release-checklist.md",
    "docs/manual-qa.md"
  )

  foreach ($entry in $entryNames) {
    foreach ($item in $forbidden) {
      if ($entry.StartsWith($item) -or $entry -eq $item) {
        throw "Package contains developer-only file: $entry"
      }
    }
  }

  $privacy = $zip.Entries | Where-Object { ($_.FullName -replace "\\", "/") -eq "docs/privacy-policy.html" } | Select-Object -First 1
  if ($null -eq $privacy) {
    throw "Package privacy policy entry was not found."
  }

  $reader = [System.IO.StreamReader]::new($privacy.Open())
  try {
    $privacyText = $reader.ReadToEnd()
  } finally {
    $reader.Dispose()
  }

  if ($privacyText -match "placeholder|Before publishing|Pre-submission|TODO") {
    throw "Package privacy policy contains unfinished text."
  }
} finally {
  $zip.Dispose()
}

$packageHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $package).Hash.ToLowerInvariant()
$manifestHash = (Get-FileHash -Algorithm SHA256 -LiteralPath $manifest).Hash.ToLowerInvariant()

@(
  "$packageHash  dist/smart-email-sorter-1.0.0.zip",
  "$manifestHash  manifest.json"
) | Set-Content -LiteralPath $checksums -Encoding utf8

$manifestJson = Get-Content -LiteralPath $manifest -Raw | ConvertFrom-Json
$timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss zzz")
$version = $manifestJson.version
$name = $manifestJson.name
$manifestVersion = $manifestJson.manifest_version
$permissions = $manifestJson.permissions -join ", "
$optionalHostPermissions = $manifestJson.optional_host_permissions -join ", "

@"
# Smart Email Sorter Release Report

Generated: $timestamp

## Package

- File: `dist/smart-email-sorter-1.0.0.zip`
- Version: $version
- SHA-256: $packageHash

## Manifest

- Name: $name
- Manifest version: $manifestVersion
- Install permissions: $permissions
- Optional host permissions: $optionalHostPermissions

## Verification

- Runtime package contains required extension files.
- Runtime package excludes developer-only files.
- Privacy policy is included in the package.
- Packaged privacy policy contains no unfinished release text.
- Checksums written to `dist/SHA256SUMS.txt`.
"@ | Set-Content -LiteralPath $report -Encoding utf8

Write-Output "Final check passed."
Write-Output "SHA-256: $packageHash"
