import {smooth,tunnelShade} from './route.js'

// Dynamic preserves STRADA's authored route weather. The ten selectable
// presets below are deterministic and share one output contract.
export const weatherNames=['Dynamic','Sunny','Cloudy','Overcast','Light rain','Heavy rain','Thunderstorm','Fog','Snow','Morning mist','Windy']
const front=(x,a,b,c,d)=>smooth(a,b,x)*(1-smooth(c,d,x))

const presets=[
  null,
  {rain:0,cover:0,wetness:0,fog:0,wind:.08,snow:0},
  {rain:0,cover:.48,wetness:.08,fog:.04,wind:.16,snow:0},
  {rain:0,cover:.91,wetness:.16,fog:.12,wind:.12,snow:0},
  {rain:.28,cover:.78,wetness:.56,fog:.13,wind:.24,snow:0},
  {rain:.82,cover:1,wetness:1,fog:.24,wind:.43,snow:0},
  {rain:1,cover:1,wetness:1,fog:.3,wind:.9,snow:0,storm:1},
  {rain:0,cover:.22,wetness:.18,fog:1,wind:.08,snow:0},
  {rain:0,cover:.88,wetness:.58,fog:.18,wind:.32,snow:1},
  {rain:0,cover:.39,wetness:.31,fog:.72,wind:.06,snow:0},
  {rain:0,cover:.18,wetness:.07,fog:.04,wind:1,snow:0}
]

export function climate(out,mode,d){
  let rain=0,cover=0,damp=1,fog=0,wind=.12,snow=0,storm=0
  if(mode===0){
    // Cool air gathers beneath the canopy and again on the upper climb.
    // Mist arrives before the first drops. Pavement takes longer to dry.
    rain=.867*front(d,4440,4690,4970,5310)
       +.56*front(d,5760,6010,6510,6900)
       +front(d,12370,12910,13725,14310)
       +.39*front(d,18510,18780,19150,19660)
    cover=.912*front(d,4110,4700,5150,5790)
         +.665*front(d,5530,5950,6570,7380)
         +.966*front(d,11580,12870,13750,14920)
         +.475*front(d,18020,18610,19130,19890)
    damp=1-.725*front(d,7800,9250,11450,12520)-.822*front(d,14370,16600,17900,18670)
    fog=.12*front(d,3950,4500,5400,6100)+.19*front(d,11600,12600,13900,15000)
    wind=.16+.24*cover
  }else{
    const p=presets[mode]||presets[1]
    ;({rain,cover,wetness:damp,fog,wind,snow,storm=0}=p)
  }
  const sheltered=1-tunnelShade(d)
  out.wetness=Math.max(0,Math.min(1,damp))
  out.rain=Math.max(0,Math.min(1,rain))*sheltered
  out.cover=Math.max(0,Math.min(1,cover))
  out.fog=Math.max(0,Math.min(1,fog))
  out.wind=Math.max(0,Math.min(1,wind))
  out.snow=Math.max(0,Math.min(1,snow))*sheltered
  out.storm=Math.max(0,Math.min(1,storm))
  return out
}
