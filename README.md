# metor-adblock-resources

Scripts and replacement files that the ad blocker in the Metor browser needs for
filter rules such as `example.com##+js(...)` or `$redirect=...`. Metor downloads
`dist/resources.json` when it first starts. The file is not part of the browser.

## Sources

| Source                                                                  | License | Content                              |
| ----------------------------------------------------------------------- | ------- | ------------------------------------ |
| [brave/uBlock](https://github.com/brave/uBlock) (fork of uBlock Origin) | GPL-3.0 | scriptlets, replacement files        |
| [brave/adblock-resources](https://github.com/brave/adblock-resources/)  | MPL-2.0 | scripts for Brave's own filter lists |

`third_party/` pins the exact versions `dist/resources.json` was built from. The
scripts are unmodified, `build.mjs` only packs them into one file.

## Update

Requires Node.js 24 or newer.

```bash
git clone --recurse-submodules https://github.com/metor-browser/metor-adblock-resources.git
cd metor-adblock-resources
git submodule update --remote
node build.mjs
```

Commit and push the result. Metor only accepts the version it knows, so also
change the commit and checksum in `metor/shields/` of `metor-core`:

```bash
git rev-parse HEAD
shasum -a 256 dist/resources.json
```

## License

`dist/resources.json` as a whole is distributed under the
[GPL-3.0](LICENSE), because it contains code from uBlock Origin. `build.mjs` is
available under the MPL-2.0.
