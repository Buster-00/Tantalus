<template>
  <svg
    ref="svgRef"
    class="hex-transition"
    :style="svgStyle"
    aria-hidden="true"
  >
    <defs>
      <polygon :id="polygonId" :points="hexPoints" :fill="cellColor" />
    </defs>
  </svg>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import gsap from "gsap";

/**
 * 六边形蜂窝过渡动画
 * 对外能力：play() 播放揭示动画；hide() 收起；reset() 立即隐藏。
 * 事件：complete（揭示完成）、hidden（收起完成）。
 */
const props = defineProps({
  // 六边形半径（用户单位），决定单个大小与整体密度
  radius: { type: Number, default: 50 },
  // 列 / 行之间的额外间隙
  gapX: { type: Number, default: 0 },
  gapY: { type: Number, default: 0 },
  // 是否自动铺满；false 时用 row / col 固定居中
  fillScreen: { type: Boolean, default: true },
  row: { type: Number, default: 15 },
  col: { type: Number, default: 15 },
  // 动画时长（秒）与自动播放延迟（秒）
  duration: { type: Number, default: 0.5 },
  delay: { type: Number, default: 0 },
  // 每个六边形的错峰（秒）
  stagger: { type: Number, default: 0 },
  // 挂载后是否自动播放
  autoPlay: { type: Boolean, default: false },
  // 是否作为全屏遮罩（fixed）；false 则在父级定位容器内铺满（absolute）
  overlay: { type: Boolean, default: true },
  // 颜色 / 线宽
  strokeColor: { type: String, default: "#9ca3af" },
  strokeWidth: { type: Number, default: 0.8 },
  cellColor: { type: String, default: "#171717" },
});

const emit = defineEmits(["complete", "hidden"]);

const svgRef = ref(null);
const blocks = [];

const polygonId = `hex-${Date.now().toString(36)}-${Math.random()
  .toString(36)
  .slice(2, 8)}`;

// 尖顶六边形几何（半径 -> 顶点、间距、周长）
const perimeter = computed(() => 6 * props.radius);
const stepXBase = computed(() => Math.sqrt(3) * props.radius);
const stepYBase = computed(() => props.radius * 1.5);

const hexPoints = computed(() => {
  const r = props.radius;
  const half = (Math.sqrt(3) / 2) * r;
  const round = (n) => Math.round(n * 100) / 100;
  return [
    [0, -r],
    [half, -r / 2],
    [half, r / 2],
    [0, r],
    [-half, r / 2],
    [-half, -r / 2],
  ]
    .map(([x, y]) => `${round(x)},${round(y)}`)
    .join(" ");
});

const svgStyle = computed(() => ({
  position: props.overlay ? "fixed" : "absolute",
  "--hex-dash": `${perimeter.value}`,
  "--hex-stroke": props.strokeColor,
  "--hex-stroke-width": `${props.strokeWidth}`,
}));

let tween = null;
let autoPlayTimer = null;
let resizeTimer = null;

function clearBlocks() {
  blocks.length = 0;
  svgRef.value?.querySelectorAll(":scope > g").forEach((g) => g.remove());
}

function addBlock(parent, x, y) {
  const NS = "http://www.w3.org/2000/svg";
  const use = document.createElementNS(NS, "use");
  use.setAttribute("class", "hex-cell");
  use.setAttribute("href", `#${polygonId}`);
  use.setAttribute("x", `${x}`);
  use.setAttribute("y", `${y}`);
  parent.appendChild(use);
  blocks.push(use);
}

function buildFilled(NS, vw, vh) {
  const stepX = stepXBase.value + props.gapX;
  const stepY = stepYBase.value + props.gapY;
  const half = stepXBase.value / 2;
  const cols = Math.ceil(vw / stepX) + 2;
  const rows = Math.ceil(vh / stepY) + 2;
  const isOdd = (n) => (((n % 2) + 2) % 2) === 1;

  const g = document.createElementNS(NS, "g");
  // 从视口外一圈（-1）开始铺，可视区域完全落在图案内部，不留缝
  for (let l = -1; l <= rows; l++) {
    const offsetX = isOdd(l) ? half : 0;
    for (let r = -1; r <= cols; r++) {
      addBlock(g, r * stepX + offsetX, l * stepY + props.gapY / 2);
    }
  }
  svgRef.value.appendChild(g);
}

function buildFixed(NS) {
  const stepX = stepXBase.value + props.gapX;
  const stepY = stepYBase.value + props.gapY;
  const half = stepXBase.value / 2;

  const g = document.createElementNS(NS, "g");
  for (let l = 0; l < props.row; l++) {
    const offsetX = l % 2 === 1 ? half : 0;
    for (let r = 0; r < props.col; r++) {
      addBlock(g, r * stepX + offsetX, l * stepY);
    }
  }
  svgRef.value.appendChild(g);

  return {
    x: -half,
    y: -props.radius,
    w: stepX * (props.col - 1) + half + stepXBase.value,
    h: stepY * (props.row - 1) + 2 * props.radius,
  };
}

function layout() {
  const svg = svgRef.value;
  if (!svg) return;
  const rect = svg.getBoundingClientRect();
  const vw = Math.max(1, Math.round(rect.width));
  const vh = Math.max(1, Math.round(rect.height));
  const NS = "http://www.w3.org/2000/svg";

  clearBlocks();

  if (props.fillScreen) {
    svg.setAttribute("viewBox", `0 0 ${vw} ${vh}`);
    buildFilled(NS, vw, vh);
  } else {
    const bbox = buildFixed(NS);
    svg.setAttribute("viewBox", `${bbox.x} ${bbox.y} ${bbox.w} ${bbox.h}`);
  }
}

// 播放：从隐藏状态双向随机描边生长 + 填充淡入
function play() {
  if (!blocks.length) return;
  tween?.kill();
  gsap.set(blocks, {
    strokeOpacity: 0,
    fillOpacity: 0,
    strokeDashoffset: () =>
      Math.random() > 0.5 ? -perimeter.value : perimeter.value,
  });
  tween = gsap.to(blocks, {
    strokeDashoffset: 0,
    strokeOpacity: 1,
    fillOpacity: 1,
    duration: props.duration,
    ease: "power4.out",
    stagger: props.stagger,
    onComplete: () => emit("complete"),
  });
}

// 收起：淡出到隐藏
function hide() {
  if (!blocks.length) {
    emit("hidden");
    return;
  }
  tween?.kill();
  tween = gsap.to(blocks, {
    strokeOpacity: 0,
    fillOpacity: 0,
    duration: props.duration,
    ease: "power2.in",
    onComplete: () => emit("hidden"),
  });
}

// 立即回到隐藏态
function reset() {
  tween?.kill();
  tween = null;
  gsap.set(blocks, {
    strokeOpacity: 0,
    fillOpacity: 0,
    strokeDashoffset: perimeter.value,
  });
}

function handleResize() {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    layout();
    reset();
  }, 120);
}

onMounted(() => {
  layout();
  reset();
  window.addEventListener("resize", handleResize);
  if (props.autoPlay) {
    autoPlayTimer = setTimeout(() => play(), Math.max(0, props.delay) * 1000);
  }
});

onBeforeUnmount(() => {
  tween?.kill();
  clearTimeout(autoPlayTimer);
  clearTimeout(resizeTimer);
  window.removeEventListener("resize", handleResize);
  clearBlocks();
});

defineExpose({ play, hide, reset });
</script>

<style scoped>
.hex-transition {
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.hex-transition :deep(.hex-cell) {
  stroke: var(--hex-stroke);
  stroke-width: var(--hex-stroke-width);
  stroke-dasharray: var(--hex-dash);
  stroke-dashoffset: var(--hex-dash);
  stroke-opacity: 0;
  fill-opacity: 0;
}
</style>
