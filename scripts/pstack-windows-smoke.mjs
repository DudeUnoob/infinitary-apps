// Run only in the disposable account of the hosted Windows build job.
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "@playwright/test";

assert.equal(process.platform, "win32");
assert.equal(process.env.RUNNER_ENVIRONMENT, "github-hosted");
assert.equal(process.env.GITHUB_ACTIONS, "true");
const dir = join(process.env.APPDATA, "infinitary-dev");
// The elevated hosted account can create folders with a different default
// owner. Seed the same private folder a standard desktop user would own.
// Refuse to take ownership of an existing profile, even on the test machine.
execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", `
  $ErrorActionPreference = 'Stop'
  $dir = Join-Path $env:APPDATA 'infinitary-dev'
  $me = [Security.Principal.WindowsIdentity]::GetCurrent().User
  if (Test-Path -LiteralPath $dir) {
    $existing = Get-Item -LiteralPath $dir
    if ($existing.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Unexpected profile link' }
    $acl = Get-Acl -LiteralPath $dir
    if ($acl.GetOwner([Security.Principal.SecurityIdentifier]) -ne $me) {
      throw 'An earlier command left a profile under another owner'
    }
  } else {
    $acl = New-Object Security.AccessControl.DirectorySecurity
    $acl.SetOwner($me)
    $acl.SetAccessRuleProtection($true, $false)
    $acl.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new($me,'FullControl','ContainerInherit,ObjectInherit','None','Allow'))
    [IO.Directory]::CreateDirectory($dir, $acl) | Out-Null
  }
  $profileAcl = Get-Acl -LiteralPath $dir
  if ($profileAcl.GetOwner([Security.Principal.SecurityIdentifier]) -ne $me) { throw 'Fixture owner differs' }
  Write-Host ('Test profile SDDL: ' + ($profileAcl.Sddl -replace 'S-1-5-21-[0-9-]+','<account>'))
`], { stdio: "inherit" });
const stop = {
  pid: 13579,
  agent: true,
  startedAt: "2026-12-01T01:00:00.000Z",
  stoppedAt: "2026-12-01T01:30:00.000Z",
  reason: "updated",
  exitCode: 75,
  lines: ["Infinitary here was updated, so this run ends.", "Start it again to run the new version."],
};
writeFileSync(join(dir, "run-last-stop.json"), JSON.stringify(stop), { flag: "wx" });
const exe = resolve("dist/win-unpacked/Infinitary.exe");
const marker = join(dir, "run-started-here.json");
const app = spawn(exe, [
  "--remote-debugging-port=0",
  "--use-fake-device-for-media-stream",
  "--use-fake-ui-for-media-stream",
  "--disable-gpu",
], {
  cwd: dirname(exe),
  env: { ...process.env, PI_OFFLINE: "1" },
  stdio: ["ignore", "pipe", "pipe"],
});
let output = "";
for (const stream of [app.stdout, app.stderr]) {
  stream.on("data", chunk => { output = (output + String(chunk)).slice(-16000); });
}

let browser;
async function checkWindow() {
  const deadline = Date.now() + 150000;
  let port;
  while (Date.now() < deadline && !port) {
    assert.equal(app.exitCode, null, "Packaged app exited before startup");
    await delay(500);
    try {
      port = Number(readFileSync(join(dir, "DevToolsActivePort"), "utf8").split("\n")[0]);
    } catch {}
  }
  assert.ok(port, "No window opened in the existing development profile");
  browser = await chromium.connectOverCDP("http://127.0.0.1:" + port);
  while (Date.now() < deadline) {
    assert.equal(app.exitCode, null, "Packaged app exited before the bridge was ready");
    for (const page of browser.contexts().flatMap(c => c.pages())) {
      if (!await page.evaluate(() => typeof window.infinitary?.app?.healthcheck === "function").catch(() => false)) continue;
      const ok = await page.evaluate(async () => {
        const health = await window.infinitary.app.healthcheck();
        return health.ok && health.platform === "win32" &&
          (await window.infinitary.settings.getRunbooks()).some(book => book.id === "pstack");
      });
      assert.ok(ok, "The app did not serve a healthy Windows bridge with pstack");
      assert.equal(JSON.parse(readFileSync(marker, "utf8")).pid, stop.pid);
      console.log("Packaged Windows app recovered from exit 75 and served the pstack runbook.");
      return;
    }
    await delay(500);
  }
  throw new Error("No ready application window");
}
try {
  await checkWindow();
} catch (error) {
  console.error("Recovery marker present", existsSync(marker), "Exit", app.exitCode);
  console.error("Pages", browser?.contexts().flatMap(c => c.pages()).map(p => p.url().split("?")[0].slice(0, 100)));
  console.error(output.replace(/DevTools listening.*$/gm, ""));
  // A native startup dialog comes before any renderer. Read only its text
  // for this disposable test process. Do not click or accept a prompt.
  if (app.pid && app.exitCode === null) {
    try {
      const info = execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", `
        Add-Type -AssemblyName UIAutomationClient
        $proc = Get-Process -Id ${app.pid}
        $proc.MainWindowTitle
        if ($proc.MainWindowHandle -ne 0) {
          $window = [Windows.Automation.AutomationElement]::FromHandle($proc.MainWindowHandle)
          $window.FindAll([Windows.Automation.TreeScope]::Children, [Windows.Automation.Condition]::TrueCondition) |
            ForEach-Object { $_.Current.Name } | Select-Object -First 10
        }
      `], { timeout: 10000, encoding: "utf8" });
      console.error(info.slice(0, 1200));
    } catch { console.error("No accessible dialog"); }
  }
  throw error;
} finally {
  await browser?.close().catch(() => {});
  if (app.exitCode === null) app.kill();
}
