<template>
  <div class="min-h-screen bg-violet-50 px-4 py-24 sm:px-10">
    <div class="mx-auto max-w-3xl">
      <router-link
        to="/articles"
        class="mb-8 inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <Icon icon="lucide:arrow-left" class="size-4" />
        返回文章列表
      </router-link>

      <article v-if="article">
        <header class="mb-8 border-b border-border pb-6">
          <h1 class="font-zentry text-3xl font-bold text-black sm:text-4xl">
            {{ article.title }}
          </h1>
          <div class="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span v-if="article.date">{{ formatDate(article.date) }}</span>
            <span
              v-for="tag in article.tags"
              :key="tag"
              class="rounded-full bg-primary/5 px-2.5 py-0.5 text-xs text-primary"
            >
              {{ tag }}
            </span>
          </div>
        </header>

        <!-- 首段用 ScrollReveal 做逐词渐显 -->
        <ScrollReveal
          v-if="lead"
          container-class-name="!my-0 mb-6"
          text-class-name="!text-lg !font-normal !leading-[1.9] !text-zinc-700"
        >
          {{ lead }}
        </ScrollReveal>

        <div
          class="prose prose-zinc max-w-none prose-headings:font-zentry prose-pre:bg-zinc-900 prose-pre:text-zinc-100"
          v-html="restHtml"
        />
      </article>

      <div v-else class="flex flex-col items-center justify-center py-24 text-center">
        <Icon icon="lucide:file-x" class="mb-4 size-12 text-muted-foreground/40" />
        <p class="text-sm text-muted-foreground">文章不存在</p>
        <router-link to="/articles" class="mt-4 text-sm text-primary hover:underline">
          返回文章列表
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import { Icon } from "@iconify/vue";
import { marked } from "marked";
import ScrollReveal from "@/components/ScrollReveal/ScrollReveal.vue";
import { getArticle, formatDate } from "@/lib/articles.js";

const route = useRoute();

const article = computed(() => getArticle(route.params.slug));

// 按空行切块
const blocks = computed(() => (article.value?.content ?? "").split(/\n\s*\n/));

// 第一个真正的内容块（跳过空块和 HTML 注释）
const leadIndex = computed(() =>
  blocks.value.findIndex((b) => {
    const t = b.trim();
    return t && !t.startsWith("<!--");
  }),
);

const lead = computed(() => {
  const i = leadIndex.value;
  return i >= 0 ? blocks.value[i].trim() : "";
});

// 去掉首段后的其余内容，避免重复展示
const restHtml = computed(() => {
  if (!article.value) return "";

  const i = leadIndex.value;
  if (i < 0) return marked.parse(article.value.content);

  return marked.parse(blocks.value.slice(i + 1).join("\n\n"));
});
</script>
