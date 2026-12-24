import { readFileSync, writeFileSync } from "fs";

const targetVersion = process.env.npm_package_version;

// read minAppVersion from manifest.json and bump version to target version
let manifest = JSON.parse(readFileSync("manifest.json", "utf8"));
const { minAppVersion } = manifest;
manifest.version = targetVersion;
writeFileSync("manifest.json", JSON.stringify(manifest, null, "\t"));

// update versions.json with target version and minAppVersion from manifest.json
let versions = JSON.parse(readFileSync("versions.json", "utf8"));
versions[targetVersion] = minAppVersion;
writeFileSync("versions.json", JSON.stringify(versions, null, "\t"));

// update the version shown on the website: JSON-LD and the hero eyebrow
let page = readFileSync("website/index.html", "utf8");
for (const pattern of [
  /("softwareVersion": ")[^"]+/,
  /(community plugin · v)[\w.-]+/,
]) {
  // Stop the release rather than silently leave the site on an old version.
  if (!pattern.test(page)) {
    throw new Error(`website/index.html: nothing matches ${pattern}`);
  }
  page = page.replace(pattern, (_, prefix) => prefix + targetVersion);
}
writeFileSync("website/index.html", page);
