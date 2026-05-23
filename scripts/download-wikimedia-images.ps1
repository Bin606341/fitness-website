$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$headers = @{
  "User-Agent" = "FitMapLocalImageDownloader/1.0 (local educational static site)"
}

$items = @(
  @{ File = "Girl walking on treadmill.jpg"; Out = "assets/images/equipment/treadmill.jpg" },
  @{ File = "Girl doing elliptical cardio exercise.jpg"; Out = "assets/images/equipment/elliptical.jpg" },
  @{ File = "Concept 2 Indoor Rowers.JPG"; Out = "assets/images/equipment/rower.jpg" },
  @{ File = "Leg Press Machine.jpg"; Out = "assets/images/equipment/leg-press.jpg" },
  @{ File = "Lat pulldown machine 20180112.jpg"; Out = "assets/images/equipment/lat-pulldown.jpg" },
  @{ File = "Girl doing chest press machine exercise.jpg"; Out = "assets/images/equipment/chest-press.jpg" },
  @{ File = "Dumbbells on rack 20180112.jpg"; Out = "assets/images/equipment/dumbbell.jpg" },
  @{ File = "Olympic barbell.jpg"; Out = "assets/images/equipment/barbell.jpg" },
  @{ File = "Multifunctional cable and row machines in a gym.jpg"; Out = "assets/images/equipment/cable.jpg" },
  @{ File = "Bench press 1.jpg"; Out = "assets/images/exercises/bench-press.jpg" },
  @{ File = "Girl doing chest press machine exercise.jpg"; Out = "assets/images/exercises/chest-press-machine.jpg" },
  @{ File = "Girl exercising doing dumbbell military press.jpg"; Out = "assets/images/exercises/shoulder-press.jpg" },
  @{ File = "Girl doing lateral raises with bands.jpg"; Out = "assets/images/exercises/lateral-raise.jpg" },
  @{ File = "Girl doing double dumbbell bicep curl.jpg"; Out = "assets/images/exercises/dumbbell-curl.jpg" },
  @{ File = "Girl doing cable bicep curl exercise.jpg"; Out = "assets/images/exercises/cable-curl.jpg" },
  @{ File = "Girl exercising doing a plank.jpg"; Out = "assets/images/exercises/plank.jpg" },
  @{ File = "Bird dog exercise.jpg"; Out = "assets/images/exercises/dead-bug.jpg" },
  @{ File = "Personal training kettle bell squat.jpg"; Out = "assets/images/exercises/squat.jpg" },
  @{ File = "Young man using a leg press machine at the gym.jpg"; Out = "assets/images/exercises/leg-press.jpg" },
  @{ File = "Girl exercising shoulders.jpg"; Out = "assets/images/exercises/shrug.jpg" },
  @{ File = "Girl doing lat pulldown exercise.jpg"; Out = "assets/images/exercises/face-pull.jpg" },
  @{ File = "Girl doing lat pulldown exercise.jpg"; Out = "assets/images/exercises/lat-pulldown.jpg" },
  @{ File = "Multifunctional cable and row machines in a gym.jpg"; Out = "assets/images/exercises/seated-row.jpg" },
  @{ File = "Bird dog exercise.jpg"; Out = "assets/images/exercises/bird-dog.jpg" },
  @{ File = "Fit young man doing deadlift exercise in gym.jpg"; Out = "assets/images/exercises/hip-hinge.jpg" },
  @{ File = "Role doing cable tricep extension exercise.jpg"; Out = "assets/images/exercises/triceps-pushdown.jpg" },
  @{ File = "Girl doing push-ups from the side.jpg"; Out = "assets/images/exercises/close-pushup.jpg" },
  @{ File = "Personal training kettle bell squat.jpg"; Out = "assets/images/exercises/glute-bridge.jpg" },
  @{ File = "Fit young man doing deadlift exercise in gym.jpg"; Out = "assets/images/exercises/hip-thrust.jpg" },
  @{ File = "Fit young man doing deadlift exercise in gym.jpg"; Out = "assets/images/exercises/romanian-deadlift.jpg" },
  @{ File = "LyingLegCurlMachineExercise.JPG"; Out = "assets/images/exercises/leg-curl.jpg" },
  @{ File = "DumbbellStandingCalfRaise.JPG"; Out = "assets/images/exercises/calf-raise.jpg" },
  @{ File = "SeatedCalfRaiseMachineExercise.JPG"; Out = "assets/images/exercises/seated-calf.jpg" }
)

foreach ($item in $items) {
  $target = Join-Path $root $item.Out
  $targetDir = Split-Path -Parent $target
  New-Item -ItemType Directory -Force $targetDir | Out-Null

  if ((Test-Path -LiteralPath $target) -and ((Get-Item -LiteralPath $target).Length -gt 1024)) {
    Write-Host "skip $($item.Out)"
    continue
  }

  $encoded = [uri]::EscapeDataString($item.File)
  $uri = "https://commons.wikimedia.org/wiki/Special:FilePath/$encoded`?width=1200"
  $tmp = "$target.download"

  if (Test-Path -LiteralPath $tmp) {
    Remove-Item -LiteralPath $tmp -Force
  }

  $downloaded = $false
  foreach ($waitSeconds in @(0, 15, 45, 90)) {
    if ($waitSeconds -gt 0) {
      Write-Host "retry in $waitSeconds seconds: $($item.File)"
      Start-Sleep -Seconds $waitSeconds
    }

    try {
      Invoke-WebRequest -Uri $uri -OutFile $tmp -Headers $headers -MaximumRedirection 8
      $downloaded = $true
      break
    } catch {
      $message = $_.Exception.Message
      $statusCode = $_.Exception.Response.StatusCode.value__
      Write-Host "download failed: $($item.File) [$statusCode] $message"
      if ($statusCode -ne 429 -and $statusCode -ne 503) {
        throw
      }
    }
  }

  if (-not $downloaded) {
    throw "Could not download after retries: $($item.File)"
  }

  $size = (Get-Item -LiteralPath $tmp).Length
  if ($size -le 1024) {
    Remove-Item -LiteralPath $tmp -Force
    throw "Downloaded file is too small: $($item.File) -> $size bytes"
  }

  Move-Item -LiteralPath $tmp -Destination $target -Force
  Write-Host "$($item.Out) $size"
  Start-Sleep -Seconds 3
}
