// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this file,
// You can obtain one at https://mozilla.org/MPL/2.0/.

// Combines uBlock Origin's and Brave's scripts into dist/resources.json, the
// format Brave's ad blocker reads. Follows generateResources() in
// https://github.com/brave/brave-core-crx-packager/blob/master/lib/adBlockRustUtils.js

import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { extname } from 'node:path'

import { builtinScriptlets } from './third_party/uBlock/src/js/resources/scriptlets.js'
import redirects from './third_party/uBlock/src/js/redirect-resources.js'

const root = new URL('.', import.meta.url)

const mimeTypes = {
  '.css': 'text/css',
  '.gif': 'image/gif',
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.mp3': 'audio/mp3',
  '.mp4': 'video/mp4',
  '.png': 'image/png',
  '.txt': 'text/plain',
  '.xml': 'text/xml',
}
const textTypes = new Set(['.html', '.js', '.txt'])

async function buildRedirect([name, { alias = [] }]) {
  const extension = extname(name)
  let content = await readFile(
    new URL(`third_party/uBlock/src/web_accessible_resources/${name}`, root),
  )
  if (textTypes.has(extension)) {
    content = Buffer.from(content.toString().replaceAll('\r', ''))
  }
  return {
    name,
    aliases: [alias].flat(),
    kind: { mime: mimeTypes[extension] ?? 'application/octet-stream' },
    content: content.toString('base64'),
  }
}

function buildScriptlet({ name, aliases = [], fn, dependencies = [] }) {
  return {
    name,
    aliases,
    kind: { mime: 'application/javascript' },
    content: Buffer.from(fn.toString()).toString('base64'),
    dependencies,
  }
}

// The ad blocker supports neither parameters nor google-ima-dai.js.
const usableRedirects = [...redirects].filter(
  ([name, { params }]) => !params && name !== 'google-ima-dai.js',
)

const resources = [
  ...(await Promise.all(usableRedirects.map(buildRedirect))),
  ...JSON.parse(
    await readFile(
      new URL('third_party/adblock-resources/dist/resources.json', root),
    ),
  ),
  ...builtinScriptlets.map(buildScriptlet),
]

const names = new Set(resources.map(({ name }) => name))
for (const { name, dependencies = [] } of resources) {
  for (const dependency of dependencies) {
    if (!names.has(dependency)) {
      throw new Error(`${name} needs ${dependency}, which does not exist`)
    }
  }
}

await mkdir(new URL('dist', root), { recursive: true })
await writeFile(new URL('dist/resources.json', root), JSON.stringify(resources))
console.log(`Wrote ${resources.length} resources to dist/resources.json`)
