<template>
  <main class="min-h-screen px-6 pt-24">
    <div class="mx-auto flex max-w-xl flex-col items-center gap-4">
      <h1 class="text-lg font-semibold">HexGridTransition · 过渡动画</h1>
      <p class="text-center text-sm text-zinc-500">
        下面是组件本体（放在定位容器里预览）。点击按钮播放一次。
      </p>

      <!-- 预览容器：组件 overlay=false 时会在该容器内铺满 -->
      <div
        class="relative h-72 w-full overflow-hidden rounded-xl border border-black/10 bg-white"
      >
        <HexGridTransition
          ref="hexRef"
          :radius="36"
          :fill-screen="true"
          :overlay="false"
          :duration="0.5"
          :stagger="0.002"
          :auto-play="true"
          :delay="0.3"
          @complete="onComplete"
        />
      </div>

      <div class="flex items-center gap-3">
        <button
          class="rounded-md bg-black px-4 py-2 text-sm text-white"
          @click="replay"
        >
          重播
        </button>
        <button
          class="rounded-md border border-black/20 px-4 py-2 text-sm"
          @click="clear"
        >
          收起
        </button>
        <span class="text-xs text-zinc-400">complete: {{ completeCount }}</span>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref } from "vue";
import HexGridTransition from "@/components/HexGridTransition.vue";

const hexRef = ref(null);
const completeCount = ref(0);

const replay = () => hexRef.value?.play();
const clear = () => hexRef.value?.hide();
const onComplete = () => {
  completeCount.value += 1;
};
</script>
