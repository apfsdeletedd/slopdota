<script setup lang="ts">
import { Crosshair, Droplet, Play, RotateCcw, Swords, Timer } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'
import type { Hero } from './heroes'
import type { Spell } from './spells'

defineProps<{ hero: Hero, section: string, active: Spell, playing: boolean, ready: boolean }>()
defineEmits<{ cast: [spell: Spell], preview: [spell: Spell | null], section: [value: string] }>()
</script>

<template>
    <div class="identity">
        <p class="epithet"><span></span>{{ hero.epithet }}</p>
        <h1>{{ hero.name }}</h1>
        <div class="traits">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M1 22 17 2l-2 8zM7 21l13-11-3 6zM13 21l10-4-4 4z"/>
            </svg>
            Ловкость <i></i> <Swords /> Ближний бой
        </div>
    </div>

    <TabsRoot class="abilities" :model-value="section" @update:model-value="$emit('section', String($event))">
        <TabsList class="sections" aria-label="О герое">
            <TabsTrigger value="spells">Способности</TabsTrigger>
            <TabsTrigger value="history">История</TabsTrigger>
        </TabsList>
        <TabsContent value="spells" force-mount>
            <div class="spell-row" role="group" aria-label="Способности">
                <button v-for="spell in hero.spells" :key="spell.clip" type="button"
                    :aria-label="spell.name" :aria-keyshortcuts="spell.key" :aria-pressed="active.key === spell.key"
                    class="spell-key" @click="$emit('cast', spell)"
                    @pointerenter="$event.pointerType === 'mouse' && $emit('preview', spell)"
                    @pointerleave="$emit('preview', null)"
                    @focus="($event.target as HTMLElement).matches(':focus-visible') && $emit('preview', spell)"
                    @blur="$emit('preview', null)">
                    <img :src="spell.icon" draggable="false" alt="" />
                    <kbd aria-hidden="true">{{ spell.key }}</kbd>
                </button>
            </div>

            <div aria-live="polite" aria-atomic="true" class="readout">
                <div :key="active.clip" class="description">
                    <div class="spell-heading"><h2>{{ active.name }}</h2><span>{{ active.type }}</span></div>
                    <p>{{ active.text }}</p>
                    <dl class="stats">
                        <div v-if="active.mana">
                            <dt><Droplet class="mana" />Мана</dt><dd>{{ active.mana }}</dd>
                        </div>
                        <div v-if="active.cooldown">
                            <dt><Timer />Перезарядка</dt><dd>{{ active.cooldown }} с</dd>
                        </div>
                        <div>
                            <dt><Crosshair />{{ active.stat }}</dt><dd>{{ active.value }}</dd>
                        </div>
                    </dl>
                </div>
            </div>
            <Button type="button" class="cast" :disabled="!ready" @click="$emit('cast', active)">
                <RotateCcw v-if="playing" /><Play v-else fill="currentColor" />
                {{ playing ? 'С начала' : 'Воспроизвести' }}
                <kbd>Пробел</kbd>
            </Button>
        </TabsContent>
        <TabsContent value="history" force-mount>
            <article :key="hero.id" class="story">
                <h2>{{ hero.title }}</h2>
                <p v-for="paragraph in hero.lore" :key="paragraph">{{ paragraph }}</p>
                <dl>
                    <dt>{{ hero.roles }}</dt><dd>{{ hero.tactic }}</dd>
                    <template v-if="hero.outfit">
                        <dt>Снаряжение</dt><dd>{{ hero.outfit }}</dd>
                    </template>
                </dl>
            </article>
        </TabsContent>
    </TabsRoot>
</template>
