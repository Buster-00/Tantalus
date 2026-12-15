<template>
  <div class="relative">
    <!-- 顶部居中的 Gooey 导航（z-50 需高于 Hero 内容层 z-40，否则被透明遮罩盖住无法点击） -->
    <div class="pointer-events-none absolute inset-x-0 top-6 z-50 flex justify-center">
      <GooeyNav
        class="pointer-events-auto"
        theme="light"
        size="md"
        :initial-active-index="1"
        :items="navItems"
        @change="handleNavChange"
      />
    </div>

    <Hero />
    <About />
    <Features />
    <StoryCard />
  </div>
</template>

<script setup>
import StoryCard from "@/components/StoryCard.vue";
import About from "@/components/About.vue";
import Features from "@/components/Features.vue";
import Hero from "@/components/Hero.vue";
import GooeyNav from "@/components/GooeyNav/GooeyNav.vue";
import { useRouter } from "vue-router";

const router = useRouter();

const navItems = [
  { label: "首页", href: "/" },
  { label: "文章", href: "/pageFirst" },
  { label: "关于", href: "/about" },
  { label: "联系", href: "/contact" },
];

function handleNavChange(_index, item) {
  console.log(item)
  if (item?.href) router.push(item.href);
}
</script>
