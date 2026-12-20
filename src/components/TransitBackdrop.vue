<template>
  <div class="signage" aria-hidden="true">
    <svg width="0" height="0" style="position: absolute">
      <defs>
        <g id="metro-ticket">
          <path d="M6 10h22v35H6zm4 5v13h14V15z" fill-rule="evenodd" />
          <circle cx="46" cy="20" r="7" />
          <path d="M39 30q9-4 15 0l4 7v20H36V41l-5 1-11-8 4-5 8 5z" />
        </g>
        <g id="metro-train">
          <rect x="13" y="9" width="38" height="40" rx="8" />
          <path d="M19 49l-7 8h8l5-8h14l5 8h8l-7-8" />
          <path fill="#104960" d="M18 18h28v16H18zM26 12h12v3H26z" />
          <circle cx="22" cy="41" r="3" fill="#104960" />
          <circle cx="42" cy="41" r="3" fill="#104960" />
        </g>
        <g id="metro-info">
          <circle cx="32" cy="16" r="6" />
          <path d="M22 26h15v22h6v5H21v-5h6V31h-5z" />
        </g>
        <g id="metro-exit">
          <path
            d="M8 9h29v11h-5v-6H13v36h19v-6h5v11H8zM23 29h24l-8-8 4-4 15 15-15 15-4-4 8-8H23z"
          />
        </g>
      </defs>
    </svg>
    <div v-for="(line, index) in lines" :key="index" class="belt">
      <div class="rail">
        <div v-for="copy in 2" :key="copy" class="sequence">
          <div v-for="[icon, ja, en, zh] in line" :key="ja" class="sign">
            <svg class="mark" viewBox="0 0 64 64">
              <path
                d="M18 48C-2 2 25 21 40 36S19 53 26 35 69 1 46 48"
                fill="none"
                stroke="white"
                stroke-width="5"
                stroke-linecap="round"
              />
            </svg>
            <svg class="pic" viewBox="0 0 64 64">
              <use :href="'#metro-' + icon" />
            </svg>
            <div>
              <b lang="ja">{{ ja }}</b
              ><small>{{ en }}　{{ zh }}</small>
            </div>
            <svg class="arrow" viewBox="0 0 40 40">
              <path
                d="M4 20h31M22 7l13 13-13 13"
                fill="none"
                stroke="currentColor"
                stroke-width="5"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const lines = [
  [
    ["ticket", "きっぷ・チャージ", "Tickets & Recharge", "售票・充值"],
    ["train", "大厦線 のりば", "Dasha Line", "大厦线站台"],
    ["info", "総合案内", "Information", "问讯处"],
    ["exit", "中央改札", "Central Gate", "中央检票口"],
  ],
  [
    ["exit", "東口 出口", "East Exit", "东出口"],
    ["train", "電車のりかえ", "Transfer", "换乘"],
    ["ticket", "定期券うりば", "Railway Pass", "月票发售处"],
    ["info", "駅構内図", "Station Map", "车站地图"],
  ],
];
</script>

<style scoped>
.signage {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  font-size: clamp(12px, min(1.42vw, 2.45svh), 30px);
  mask-image: radial-gradient(
    ellipse calc(var(--diameter) * 1.85) calc(var(--diameter) * 1.15) at 50% 50%,
    transparent 28%,
    #0005 56%,
    black 100%
  );
}
.belt {
  position: absolute;
  top: 32%;
  transform: translateY(-50%);
  opacity: 0.44;
}
.belt:last-child {
  top: 53%;
  opacity: 0.31;
}
.rail,
.sequence,
.sign {
  display: flex;
  align-items: center;
  width: max-content;
}
.rail {
  animation: travel 46s linear infinite;
  will-change: transform;
}
.belt:last-child .rail {
  animation-direction: reverse;
  animation-duration: 54s;
  animation-delay: -11s;
}
.sequence {
  min-width: 100vw;
  justify-content: space-around;
}
.sign {
  width: 28em;
  height: 4.7em;
  border: 0.2em solid #879196;
  margin: 0 1.25em;
  padding: 0 0.5em;
  white-space: nowrap;
  background: white;
  font-family: Arial, "Yu Gothic", "Microsoft YaHei", sans-serif;
}
.mark,
.pic {
  width: 3.45em;
  height: 3.45em;
  border-radius: 0.12em;
  fill: white;
}
.mark {
  background: #00a9bb;
  margin-right: 0.12em;
}
.pic {
  background: #104960;
  margin-right: 0.65em;
}
b,
small {
  display: block;
  font-weight: 800;
  line-height: 1.14;
}
b {
  font-size: 1.6em;
  letter-spacing: -0.045em;
}
small {
  font-size: 0.9em;
}
.arrow {
  width: 2.1em;
  margin-left: auto;
}
.belt:last-child .arrow {
  transform: rotate(180deg);
}
@keyframes travel {
  to {
    transform: translateX(-50%);
  }
}
@media (max-aspect-ratio: 4/5) {
  .belt {
    top: 26%;
  }
  .belt:last-child {
    top: 64%;
  }
}
@media (prefers-reduced-motion: reduce) {
  .rail {
    animation: none;
  }
}
</style>
