<template>
  <div class="relative min-h-screen w-screen overflow-x-hidden">
    <!-- 页面内容：启动过渡期间隐藏，结束后淡入 -->
    <div
      class="transition-opacity duration-500"
      :class="booting ? 'pointer-events-none opacity-0' : 'opacity-100'"
    >
      <NavBar v-if="$route.path !== '/'" />
      <router-view class="size-full" />
      <LoadingTrans ref="loadingTransRef" @check="checkLoading"/>
    </div>

    <!-- 打开网页时的多边形过渡 -->
    <HexGridTransition
      v-if="showTransition"
      ref="transitionRef"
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
import { onBeforeUnmount, onMounted, ref } from "vue";
import NavBar from "./components/Navbar.vue";
import Footer from "./components/Footer.vue";
import HexGridTransition from "./components/HexGridTransition.vue";
import LoadingTrans from "./pages/loadingTrans.vue";
import { useRouter } from "vue-router";

const transitionRef = ref(null);
const loadingTransRef = ref(null)
const showTransition = ref(true);
const booting = ref(true);
const router = useRouter()

let holdTimer = null;
let safetyTimer = null;

function finishBoot() {
  clearTimeout(safetyTimer);
  clearTimeout(holdTimer);
  booting.value = false;
  showTransition.value = false;
}

function onTransitionComplete() {
  // 蜂窝铺满后稍作停留，再淡出露出主页
  holdTimer = setTimeout(() => transitionRef.value?.hide(), 250);
}

function onTransitionHidden() {
  finishBoot();
}

function checkLoading() {
  let timer = setInterval(() => {
    if (document.readyState === "complete") {
      clearInterval(timer);
      loadingTransRef.value.out()
    }
  }, 300);
}

onMounted(() => {
  // 子组件在其 onMounted 里已完成 layout，这里直接播放
  transitionRef.value?.play();
  // 兜底：万一过渡没正常结束，最多 4 秒后也进入主页
  safetyTimer = setTimeout(finishBoot, 4000);

  // 绑定router跳转行为
  router.beforeEach((to, from, next) => {
    loadingTransRef.value.trans(next)
  })
});

onBeforeUnmount(() => {
  clearTimeout(holdTimer);
  clearTimeout(safetyTimer);
});
</script>

<style scoped>
body {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100vh;
}
</style>
