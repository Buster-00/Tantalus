<template>
  <div class="relative">
    <AutoHideNavBar />
    <AppleHero v-if="hero === 'apple'" />
    <MetroHero v-else />
    <About />
    <ExhibitionPage />
    <Features />
    <StoryCard />
  </div>
</template>

<script setup>
import { computed, defineAsyncComponent } from "vue";
import { useRoute } from "vue-router";
import StoryCard from "@/components/StoryCard.vue";
import About from "@/components/About.vue";
import Features from "@/components/Features.vue";
import AppleHero from "@/components/AppleHero.vue";
import AutoHideNavBar from "@/components/AutoHideNavBar/AutoHideNavBar.vue";
import ExhibitionPage from "./ExhibitionPage.vue";

const MetroHero = defineAsyncComponent(
  () => import("@/components/MetroHero/MetroHero.vue"),
);
const route = useRoute();
const hero = computed(
  () => route.query.hero ?? import.meta.env.VITE_HOME_HERO ?? "apple",
);
</script>
