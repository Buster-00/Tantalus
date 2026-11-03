<template>
  <div
    class="pointer-events-none absolute inset-0 overflow-hidden"
    aria-hidden="true"
  >
    <div class="flex h-full w-full">
      <div
        v-for="i in columnCount"
        :key="i"
        class="relative h-full flex-1 overflow-hidden"
      >
        <!-- 每列内容：两份相同内容，配合 yPercent -50 实现无缝循环 -->
        <div
          :ref="(el) => setColRef(el, i - 1)"
          class="absolute inset-x-0 top-0 flex flex-col items-center will-change-transform"
        >
          <div
            v-for="n in itemCount"
            :key="n"
            class="flex shrink-0 items-center justify-center"
            :style="{
              paddingTop: `${gapY / 2}px`,
              paddingBottom: `${gapY / 2}px`,
              opacity,
            }"
          >
            <img
              src="/img/duck-clean.png"
              :width="iconSize"
              :height="iconSize"
              alt=""
              draggable="false"
              class="select-none"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted } from "vue";
import gsap from "gsap";

const props = defineProps({
  // 列数（桌面端）
  columns: { type: Number, default: 9 },
  // 单个图标尺寸（桌面端）
  size: { type: Number, default: 120 },
  // 图标上下间距
  gapY: { type: Number, default: 28 },
  // 滚动速度范围（px/s）
  minSpeed: { type: Number, default: 18 },
  maxSpeed: { type: Number, default: 60 },
  // 整体透明度
  opacity: { type: Number, default: 0.18 },
});

const isNarrow = (window.innerWidth || 1200) < 768;

// 窄屏减少列数、缩小图标，避免图标被列宽裁切
const columnCount = isNarrow ? Math.min(props.columns, 5) : props.columns;
const iconSize = isNarrow ? Math.round(props.size * 0.6) : props.size;

// 每一"份"的图标数量：保证一份高度 >= 容器高度，循环才无缝
const perSet = Math.max(
  4,
  Math.ceil((window.innerHeight || 800) / (iconSize + props.gapY)) + 1,
);

// 两份内容拼接
const itemCount = perSet * 2;

const colRefs = [];
const tweens = [];

function setColRef(el, index) {
  if (el) colRefs[index] = el;
}

function initColumns() {
  tweens.forEach((t) => t.kill());
  tweens.length = 0;

  colRefs.forEach((el, index) => {
    if (!el) return;

    // 实际移动距离 = 总高度的一半（一份内容）
    const setHeight = el.scrollHeight / 2;
    if (setHeight <= 0) return;

    const speed = gsap.utils.random(props.minSpeed, props.maxSpeed);
    const duration = setHeight / speed;

    // 奇偶列方向交替，上下错开
    const up = index % 2 === 0;

    const tween = up
      ? gsap.fromTo(
          el,
          { yPercent: 0 },
          { yPercent: -50, duration, ease: "none", repeat: -1 },
        )
      : gsap.fromTo(
          el,
          { yPercent: -50 },
          { yPercent: 0, duration, ease: "none", repeat: -1 },
        );

    // 随机起始进度，让各列完全错开
    tween.progress(Math.random());

    tweens.push(tween);
  });
}

onMounted(() => {
  initColumns();
});

onBeforeUnmount(() => {
  tweens.forEach((t) => t.kill());
  tweens.length = 0;
});
</script>
