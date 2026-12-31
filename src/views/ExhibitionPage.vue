<template>
  <horizontal-scroll class="bg-white">
    <div class="flex justify-center items-center h-screen">
      <div class="w-[50vw] text-center">无数的暴风雨来临</div>
    </div>
    <div
      v-for="photo in photos"
      :key="photo.src"
      class="flex h-screen shrink-0 items-center justify-center p-5"
    >
      <HoloCard
        :image="photo.src"
        :alt="photo.alt"
        preset="bursts"
        :intensity="0.32"
        :glare="0.12"
        :edge-sparkle="0.2"
        :width="1282"
        :style="{
          aspectRatio: photo.ratio,
          maxWidth: `min(85vw, ${76 * photo.ratio}vh)`,
        }"
      />
    </div>
  </horizontal-scroll>
</template>

<script setup>
import HoloCard from "@/components/HoloCard/HoloCard.vue";
import HorizontalScroll from "@/components/HorizontalScroll/HorizontalScroll.vue";

const photos = [
  { src: "/img/exhibition/tower-dusk.webp", alt: "暮色中亮起橙色灯光的东京塔", ratio: 1920 / 1280 },
  { src: "/img/exhibition/shibuya.webp", alt: "涩谷中心街的霓虹招牌", ratio: 1920 / 1260 },
  { src: "/img/exhibition/tower-night.webp", alt: "夜空下的东京塔与城市灯火", ratio: 1280 / 1920 },
];
</script>
