import { isNewerVersion } from "@shared/semver";

const repo = "DudeUnoob/infinitary-apps";
export const forkReleases = `https://github.com/${repo}/releases`;

// Only the fork's packaging workflow stamps this version suffix. Source runs
// and ordinary Infinitary releases retain their original update mechanism.
export const isPstackBuild = (version: string) => /^\d+\.\d+\.\d+-pstack\.[1-9]\d*$/.test(version);

export async function readPstackRelease(fetchImpl: typeof fetch, windows: boolean) {
  const response = await fetchImpl(`https://api.github.com/repos/${repo}/releases?per_page=100`, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "Infinitary-pstack" },
    signal: AbortSignal.timeout(20000),
    redirect: "error",
  });
  if (!response.ok) throw new Error("Cannot read pstack releases");
  const releases: unknown = await response.json();
  if (!Array.isArray(releases)) throw new Error("Invalid release list");
  const filename = windows
    ? "Infinitary-pstack-windows-x64-setup.exe"
    : "Infinitary-pstack-mac-universal.dmg";
  let latest: { version: string; url: string; download: { url: string; sha256: string } } | null =
    null;
  for (const release of releases) {
    if (
      release?.draft !== false ||
      typeof release.tag_name !== "string" ||
      !release.tag_name.startsWith("pstack-v") ||
      !Array.isArray(release.assets)
    )
      continue;
    const version = release.tag_name.slice("pstack-v".length);
    if (!isPstackBuild(version) || (latest && !isNewerVersion(version, latest.version))) continue;
    const url = `${forkReleases}/download/${release.tag_name}/${filename}`;
    for (const asset of release.assets) {
      if (
        asset?.name !== filename ||
        asset.state !== "uploaded" ||
        asset.browser_download_url !== url ||
        typeof asset.digest !== "string" ||
        !/^sha256:[a-f0-9]{64}$/.test(asset.digest)
      )
        continue;
      latest = {
        version,
        url: `${forkReleases}/tag/${release.tag_name}`,
        download: { url, sha256: asset.digest.slice(7) },
      };
    }
  }
  return latest;
}
