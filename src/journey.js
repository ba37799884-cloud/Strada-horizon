import {LENGTH} from './route.js'

const key='strada-passo-sera-road-bookmark'
const backupKey=key+'-backup'
const valid=d=>Number.isInteger(d)&&d>=100&&d<LENGTH-40
const validCar=id=>Number.isInteger(id)&&id>=0&&id<3

function decode(raw){
  if(raw==null)return null
  try{
    const value=JSON.parse(raw)
    if(valid(value))return {d:value,carId:0}
    if(value&&typeof value==='object'&&!Array.isArray(value)&&value.version===1&&
      valid(value.d)&&validCar(value.carId))return {d:value.d,carId:value.carId}
  }catch{
    const d=Number(raw)
    if(valid(d))return {d,carId:0}
  }
  return null
}

// A free-drive bookmark is a safe road position and selected vehicle, never
// a timed run or a serialized physics state. Continue starts parked with
// fresh traffic and a repaired car. The previous valid checkpoint is retained
// as a fallback if a later browser write is interrupted or the primary is
// damaged. Legacy numeric bookmarks remain readable.
export class Journey{
  constructor(offline=false){
    this.staging=offline
    this.saved=0
    this.savedCar=0
    this.last=0
    this.available=false
    if(offline)return
    try{
      const primary=decode(localStorage.getItem(key))
      const record=primary||decode(localStorage.getItem(backupKey))
      if(record){
        this.saved=record.d
        this.savedCar=record.carId
        this.available=true
      }
      this.last=this.saved
    }catch{}
  }
  begin(s){
    this.origin=s.d
    this.last=s.d
    this.available=!!this.saved
  }
  checkpoint(s,closing=false){
    if(this.staging||s.pair||s.racing||s.competing||!s.started||s.wrecked||s.finished)return
    const d=Math.floor(s.d)
    if(!valid(d)||s.d-(this.origin??s.entry)<80)return
    if(!closing&&Math.abs(d-this.last)<180)return
    if(s.vel<0||s.bodyWear>.68||Math.abs(s.yaw)>.43||s.hitTimer>0)return
    if(d===this.saved&&s.carId===this.savedCar)return
    this.last=d
    const record=JSON.stringify({version:1,d,carId:validCar(s.carId)?s.carId:this.savedCar})
    try{
      const current=localStorage.getItem(key)
      if(decode(current))localStorage.setItem(backupKey,current)
      else if(this.saved&&decode(localStorage.getItem(backupKey))==null){
        localStorage.setItem(backupKey,JSON.stringify({version:1,d:this.saved,carId:this.savedCar}))
      }
      localStorage.setItem(key,record)
      this.saved=d
      this.savedCar=validCar(s.carId)?s.carId:this.savedCar
      this.available=false
    }catch{}
  }
  option(s){
    return this.available&&!s.racing&&!s.competing&&!s.finished&&Math.abs(s.d-this.saved)>55?this.saved:0
  }
  finish(s){
    if(s.pair||s.racing||s.competing||this.staging||!s.started||!s.finished||!this.saved)return
    // A quick jump to the last sector must not erase a separate long drive.
    if(this.available&&s.entry>this.saved+55)return
    try{localStorage.removeItem(key);localStorage.removeItem(backupKey)}catch{}
    this.saved=0;this.savedCar=0;this.available=false;this.last=0
  }
}
