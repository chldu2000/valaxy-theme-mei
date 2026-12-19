<script setup lang="ts">
/**
 * Post frame: metadata and title, the post itself with its outline (an aside
 * scale on wide screens, a disclosure above the text otherwise), then the
 * Landauer note, the neighbouring posts and the comments. A spectrum along the
 * top of the window tracks reading progress.
 */
import { useFrontmatter, useValaxyI18n } from 'valaxy'
import { asKeys, provideCommentFrame, useCommentEnabled, useThemeConfig } from '../composables'

const frontmatter = useFrontmatter()
const themeConfig = useThemeConfig()
const { $tO } = useValaxyI18n()
const commentEnabled = useCommentEnabled()
provideCommentFrame()
</script>

<template>
  <article class="mei-article">
    <MeiReadingProgress />
    <header class="mei-article-header">
      <MeiPostMeta :frontmatter="frontmatter" part="time" />
      <h1 class="mei-article-title">
        {{ $tO(frontmatter.title) }}
      </h1>
      <MeiPostMeta class="mei-article-terms" :frontmatter="frontmatter" part="terms" />
    </header>

    <div class="mei-article-body">
      <div class="mei-article-content">
        <MeiOutline v-if="frontmatter.toc !== false" class="mei-article-outline-inline" variant="inline" />
        <slot />
      </div>
      <aside v-if="frontmatter.toc !== false" class="mei-article-aside">
        <MeiOutline variant="aside" />
      </aside>
    </div>

    <footer class="mei-article-footer">
      <MeiAspects zone="information" :keys="asKeys(frontmatter.project)" />
      <MeiLandauer v-if="themeConfig.posts?.landauer !== false" class="mei-article-landauer" />
      <MeiPostNav />
    </footer>

    <MeiComment v-if="commentEnabled" />
  </article>
</template>

<style scoped>
.mei-article {
  padding-bottom: 4rem;
}

.mei-article-header {
  max-width: 44rem;
  padding: 1rem 0 2rem;
}

.mei-article-title {
  margin: 0.75rem 0 0;
  font-size: clamp(1.75rem, 1.2rem + 2.2vw, 2.5rem);
  font-weight: 800;
  line-height: 1.25;
  letter-spacing: -0.01em;
  text-wrap: balance;
}

.mei-article-terms {
  margin-top: 1rem;
}

.mei-article-content {
  min-width: 0;
  max-width: 44rem;
}

.mei-article-outline-inline {
  margin-bottom: 1.5rem;
}

.mei-article-aside {
  display: none;
}

.mei-article-landauer {
  margin-bottom: 1.5rem;
}

.mei-article-footer {
  max-width: 44rem;
  margin-top: 2rem;
}

@media (min-width: 1280px) {
  .mei-article-body {
    display: grid;
    grid-template-columns: minmax(0, 44rem) 13rem;
    justify-content: space-between;
    gap: 3rem;
  }

  .mei-article-outline-inline {
    display: none;
  }

  .mei-article-aside {
    display: block;
  }

  .mei-article-aside > * {
    position: sticky;
    top: 2rem;
    max-height: calc(100vh - 4rem);
    overflow-y: auto;
    /* Room for the outline marker, which sits on the spine. */
    padding-left: 2px;
  }
}
</style>
