import { MathUtils, type AnimationAction } from 'three'
import type { Performance } from '@/components/spell-lab/spells'

const { smoothstep } = MathUtils

export function sampleSlark(spell: Performance, t: number, action: AnimationAction) {
    let lift = 0, distance = 0
    if (spell.key === 'T') {
        const local = t * .84
        const rise = smoothstep(local, .12, .66) * (1 - smoothstep(local, 1.05, 1.61))
        action.time = Math.min(local, 1.999)
        action.weight = smoothstep(t, 0, .1) * (1 - smoothstep(local, 1.78, 2))
        return { lift: 4.65 * rise, distance: 18.5 * rise, overhead: 0 }
    }
    const key = spell.key
    const duration = action.getClip().duration
    if (key === 'Q') {
        const age = t - spell.delay
        // Keep the idle stance during the warning, then play the short recoil at release.
        action.time = Math.min(Math.max(0, age) * 1.35, duration - .001)
        action.weight = .48 * smoothstep(age, -.13, .02) * (1 - smoothstep(age, .56, .93))
        const settle = 1 - smoothstep(t, spell.duration - .76, spell.duration)
        const view = smoothstep(t, 0, .64) * settle
        const burst = smoothstep(age, -.62, .08) * settle
        const recoil = smoothstep(age, -.36, .12) * (1 - smoothstep(age, .22, .61))
        return {
            lift: .22 * burst + .78 * recoil,
            distance: .88 * view + 2.45 * burst + 1.12 * recoil,
            overhead: 2.12 * view + 1.44 * burst,
        }
    }
    const speed = key === 'W' ? .62 : key === 'R' ? .72 : .91
    const local = t * speed
    const loop = key === 'R'
    const end = loop ? spell.duration - .38 : duration / speed
    action.time = loop ? local % duration : Math.min(local, duration - .001)
    const weight = smoothstep(t, 0, .13) * (1 - smoothstep(t, end - .27, end))
    action.weight = weight
    const focus = smoothstep(t, 0, key === 'W' ? .22 : .32) * (1 - smoothstep(t, end - .64, end + .16))
    if (key === 'W') {
        lift = .5 * focus
        distance = 3.4 * focus
    } else if (key === 'E' || key === 'D') {
        lift = (key === 'E' ? .95 : .53) * focus
        distance = (key === 'E' ? 5.7 : 3.95) * focus
    } else if (key === 'F') {
        distance = 3.35 * focus
    } else {
        lift = -.3 * weight
        distance = .65 * weight
    }
    return { lift, distance, overhead: 0 }
}
