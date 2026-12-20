<script setup lang="ts">
/**
 * One navigation shell for every page but the homepage, after Material 3's
 * adaptive navigation (interaction only): the same items in the same order,
 * in a container chosen by the window.
 *
 * - Landscape (and ≥ 600px wide): a rail down the left edge, always there —
 *   locator (L1 + home), the zone's L2 pages (main pages, a dotted rule, extra pages),
 *   theme toggle, reading-progress track. On a page with headings the track
 *   doubles as the outline: a tick per heading (h2, h3) where the fill will
 *   be when that heading reaches the top; point at one for its name, click to
 *   go there.
 * - Portrait: a bar fixed to the top — locator, a small title that appears
 *   once the page's own title has scrolled away, ↑, theme toggle; a hairline
 *   progress along its bottom edge. On a page with headings the small title
 *   also names the section being read, and tapping it drops the outline down
 *   from the bar (the aside outline only fits at ≥ 1280px). L2 pages go in a
 *   bar along the bottom (thumb reach).
 *
 * The locator is one button (the same for mouse, touch and keyboard); it
 * never opens on hover. Portrait: a labelled list drops from the top bar.
 * Landscape: the rail expands into a drawer (M3 expressive's expanded rail):
 * the large triangle, whose vertices and centre can be clicked, over a list
 * of every zone with its pages — a site map.
 *
 * L2 comes from the pages themselves: a zone's built-in pages first, then
 * every other page whose frontmatter says `zone: <key>` (extra pages), except pages
 * nested under a main page (posts, project pages).
 * Both containers are rendered and CSS picks one, so server and client agree.
 */
import type { MeiKey, MeiNavKey } from '../composables'
import { useEventListener, useResizeObserver, useWindowScroll } from '@vueuse/core'
import { useFrontmatter, useOutline, useValaxyI18n } from 'valaxy'
import { computed, nextTick, onMounted, ref, useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { useMeiNav } from '../composables'

const props = defineProps<{
  zone: MeiKey | null
  root?: boolean
}>()

const route = useRoute()
const frontmatter = useFrontmatter()
const { t } = useI18n()
const { $tO } = useValaxyI18n()

const { itemsOf } = useMeiNav()
const items = computed(() => props.zone ? itemsOf(props.zone) : [])
const showItems = computed(() => items.value.length > 1)
/** Index of the first extra page, where the dotted rule goes. */
const split = computed(() => items.value.findIndex(i => i.kind === 'extra'))

// The bottom bar holds five places at most; past that, four and "More",
// which opens the rest in a sheet above the bar.
const BAR_MAX = 5
const barItems = computed(() => items.value.length > BAR_MAX ? items.value.slice(0, BAR_MAX - 1) : items.value)
const moreItems = computed(() => items.value.length > BAR_MAX ? items.value.slice(BAR_MAX - 1) : [])
const moreCurrent = computed(() => moreItems.value.some(i => i.current || i.within))
const moreOpen = ref(false)
const moreButton = useTemplateRef<HTMLButtonElement>('moreButton')
const moreSheet = useTemplateRef<HTMLElement>('moreSheet')
async function openMore(keyboard: boolean) {
  closeToc(false)
  closeNav(false)
  moreOpen.value = true
  if (!keyboard)
    return
  await nextTick()
  moreSheet.value?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true })
}
function closeMore(refocus = true) {
  if (!moreOpen.value)
    return
  moreOpen.value = false
  if (refocus)
    moreButton.value?.focus({ preventScroll: true })
}
function onMoreFocusOut(e: FocusEvent) {
  const next = e.relatedTarget as Node | null
  if (moreOpen.value && next && !(e.currentTarget as HTMLElement).contains(next))
    closeMore(false)
}

const title = computed(() => $tO(frontmatter.value.title) || (props.zone ? t(`mei.${props.zone}_page`) : ''))

// Scroll: progress, and whether the page's own title has gone.
const { y } = useWindowScroll()
const maxY = ref(1)
const scrollable = ref(false)
function measure() {
  const range = document.documentElement.scrollHeight - window.innerHeight
  maxY.value = Math.max(1, range)
  scrollable.value = range > 8
}
onMounted(() => {
  measure()
  useResizeObserver(document.body, measure)
})
useEventListener('resize', measure)
const progress = computed(() => Math.min(1, Math.max(0, y.value / maxY.value)))
const percent = computed(() => `${Math.round(progress.value * 100)}%`)
const scrolled = computed(() => y.value > (props.root ? 180 : 72))

// Outline in the top bar (portrait): the section being read, and a sheet.
const { headers, handleClick } = useOutline()
interface Heading { title: string, link: string, level: number, children?: Heading[] }
function flatten(list: Heading[]): Heading[] {
  return list.flatMap(h => [{ title: h.title, link: h.link, level: h.level }, ...flatten(h.children ?? [])])
}
const outline = computed(() => frontmatter.value.toc === false ? [] : flatten(headers.value as Heading[]))
const activeLink = ref('')
function updateActive() {
  if (!outline.value.length)
    return
  // The same line the browser scrolls headings to (scroll-padding-top).
  const line = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
  let current = ''
  for (const h of outline.value) {
    const el = document.getElementById(decodeURIComponent(h.link.slice(1)))
    if (el && el.getBoundingClientRect().top <= line + 4)
      current = h.link
  }
  if (y.value >= maxY.value - 2)
    current = outline.value.at(-1)!.link
  activeLink.value = current
}
watch([y, outline], updateActive)
// Rail ticks: where each heading sits along the scroll range, 0–1.
const tickAt = ref<Record<string, number>>({})
function measureTicks() {
  const line = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
  const range = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  const at: Record<string, number> = {}
  for (const h of outline.value) {
    const el = document.getElementById(decodeURIComponent(h.link.slice(1)))
    if (el)
      at[h.link] = Math.min(1, Math.max(0, (el.getBoundingClientRect().top + window.scrollY - line) / range))
  }
  tickAt.value = at
}
onMounted(() => {
  measureTicks()
  useResizeObserver(document.body, measureTicks)
})
watch(outline, () => nextTick(measureTicks))
const ticks = computed(() => outline.value
  .filter(h => h.level <= 3 && h.link in tickAt.value)
  .map(h => ({ ...h, at: tickAt.value[h.link]! })))

const activeTitle = computed(() => outline.value.find(h => h.link === activeLink.value)?.title ?? '')

const tocOpen = ref(false)
const tocButton = useTemplateRef<HTMLButtonElement>('tocButton')
const tocSheet = useTemplateRef<HTMLElement>('tocSheet')
async function openToc() {
  closeNav(false)
  closeMore(false)
  tocOpen.value = true
  await nextTick()
  const active = tocSheet.value?.querySelector<HTMLElement>('a.is-active') ?? tocSheet.value?.querySelector<HTMLElement>('a')
  active?.scrollIntoView({ block: 'nearest' })
  active?.focus({ preventScroll: true })
}
function closeToc(refocus = true) {
  if (!tocOpen.value)
    return
  tocOpen.value = false
  if (refocus)
    tocButton.value?.focus({ preventScroll: true })
}
function pickHeading(e: Event) {
  handleClick(e)
  closeToc(false)
}
useEventListener('keydown', (e: KeyboardEvent) => {
  if (e.key === 'Escape') {
    closeToc()
    closeNav()
    closeMore()
  }
})
watch(() => route.path, () => {
  closeToc(false)
  closeNav(false)
  closeMore(false)
})

// The locator as one button: it opens the shell's list — a sheet under the
// top bar in portrait, the expanded rail in landscape.
const navOpen = ref(false)
/** The destination pointed at, shared by the drawer's triangle and list. */
const hot = ref<MeiNavKey | null>(null)
/** MeiNavField's width, px, and the small triangle's width as a share of it. */
const FIELD_W = 168
const fieldFrom = ref(1 / 3)
const railEl = useTemplateRef<HTMLElement>('railEl')
const topEl = useTemplateRef<HTMLElement>('topEl')
let navFrom: HTMLElement | null = null
async function toggleNav(keyboard: boolean, from: HTMLElement | null) {
  if (navOpen.value) {
    closeNav(false)
    return
  }
  closeToc(false)
  closeMore(false)
  navFrom = from
  // The drawer's triangle grows out of the small one: start at its size.
  const frame = from?.querySelector('.mei-locator-frame')?.getBoundingClientRect().width
  fieldFrom.value = frame ? frame / FIELD_W : 1 / 3
  navOpen.value = true
  if (!keyboard)
    return
  await nextTick()
  from?.querySelector<HTMLElement>('.mei-nl-row')?.focus({ preventScroll: true })
}
function closeNav(refocus = true) {
  if (!navOpen.value)
    return
  navOpen.value = false
  hot.value = null
  if (refocus)
    navFrom?.querySelector<HTMLElement>('.mei-locator-toggle')?.focus({ preventScroll: true })
}
/** Tabbing out of the rail or the bar closes the list. */
function onNavFocusOut(e: FocusEvent) {
  const next = e.relatedTarget as Node | null
  if (navOpen.value && next && !(e.currentTarget as HTMLElement).contains(next))
    closeNav(false)
}
// Back at the top the article's own outline is in view again.
watch(scrolled, (on) => {
  if (!on)
    closeToc(false)
})

function toTop() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })
}
</script>

<template>
  <!-- Landscape: the rail. -->
  <aside
    ref="railEl"
    class="mei-shell-rail mei-print-hide"
    :class="{ 'is-expanded': navOpen }"
    :style="zone ? { '--mei-zone': `var(--mei-${zone})` } : undefined"
    @focusout="onNavFocusOut"
  >
    <MeiLocator
      :zone="zone"
      :expanded="navOpen" controls="mei-shell-drawer"
      @toggle="toggleNav($event, railEl)"
    />
    <!-- The rail expanded: the triangle as a map, every destination named, each zone with its pages. -->
    <Transition name="mei-shell-drawer">
      <div v-if="navOpen" class="mei-shell-scrim mei-shell-drawer-scrim" aria-hidden="true" @click="closeNav(false)" />
    </Transition>
    <Transition name="mei-shell-drawer" :duration="{ enter: 450, leave: 300 }">
      <nav v-if="navOpen" id="mei-shell-drawer" class="mei-shell-drawer" :style="{ '--mei-shell-from': fieldFrom }" :aria-label="$t('mei.locator')">
        <MeiNavField class="mei-shell-drawer-field" :zone="zone" :hot="hot" @hover="hot = $event" @pick="closeNav(false)" />
        <MeiNavList class="mei-shell-drawer-list" :zone="zone" :hot="hot" tree @hover="hot = $event" @pick="closeNav(false)" />
      </nav>
    </Transition>
    <nav v-if="showItems" class="mei-shell-rail-nav mei-mono" :aria-label="$t('mei.zone_nav')">
      <template v-for="(item, i) in items" :key="item.link">
        <span v-if="i === split && split > 0" class="mei-shell-rule" aria-hidden="true" />
        <component
          :is="item.external ? 'a' : 'RouterLink'"
          class="mei-shell-link mei-focus"
          :class="{ 'is-current': item.current || item.within }"
          v-bind="item.external ? { href: item.link, target: '_blank', rel: 'noopener' } : { to: item.link }"
          :aria-current="item.current ? 'page' : undefined"
        >
          {{ item.text }}
        </component>
      </template>
    </nav>
    <MeiThemeToggle />
    <div v-if="scrollable" class="mei-shell-track">
      <button type="button" class="mei-shell-track-up mei-mono mei-focus" :aria-label="$t('mei.back_to_top')" @click="toTop">
        ↑
      </button>
      <div class="mei-shell-track-line">
        <span class="mei-shell-track-fill" aria-hidden="true" :style="{ transform: `scaleY(${progress})` }" />
        <nav v-if="ticks.length" class="mei-shell-ticks" :aria-label="$t('mei.toc')">
          <ol role="list">
            <li v-for="tick in ticks" :key="tick.link" :style="{ top: `${tick.at * 100}%` }">
              <a
                class="mei-shell-tick mei-focus"
                :class="[`is-h${tick.level}`, { 'is-passed': tick.at <= progress, 'is-active': tick.link === activeLink }]"
                :href="tick.link"
                :aria-current="tick.link === activeLink ? 'location' : undefined"
                @click="handleClick"
              >
                <span class="mei-shell-tick-label">{{ tick.title }}</span>
              </a>
            </li>
          </ol>
        </nav>
      </div>
      <span class="mei-shell-track-percent mei-mono" aria-hidden="true">{{ percent }}</span>
    </div>
  </aside>

  <!-- Portrait: the top bar and the bottom bar. -->
  <div class="mei-shell-portrait mei-print-hide" :style="zone ? { '--mei-zone': `var(--mei-${zone})` } : undefined">
    <div ref="topEl" class="mei-shell-top" :class="{ 'is-open': tocOpen || navOpen }" @focusout="onNavFocusOut">
      <div class="mei-shell-top-row mx-auto max-w-3xl px-4 xl:max-w-5xl sm:px-6 xl:px-0">
        <MeiLocator
          :zone="zone"
          :expanded="navOpen" controls="mei-shell-navsheet"
          @toggle="toggleNav($event, topEl)"
        />
        <!-- The destinations named, dropped from the bar like the outline. -->
        <nav v-if="navOpen" id="mei-shell-navsheet" class="mei-shell-toc mei-shell-navsheet" :aria-label="$t('mei.locator')">
          <div class="mei-shell-navsheet-inner mx-auto max-w-3xl px-4 xl:max-w-5xl sm:px-6 xl:px-0">
            <MeiNavList :zone="zone" @pick="closeNav(false)" />
          </div>
        </nav>
        <button
          v-if="outline.length"
          ref="tocButton"
          type="button"
          class="mei-shell-top-title mei-shell-top-toc mei-focus"
          :class="{ 'is-shown': scrolled }"
          :tabindex="scrolled ? 0 : -1"
          :aria-expanded="tocOpen"
          aria-controls="mei-shell-toc"
          @click="tocOpen ? closeToc() : openToc()"
        >
          <span class="mei-shell-top-name">{{ title }}</span>
          <span class="mei-shell-top-section mei-mono">
            <span class="sr-only">{{ $t('mei.toc') }} · </span>{{ activeTitle || $t('mei.toc') }}
            <span class="mei-shell-caret" :class="{ 'is-open': tocOpen }" aria-hidden="true" />
          </span>
        </button>
        <span v-else class="mei-shell-top-title" :class="{ 'is-shown': scrolled }" aria-hidden="true">{{ title }}</span>
        <div class="mei-shell-top-end">
          <button v-if="scrolled" type="button" class="mei-shell-up mei-mono mei-focus" :aria-label="$t('mei.back_to_top')" @click="toTop">
            ↑
          </button>
          <MeiThemeToggle />
        </div>
      </div>
      <span class="mei-shell-top-progress" aria-hidden="true"><span :style="{ transform: `scaleX(${progress})` }" /></span>
      <nav v-if="tocOpen" id="mei-shell-toc" ref="tocSheet" class="mei-shell-toc" :aria-label="$t('mei.toc')">
        <ol class="mei-shell-toc-list mx-auto max-w-3xl px-4 xl:max-w-5xl sm:px-6 xl:px-0" role="list">
          <li v-for="h in outline" :key="h.link" :class="`is-h${h.level}`">
            <a
              class="mei-focus"
              :class="{ 'is-active': h.link === activeLink }"
              :href="h.link"
              :aria-current="h.link === activeLink ? 'location' : undefined"
              @click="pickHeading"
            >{{ h.title }}</a>
          </li>
        </ol>
      </nav>
    </div>
    <div v-if="tocOpen || navOpen" class="mei-shell-scrim" aria-hidden="true" @click="closeToc(false); closeNav(false)" />
    <div class="mei-shell-top-spacer" />

    <div v-if="moreOpen" class="mei-shell-scrim" aria-hidden="true" @click="closeMore(false)" />
    <nav v-if="showItems" class="mei-shell-bottom mei-mono" :aria-label="$t('mei.zone_nav')" @focusout="onMoreFocusOut">
      <ul v-if="moreOpen" id="mei-shell-more" ref="moreSheet" class="mei-shell-more" role="list">
        <li
          v-for="(item, j) in moreItems" :key="item.link"
          :class="{ 'is-rule': item.kind === 'extra' && j > 0 && moreItems[j - 1]!.kind !== 'extra' }"
        >
          <component
            :is="item.external ? 'a' : 'RouterLink'"
            class="mei-shell-link mei-shell-more-link mei-focus"
            :class="{ 'is-current': item.current || item.within }"
            v-bind="item.external ? { href: item.link, target: '_blank', rel: 'noopener' } : { to: item.link }"
            :aria-current="item.current ? 'page' : undefined"
            @click="closeMore(false)"
          >
            {{ item.text }}
          </component>
        </li>
      </ul>
      <template v-for="(item, i) in barItems" :key="item.link">
        <span v-if="i === split && split > 0" class="mei-shell-rule mei-shell-rule-v" aria-hidden="true" />
        <component
          :is="item.external ? 'a' : 'RouterLink'"
          class="mei-shell-link mei-shell-bottom-link mei-focus"
          :class="{ 'is-current': item.current || item.within }"
          v-bind="item.external ? { href: item.link, target: '_blank', rel: 'noopener' } : { to: item.link }"
          :aria-current="item.current ? 'page' : undefined"
        >
          <span class="mei-shell-bottom-mark" aria-hidden="true" />
          {{ item.text }}
        </component>
      </template>
      <button
        v-if="moreItems.length"
        ref="moreButton"
        type="button"
        class="mei-shell-link mei-shell-bottom-link mei-focus"
        :class="{ 'is-current': moreCurrent }"
        :aria-expanded="moreOpen"
        aria-controls="mei-shell-more"
        @click="moreOpen ? closeMore() : openMore(($event as MouseEvent).detail === 0)"
      >
        <span class="mei-shell-bottom-mark" aria-hidden="true" />
        {{ $t('mei.more') }}
      </button>
    </nav>
  </div>
</template>

<style scoped>
/* ── shared ── */
.mei-shell-link {
  position: relative;
  padding: 0.25rem 0;
  font-size: 0.75rem;
  letter-spacing: 0.12em;
  white-space: nowrap;
  color: var(--mei-fg-2);
  text-decoration: none;
  transition: color 0.2s;
}

.mei-shell-link:hover,
.mei-shell-link.is-current {
  color: var(--mei-fg);
}

.mei-shell-link.is-current::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0.12em;
  bottom: -0.1rem;
  height: 2px;
  background: var(--mei-zone, var(--mei-fg));
}

/* Main pages above / left, extra pages below / right: a dotted rule, no heading. */
.mei-shell-rule {
  display: block;
  width: 1.25rem;
  border-top: 1px dotted var(--mei-line);
}

.mei-shell-rule-v {
  flex: none;
  width: 0;
  height: 0.9rem;
  border-top: 0;
  border-left: 1px dotted var(--mei-line);
}

/* ── landscape rail ── */
.mei-shell-rail {
  position: fixed;
  top: 1.5rem;
  bottom: 1.5rem;
  left: 1.5rem;
  z-index: 40;
  display: none;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  width: var(--mei-locator-w);
}

.mei-shell-rail-nav {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  text-align: center;
}

.mei-shell-track {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  width: 2rem;
  color: var(--mei-fg-2);
}

.mei-shell-track-up {
  padding: 0.1rem 0.4rem;
}

.mei-shell-track-up:hover {
  color: var(--mei-fg);
}

.mei-shell-track-line {
  position: relative;
  flex: 1;
  width: 2px;
  background: color-mix(in srgb, var(--mei-fg) 15%, transparent);
}

.mei-shell-track-fill,
.mei-shell-top-progress span {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, var(--mei-ch3), var(--mei-ch2) 50%, var(--mei-ch1));
}

.mei-shell-track-fill {
  transform-origin: top;
}

/* The outline on the track: ticks across the line, longer for h2. */
.mei-shell-ticks ol {
  margin: 0;
  padding: 0;
  list-style: none;
}

.mei-shell-ticks li {
  position: absolute;
  left: 50%;
  translate: -50% -50%;
}

.mei-shell-tick {
  position: relative;
  display: block;
  width: 1.75rem;
  height: 0.75rem;
  --mei-shell-tick: 0.75rem;
}

.mei-shell-tick.is-h3 {
  --mei-shell-tick: 0.45rem;
}

.mei-shell-tick::before {
  content: '';
  position: absolute;
  left: 50%;
  top: 50%;
  width: var(--mei-shell-tick);
  height: 1px;
  translate: -50% -50%;
  background: color-mix(in srgb, var(--mei-fg) 35%, transparent);
  transition:
    width 0.2s,
    height 0.2s,
    background-color 0.2s;
}

.mei-shell-tick.is-passed::before {
  background: var(--mei-fg-2);
}

.mei-shell-tick:hover::before,
.mei-shell-tick.is-active::before {
  width: calc(var(--mei-shell-tick) + 0.4rem);
  height: 2px;
  background: var(--mei-zone, var(--mei-fg));
}

/* The heading's name appears beside the rail on pointing or focus. */
.mei-shell-tick-label {
  position: absolute;
  left: calc(100% + 0.25rem);
  top: 50%;
  translate: 0 -50%;
  max-width: 16rem;
  overflow: hidden;
  padding: 0.2rem 0.5rem;
  font-size: 0.75rem;
  white-space: nowrap;
  text-overflow: ellipsis;
  color: var(--mei-fg);
  background: var(--mei-bg);
  border: 1px solid color-mix(in srgb, var(--mei-fg) 16%, transparent);
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s;
}

.mei-shell-tick:hover .mei-shell-tick-label,
.mei-shell-tick:focus-visible .mei-shell-tick-label {
  opacity: 1;
}

.mei-shell-track-percent {
  font-size: 0.68rem;
}

/* ── portrait top bar ── */
.mei-shell-top {
  position: fixed;
  inset: 0 0 auto;
  z-index: 40;
  background: var(--mei-bg);
  border-bottom: 1px solid color-mix(in srgb, var(--mei-fg) 14%, transparent);
}

.mei-shell-top-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  height: 3.5rem;
}

.mei-shell-top-row :deep(.mei-locator-frame) {
  width: 2.1rem;
}

/* The page's title, small, once its own has scrolled away (M3's collapsing top bar). */
.mei-shell-top-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-size: 0.9375rem;
  white-space: nowrap;
  text-overflow: ellipsis;
  opacity: 0;
  translate: 0 0.4rem;
  transition:
    opacity 0.2s,
    translate 0.2s;
}

.mei-shell-top-title.is-shown {
  opacity: 1;
  translate: 0 0;
}

/* With an outline the title is a button: the page, then the section being read. */
.mei-shell-top-toc {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.1rem;
  padding: 0.25rem 0;
  text-align: left;
  color: var(--mei-fg);
  cursor: pointer;
}

.mei-shell-top-toc:not(.is-shown) {
  pointer-events: none;
}

.mei-shell-top-name,
.mei-shell-top-section {
  max-width: 100%;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.mei-shell-top-name {
  font-size: 0.8125rem;
  line-height: 1.2;
}

.mei-shell-top-section {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.6875rem;
  line-height: 1.2;
  color: var(--mei-fg-2);
}

/* A small chevron drawn with two lines, turning over when the sheet is down. */
.mei-shell-caret {
  flex: none;
  width: 0.4rem;
  height: 0.4rem;
  margin-top: -0.2rem;
  border-right: 1px solid currentColor;
  border-bottom: 1px solid currentColor;
  rotate: 45deg;
  transition:
    rotate 0.2s,
    margin 0.2s;
}

.mei-shell-caret.is-open {
  margin-top: 0.2rem;
  rotate: 225deg;
}

.mei-shell-top.is-open {
  z-index: 46;
}

/* The outline sheet hangs from the bar; the same spectral scale as the aside outline. */
.mei-shell-toc {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  max-height: min(70vh, 32rem);
  overflow-y: auto;
  overscroll-behavior: contain;
  background: var(--mei-bg);
  border-bottom: 1px solid color-mix(in srgb, var(--mei-fg) 14%, transparent);
}

.mei-shell-toc-list {
  margin-top: 0.75rem;
  margin-bottom: 1rem;
  list-style: none;
  font-size: 0.875rem;
  line-height: 1.4;
}

.mei-shell-toc-list li {
  border-left: 1px solid var(--mei-line);
}

.mei-shell-toc-list a {
  position: relative;
  display: block;
  padding: 0.55rem 0 0.55rem var(--mei-indent, 1.25rem);
  color: var(--mei-fg-2);
  text-decoration: none;
}

.mei-shell-toc-list a::before {
  content: '';
  position: absolute;
  left: 0;
  top: calc(0.55rem + 0.7em);
  width: var(--mei-tick, 0.75rem);
  height: 1px;
  background: var(--mei-line);
}

.mei-shell-toc-list a.is-active {
  color: var(--mei-fg);
}

.mei-shell-toc-list a.is-active::before {
  left: -1.5px;
  height: 2px;
  background: var(--mei-zone, var(--mei-fg));
}

.mei-shell-toc-list .is-h3 {
  --mei-tick: 0.45rem;
  --mei-indent: 1.75rem;
}

.mei-shell-toc-list .is-h4,
.mei-shell-toc-list .is-h5,
.mei-shell-toc-list .is-h6 {
  --mei-tick: 0.25rem;
  --mei-indent: 2.25rem;
  font-size: 0.8125rem;
}

.mei-shell-scrim {
  position: fixed;
  inset: 0;
  z-index: 45;
  background: color-mix(in srgb, var(--mei-bg) 60%, transparent);
}

/* Portrait: the destinations under the bar. */
.mei-shell-navsheet-inner {
  padding-top: 0.5rem;
  padding-bottom: 0.75rem;
}

/*
 * Landscape: the rail expanded. The small triangle grows into the drawer's
 * large one, from the same corner; the rail's other parts step aside. The
 * small one's button stays for the keyboard (Shift+Tab, Enter closes) but
 * lets the pointer through to the large triangle.
 */
.mei-shell-rail.is-expanded > :not(.mei-locator, .mei-shell-drawer, .mei-shell-scrim) {
  visibility: hidden;
}

.mei-shell-rail > .mei-locator {
  z-index: 2;
}

/* Back after the large one has shrunk onto it. */
.mei-shell-rail > .mei-locator :deep(.mei-locator-frame > svg) {
  transition: opacity 0s 0.3s;
}

.mei-shell-rail.is-expanded > .mei-locator :deep(.mei-locator-frame > svg) {
  opacity: 0;
  transition: none;
}

.mei-shell-rail.is-expanded > .mei-locator :deep(.mei-locator-toggle) {
  pointer-events: none;
}

.mei-shell-drawer-scrim {
  z-index: 0;
}

.mei-shell-drawer {
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 1;
  width: 17rem;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: none;
  isolation: isolate;
  padding: 1.5rem;
}

/* The sheet on its own layer, so it can open from the edge while the triangle grows. */
.mei-shell-drawer::before {
  content: '';
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: -1;
  width: 17rem;
  background: color-mix(in srgb, var(--mei-bg) 92%, transparent);
  backdrop-filter: blur(8px);
  border-right: 1px solid color-mix(in srgb, var(--mei-fg) 16%, transparent);
}

/* The map, exactly over the small triangle (the rail's top-left corner); then the list that names it. */
.mei-shell-drawer-field {
  margin-bottom: 1.75rem;
  transform-origin: 0 0;
}

.mei-shell-drawer-enter-active::before,
.mei-shell-drawer-leave-active::before {
  transition: clip-path 0.3s cubic-bezier(0.3, 0.7, 0.2, 1);
}

.mei-shell-drawer-enter-from::before,
.mei-shell-drawer-leave-to::before {
  clip-path: inset(0 100% 0 0);
}

.mei-shell-drawer-enter-active .mei-shell-drawer-field {
  transition: scale 0.35s cubic-bezier(0.3, 0.7, 0.2, 1);
}

.mei-shell-drawer-leave-active .mei-shell-drawer-field {
  transition: scale 0.25s ease-in;
}

.mei-shell-drawer-enter-from .mei-shell-drawer-field,
.mei-shell-drawer-leave-to .mei-shell-drawer-field {
  scale: var(--mei-shell-from);
}

/* The names follow once the map has opened. */
.mei-shell-drawer-enter-active .mei-shell-drawer-list {
  transition:
    opacity 0.2s 0.2s,
    translate 0.25s 0.2s;
}

.mei-shell-drawer-leave-active .mei-shell-drawer-list {
  transition: opacity 0.15s;
}

.mei-shell-drawer-enter-from .mei-shell-drawer-list,
.mei-shell-drawer-leave-to .mei-shell-drawer-list {
  opacity: 0;
  translate: -0.5rem 0;
}

.mei-shell-drawer-enter-active.mei-shell-scrim,
.mei-shell-drawer-leave-active.mei-shell-scrim {
  transition: opacity 0.2s;
}

.mei-shell-drawer-enter-from.mei-shell-scrim,
.mei-shell-drawer-leave-to.mei-shell-scrim {
  opacity: 0;
}

@media (orientation: landscape) and (min-width: 600px) and (max-height: 520px) {
  .mei-shell-drawer {
    padding-top: calc(0.75rem + var(--mei-locator-w) * 58 / 64 + 0.75rem);
  }

  /* No room for the map on a phone on its side: the small triangle stays and the list says it all. */
  .mei-shell-drawer-field {
    display: none;
  }

  .mei-shell-rail.is-expanded > .mei-locator :deep(.mei-locator-frame > svg) {
    opacity: 1;
  }

  .mei-shell-rail.is-expanded > .mei-locator :deep(.mei-locator-toggle) {
    pointer-events: auto;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-shell-drawer-enter-active::before,
  .mei-shell-drawer-leave-active::before,
  .mei-shell-drawer-enter-active .mei-shell-drawer-field,
  .mei-shell-drawer-leave-active .mei-shell-drawer-field,
  .mei-shell-drawer-enter-active .mei-shell-drawer-list,
  .mei-shell-drawer-leave-active .mei-shell-drawer-list,
  .mei-shell-drawer-enter-active.mei-shell-scrim,
  .mei-shell-drawer-leave-active.mei-shell-scrim,
  .mei-shell-rail > .mei-locator :deep(.mei-locator-frame > svg) {
    transition: none;
  }
}

.mei-shell-top-end {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-left: auto;
}

.mei-shell-up {
  padding: 0.1rem 0.4rem;
  font-size: 0.8rem;
  color: var(--mei-fg-2);
}

.mei-shell-up:hover {
  color: var(--mei-fg);
}

.mei-shell-top-progress {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 1px;
}

.mei-shell-top-progress span {
  transform-origin: left;
}

.mei-shell-top-spacer {
  height: 3.5rem;
}

/* The bottom bar. Items share the width, as in a navigation bar. */
.mei-shell-bottom {
  position: fixed;
  inset: auto 0 0;
  z-index: 40;
  display: flex;
  align-items: stretch;
  padding: 0 0.5rem env(safe-area-inset-bottom);
  background: var(--mei-bg);
  border-top: 1px solid color-mix(in srgb, var(--mei-fg) 14%, transparent);
  overflow-x: auto;
  scrollbar-width: none;
}

.mei-shell-bottom .mei-shell-rule-v {
  align-self: center;
  height: 1.5rem;
}

.mei-shell-bottom-link {
  flex: 1 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  min-width: 3.5rem;
  min-height: 3.5rem;
  padding: 0 0.5rem;
}

.mei-shell-bottom-link.is-current::after {
  display: none;
}

/* The active mark sits above the label, like a lit vertex. */
.mei-shell-bottom-mark {
  width: 5px;
  height: 5px;
  border: 1px solid var(--mei-line);
  border-radius: 50%;
}

/* "More": the rest of the zone's pages, in a sheet that rises from the bar. */
.mei-shell-more {
  position: fixed;
  inset: auto 0 calc(3.5rem + env(safe-area-inset-bottom));
  z-index: 41;
  display: flex;
  flex-direction: column;
  max-height: min(60vh, 24rem);
  overflow-y: auto;
  overscroll-behavior: contain;
  margin: 0;
  padding: 0.5rem 1.5rem;
  list-style: none;
  background: var(--mei-bg);
  border-top: 1px solid color-mix(in srgb, var(--mei-fg) 14%, transparent);
}

.mei-shell-more-link {
  display: inline-flex;
  align-items: center;
  min-height: 3rem;
}

.mei-shell-more li.is-rule {
  border-top: 1px dotted var(--mei-line);
}

.mei-shell-bottom-link.is-current .mei-shell-bottom-mark {
  border-color: var(--mei-zone, var(--mei-fg));
  background: var(--mei-zone, var(--mei-fg));
}

/* ── which container ── */
@media (orientation: landscape) and (min-width: 600px) {
  .mei-shell-rail {
    display: flex;
  }

  .mei-shell-portrait {
    display: none;
  }
}

/* Short landscape (phones on their side): a tighter rail; the nav scrolls if it must. */
@media (orientation: landscape) and (min-width: 600px) and (max-height: 520px) {
  .mei-shell-rail {
    top: 0.75rem;
    bottom: 0.75rem;
    gap: 0.75rem;
  }

  .mei-shell-rail-nav {
    min-height: 0;
    gap: 0.3rem;
    overflow-y: auto;
    scrollbar-width: none;
  }

  .mei-shell-track-percent {
    display: none;
  }

  /* The track (and the outline on it) keeps some length; the page list gives way. */
  .mei-shell-track {
    flex: 1 0 7rem;
    gap: 0.25rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mei-shell-link,
  .mei-shell-top-title,
  .mei-shell-caret,
  .mei-shell-tick::before,
  .mei-shell-tick-label {
    transition: none;
  }
}
</style>

<style>
/* Landscape below 1200px: keep the page clear of the rail. */
@media (orientation: landscape) and (min-width: 600px) and (max-width: 1199.98px) {
  html:has(.mei-shell-rail) body {
    padding-left: calc(var(--mei-locator-w) + 2.5rem);
  }
}

@media (orientation: landscape) and (min-width: 600px) {
  html:has(.mei-shell-rail) .mei-zone-header,
  html:has(.mei-shell-rail) .mei-shell-pad {
    padding-top: 2.5rem;
  }
}

@media (orientation: portrait), (max-width: 599.98px) {
  html:has(.mei-shell-top) {
    scroll-padding-top: 6.5rem;
  }

  html:has(.mei-shell-bottom) body {
    padding-bottom: 4.5rem;
  }
}
</style>
