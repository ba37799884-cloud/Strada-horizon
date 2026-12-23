import test from 'node:test'
import assert from 'node:assert/strict'
import {Journey} from '../src/journey.js'

const key='strada-passo-sera-road-bookmark'
const backup=key+'-backup'

function storage(seed={}){
  const values=new Map(Object.entries(seed))
  return {
    getItem(name){return values.has(name)?values.get(name):null},
    setItem(name,value){values.set(name,String(value))},
    removeItem(name){values.delete(name)},
    values
  }
}
function withStorage(store,fn){
  const previous=globalThis.localStorage
  globalThis.localStorage=store
  try{return fn(store)}finally{
    if(previous===undefined)delete globalThis.localStorage
    else globalThis.localStorage=previous
  }
}
const drive=(d,carId=0)=>({
  d,carId,started:true,vel:0,bodyWear:0,yaw:0,hitTimer:0,
  racing:false,competing:false,pair:null,wrecked:false,finished:false
})

test('legacy numeric bookmarks remain readable',()=>{
  withStorage(storage({[key]:'521'}),()=>{
    const journey=new Journey()
    assert.equal(journey.saved,521)
    assert.equal(journey.savedCar,0)
    assert.equal(journey.available,true)
  })
})

test('checkpoint stores the selected vehicle and rotates a valid backup',()=>{
  withStorage(storage(),store=>{
    const journey=new Journey()
    journey.begin({d:0})
    journey.checkpoint(drive(185,2))
    assert.deepEqual(JSON.parse(store.getItem(key)),{version:1,d:185,carId:2})
    journey.checkpoint(drive(366,1))
    assert.deepEqual(JSON.parse(store.getItem(key)),{version:1,d:366,carId:1})
    assert.deepEqual(JSON.parse(store.getItem(backup)),{version:1,d:185,carId:2})
    assert.equal(journey.saved,366)
    assert.equal(journey.savedCar,1)
  })
})

test('a damaged primary bookmark recovers the last valid vehicle and position',()=>{
  withStorage(storage({
    [key]:'{broken',
    [backup]:JSON.stringify({version:1,d:185,carId:2})
  }),()=>{
    const journey=new Journey()
    assert.equal(journey.saved,185)
    assert.equal(journey.savedCar,2)
    assert.equal(journey.option({d:0}),185)
  })
})

test('invalid bookmark records are ignored',()=>{
  withStorage(storage({
    [key]:JSON.stringify({version:9,d:185,carId:2}),
    [backup]:'not a bookmark'
  }),()=>{
    const journey=new Journey()
    assert.equal(journey.saved,0)
    assert.equal(journey.savedCar,0)
    assert.equal(journey.available,false)
  })
})

test('finishing a valid resumed drive clears both checkpoint copies',()=>{
  withStorage(storage({
    [key]:JSON.stringify({version:1,d:185,carId:2}),
    [backup]:JSON.stringify({version:1,d:100,carId:1})
  }),store=>{
    const journey=new Journey()
    journey.finish({pair:null,racing:false,competing:false,started:true,finished:true,entry:0})
    assert.equal(journey.saved,0)
    assert.equal(journey.savedCar,0)
    assert.equal(store.getItem(key),null)
    assert.equal(store.getItem(backup),null)
  })
})
