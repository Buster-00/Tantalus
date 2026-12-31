<template>
  <div class="relative min-h-screen w-screen overflow-x-clip">
    <!-- 页面内容：启动过渡期间隐藏，结束后淡入 -->
    <div
      :inert="booting" class="transition-opacity duration-500"
      :class="booting ? 'pointer-events-none opacity-0' : 'opacity-100'"
    >
      <NavBar v-if="$route.path !== '/'" />
      <router-view class="size-full" />
      <LoadingTrans ref="loadingTransRef" @check="checkLoading"/>
    </div>

    <!-- 打开网页时的多边形过渡 -->
    <HexGridTransition
      v-if="showTransition"
      ref="transitionRef" style="z-index: 2"
      :overlay="true"
      :radius="50"
      :duration="0.6"
      :stagger="0.0008"
      :auto-play="false"
      @complete="onTransitionComplete"
      @hidden="onTransitionHidden"
    />
  </div>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import NavBar from "./components/Navbar.vue";
import { trackBoot } from "./lib/trackBoot.js";
import HexGridTransition from "./components/HexGridTransition.vue";
import LoadingTrans from "./pages/loadingTrans.vue";
import { useRouter } from "vue-router";

const transitionRef = ref(null);
const loadingTransRef = ref(null)
const showTransition = ref(true);
const booting = ref(true);
const router = useRouter()

const controller = new AbortController();
let timer;
let removeGuard;

function finishBoot() {
  clearTimeout(timer);
  controller.abort();
  document.getElementById("boot-screen")?.remove();
  booting.value = false;
  showTransition.value = false;
}

function onTransitionComplete() {
  document.getElementById("boot-screen")?.remove();
  booting.value = false;
  transitionRef.value?.hide();
}

function onTransitionHidden() {
  finishBoot();
}

function checkLoading() {
  loadingTransRef.value?.out();
}

onMounted(async () => {
  await router.isReady();
  await nextTick();
  if (controller.signal.aborted) return;
  removeGuard = router.beforeEach((to, from, next) => loadingTransRef.value?.trans(next));
  timer = setTimeout(finishBoot, 30000);
  await trackBoot(router.currentRoute.value, controller.signal);
  if (controller.signal.aborted) return;
  clearTimeout(timer);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return finishBoot();
  timer = setTimeout(finishBoot, 4000);
  transitionRef.value?.play();
});

onBeforeUnmount(() => {
  removeGuard?.();
  finishBoot();
});
</script>
