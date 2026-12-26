#Requires -Version 7.0
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
Set-Location -LiteralPath (Split-Path $PSScriptRoot)
$root = (Get-Location).Path
$version = (Get-Content -Raw -LiteralPath 'package.json' | ConvertFrom-Json).version
if ($version -notmatch '^\d+\.\d+\.\d+(-[a-zA-Z0-9.-]+)?$') { throw 'Invalid version' }
$source = Join-Path $root 'dist/JavaLab'
$release = Join-Path $root 'release'
$work = Join-Path $root ('dist/package-' + [guid]::NewGuid().ToString('N'))
$dest = Join-Path $work 'Java研习室'
$ui = Join-Path $dest 'app/ui'
$engine = Join-Path $dest 'app/engine'
$filename = "JavaStudyStudio-v$version-win-x64.zip"
$partial = Join-Path $work $filename
$target = Join-Path $release $filename
New-Item -ItemType Directory -Path $release -Force | Out-Null
New-Item -ItemType Directory -Path $work | Out-Null

try {
    # Generate the handbooks and practice folders from tracked sources.
    # Never distribute a learner's existing working folders or profile.
    node scripts/materials.mjs $dest
    if ($LASTEXITCODE -ne 0) { throw 'Could not generate learning materials' }
    New-Item -ItemType Directory -Path "$ui/resources","$ui/locales","$engine/lib" -Force | Out-Null
    Copy-Item -LiteralPath "$source/Java 研习室.exe" -Destination $dest
    Copy-Item -LiteralPath "$source/app/ui/resources/app.asar" -Destination "$ui/resources"
    foreach ($file in 'IslandEngine.class','ApiIndex.class','ClassroomSwing.class','ClassroomSwing$1.class',
                       'ClassroomSwing$Board.class','classes.list','studio.ico','THIRD-PARTY.txt') {
        Copy-Item -LiteralPath "$source/app/engine/$file" -Destination $engine
    }
    foreach ($file in 'hsqldb-2.7.4-jdk8.jar','gson-2.13.2.jar','HSQLDB-LICENSE.txt','GSON-LICENSE.txt') {
        Copy-Item -LiteralPath "$source/app/engine/lib/$file" -Destination "$engine/lib"
    }
    # Read only the files in the pinned, verified Electron archive.
    $electron = node -p "JSON.stringify(require('./scripts/bootstrap.cjs').electron)" | ConvertFrom-Json
    $archive = Join-Path $root ('.cache/' + $electron.name)
    if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -ne $electron.sha) {
        throw 'Unexpected Electron archive hash'
    }
    $runtime = [IO.Compression.ZipFile]::OpenRead($archive)
    try {
        foreach ($entry in $runtime.Entries) {
            $rel = $entry.FullName
            if ($rel -match '^[a-zA-Z0-9_.-]+$' -or $rel -in @('locales/zh-CN.pak','locales/zh-TW.pak','locales/en-US.pak')) {
                if ($rel -in @('.', '..')) { throw 'Invalid archive path' }
                [IO.Compression.ZipFileExtensions]::ExtractToFile($entry,(Join-Path $ui $rel))
            }
        }
    } finally { $runtime.Dispose() }
    [IO.Compression.ZipFile]::CreateFromDirectory($dest,$partial,[IO.Compression.CompressionLevel]::Optimal,$true,[Text.Encoding]::UTF8)
    $zip = [IO.Compression.ZipFile]::OpenRead($partial)
    try {
        foreach ($entry in $zip.Entries) {
            $name = $entry.FullName
            if (!$name.StartsWith('Java研习室/') -or $name -match '(^|/)\.\.(/|$)|\\|(^|/)\.env|\.asar\.unpacked|(^|/)jdk/|javac.exe|selected-jdk|inventory\.txt$|tutor-api|Preferences$|mydata\.(bin|txt)$|/Users/|/profile/|\.(pdf|pptx?|docx?|gguf|key|pem|pfx|log|secret)$') {
                throw "Unintended content in ZIP: $name"
            }
            if ($name -match '\.jar$' -and $name -notmatch '/lib/(hsqldb-2\.7\.4-jdk8|gson-2\.13\.2)\.jar$') {
                throw "Unexpected JAR: $name"
            }
        }
        $required = @('Java 研习室.exe','LICENSE','THIRD_PARTY.md','打开前请读.txt','项目实战手册.html','学习与项目手册.html',
                      'app/ui/electron.exe','app/ui/LICENSE','app/ui/LICENSES.chromium.html','app/ui/resources/app.asar',
                      'app/ui/locales/zh-CN.pak','app/ui/locales/en-US.pak','app/engine/IslandEngine.class',
                      'app/engine/ClassroomSwing.class','app/engine/THIRD-PARTY.txt','工程实验/先读我.md',
                      '工程实验/03-图书借还/参考实现/src/Library.java','工程实验/10-分包几何/参考实现/src/graphics/Point.java',
                      '工程实验/14-绘图与窗口/02-Swing交互实验/src/ClassroomSwing.java')
        foreach ($part in $required) {
            if (!$zip.GetEntry("Java研习室/$part")) { throw "Missing $part" }
        }
        Write-Host 'ZIP entries' $zip.Entries.Count
    } finally { $zip.Dispose() }
    $hash = (Get-FileHash -LiteralPath $partial -Algorithm SHA256).Hash.ToLowerInvariant()
    Copy-Item -LiteralPath $partial -Destination $target -Force
    [IO.File]::WriteAllText("$target.sha256", "$hash  $filename" + [Environment]::NewLine, [Text.Encoding]::ASCII)
    Write-Host 'Release' $target
    Write-Host 'SHA-256' $hash
} finally {
    # Only clean the per-run, randomly named staging folder under this checkout.
    $actual = (Resolve-Path -LiteralPath $work).Path
    if ((Split-Path -Parent $actual) -eq (Join-Path $root 'dist') -and
        (Split-Path -Leaf $actual) -match '^package-[0-9a-f]{32}$') {
        Remove-Item -LiteralPath $actual -Recurse -Force
    }
}
