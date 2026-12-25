<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import ursaArt from '@/assets/images/ursa.png'
import slarkArt from '@/assets/images/slark.png'

gsap.registerPlugin(ScrollTrigger)

const section = ref<HTMLElement | null>(null)

let ctx: gsap.Context | undefined

onMounted(() => {
    if (!section.value) return

    ctx = gsap.context(() => {
        gsap.from('.section-heading', {
            scrollTrigger: {
                trigger: '.section-heading',
                start: 'top 85%',
                once: true,
            },
            opacity: 0,
            y: 50,
            duration: 1,
            ease: 'power3.out',
        })

        gsap.utils.toArray<HTMLElement>('.hero-profile').forEach((card, index) => {
            gsap.from(card, {
                scrollTrigger: {
                    trigger: card,
                    start: 'top 80%',
                    once: true,
                },
                opacity: 0,
                y: 90,
                duration: 1.2,
                delay: index * 0.15,
                ease: 'power3.out',
            })
        })
    }, section.value)
})

onBeforeUnmount(() => {
    ctx?.revert()
})
</script>

<template>
    <section id="heroes" ref="section" class="relative overflow-hidden bg-[#080b11] px-6 py-32 lg:px-12">
        <div class="mx-auto max-w-[1440px]">

            <!-- Heading -->
            <div class="section-heading mb-20">
                <div class="mb-6 flex items-center gap-3">
                    <span class="h-px w-10 bg-orange-400"></span>
                    <span class="text-xs font-semibold tracking-[0.3em] text-slate-400">
                        KNOW YOUR PREDATOR
                    </span>
                </div>

                <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                    <h2 class="max-w-3xl text-5xl font-black leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                        TWO SIDES OF
                        <span class="block text-white/30">THE HUNT.</span>
                    </h2>

                    <p class="max-w-sm text-sm leading-7 text-slate-500">
                        Сила и скорость. Инстинкт и хитрость.
                        Познакомься с двумя совершенно разными хищниками.
                    </p>
                </div>
            </div>

            <!-- Characters -->
            <div class="grid gap-6 lg:grid-cols-2">

                <!-- Ursa -->
                <article id="ursa"
                    class="hero-profile group relative min-h-[580px] overflow-hidden rounded-[28px] border border-orange-400/15 bg-[#111018]">
                    <div
                        class="absolute -right-20 top-10 h-80 w-80 rounded-full bg-orange-500/10 blur-[100px] transition duration-700 group-hover:bg-orange-500/20">
                    </div>

                    <img :src="ursaArt" alt="Ursa"
                        class="absolute inset-0 h-full w-full object-cover opacity-50 transition duration-1000 group-hover:scale-105 group-hover:opacity-65" />

                    <div class="absolute inset-0 bg-gradient-to-t from-[#09090d] via-[#09090d]/30 to-transparent"></div>

                    <div class="absolute left-8 top-8">
                        <span
                            class="rounded-full border border-orange-400/30 bg-orange-400/10 px-4 py-2 text-[10px] font-bold tracking-[0.25em] text-orange-300">
                            THE WARRIOR
                        </span>
                    </div>

                    <div class="absolute inset-x-0 bottom-0 p-8 sm:p-10">
                        <div class="mb-3 text-xs font-semibold tracking-[0.35em] text-orange-400">
                            STRENGTH / MELEE
                        </div>

                        <h3 class="text-6xl font-black tracking-[-0.05em] sm:text-7xl">
                            URSA
                        </h3>

                        <p class="mt-5 max-w-md text-sm leading-7 text-slate-300/75">
                            Неумолимая сила, первобытная ярость и сокрушительные удары.
                            Когда Урса выходит на охоту, отступать уже поздно.
                        </p>

                        <div class="mt-8 flex items-center justify-between border-t border-white/10 pt-6">
                            <span class="text-xs tracking-widest text-white/40">
                                THE MOUNTAIN WARRIOR
                            </span>

                            <span
                                class="text-2xl text-orange-400 transition-transform duration-300 group-hover:translate-x-2">
                                →
                            </span>
                        </div>
                    </div>
                </article>

                <!-- Slark -->
                <article id="slark"
                    class="hero-profile group relative min-h-[580px] overflow-hidden rounded-[28px] border border-cyan-400/15 bg-[#091319]">
                    <div
                        class="absolute -right-20 top-10 h-80 w-80 rounded-full bg-cyan-500/10 blur-[100px] transition duration-700 group-hover:bg-cyan-500/20">
                    </div>

                    <img :src="slarkArt" alt="Slark"
                        class="absolute inset-0 h-full w-full object-cover opacity-50 transition duration-1000 group-hover:scale-105 group-hover:opacity-65" />

                    <div class="absolute inset-0 bg-gradient-to-t from-[#070d12] via-[#070d12]/30 to-transparent"></div>

                    <div class="absolute left-8 top-8">
                        <span
                            class="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-2 text-[10px] font-bold tracking-[0.25em] text-cyan-300">
                            THE DEEP ONE
                        </span>
                    </div>

                    <div class="absolute inset-x-0 bottom-0 p-8 sm:p-10">
                        <div class="mb-3 text-xs font-semibold tracking-[0.35em] text-cyan-400">
                            AGILITY / MELEE
                        </div>

                        <h3 class="text-6xl font-black tracking-[-0.05em] sm:text-7xl">
                            SLARK
                        </h3>

                        <p class="mt-5 max-w-md text-sm leading-7 text-slate-300/75">
                            Скользкий, непредсказуемый и смертельно опасный.
                            Его невозможно удержать, а найти его в темноте почти нереально.
                        </p>

                        <div class="mt-8 flex items-center justify-between border-t border-white/10 pt-6">
                            <span class="text-xs tracking-widest text-white/40">
                                THE NIGHT CRAWLER
                            </span>

                            <span
                                class="text-2xl text-cyan-400 transition-transform duration-300 group-hover:translate-x-2">
                                →
                            </span>
                        </div>
                    </div>
                </article>

            </div>
        </div>
    </section>
</template>
