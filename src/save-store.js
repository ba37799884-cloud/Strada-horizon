// Small, validated local settings snapshots. Keep one previous known-good
// value so a truncated write or damaged browser storage does not reset a
// driver's saved setup on the next launch.
function validObject(value){
  return value!==null&&typeof value==='object'&&!Array.isArray(value)
}
export function readSettings(storage,primaryKey,backupKey){
  for(const key of [primaryKey,backupKey]){
    try{
      const raw=storage.getItem(key)
      if(!raw)continue
      const value=JSON.parse(raw)
      if(validObject(value))return value
    }catch{}
  }
  return null
}
export function writeSettings(storage,primaryKey,backupKey,value){
  if(!validObject(value))return false
  let serialized
  try{serialized=JSON.stringify(value)}catch{return false}
  try{
    const previous=storage.getItem(primaryKey)
    if(previous){
      try{
        if(validObject(JSON.parse(previous)))storage.setItem(backupKey,previous)
      }catch{}
    }
    storage.setItem(primaryKey,serialized)
    return true
  }catch{
    // If the primary write fails (for example, quota exhaustion), the last
    // backup remains available for the next launch.
    return false
  }
}
