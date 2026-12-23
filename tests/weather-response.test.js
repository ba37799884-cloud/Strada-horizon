import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'

test('grass sway scales with the active weather wind strength',async()=>{
  const source=await readFile(new URL('../src/meadow.js',import.meta.url),'utf8')
  assert.match(source,/uniform float clock,grassRange,wind;/)
  assert.match(source,/windStrength=\.45\+wind\*1\.25/)
  assert.match(source,/wind\*\.035/)
})

test('grass responds to wetness and accumulates snow on exposed upper blades',async()=>{
  const source=await readFile(new URL('../src/meadow.js',import.meta.url),'utf8')
  assert.match(source,/uniform float damp,snow;/)
  assert.match(source,/snow\*smoothstep\(\.56,\.96,ao\)/)
  assert.match(source,/c\+=keyLight\*sheen\*wet/)
})

test('tree branch sway responds more strongly to high-wind weather',async()=>{
  const source=await readFile(new URL('../src/vegetation.js',import.meta.url),'utf8')
  assert.match(source,/\.32\+wind\*1\.85/)
})
