import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'

const shader=readFileSync(new URL('../src/surface.js',import.meta.url),'utf8')

test('Road surface uses lightweight world-coordinate decals for wear and repairs',()=>{
  for(const feature of ['roadDecalHash','roadDecalSegment','crackCell','patchCell','holeCell','tireTrack','markingFade']){
    assert(shader.includes(feature),`missing road decal feature: ${feature}`)
  }
  assert.match(shader,/rough=sat\(rough\+repair\*\.075\+crack\*\.11\+pothole\*\.2/)
  assert.match(shader,/bump\+=vec2\(0\.,-pothole\*\.18-crack\*\.035\)/)
})

test('Road decals stay in the shared pavement shader without spawning decal meshes',()=>{
  const start=shader.indexOf('const roadFrag=')
  const end=shader.indexOf('const groundFrag=')
  assert(start>=0&&end>start)
  const road=shader.slice(start,end)
  assert(road.includes('repair*.76'))
  assert(road.includes('pothole*.91'))
  assert(road.includes('tireTrack*.105'))
  assert(!road.includes('new T.Mesh'))
})
