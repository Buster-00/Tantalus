<template>
  <div
    ref="navContainerRef"
    class="pointer-events-none fixed inset-x-0 top-0 z-[1000] flex h-[70px] items-center justify-between bg-transparent px-6 md:px-12 lg:px-16 transition-transform duration-500 ease-in-out motion-reduce:transition-none"
    :class="{ '-translate-y-full': !isNavVisible }"
  >
    <img src="/img/duck-clean.png" class="size-11" alt="小鸭 Logo" />
    <svg aria-hidden="true" class="size-8 text-neutral-900" viewBox="0 0 32 32" fill="none">
      <path d="M2 9h28M2 16h28M2 23h28" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>
  </div>
</template>

<script setup>
import { useNavVisibility } from "@/composables/useNavVisibility.js";

const { navContainerRef, isNavVisible } = useNavVisibility(100);
</script>
