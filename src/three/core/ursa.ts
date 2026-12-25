import { MathUtils, type AnimationAction, type AnimationClip } from 'three'
import type { Performance } from '@/components/spell-lab/spells'

const { smoothstep } = MathUtils
const flurryStart = 1.12
const interval = .34
const earthshockFps = 27

// The hips turn forward 219° between frames 5 and 6. With only those two keys
// the mixer chooses the shorter 141° return path. Split the forward arc in two.
export function prepareEarthshock(clip: AnimationClip) {
    const track = clip.tracks.find(track => track.name === 'Root_0.quaternion')
    if (!track) return
    const { times, values } = track
    const next = times.findIndex(t => t * earthshockFps > 5.01)
    if (next < 1 || Math.abs(times[next]! * earthshockFps - 6) > .01) return

    const offset = next * 4
    const a = values.subarray(offset - 4, offset)
    const b = values.subarray(offset, offset + 4)
    const dot = a.reduce((sum, v, i) => sum + v * b[i]!, 0)
    // Opposite signs on the quaternion sphere select the longer rotation.
    const midpoint = a.map((v, i) => v - Math.sign(dot) * b[i]!)
    const length = Math.hypot(...midpoint)
    if (length < 1e-6) return
    track.times = new Float32Array([...times.subarray(0, next), 5.5 / earthshockFps, ...times.subarray(next)])
    track.values = new Float32Array([
        ...values.subarray(0, offset), ...midpoint.map(v => v / length), ...values.subarray(offset),
    ])
}

export function ursaClip(spell: Performance, t: number) {
    if (spell.key === 'W' && t >= flurryStart) {
        const index = Math.min(5, Math.floor((t - flurryStart) / interval))
        return 'overpower_attack' + (index + 1)
    }
    if (spell.key === 'E' && t >= .82) return 'attack3'
    return spell.clip
}

export function sampleUrsa(spell: Performance, t: number, action: AnimationAction) {
    const key = spell.key
    let local = t, end = .9, lift = 0, distance = 0
    let travel = 0, rise = 0, orbit = 0
    let fade = .2
    let blend = .095
    if (key === 'T') {
        const jump = smoothstep(t, 0, .32) * (1 - smoothstep(t, .51, 1.07))
        const ride = smoothstep(t, 0, .32) * (1 - smoothstep(t, 3.17, 3.68))
        end = 3.36
        lift = .47 * ride + .72 * jump
        distance = 2.45 * ride + 3.7 * jump
    } else if (key === 'Q') {
        // The 27 fps clip starts mid-roll. Enter at the tuck (frame 2),
        // open up on frame 6 and put both paws on the ground on frame 8.
        const hit = spell.delay
        const launch = .18
        const open = hit - .23
        const flight = MathUtils.clamp((t - launch) / (hit - launch), 0, 1)
        const roll = MathUtils.clamp((t - launch) / (open - launch), 0, 1)
        const recovery = smoothstep(t, hit + .22, hit + .86)
        const takeoff = smoothstep(t, 0, launch)
        const frame = t < open ? 2 + Math.min(5 * roll, 3 + (roll - .6) * 2.5)
            : t < hit ? 6 + (t - open) * 2 / (hit - open)
            : 8 + (t - hit) * 9.5
        local = frame / earthshockFps
        end = 15 / earthshockFps
        fade = .085
        blend = launch
        // In the client the movement controller supplies the arc, separate from the rig.
        rise = 1.32 * 4 * flight * (1 - flight)
        travel = -.48 * takeoff + 1.03 * flight - .55 * recovery
        orbit = -.54 * smoothstep(t, 0, .44) * (1 - smoothstep(t, open - .18, hit + .09))
        const wide = smoothstep(t, 0, .35) * (1 - smoothstep(t, hit + .14, hit + .83))
        lift = .64 * rise - .19 * smoothstep(t, open, hit) * (1 - recovery)
        distance = 3.08 * wide + .52 * rise
    } else if (key === 'R') {
        local = t * .66
        end = 1.45
        fade = .32
        distance = 1.1 * smoothstep(t, 0, .6) * (1 - smoothstep(t, 1.5, 2.55))
    } else {
        const fast = key === 'W'
        if (fast && t < flurryStart) {
            local = t * 1.39
            end = 1.55
        } else if (fast) {
            const elapsed = t - flurryStart
            local = (elapsed - Math.min(5, Math.floor(elapsed / interval)) * interval) * (.9 / interval)
            fade = .13
        } else if (key === 'E') {
            local = (t >= .82 ? t - .82 : t) * 1.1
        } else local = t * .69
        const focus = smoothstep(t, 0, .32) * (1 - smoothstep(t, spell.duration - .95, spell.duration - .23))
        distance = (fast ? 1.65 : 1.12) * focus
        lift = .13 * focus
    }
    action.time = Math.min(local, end - .001)
    action.weight = smoothstep(key === 'Q' ? t : local, 0, blend) * (1 - smoothstep(local, end - fade, end))
    if (key === 'R' || (key === 'W' && t < flurryStart)) action.weight *= .68
    return { lift, distance, travel, rise, orbit }
}
