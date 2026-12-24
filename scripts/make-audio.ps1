# Reads a UTF-8 JSON list of {id, say} and writes <id>.wav files with the Windows Hebrew voice (Asaf).
# Run with Windows PowerShell 5.1. Nothing is sent over the network.
param([Parameter(Mandatory)][string]$List, [Parameter(Mandatory)][string]$OutDir)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime]
[void][Windows.Media.SpeechSynthesis.SpeechSynthesisStream, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime]
$asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
$asTask = $asTask.MakeGenericMethod([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])

$voice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object { $_.Language -eq 'he-IL' } | Select-Object -First 1
if (-not $voice) { throw 'No Hebrew (he-IL) voice is installed in Windows.' }
$synth = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$synth.Voice = $voice
$synth.Options.SpeakingRate = 0.88

New-Item -ItemType Directory -Force $OutDir | Out-Null
$items = [IO.File]::ReadAllText($List, [Text.Encoding]::UTF8) | ConvertFrom-Json
foreach ($item in $items) {
  $task = $asTask.Invoke($null, @($synth.SynthesizeTextToStreamAsync($item.say)))
  $task.Wait()
  $stream = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($task.Result)
  $file = [IO.File]::Create((Join-Path $OutDir "$($item.id).wav"))
  $stream.CopyTo($file); $file.Close(); $stream.Dispose()
}
Write-Output "$($items.Count) wav files, voice: $($voice.DisplayName)"
