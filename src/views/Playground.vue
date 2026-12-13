<template>
  <div class="relative h-dvh w-screen overflow-hidden">
    <loadingTrans ref="loaderRef" text="LOADING" :start-visible="false" />
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import PageFirst from "@/pages/pageFirst.vue";
import PageSecond from "@/pages/pageSecond.vue";
import loadingTrans from "@/pages/loadingTrans.vue";
import { useRouter } from "vue-router";

const loaderRef = ref(null);
const current = ref("first");
const router = useRouter()

let busy = false;

// 点击任意一页：遮罩盖上 → 切换页面 → 遮罩滑出
async function switchTo() {
  const loader = loaderRef.value;
  if (busy || !loader) return;
  busy = true;

  await loader.cover();
  current.value = current.value === "first" ? "second" : "first";
  await loader.reveal();

  busy = false;
}

onMounted(() => {
  router.push('/pageFirst')
})
</script>
