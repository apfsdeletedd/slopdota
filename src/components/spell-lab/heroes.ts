import slark from '@/assets/images/slark.png'
import ursa from '@/assets/images/ursa.png'
import flip from '@/assets/images/abilities/slark_taunt.png'
import cycle from '@/assets/images/abilities/ursa_taunt.png'
import { slarkSpells, ursaSpells, type Spell, type Taunt } from './spells'

export type HeroId = 'slark' | 'ursa'
export interface Hero {
    id: HeroId
    name: string
    portrait: string
    epithet: string
    spells: readonly [Spell, ...Spell[]]
    taunt: Taunt
    title: string
    lore: string[]
    roles: string
    tactic: string
    outfit?: string
}

export const heroes: Record<HeroId, Hero> = {
    slark: {
        id: 'slark', name: 'Slark', portrait: slark, epithet: 'The Nightcrawler',
        spells: slarkSpells,
        taunt: {
            key: 'T', name: 'RazorFlip!', icon: flip, clip: 'taunt_gesture_sideflip',
            duration: 2.55, sound: 'taunt_flip',
        },
        title: 'Тринадцатый беглец',
        lore: [
            'В подводной тюрьме Тёмный риф Сларк жил особняком. Когда двенадцать узников задумали побег, он подслушал их план и решил идти следом.',
            'Десятерых убили на месте, двоих поймали и казнили. Тюремщики так и не узнали о тринадцатом. Сларк до сих пор прячется в мангровых зарослях на юге Тенистого взморья.',
        ],
        roles: 'Керри · Побег · Контроль · Быстрый урон',
        tactic: 'Ловит одиночные цели, крадёт характеристики с каждым ударом и уходит в тень, чтобы восстановить здоровье.',
    },
    ursa: {
        id: 'ursa', name: 'Ursa', portrait: ursa, epithet: 'The Ursa Warrior',
        spells: ursaSpells,
        taunt: {
            key: 'T', name: 'Not Just Your Average Bear', icon: cycle, clip: 'ti10_ti9_ursa_taunt',
            duration: 3.68, sound: 'ursa_taunt',
        },
        title: 'Страж зимнего леса',
        lore: [
            'Каждую зиму, пока медведицы растят детёнышей в берлогах, воины племени охраняют лес. Сильнейшего из них зовут Ульфсаар.',
            'Однажды он почуял, что за границей леса зреет угроза. Ульфсаар покинул родные земли, чтобы выследить врага до того, как тот доберётся до медвежат.',
        ],
        roles: 'Керри · Стойкость · Контроль',
        tactic: 'Врывается прыжком и бьёт одну цель всё сильнее. Ярость помогает пережить ответный удар.',
        outfit: 'Trophies of the Hallowed Hunt · Dipper the Destroyer',
    },
}
