import {Press} from './marks.js'
import {honolulu} from './honolulu.js'
import {population} from './departures.js'
import {families} from './lineage.js'
import {networks} from './friendships.js'
import {elections} from './ballot.js'
import {vacancy} from './elevation.js'
import {information} from './explanation.js'
import {foodaid} from './sea-chart.js'
import {aidcosts} from './cargo.js'

export const studies={honolulu,population,families,networks,elections,vacancy,information,foodaid,aidcosts}

export function print(canvas,key,trim,dpr) {
  const c=canvas.getContext('2d')
  c.setTransform(trim.s*dpr,0,0,trim.s*dpr,trim.x*dpr,trim.y*dpr)
  const d=new Press(c,trim)
  studies[key].base(d)
  if(key==='honolulu'||key==='population')d.fibers(122)
}
