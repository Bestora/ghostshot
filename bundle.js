import { readdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { rolldown } from 'rolldown'
const dir = process.argv[2] + '/'
const read = (p) => readFileSync(p, 'utf8')
const metadata = read(dir + 'manifest.json')
const entry = JSON.parse(metadata)['src/main.js']
const build = await rolldown({ input: dir + entry.file })
const {
  output: [{ code }],
} = await build.generate({ format: 'iife', name: 'Ghostshot', minify: true })
await build.close()
// Vite writes font URLs relative to the CSS file. The first page and the
// portable build inline those fonts, while hot updates load the original CSS.
const stylesheet = dir + entry.css[0]
const css = read(stylesheet).replace(
  /url\(\.\/([\w.-]+\.woff2)\)/g,
  (_, file) =>
    'url(data:font/woff2;base64,' +
    readFileSync(join(dirname(stylesheet), file)).toString('base64') +
    ')',
)
const credits = ['three', 'mqtt', 'fflate', '@fontsource/press-start-2p', '@fontsource/space-grotesk']
  .map((lib) => lib + '\n' + read('node_modules/' + lib + (lib === 'mqtt' ? '/LICENSE.md' : '/LICENSE')))
  .join('\n\n')
const html = read('index.html')
  .replace('</body>', () => '<script type="text/plain" id="licenses">' + credits + '</script>\n</body>')
  .replace('<!-- styles -->', () => '<style id="initialStyle">' + css + '</style>')
  .replace(
    '<!-- bundle -->',
    () =>
      '<script type="module">\n' +
      code.replace(/<\/script/gi, '<\\/script') +
      '\nconst initialRelease=' +
      JSON.stringify(entry) +
      '\n' +
      read('boot.js') +
      '\n</script>',
  )
// Publish only complete builds. Keep existing hashed files available for active tabs.
for (const [file, data] of [
  ['index.html', html],
  ['release.json', metadata],
]) {
  writeFileSync(dir + file + '.tmp', data)
  renameSync(dir + file + '.tmp', dir + file)
}

// A portable copy uses the same code and controls but never contacts the preview.
if (dir === 'dist/') {
  const paths = [
    'ghostshot.mp3',
    ...readdirSync(dir + 'themes')
      .filter((f) => f.endsWith('.mp3'))
      .map((f) => 'themes/' + f),
    ...['click', 'echo', 'hit', 'join', 'jump', 'shot', 'win'].map((k) => 'sfx/' + k + '.mp3'),
  ]
  const sound = Object.fromEntries(
    paths.map((f) => [f, 'data:audio/mpeg;base64,' + readFileSync(dir + f).toString('base64')]),
  )
  const offline = html
    .replace(
      './ghost.svg',
      'data:image/svg+xml;base64,' + readFileSync(dir + 'ghost.svg').toString('base64'),
    )
    .replace(
      '<script type="module">',
      () => '<script type="module">\nwindow.offlineAudio=' + JSON.stringify(sound) + '\n',
    )
  writeFileSync('Ghostshot.html', offline)
}
