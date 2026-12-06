<!--
  Reading progress: a hairline spectrum along the top of the window that
  unrolls from left to right as the page scrolls. Pure CSS (scroll-driven
  animation); browsers without `animation-timeline` simply don't show it.
-->
<template>
  <div class="mei-reading-progress" aria-hidden="true" />
</template>

<style scoped>
.mei-reading-progress {
  display: none;
}

@supports (animation-timeline: scroll()) {
  .mei-reading-progress {
    position: fixed;
    inset: 0 0 auto;
    z-index: 50;
    display: block;
    height: 2px;
    pointer-events: none;
    /* The colours stay in place; only the visible part grows. */
    background: linear-gradient(90deg, var(--mei-ch3), var(--mei-ch2) 50%, var(--mei-ch1));
    animation: mei-unroll linear both;
    animation-timeline: scroll(root block);
  }
}

@keyframes mei-unroll {
  from {
    clip-path: inset(0 100% 0 0);
  }

  to {
    clip-path: inset(0 0 0 0);
  }
}
</style>
