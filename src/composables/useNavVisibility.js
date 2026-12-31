import { computed, ref, watch } from "vue";
import { useEventListener, useWindowScroll } from "@vueuse/core";

/** 根据滚动位置和鼠标位置返回导航栏可见状态及容器引用。 */
export function useNavVisibility(hideAfter = 0) {
  const navContainerRef = ref(null);
  const { y } = useWindowScroll();
  const visibleByScroll = ref(true);
  const hovering = ref(false);
  const isNavVisible = computed(() => visibleByScroll.value || hovering.value);

  watch(y, (position) => {
    if (position <= 0) visibleByScroll.value = true;
    else if (position > hideAfter) visibleByScroll.value = false;
  }, { immediate: true });

  useEventListener(window, "pointermove", ({ pointerType, clientY }) => {
    const limit = isNavVisible.value ? navContainerRef.value?.offsetHeight : 24;
    hovering.value = pointerType === "mouse" && clientY < limit;
  });
  const clearHover = () => { hovering.value = false; };
  useEventListener(document, "pointerleave", clearHover);
  useEventListener(window, "blur", clearHover);

  return { navContainerRef, isNavVisible };
}
