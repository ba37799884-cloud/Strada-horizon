import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {LightRig,common} from '../src/light.js'

test('the light rig exposes a separate diffuse radiance probe and strength',()=>{
  const {u}=new LightRig({})
  assert.equal(u.giProbe.value,null)
  assert.equal(u.giStrength.value,.11)
  assert.deepEqual(u.giCenter.value.toArray(),[0,0,0])
})

test('indirect lighting samples a local hemisphere and fades outside the probe radius',()=>{
  assert.match(common,/uniform samplerCube giProbe;/)
  assert.match(common,/uniform float giStrength;/)
  assert.match(common,/uniform vec3 giCenter;/)
  assert.match(common,/1\.-smoothstep\(9\.,52\.,length\(p-giCenter\)\)/)
  assert.match(common,/textureCube\(giProbe,n\)/)
  assert.match(common,/textureCube\(giProbe,safeNorm\(n\+tangent\*\.72\)\)/)
  assert.match(common,/textureCube\(giProbe,safeNorm\(n-tangent\*\.72\)\)/)
  assert.match(common,/if\(passId<1\.5&&giStrength>\.001&&proximity>\.001\)/)
})

test('the renderer shares its existing dynamic environment cube with diffuse GI',async()=>{
  const source=await readFile(new URL('../src/renderer.js',import.meta.url),'utf8')
  assert.match(source,/this\.u\.probe\.value=this\.cubeTarget\.texture\s+this\.u\.giProbe\.value=this\.cubeTarget\.texture/)
  assert.match(source,/this\.u\.giStrength\.value=Math\.max\(\.035,Math\.min\(\.14,\.045\+scale\*\.095\)\)\*\(adaptive\?\.84:1\)/)
  assert.ok(source.includes('this.u.giCenter.value.copy(cube.position)'))
  const unbind=source.indexOf('const giProbe=this.u.giProbe.value')
  const clear=source.indexOf('this.u.giProbe.value=null',unbind)
  const restore=source.indexOf('this.u.giProbe.value=giProbe',unbind)
  assert.ok(unbind>=0&&clear>unbind&&restore>clear)
})
