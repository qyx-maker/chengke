// Keep Vite's regular build, plus one self-contained file for classmates.
import { readFileSync, writeFileSync } from 'node:fs'
const read = (path) => readFileSync(path, 'utf8')
const html = read('dist/index.html')
  .replace(
    /<script [^>]*src="(.+?)"><\/script>/,
    (_, path) =>
      '<script type="module">' + read('dist/' + path).replaceAll('</script', '<\\/script') + '</script>',
  )
  .replace(/<link [^>]*href="(.+?\.css)">/, (_, path) => '<style>' + read('dist/' + path) + '</style>')
if (html.includes('./assets/')) throw Error('Unexpected external asset')
writeFileSync('dist/CK.html', html + '\n<!--\n' + read('node_modules/three/LICENSE') + '\n-->')
