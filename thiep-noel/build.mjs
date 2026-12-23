import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
const read = name => readFileSync(name,'utf8')
const {outputFiles} = await build({entryPoints:['main.js'], bundle:true, minify:true,write:false})
writeFileSync('index.html', read('card.html').replace('<!-- bundle -->', () =>
  '<script>/*'+read('node_modules/three/LICENSE')+'*/\n'+outputFiles[0].text+'</script>'))
