// Only the initial route participates. Later navigations use LoadingTrans.
export async function trackBoot(route, signal) {
  const screen = document.getElementById("boot-screen");
  if (!screen) return;
  const fill = screen.querySelector("#boot-fill");
  const label = screen.querySelector("#boot-value");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tasks = [];
  if (route.path === "/") {
    const scene = route.query.hero ?? import.meta.env.VITE_HOME_HERO ?? "apple";
    tasks.push(scene === "apple"
      ? import("../components/appleScene.js")
      : import("../components/MetroHero/MetroHero.vue"));
  }
  if (document.readyState !== "complete") {
    tasks.push(new Promise(resolve => window.addEventListener("load", resolve, { once: true, signal })));
  }
  // Force layout before asking for the fonts used by this route.
  document.body.getBoundingClientRect();
  tasks.push(document.fonts.ready);
  for (const image of document.images) {
    if (image.loading !== "lazy" && image.src) tasks.push(image.decode());
  }

  let completed = 0;
  let shown = 0;
  const advance = () => { completed++; };
  // Failed images and fonts must not lock visitors out.
  for (const task of tasks) task.then(advance, advance);

  await new Promise(resolve => {
    let frame;
    let last = performance.now();
    function render(now) {
      const target = 100 * completed / tasks.length;
      shown = reduced ? target : Math.min(target, shown + (now - last) / 5);
      last = now;
      const value = Math.floor(shown);
      screen.setAttribute("aria-valuenow", String(value));
      label.textContent = value + "%";
      fill.style.transform = 'scaleX(' + shown / 100 + ')';
      if (value === 100) resolve();
      else frame = requestAnimationFrame(render);
    }
    signal.addEventListener("abort", () => {
      cancelAnimationFrame(frame);
      resolve();
    }, { once: true });
    frame = requestAnimationFrame(render);
  });
}
