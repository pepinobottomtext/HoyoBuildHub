import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OCR_SCRIPT = path.join(__dirname, 'ocr_stats.py');

async function commandExists(cmd) {
  try {
    await execFileAsync('which', [cmd], { timeout: 2000 });
    return true;
  } catch {
    return false;
  }
}

function isKdePlasma() {
  const desk = `${process.env.XDG_CURRENT_DESKTOP || ''} ${process.env.DESKTOP_SESSION || ''}`.toLowerCase();
  return desk.includes('kde') || desk.includes('plasma');
}

function isWlrootsWayland() {
  const desk = `${process.env.XDG_CURRENT_DESKTOP || ''} ${process.env.DESKTOP_SESSION || ''}`.toLowerCase();
  return (
    Boolean(process.env.HYPRLAND_INSTANCE_SIGNATURE) ||
    Boolean(process.env.SWAYSOCK) ||
    desk.includes('hyprland') ||
    desk.includes('sway') ||
    desk.includes('niri') ||
    desk.includes('river')
  );
}

const IS_WIN = process.platform === 'win32';

const WIN_STAT_PATTERNS = {
  hsr: [
    ['critRate', [/crit\s*rate/i, /tasso\s*(?:di\s*)?crit/i, /prob\.?\s*crit/i], [5, 220], true],
    ['critDmg', [/crit\s*d[mn]g/i, /crit\s*damage/i, /danno\s*(?:da\s*)?crit/i], [45, 450], true],
    ['breakEffect', [/break\s*effect/i, /effetto\s*rottura/i], [0, 500], true],
    ['effectHitRate', [/effect\s*hit\s*rate/i, /probabilit[aà]\s*effetto/i], [0, 250], true],
    ['energyRegen', [/energy\s*regen(?:eration)?\s*rate/i, /rigenerazione\s*energia/i], [90, 220], true],
    ['spd', [/\bspd\b/i, /\bspeed\b/i, /\bvel(?:ocit[aà])?\b/i], [80, 260], false],
    ['hp', [/\bmax\s*hp\b/i, /\bhp\b/i, /\bps\b/i], [800, 30000], false],
    ['atk', [/\batk\b/i, /\battack\b/i, /\batt(?:acco)?\b/i], [400, 12000], false],
    ['def', [/\bdef\b/i, /\bdefense\b/i, /\bdif(?:esa)?\b/i], [250, 10000], false]
  ],
  zzz: [
    ['anomalyProficiency', [/anomaly\s*proficien\w*/i, /competenza\s*anomalia/i], [50, 900], false],
    ['anomalyMastery', [/anomaly\s*mastery/i, /maestria\s*anomalia/i], [50, 400], false],
    ['critRate', [/crit\s*rate/i, /tasso\s*(?:di\s*)?crit/i], [5, 220], true],
    ['critDmg', [/crit\s*d[mn]g/i, /crit\s*damage/i, /danno\s*(?:da\s*)?crit/i], [45, 450], true],
    ['impact', [/\bimpact\b/i, /\bimpatto\b/i], [50, 350], false],
    ['energyRegen', [/energy\s*regen\w*/i, /rigenerazione\s*energia/i], [0.5, 12.0], false],
    ['hp', [/\bmax\s*hp\b/i, /\bhp\b/i, /\bps\b/i], [2500, 60000], false],
    ['atk', [/\batk\b/i, /\battack\b/i, /\batt(?:acco)?\b/i], [500, 12000], false],
    ['def', [/\bdef\b/i, /\bdefense\b/i, /\bdif(?:esa)?\b/i], [300, 10000], false]
  ],
  genshin: [
    ['critRate', [/crit\s*rate/i, /tasso\s*(?:di\s*)?crit/i], [5, 160], true],
    ['critDmg', [/crit\s*d[mn]g/i, /crit\s*damage/i, /danno\s*(?:da\s*)?crit/i], [45, 450], true],
    ['er', [/energy\s*recharge/i, /ricarica\s*(?:di\s*)?energia/i], [100, 400], true],
    ['em', [/elemental\s*mastery/i, /maestria\s*elementale/i], [0, 2000], false],
    ['hp', [/\bmax\s*hp\b/i, /\bhp\b/i, /\bps\s*max\b/i, /\bps\b/i], [4000, 100000], false],
    ['atk', [/\batk\b/i, /\battack\b/i, /\batt(?:acco)?\b/i], [300, 10000], false],
    ['def', [/\bdef\b/i, /\bdefense\b/i, /\bdif(?:esa)?\b/i], [250, 8000], false]
  ]
};

function parseWinNumber(token, isPct, low, high) {
  let s = String(token || '').trim().replace(/[Oo]/g, '0').replace(/[lI]/g, '1');
  const hasPct = s.includes('%');
  s = s.replace(/%/g, '').replace(/\s+/g, '');
  if (!s) return null;
  if (s.includes(',') && s.includes('.')) {
    s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  } else if (s.includes(',')) {
    const parts = s.split(',');
    s = parts.length === 2 && parts[1].length === 3 && !hasPct && !isPct && high >= 1000 ? parts.join('') : parts.join('.');
  } else if (s.includes('.')) {
    const parts = s.split('.');
    if (parts.length === 2 && parts[1].length === 3 && !hasPct && !isPct && high >= 1000) s = parts.join('');
  }
  const val = Number(s);
  if (!Number.isFinite(val) || val < low || val > high) return null;
  return val % 1 !== 0 ? Math.round(val * 100) / 100 : Math.round(val);
}

function extractStatsJs(text, game) {
  const rules = WIN_STAT_PATTERNS[game] || WIN_STAT_PATTERNS.hsr;
  const lines = String(text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const stats = {};
  let level = null;
  const numRe = /[0-9][0-9.,]{0,7}%?/g;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (level === null) {
      const mlv = line.match(/\b(?:lv|liv)\.?\s*(\d{1,2})\b/i);
      if (mlv) {
        const lv = Number(mlv[1]);
        if (lv >= 1 && lv <= 90) level = lv;
      }
    }
    for (const [key, patterns, [low, high], isPct] of rules) {
      if (stats[key] !== undefined) continue;
      for (const pat of patterns) {
        const m = line.match(pat);
        if (!m) continue;
        const tail = line.slice((m.index || 0) + m[0].length);
        const searchWindow = tail + (lines[i + 1] ? ` ${lines[i + 1]}` : '');
        const tokens = searchWindow.match(numRe) || [];
        for (const tok of tokens) {
          const parsed = parseWinNumber(tok, isPct, low, high);
          if (parsed !== null) {
            stats[key] = parsed;
            break;
          }
        }
        if (stats[key] !== undefined) break;
      }
    }
  }
  return {
    stats,
    level,
    detectedCount: Object.keys(stats).length,
    rawText: lines.slice(0, 40).join('\n')
  };
}

async function runPowerShell(script, timeout = 30000) {
  const { stdout } = await execFileAsync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', script],
    { timeout, maxBuffer: 8 * 1024 * 1024 }
  );
  return stdout || '';
}

async function runWindowsOcrOnFile(game, imgPath) {
  const escaped = imgPath.replace(/'/g, "''");
  const ps = `
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime] | Out-Null
[Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics.Imaging,ContentType=WindowsRuntime] | Out-Null
[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime] | Out-Null
$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation\`1' })[0]
function Await($WinRtTask, $ResultType) {
  $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
  $netTask = $asTask.Invoke($null, @($WinRtTask))
  $netTask.Wait(-1) | Out-Null
  return $netTask.Result
}
$file = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync('${escaped}')) ([Windows.Storage.StorageFile])
$stream = Await ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
$decoder = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
$bitmap = Await ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
if (-not $engine) {
  $lang = New-Object Windows.Globalization.Language('en-US')
  $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($lang)
}
$res = Await ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
foreach ($ln in $res.Lines) { Write-Output $ln.Text }
`;
  const text = await runPowerShell(ps, 25000);
  return extractStatsJs(text, game);
}

async function captureOnWindows(tmpFile, mode) {
  const escaped = tmpFile.replace(/'/g, "''");
  if (mode === 'clipboard') {
    const ps = `
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
$img = [System.Windows.Forms.Clipboard]::GetImage()
if (-not $img) { exit 2 }
$img.Save('${escaped}', [System.Drawing.Imaging.ImageFormat]::Png)
`;
    try {
      await runPowerShell(ps, 8000);
    } catch {
      throw new Error('No image found in clipboard. Take a screenshot (Win+Shift+S) or press Ctrl+V.');
    }
    return;
  }

  if (mode === 'region') {
    const ps = `
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[System.Windows.Forms.Clipboard]::Clear()
Start-Process 'ms-screenclip:'
$deadline = (Get-Date).AddSeconds(45)
while ((Get-Date) -lt $deadline) {
  Start-Sleep -Milliseconds 300
  $img = [System.Windows.Forms.Clipboard]::GetImage()
  if ($img) {
    $img.Save('${escaped}', [System.Drawing.Imaging.ImageFormat]::Png)
    exit 0
  }
}
exit 3
`;
    try {
      await runPowerShell(ps, 50000);
    } catch {
      throw new Error('Screen area selection timed out or was canceled.');
    }
    return;
  }

  // Fullscreen capture
  const ps = `
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
$bounds = [System.Windows.Forms.SystemInformation]::VirtualScreen
$bmp = New-Object System.Drawing.Bitmap($bounds.Width, $bounds.Height)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.CopyFromScreen($bounds.Location, [System.Drawing.Point]::Empty, $bounds.Size)
$bmp.Save('${escaped}', [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose()
$bmp.Dispose()
`;
  await runPowerShell(ps, 12000);
}

async function runOcrOnFile(game, imgPath) {
  if (IS_WIN) {
    return await runWindowsOcrOnFile(game, imgPath);
  }
  const { stdout, stderr } = await execFileAsync('python3', [OCR_SCRIPT, game, imgPath], {
    timeout: 25000,
    maxBuffer: 4 * 1024 * 1024
  });
  let parsed;
  try {
    parsed = JSON.parse(stdout);
  } catch {
    throw new Error(`Invalid OCR output: ${stderr || stdout}`);
  }
  if (parsed.error) throw new Error(parsed.error);
  return parsed;
}

export async function ocrFromBase64(game, imageBase64) {
  const clean = String(imageBase64 || '').replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
  if (!clean) throw new Error('Empty or invalid image.');
  const buf = Buffer.from(clean, 'base64');
  if (buf.length < 100) throw new Error('Image file too small or corrupted.');

  const tmpFile = path.join(os.tmpdir(), `hoyo-ocr-${process.pid}-${Date.now()}.png`);
  try {
    await fs.writeFile(tmpFile, buf);
    return await runOcrOnFile(game, tmpFile);
  } finally {
    await fs.unlink(tmpFile).catch(() => {});
  }
}

async function captureWithGrim(tmpFile, mode) {
  if (mode === 'region') {
    if (!(await commandExists('slurp'))) {
      throw new Error('slurp is required for region capture with grim.');
    }
    let geom = '';
    try {
      const res = await execFileAsync('slurp', [], { timeout: 60000 });
      geom = (res.stdout || '').trim();
    } catch (err) {
      const msg = `${err.stderr || ''} ${err.message || ''}`.toLowerCase();
      if (msg.includes('cancel')) {
        throw new Error('Screen area selection canceled.');
      }
      throw err;
    }
    if (!geom) throw new Error('Screen area selection canceled.');
    await execFileAsync('grim', ['-g', geom, tmpFile], { timeout: 10000 });
  } else {
    await execFileAsync('grim', [tmpFile], { timeout: 10000 });
  }
}

async function captureWithSpectacle(tmpFile, mode) {
  const args =
    mode === 'fullscreen'
      ? ['-b', '-n', '-f', '-o', tmpFile]
      : ['-b', '-n', '-r', '-o', tmpFile];
  await execFileAsync('spectacle', args, { timeout: 60000 });
}

export async function captureAndOcr(game, mode = 'region') {
  const tmpFile = path.join(os.tmpdir(), `hoyo-capture-${process.pid}-${Date.now()}.png`);
  try {
    if (IS_WIN) {
      await captureOnWindows(tmpFile, mode);
    } else if (mode === 'clipboard') {
      if (await commandExists('wl-paste')) {
        try {
          const { stdout } = await execFileAsync('wl-paste', ['--type', 'image/png'], {
            encoding: 'buffer',
            timeout: 5000,
            maxBuffer: 20 * 1024 * 1024
          });
          if (!stdout || stdout.length < 100) {
            throw new Error('No image found in clipboard. Copy a screenshot first.');
          }
          await fs.writeFile(tmpFile, stdout);
        } catch (err) {
          throw new Error('No PNG image found in clipboard. Take or copy a screenshot first, or press Ctrl+V.');
        }
      } else {
        throw new Error('wl-paste utility not found: use Ctrl+V or "Upload Screenshot".');
      }
    } else {
      const [hasGrim, hasSpectacle] = await Promise.all([
        commandExists('grim'),
        commandExists('spectacle')
      ]);

      // Prefer grim+slurp on Hyprland / Sway / wlroots Wayland; Spectacle only on KDE Plasma
      const preferGrim = hasGrim && (isWlrootsWayland() || !isKdePlasma());

      if (preferGrim) {
        await captureWithGrim(tmpFile, mode);
      } else if (hasSpectacle && isKdePlasma()) {
        await captureWithSpectacle(tmpFile, mode);
      } else if (hasGrim) {
        await captureWithGrim(tmpFile, mode);
      } else if (hasSpectacle) {
        await captureWithSpectacle(tmpFile, mode);
      } else {
        throw new Error('No compatible screen capture tool found (grim+slurp / spectacle). Use "Upload Screenshot" or Ctrl+V.');
      }
    }

    try {
      const st = await fs.stat(tmpFile);
      if (st.size < 100) throw new Error('Screen capture canceled.');
    } catch {
      throw new Error('Screen capture canceled.');
    }

    return await runOcrOnFile(game, tmpFile);
  } finally {
    await fs.unlink(tmpFile).catch(() => {});
  }
}
