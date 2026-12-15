import {harbor,harborMotion} from './harbor.js'
import {cycle,windowAt} from './marks.js'

// The harbor in the first design is also the resting entrance here.
// While the title is active, begin at the wharf, then follow the archival link.
export const honolulu={
  start:0,still:6.05,period:18,
  base:harbor,
  film(d){
    const water=harborMotion(d)
    return (p,t,state)=>{
      const at=cycle(state.selected,18)
      const fire=state.strength*windowAt(at,.6,1.8,6.6,2.25)
      const thread=state.strength*windowAt(at,3.85,2.36,16,1.9)
      water(p,t,{age:Math.max(0,at-.45),flame:fire,accent:thread})
    }
  }
}
