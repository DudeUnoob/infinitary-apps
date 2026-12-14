import { expect, it, vi } from "vitest";
import { scratchDir } from "../../../tests/helpers/scratchDirs";
import { forkReleases, readPstackRelease } from "./pstackRelease";
import { createInstalledUpdateChecker } from "./updateChecker";

function release(n: number, mac = false) {
  const tag = "pstack-v0.1.30-pstack." + n;
  const name = mac
    ? "Infinitary-pstack-mac-universal.dmg"
    : "Infinitary-pstack-windows-x64-setup.exe";
  return {
    draft: false,
    tag_name: tag,
    assets: [
      {
        name,
        browser_download_url: forkReleases + "/download/" + tag + "/" + name,
        state: "uploaded",
        digest: "sha256:" + "a".repeat(64),
      },
    ],
  };
}
it("uses the highest numbered complete fork package and rejects foreign URLs", async () => {
  const wrong = release(12);
  const broken = release(13);
  for (const asset of wrong.assets)
    asset.browser_download_url = "https://example.org/elsewhere.exe";
  for (const asset of broken.assets) asset.digest = "";
  const feed = async () =>
    Response.json([
      release(10),
      release(9),
      wrong,
      broken,
      { ...release(14), draft: true },
      release(15, true),
    ]);
  expect((await readPstackRelease(feed, true))?.version).toBe("0.1.30-pstack.10");
  expect((await readPstackRelease(feed, false))?.version).toBe("0.1.30-pstack.15");
});
it.each(["win32", "darwin"] as const)(
  "keeps packaged %s updates on this fork",
  async (platform) => {
    const openExternal = vi.fn();
    const fetchImpl = vi.fn(async () => Response.json([release(2, platform === "darwin")]));
    const checker = createInstalledUpdateChecker({
      app: {
        version: "0.1.30-pstack.1",
        platform,
        userDataDir: scratchDir("poteto-update-"),
        packaged: true,
      },
      fetchImpl,
      openExternal,
      endForInstaller: () => {},
    });
    const status = await checker.checkNow();
    expect(status.updateAvailable).toBe(true);
    expect(status.upgradeCommand).toBe("");
    expect(Boolean(status.install)).toBe(platform === "win32");
    expect(fetchImpl).toHaveBeenCalledWith(
      "https://api.github.com/repos/DudeUnoob/infinitary-apps/releases?per_page=100",
      expect.anything(),
    );
    await checker.openReleasePage();
    expect(openExternal).toHaveBeenCalledWith(forkReleases + "/tag/pstack-v0.1.30-pstack.2");
  },
);
