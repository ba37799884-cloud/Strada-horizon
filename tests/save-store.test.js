import test from 'node:test'
import assert from 'node:assert/strict'
import {readSettings,writeSettings} from '../src/save-store.js'

function storage(seed={}){
  const data=new Map(Object.entries(seed))
  return {
    getItem:key=>data.has(key)?data.get(key):null,
    setItem:(key,value)=>data.set(key,String(value)),
    data
  }
}

test('settings load from the backup when the primary snapshot is damaged',()=>{
  const saved={quality:4,weather:6,paints:['#123456']}
  const db=storage({'prefs':'{truncated','backup':JSON.stringify(saved)})
  assert.deepEqual(readSettings(db,'prefs','backup'),saved)
})

test('settings save rotates the last valid primary into the backup',()=>{
  const old={quality:2,weather:1},next={quality:5,weather:8}
  const db=storage({'prefs':JSON.stringify(old)})
  assert.equal(writeSettings(db,'prefs','backup',next),true)
  assert.deepEqual(JSON.parse(db.getItem('backup')),old)
  assert.deepEqual(JSON.parse(db.getItem('prefs')),next)
})

test('invalid JSON values and arrays are not accepted as settings objects',()=>{
  const db=storage({'prefs':'[]','backup':'null'})
  assert.equal(readSettings(db,'prefs','backup'),null)
  assert.equal(writeSettings(db,'prefs','backup',[]),false)
})

test('a failed primary write leaves the previous backup intact',()=>{
  const old={quality:3}
  const db=storage({'prefs':JSON.stringify(old),'backup':'{"quality":1}'})
  const failing={...db,setItem:(key,value)=>{
    if(key==='prefs')throw new Error('quota')
    db.setItem(key,value)
  }}
  assert.equal(writeSettings(failing,'prefs','backup',{quality:5}),false)
  assert.deepEqual(JSON.parse(db.getItem('backup')),old)
})
