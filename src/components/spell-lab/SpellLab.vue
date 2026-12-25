<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef } from 'vue'
import { useEventListener, useFullscreen, usePreferredReducedMotion, useTitle } from '@vueuse/core'
import { Keyboard, Maximize, Minimize, Volume2, VolumeX } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import {
    Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'
import SpellControls from './SpellControls.vue'
import SpellScene from './SpellScene.vue'
import { heroes } from './heroes'
import type { Performance, Spell } from './spells'

function selectedHero() {
    return location.hash === '#ursa' ? heroes.ursa : heroes.slark
}

const hero = shallowRef(selectedHero())
useTitle(computed(() => hero.value.name + ' — Spell Lab'))
const section = ref('spells')
const scene = ref<InstanceType<typeof SpellScene>>()
const ready = ref(false)
const sound = ref(false)
const help = ref(false)
const playing = shallowRef<Performance | null>(null)
const active = shallowRef<Spell>(hero.value.spells[0])
const reduced = usePreferredReducedMotion()
const { isFullscreen, isSupported, toggle } = useFullscreen()
const voices = new Map<string, HTMLAudioElement>()
const impactTimers: number[] = []
let hoverTimer: number | undefined
let queued: Performance | null = null

function silence() {
    for (const timer of impactTimers) window.clearTimeout(timer)
    impactTimers.length = 0
    voices.forEach(audio => audio.pause())
}

function playSound(file: string) {
    if (!sound.value || !file) return
    const voice = voices.get(file) ?? new Audio(`/sounds/${file}.wav`)
    voices.set(file, voice)
    voice.volume = 0.44
    voice.currentTime = 0
    voice.play().catch(error => {
        if (error.name !== 'AbortError') {
            console.warn('Не удалось воспроизвести звук', error)
            sound.value = false
        }
    })
}

function cast(spell: Performance, preview = false) {
    window.clearTimeout(hoverTimer)
    if (spell.key !== 'T') active.value = spell
    if (preview && reduced.value === 'reduce') return
    if (!ready.value) {
        queued = spell
        return
    }
    silence()
    scene.value?.cast(spell)
    playing.value = spell
    if (sound.value) {
        playSound(spell.sound)
        if (spell.key !== 'T' && spell.impact) {
            const impacts = 'hits' in spell ? spell.hits.filter(hit => hit >= spell.delay) : [spell.delay]
            for (const time of impacts) {
                impactTimers.push(window.setTimeout(() => playSound(spell.impact), time * 1000))
            }
        }
    }
}

function preview(spell: Spell | null) {
    window.clearTimeout(hoverTimer)
    if (spell) hoverTimer = window.setTimeout(() => cast(spell, true), 85)
}

function toggleSound() {
    sound.value = !sound.value
    if (sound.value) playSound((playing.value ?? active.value).sound)
    else silence()
}

function updateReady(value: boolean) {
    ready.value = value
    if (!value) {
        silence()
        playing.value = null
    } else if (queued) {
        cast(queued)
        queued = null
    }
}

function stop() {
    preview(null)
    silence()
    queued = null
    playing.value = null
    scene.value?.cast(null)
}

useEventListener(window, 'hashchange', () => {
    const next = selectedHero()
    if (next === hero.value) return
    stop()
    ready.value = false
    hero.value = next
    active.value = next.spells[0]
})

useEventListener(window, 'keydown', event => {
    if (help.value || event.altKey || event.metaKey || event.ctrlKey || event.repeat) return
    if (event.code === 'Escape') scene.value?.reset()
    if (event.code === 'KeyT') cast(hero.value.taunt)
    if (section.value !== 'spells') return
    const spell = hero.value.spells.find(item => event.code === 'Key' + item.key)
    if (spell) cast(spell)
    if (event.code === 'Space' && !(event.target instanceof HTMLButtonElement)) {
        event.preventDefault()
        cast(active.value)
    }
})
useEventListener(document, 'visibilitychange', () => {
    if (document.hidden) silence()
})
onBeforeUnmount(() => {
    window.clearTimeout(hoverTimer)
    silence()
})
</script>

<template>
    <section class="lab" :data-hero="hero.id" :aria-label="hero.name">
        <header class="lab-top">
            <div class="brand"><img src="/sigil.svg" alt="" width="38" height="38" /><span>Spell Lab</span></div>
            <nav class="roster" aria-label="Выбор героя">
                <a v-for="item in heroes" :key="item.id" :href="'#' + item.id"
                    :aria-current="item === hero ? 'page' : undefined">
                    <img :src="item.portrait" alt="" draggable="false" />{{ item.name }}
                </a>
            </nav>
            <div class="tools">
                <Button variant="ghost" class="tool sound" type="button" aria-label="Звук"
                    :aria-pressed="sound" :title="sound ? 'Выключить звук' : 'Включить звук'" @click="toggleSound">
                    <component :is="sound ? Volume2 : VolumeX" />
                    <span>Звук {{ sound ? 'вкл.' : 'выкл.' }}</span>
                </Button>
                <span class="tool-separator"></span>
                <Dialog v-model:open="help">
                    <DialogTrigger as-child>
                        <Button variant="ghost" class="tool" aria-label="Управление" title="Управление">
                            <Keyboard />
                        </Button>
                    </DialogTrigger>
                    <DialogContent class="lab-help" :data-hero="hero.id">
                        <DialogHeader>
                            <DialogTitle>Управление</DialogTitle>
                            <DialogDescription>Наведите на умение или нажмите на его иконку, чтобы увидеть анимацию.</DialogDescription>
                        </DialogHeader>
                        <dl>
                            <div v-for="spell in hero.spells" :key="spell.key">
                                <dt>{{ spell.name }}</dt><dd><kbd>{{ spell.key }}</kbd></dd>
                            </div>
                            <div><dt>{{ hero.taunt.name }}</dt><dd><kbd>T</kbd></dd></div>
                            <div><dt>Повторить умение</dt><dd><kbd>Пробел</kbd></dd></div>
                            <div><dt>Повернуть героя</dt><dd>Потяните за модель</dd></div>
                            <div><dt>Вернуть ракурс</dt><dd><kbd>Esc</kbd></dd></div>
                        </dl>
                        <p>Параметры указаны по уровням без талантов. Горячие клавиши умений работают во вкладке «Способности».</p>
                    </DialogContent>
                </Dialog>
                <Button v-if="isSupported" variant="ghost" class="tool" :aria-pressed="isFullscreen"
                    :aria-label="isFullscreen ? 'Свернуть' : 'На весь экран'" title="Полноэкранный режим" @click="toggle()">
                    <component :is="isFullscreen ? Minimize : Maximize" />
                </Button>
            </div>
        </header>
        <SpellScene :key="hero.id" ref="scene" :hero="hero" :taunting="playing?.key === 'T'"
            :reduced="reduced === 'reduce'" @ready="updateReady" @finish="playing = null" @taunt="cast(hero.taunt)" />
        <SpellControls :hero="hero" :section="section" :active="active" :playing="playing === active"
            :ready="ready" @cast="cast" @preview="preview" @section="stop(); section = $event" />
    </section>
</template>
