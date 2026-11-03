<template>
  <div class="min-h-screen bg-violet-50 px-4 py-24 sm:px-10">
    <div class="mx-auto max-w-3xl">
      <div class="mb-10">
        <h1 class="special-font font-zentry text-4xl font-black uppercase text-black">
          我写的一些文章
        </h1>
        <p class="mt-1 font-robert-regular text-sm text-muted-foreground">
          共 {{ articles.length }} 篇
        </p>
      </div>

      <div v-if="articles.length">
        <AnimatedContent
          v-for="(item, index) in articles"
          :key="item.slug"
          class="mb-4"
          :distance="24"
          :duration="0.7"
          :delay="index * 0.08"
          :threshold="0.05"
        >
          <router-link :to="`/articles/${item.slug}`" class="block">
            <SpotlightCard
              class-name="!rounded-xl !p-6 border-border bg-white transition-colors hover:border-primary/30"
              spotlight-color="rgba(87, 36, 255, 0.10)"
            >
              <div class="flex items-baseline justify-between gap-4">
                <h2 class="font-zentry text-xl font-semibold text-black">
                  {{ item.title }}
                </h2>
                <span class="shrink-0 text-xs text-muted-foreground">
                  {{ formatDate(item.date) }}
                </span>
              </div>

              <p v-if="item.description" class="mt-2 text-sm leading-relaxed text-muted-foreground">
                {{ item.description }}
              </p>

              <div v-if="item.tags.length" class="mt-3 flex flex-wrap gap-2">
                <span
                  v-for="tag in item.tags"
                  :key="tag"
                  class="rounded-full bg-primary/5 px-2.5 py-0.5 text-xs text-primary"
                >
                  {{ tag }}
                </span>
              </div>
            </SpotlightCard>
          </router-link>
        </AnimatedContent>
      </div>

      <div
        v-else
        class="flex flex-col items-center justify-center py-24 text-center"
      >
        <Icon icon="lucide:file-text" class="mb-4 size-12 text-muted-foreground/40" />
        <p class="text-sm text-muted-foreground">
          还没有文章，往 src/articles/ 里放 .md 文件即可
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Icon } from "@iconify/vue";
import AnimatedContent from "@/components/AnimatedContent/AnimatedContent.vue";
import SpotlightCard from "@/components/SpotlightCard/SpotlightCard.vue";
import { articles, formatDate } from "@/lib/articles.js";
</script>
