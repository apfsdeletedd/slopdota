import { MathUtils } from 'three'

const { smoothstep } = MathUtils

export function createEnrage() {
    const strength = { value: 0 }
    // Apply the red shell after lighting so it also catches the blue fur and shadowed armour.
    const fragment = `
        float lightness = dot(outgoingLight, vec3(.299, .587, .114));
        vec3 crimson = vec3(.018, .0003, .0001)
            + lightness * vec3(2.35, .038, .015)
            + vec3(.65, .006, .001) * edge;
        crimson += .12 * outgoingLight * vec3(1., .48, .33);
        outgoingLight = mix(outgoingLight, crimson, enrage);
    `

    function update(t: number, duration: number) {
        const envelope = smoothstep(t, .04, .39) * (1 - smoothstep(t, duration - .62, duration))
        strength.value = envelope * (.94 + .055 * Math.cos((t - .5) * 9))
    }

    return { strength, fragment, update }
}
