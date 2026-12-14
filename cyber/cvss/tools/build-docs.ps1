# Rebuild the 8 group reports: PDF from sheet.html, DOCX from assets/docx.js (both via headless Chrome).
# Run:  powershell -ExecutionPolicy Bypass -File cyber\cvss\tools\build-docs.ps1   (optional: -Only 3)
param([int]$Only = 0)
$ErrorActionPreference = "Continue"   # Chrome writes harmless noise to stderr
$root = Split-Path -Parent $PSScriptRoot
$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$outDir = Join-Path $root "files"
New-Item -ItemType Directory -Force $outDir | Out-Null
$url = "file:///" + ($root -replace '\\', '/')

$data = Get-Content (Join-Path $root "assets\data.js") -Raw
$groups = [regex]::Matches($data, 'n: (\d), name: "([^"]+)"') | ForEach-Object {
  $name = $_.Groups[2].Value
  $slug = "group-" + $_.Groups[1].Value + "-" + (($name.ToLower() -replace '&', 'and') -replace '[^a-z0-9]+', '-').TrimEnd('-')
  [pscustomobject]@{ n = [int]$_.Groups[1].Value; slug = $slug }
} | Where-Object { $Only -eq 0 -or $_.n -eq $Only }

foreach ($g in $groups) {
  $pdf = Join-Path $outDir "$($g.slug).pdf"
  & $chrome --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=3000 "--print-to-pdf=$pdf" "$url/sheet.html?g=$($g.n)&print=1" 2>$null | Out-Null

  $dom = & $chrome --headless=new --disable-gpu --virtual-time-budget=3000 --dump-dom "$url/tools/docx-out.html?g=$($g.n)" 2>$null | Out-String
  $m = [regex]::Match($dom, 'DOCX:([A-Za-z0-9+/=]+):END')
  if (-not $m.Success) { throw "DOCX generation failed for group $($g.n)" }
  [IO.File]::WriteAllBytes((Join-Path $outDir "$($g.slug).docx"), [Convert]::FromBase64String($m.Groups[1].Value))
  "built $($g.slug).pdf + .docx"
}
