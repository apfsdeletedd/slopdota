<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { MoveHorizontal, RotateCcw, ScanFace } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import type { createStage } from '@/three/core/stage'
import type { Performance } from './spells'
import type { Hero } from './heroes'

const props = defineProps<{ hero: Hero, taunting: boolean, reduced: boolean }>()
const emit = defineEmits<{ ready: [ready: boolean], finish: [], taunt: [] }>()
const container = ref<HTMLDivElement>()
const state = ref<'loading' | 'ready' | 'error'>('loading')
const portrait = ref(false)
let stage: ReturnType<typeof createStage> | undefined
let generation = 0

function reset() {
    portrait.value = false
    stage?.reset()
}

function fail(error: unknown) {
    console.error('Ошибка инициализации 3D-сцены', error)
    generation++
    stage?.dispose()
    stage = undefined
    state.value = 'error'
    emit('ready', false)
}

async function init() {
    const ticket = ++generation
    state.value = 'loading'
    portrait.value = false
    try {
        const { createStage } = await import('@/three/core/stage')
        if (!container.value || ticket !== generation) return
        stage = createStage(container.value, props.hero.id, () => emit('finish'), fail)
        stage.reduced(props.reduced)
        await stage.load()
        if (ticket !== generation) return
        state.value = 'ready'
        emit('ready', true)
    } catch (error) {
        if (ticket === generation) fail(error)
    }
}

watch(() => props.reduced, value => stage?.reduced(value))
onMounted(init)
onBeforeUnmount(() => {
    generation++
    stage?.dispose()
})
defineExpose({ cast: (spell: Performance | null) => stage?.play(spell), reset })
</script>

<template>
    <div class="stage">
        <div ref="container" class="viewport" role="img" :aria-label="'Интерактивная 3D-модель ' + hero.name"
            @dblclick="reset"></div>
        <div v-if="state !== 'ready'" class="status" role="status">
            <template v-if="state === 'loading'">
                <img src="/sigil.svg" width="46" alt="" />
                Загрузка модели…
            </template>
            <template v-else>
                <p>Не удалось открыть 3D-сцену. Проверьте поддержку WebGL 2.</p>
                <Button variant="outline" type="button" @click="init">Попробовать снова</Button>
            </template>
        </div>
        <div v-else class="view-tools">
            <Button class="taunt" variant="ghost" type="button" aria-keyshortcuts="T"
                :title="hero.taunt.name" :data-playing="taunting" @click="emit('taunt')">
                <img :src="hero.taunt.icon" alt="" draggable="false" />Насмешка <kbd>T</kbd>
            </Button>
            <span v-if="taunting" class="drag-hint">{{ hero.taunt.name }}</span>
            <span v-else-if="!portrait" class="drag-hint"><MoveHorizontal />Потяните, чтобы вращать</span>
            <div class="actions">
                <Button variant="ghost" class="view-button" aria-label="Портретный режим"
                    :aria-pressed="portrait" title="Портретный режим"
                    @click="portrait = !portrait; stage?.zoom(portrait)"><ScanFace /></Button>
                <Button variant="ghost" class="view-button" aria-label="Вернуть ракурс" title="Вернуть ракурс"
                    @click="reset"><RotateCcw /></Button>
            </div>
        </div>
    </div>
</template>

<style scoped>
.stage { position: absolute; inset: 0; z-index: -1; overflow: hidden; }
.viewport { position: absolute; inset: 0; cursor: grab; touch-action: pan-y; }
.viewport:active { cursor: grabbing; }
.viewport :deep(canvas) { width: 100%; height: 100%; display: block; }
.stage::after {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: linear-gradient(90deg, var(--depth), color-mix(in srgb, var(--depth) 83%, transparent) 32%, transparent 56%),
        linear-gradient(0deg, var(--depth), transparent 13%);
}
.status, .view-tools {
    position: absolute;
    left: calc(var(--panel) + var(--edge) * 1.45);
    right: var(--edge);
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--mist-text);
    font-size: 13px;
}
.status { text-align: center; top: 43%; flex-direction: column; gap: 16px; }
.status img { animation: pulse 1.3s infinite alternate; }
@keyframes pulse { from { opacity: .35; } }
.view-tools { bottom: max(18px, 3.4svh); pointer-events: none; justify-content: space-between; gap: 12px; }
.actions { display: flex; pointer-events: auto; gap: 6px; }
.taunt {
    pointer-events: auto;
    cursor: pointer;
    color: var(--foam);
    border: 1px solid var(--rule);
    background: color-mix(in srgb, var(--depth) 68%, transparent);
    padding: 5px 11px 5px 6px;
    height: 44px;
    font-size: 13px;
    gap: 9px;
    transition: color .2s, border-color .2s, background .2s;
}
.taunt img { height: 30px; width: 30px; object-fit: cover; border-radius: 4px; }
.taunt:hover, .taunt[data-playing=true] { border-color: var(--surf); background: var(--mist); color: var(--surf); }
.taunt:active { transform: scale(.97); }
.drag-hint { display: flex; align-items: center; gap: 11px; user-select: none; }
.drag-hint svg { width: 18px; stroke-width: 1.5; }
@media (max-width: 1110px) {
    .drag-hint { display: none; }
}
@media (max-width: 900px) {
    .stage { position: relative; grid-area: 3 / 1; margin: -20px calc(-1 * var(--edge)) 3px; min-height: clamp(295px, 38svh, 510px); }
    .stage::after { background: linear-gradient(var(--depth), transparent 22%, transparent 80%, var(--depth)); }
    .view-tools, .status { left: var(--edge); }
    .view-tools { bottom: 0; align-items: flex-end; }
    .actions { flex-direction: column; gap: 0; }
    .taunt { font-size: 12px; height: 39px; }
    .taunt img { width: 25px; height: 25px; }
    .taunt kbd { display: none; }
}
</style>
