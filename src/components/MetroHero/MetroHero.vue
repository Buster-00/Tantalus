<template>
  <section class="metro">
    <svg class="wall" aria-hidden="true" width="100%" height="100%">
      <defs>
        <g id="rail">
          <rect x="-14" y="-17" width="28" height="29" rx="6" />
          <path d="M-9 12l-6 7h5l6-7m13 0 6 7h-5l-6-7M-6-21H6v3H-6z" />
          <rect x="-11" y="-10" width="22" height="11" rx="2" fill="white" />
          <circle cx="-8" cy="6" r="2" fill="white" />
          <circle cx="8" cy="6" r="2" fill="white" />
        </g>
        <g id="walker" fill="none" stroke="black" stroke-width="2">
          <circle cy="-16" r="5" />
          <path
            d="M-5 8h-5V-5Q-10-10-5-10H5Q10-10 10-5V8H5M-5-3V20H5V-3M0 6V20"
          />
        </g>
        <g id="bird">
          <path
            d="M-21 4Q-21-8-8-15L2-23V-17L9-20V-14C30-4 23 23 0 22Q-21 22-21 4"
          />
          <path fill="white" d="M0-6C-17-19-26 19 0 19S17-19 0-6" />
          <circle cx="-9" cy="1" r="2.4" />
          <circle cx="9" cy="1" r="2.4" />
          <path
            d="M-9 8Q0-1 9 8Q0 13-9 8Z"
            fill="none"
            stroke="black"
            stroke-width="1.7"
          />
        </g>
        <g id="direction">
          <circle r="17" />
          <path fill="white" d="M-17-3H2L-6-12H2L14 0 2 12H-6L2 3H-17Z" />
        </g>
        <pattern
          id="stops"
          width="400"
          height="200"
          patternUnits="userSpaceOnUse"
        >
          <use href="#bird" x="40" y="30" />
          <use href="#direction" x="140" y="30" />
          <use href="#bird" x="240" y="30" />
          <use href="#direction" transform="translate(340 30) rotate(180)" />
          <use href="#walker" x="90" y="80" />
          <use href="#rail" x="190" y="80" />
          <use href="#walker" transform="translate(290 80) rotate(180)" />
          <circle cx="380" cy="80" r="17" />
          <text
            x="376"
            y="91"
            font-family="Georgia"
            font-size="32"
            font-weight="bold"
            fill="white"
          >
            i
          </text>
          <use href="#bird" x="140" y="130" />
          <use href="#bird" x="340" y="130" />
          <path
            d="M24 128a16 16 0 0 1 32 0M24 132a16 16 0 0 0 32 0M224 128a16 16 0 0 1 32 0M224 132a16 16 0 0 0 32 0"
            fill="none"
            stroke="black"
            stroke-width="5"
          />
          <use href="#walker" x="190" y="180" />
          <use href="#rail" x="90" y="180" />
          <use href="#walker" transform="translate(380 180) rotate(180)" />
          <circle cx="290" cy="180" r="17" />
          <text
            x="286"
            y="191"
            font-family="Georgia"
            font-size="32"
            font-weight="bold"
            fill="white"
          >
            i
          </text>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#stops)" />
    </svg>
    <div class="portrait" aria-hidden="true"></div>
    <div class="boots" aria-hidden="true"></div>
    <nav aria-label="主导航">
      <RouterLink to="/" class="brand" aria-label="49 首页"
        ><svg viewBox="-24 -24 48 48"><use href="#bird" /></svg
        ><b>49</b></RouterLink
      >
      <RouterLink v-for="link in links" :key="link.path" :to="link.path">{{
        link.name
      }}</RouterLink>
    </nav>
    <div class="lockup">
      <h1>
        <svg
          class="title-mark"
          role="img"
          aria-label="大厦"
          viewBox="0 0 224 104"
        >
          <path
            d="M8 25H45V3H64V25H101V43H66Q72 70 105 85L93 102Q67 91 54 64Q41 90 13 102L2 85Q37 70 43 43H8Z"
          />
          <path
            fill-rule="evenodd"
            d="M114 4H219V17H132V57Q132 85 121 102L107 90Q114 77 114 54Z
M136 21H215V31H181L179 35H211V70H163L159 74H211V81L194 91L219 92L213 103Q190 102 174 98Q154 103 132 103L127 93L155 91L149 87L137 91L130 82Q143 77 148 70H138V35H163L165 31H136Z
M154 42V45H195V42Z M154 51V54H195V51Z M154 60V63H195V60Z M162 81L174 87L187 81Z"
          /></svg
        ><b>49</b>
      </h1>
      <div class="caption">
        DASHA ― PERSONAL LOG
        <svg viewBox="0 0 100 50" aria-hidden="true">
          <use href="#rail" x="23" y="26" />
          <use href="#bird" x="75" y="25" />
        </svg>
      </div>
      <RouterLink class="entry" to="/articles"
        >进入文章 <span>→</span></RouterLink
      >
    </div>
    <div class="line">
      <RouterLink
        v-for="link in links"
        :key="link.path"
        :to="link.path"
        :aria-label="link.name"
      />
      01 / 04
    </div>
    <button type="button" aria-label="向下浏览" @click="scrollDown">
      <svg viewBox="0 0 32 20">
        <path
          d="M2 2L16 16 30 2"
          stroke="currentColor"
          stroke-width="5"
          fill="none"
        />
      </svg>
    </button>
  </section>
</template>

<script setup>
const links = [
  { name: "HOME", path: "/" },
  { name: "ARTICLES", path: "/articles" },
  { name: "ABOUT", path: "/about" },
  { name: "CONTACT ↗", path: "/contact" },
];
function scrollDown() {
  document
    .getElementById("about")
    ?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
}
</script>

<style scoped>
.metro {
  --accent: #ed1016;
  --bar: clamp(58px, 8.2svh, 94px);
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: white;
  height: 100svh;
  min-height: 420px;
  font-family: Arial, sans-serif;
  color: black;
}
.wall,
.portrait,
.boots {
  position: absolute;
  pointer-events: none;
  z-index: -1;
}
.wall {
  opacity: 0.14;
  mask-image: radial-gradient(
    ellipse 32% 32% at 50% 55%,
    transparent 30%,
    black 100%
  );
}
.portrait,
.boots {
  background: url("./commuter.png") no-repeat;
  background-size: 100% 100%;
  width: min(100vw, 185svh);
  aspect-ratio: 1672/941;
}
.portrait {
  left: 0;
  top: var(--bar);
  transform: translateY(-8.5%);
  clip-path: inset(0 49% 55% 0);
  filter: drop-shadow(2vw 2.5vh #0003);
}
.boots {
  bottom: -1px;
  right: 0;
  clip-path: inset(43% 0 0 54%);
}
nav,
.brand,
.caption,
h1,
.entry,
.line {
  display: flex;
  align-items: center;
}
nav {
  height: var(--bar);
  background: white;
  border-bottom: 2px solid;
  gap: 3vw;
  padding: 0 3.4%;
  font-size: clamp(13px, 1.44vw, 26px);
  font-weight: 1000;
  letter-spacing: -0.04em;
}
.brand {
  margin-right: auto;
  gap: 0.15em;
  font-size: min(3.5vw, 6svh);
  line-height: 1;
}
.brand svg {
  width: 1.15em;
}
.brand b,
h1 b {
  font-weight: 1000;
  letter-spacing: -0.09em;
  -webkit-text-stroke: 0.045em;
}
.brand b {
  transform: skewX(-13deg);
}
nav a:nth-child(2)::before {
  content: "";
  display: inline-block;
  width: 0.75em;
  height: 0.75em;
  background: var(--accent);
  border-radius: 50%;
  margin-right: 0.24em;
}
nav a:hover,
button:hover {
  color: var(--accent);
}
.lockup {
  position: absolute;
  top: 55%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: min(44vw, 78svh);
  width: 1em;
  text-align: center;
}
h1 {
  justify-content: space-around;
  line-height: 1;
  padding-bottom: 0.032em;
  border-bottom: 0.004em solid;
}
.title-mark {
  width: 0.602em;
  transform: skew(-10deg);
  overflow: visible;
}
h1 b {
  font-size: 0.126em;
  position: relative;
  display: grid;
  place-items: center;
  width: 2.04em;
  height: 2.04em;
  padding-right: 0.09em;
}
h1 b::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 0.24em solid var(--accent);
  mask-image: linear-gradient(black 45%, transparent 45% 55%, black 55%);
}
.caption {
  justify-content: center;
  font:
    900 0.034em/1 Arial,
    sans-serif;
  letter-spacing: 0.32em;
  margin: 0.52em 0 1.55em;
  white-space: nowrap;
  -webkit-text-stroke: 0.04em;
}
.caption svg {
  width: 4em;
  margin-left: 1.4em;
}
.entry {
  width: max-content;
  margin: auto;
  gap: 0.55em;
  padding: 0.49em 1.35em;
  background: black;
  color: white;
  border-radius: 3em;
  font:
    900 max(15px, 0.04em)/1 "Microsoft YaHei",
    sans-serif;
  letter-spacing: 0.06em;
}
.entry span {
  font: bold 1.35em/0.85 Arial;
}
.entry:hover {
  background: var(--accent);
}
.line,
button {
  position: absolute;
  bottom: 3%;
  height: 36px;
}
.line {
  left: 2%;
  font-weight: 900;
  font-size: clamp(12px, 1.3vw, 22px);
}
.line a {
  width: 2.3em;
  height: 100%;
  display: grid;
  place-items: center;
  position: relative;
}
.line a::after {
  content: "";
  width: 1em;
  height: 1em;
  border-radius: 100%;
  border: 2px solid var(--accent);
  background: white;
  z-index: 1;
}
.line a:first-child::after,
.line a:hover::after {
  background: var(--accent);
}
.line a:not(:last-of-type)::before {
  content: "";
  position: absolute;
  left: 50%;
  width: 100%;
  height: 2px;
  background: var(--accent);
}
button {
  left: 50%;
  transform: translateX(-50%);
  width: 44px;
  padding: 6px;
}
@media (max-aspect-ratio: 6/5) {
  .portrait {
    width: min(155vw, 166svh);
  }
  .boots {
    width: min(135vw, 144svh);
    right: -6%;
  }
  .lockup {
    font-size: 66vw;
    top: 49%;
  }
  .brand {
    font-size: 5vw;
  }
}
@media (max-aspect-ratio: 4/5) {
  .portrait {
    width: min(198vw, 157svh);
    left: -5%;
  }
  .boots {
    width: min(173vw, 130svh);
    right: -15%;
  }
  .lockup {
    font-size: min(83vw, 61svh);
    top: 48%;
  }
  .wall {
    transform: scale(0.7);
    transform-origin: top left;
    width: 150%;
    height: 150%;
  }
  .line a {
    width: 1.8em;
  }
  button {
    bottom: 10%;
    left: 12%;
  }
}
@media (max-width: 600px) {
  nav {
    font-size: clamp(10px, 2.75vw, 14px);
    gap: 2.7vw;
  }
  .brand {
    font-size: 5.5vw;
  }
}
</style>
