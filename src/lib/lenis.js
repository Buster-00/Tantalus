import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let lenis = null;
let ticker = null;

// 启动 Lenis（全局单例），并与 GSAP ScrollTrigger 同步
export function startLenis() {
  if (lenis) return lenis;

  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });

  // 让 ScrollTrigger 跟随 Lenis 的滚动进度
  lenis.on("scroll", ScrollTrigger.update);

  // 用 GSAP 的 ticker 驱动 Lenis 的 raf（time 单位是秒 -> 转毫秒）
  ticker = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(ticker);
  gsap.ticker.lagSmoothing(0);

  return lenis;
}

export function stopLenis() {
  if (!lenis) return;
  if (ticker) gsap.ticker.remove(ticker);
  lenis.destroy();
  lenis = null;
  ticker = null;
}

export function getLenis() {
  return lenis;
}
