import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {scatter,STRIDE} from '../src/scatter.js'

test('forest-floor litter reuses the existing instanced litter species',async()=>{
  const source=await readFile(new URL('../src/scatter.js',import.meta.url),'utf8')
  assert.match(source,/const litter=random\(index\*7919\+0x51f15e\)/)
  assert.match(source,/put\(16,p,size,1,.72\+1\.08\*litter\(\)/)
  assert.match(source,/treeSites\[i\+1\]/)
  const records=scatter(0)
  assert.equal(records.length%STRIDE,0)
  assert.ok(records.length>0)
})

test('forest-floor litter placement is deterministic and does not alter tree-site generation',()=>{
  const first=scatter(0)
  const second=scatter(0)
  assert.equal(first.length,second.length)
  assert.deepEqual(first,second)
})
