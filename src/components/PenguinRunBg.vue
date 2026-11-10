<template>
  <div
    ref="rootRef"
    class="pointer-events-none absolute inset-0 overflow-hidden"
    aria-hidden="true"
  >
    <!-- 整齐点阵：整体朝右上 45° 平移；平移一个格距后点阵与自身重合，循环无缝 -->
    <div ref="gridRef" class="absolute left-0 top-0 will-change-transform">
      <div
        v-for="(cell, i) in cells"
        :key="i"
        class="absolute"
        :style="{
          left: `${cell.x}px`,
          top: `${cell.y}px`,
          width: `${iconSize}px`,
          height: `${iconSize}px`,
          opacity,
        }"
      >
        <img
          src="/img/duck-clean.png"
          alt=""
          draggable="false"
          class="h-full w-full select-none"
        />
      </div>
    </div>

    <!-- 正中央：红色圆圈框住的 49（静止不动） -->
    <div
      class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
      style="opacity: 0.9"
    >
      <div
        class="flex h-28 w-28 items-center justify-center rounded-full border-2 border-[#ff1a1a] text-[#ff1a1a] sm:h-36 sm:w-36 sm:border-[3px]"
      >
        <span class="font-archivo-narrow text-4xl font-bold leading-none sm:text-5xl">
          49
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from "vue";
import gsap from "gsap";

const props = defineProps({
  // 单个图标尺寸（桌面端）
  size: { type: Number, default: 120 },
  // 图标之间的间距，越小越密
  gap: { type: Number, default: 10 },
  // 平移速度 px/s（方向固定为右上 45°）
  speed: { type: Number, default: 42 },
  // 图标透明度
  opacity: { type: Number, default: 0.18 },
});

const rootRef = ref(null);
const gridRef = ref(null);
const cells = ref([]);
const iconSize = ref(props.size);

let tween = null;

function layout() {
  const rect = rootRef.value?.getBoundingClientRect();
  const W = rect?.width || window.innerWidth;
  const H = rect?.height || window.innerHeight;

  const narrow = (window.innerWidth || 1200) < 768;
  const size = narrow ? Math.round(props.size * 0.65) : props.size;
  const gap = narrow ? Math.max(4, Math.round(props.gap * 0.65)) : props.gap;
  iconSize.value = size;

  // 方格间距
  const step = size + gap;
  // 交错（品字）排列：奇数行整体右移半个格距
  const half = step / 2;
  // 交错点阵在 45° 方向上的最小平移周期是 2 格，因此留边也取 2 格
  const margin = step * 2;

  const list = [];
  let row = 0;
  for (let y = -margin; y <= H + margin - size; y += step, row += 1) {
    const offset = row % 2 === 0 ? 0 : half;
    for (let x = -margin + offset; x <= W + margin - size; x += step) {
      list.push({ x, y });
    }
  }
  cells.value = list;

  if (tween) tween.kill();
  if (!gridRef.value) return;

  // 沿 45° 平移两个格距后，交错点阵与自身完全重合 → 无缝循环
  const travel = step * 2;
  gsap.set(gridRef.value, { x: 0, y: 0 });
  tween = gsap.to(gridRef.value, {
    x: travel,
    y: -travel,
    duration: travel / Math.max(1, props.speed),
    ease: "none",
    repeat: -1,
  });
}

onMounted(() => {
  layout();
  window.addEventListener("resize", layout);
});

onBeforeUnmount(() => {
  if (tween) tween.kill();
  window.removeEventListener("resize", layout);
});
</script>
