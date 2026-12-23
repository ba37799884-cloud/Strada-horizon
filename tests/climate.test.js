import test from 'node:test'
import assert from 'node:assert/strict'
import {climate,weatherNames} from '../src/climate.js'
import {LightRig} from '../src/light.js'

test('the weather menu retains dynamic weather and exposes all ten requested conditions',()=>{
  assert.deepEqual(weatherNames,['Dynamic','Sunny','Cloudy','Overcast','Light rain','Heavy rain','Thunderstorm','Fog','Snow','Morning mist','Windy'])
})
test('weather presets produce bounded physical and atmospheric controls',()=>{
  for(let mode=0;mode<weatherNames.length;mode++){
    const out=climate({},mode,12000)
    for(const key of ['rain','wetness','cover','fog','wind','snow','storm']){
      assert.ok(Number.isFinite(out[key]),key+' mode '+mode)
      assert.ok(out[key]>=0&&out[key]<=1,key+' mode '+mode)
    }
  }
  assert.equal(climate({},1,0).rain,0)
  assert.equal(climate({},1,0).wetness,0)
  assert.equal(climate({},6,0).storm,1)
  assert.equal(climate({},7,0).fog,1)
  assert.equal(climate({},8,0).snow,1)
  assert.equal(climate({},10,0).wind,1)
})
test('the light rig forwards fog, wind, snow and storm into shared shader uniforms',()=>{
  const rig=new LightRig({})
  rig.weather=8
  rig.update(12000,10)
  assert.equal(rig.u.snow.value,1)
  assert.equal(rig.u.wind.value,.32)
  rig.weather=7
  rig.update(12000,20)
  assert.equal(rig.u.weatherFog.value,1)
})
