param([Parameter(Mandatory = $true)][string]$Jobs)
# Offline placeholder narration with Windows' built-in voices (System.Speech).
# Input: a JSON file with [{ text, out, voice, rate }]. Writes one WAV per job.
Add-Type -AssemblyName System.Speech
$list = Get-Content -Raw -Encoding UTF8 $Jobs | ConvertFrom-Json
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
foreach ($j in $list) {
  if ($j.voice) { try { $synth.SelectVoice($j.voice) } catch { Write-Host "voice not found: $($j.voice), using default" } }
  $synth.Rate = [int]$j.rate
  $synth.SetOutputToWaveFile($j.out)
  $synth.Speak($j.text)
  $synth.SetOutputToNull()
  Write-Host "ok $($j.out)"
}
$synth.Dispose()
