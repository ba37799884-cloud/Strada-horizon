import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {impostorViewIndex} from '../src/nature-lod.js'

test('four-view impostors select the nearest compass capture',()=>{
  const directions=[[0,0],[1,Math.PI/2],[2,Math.PI],[3,-Math.PI/2]]
  for(const [expected,angle] of directions){
    assert.equal(impostorViewIndex(0,Math.sin(angle),Math.cos(angle)),expected)
  }
})

test('impostor view selection follows tree rotation and wraps at north',()=>{
  const yaw=.73
  for(let view=0;view<4;view++){
    const angle=yaw+view*Math.PI/2
    assert.equal(impostorViewIndex(yaw,Math.sin(angle),Math.cos(angle)),view)
  }
  const angle=yaw+Math.PI*2-.001
  assert.equal(impostorViewIndex(yaw,Math.sin(angle),Math.cos(angle)),0)
})

test('vegetation shader selects a camera-facing atlas tile but preserves depth captures',async()=>{
  const source=await readFile(new URL('../src/vegetation.js',import.meta.url),'utf8')
  assert.match(source,/atan\(cameraPosition\.x-q\.x,cameraPosition\.z-q\.z\)/)
  assert.match(source,/viewIndex=mod\(floor\(\(viewYaw-treeYaw\)\*\.63661977\+\.5\)\+32\.,4\.\)/)
  assert.match(source,/#ifndef DEPTH[\s\S]*viewIndex[\s\S]*#endif/)
  assert.match(source,/vec2 grid=vec2\(viewIndex,4\.-species\)/)
})
