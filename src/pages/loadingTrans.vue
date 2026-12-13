<template>
    <div ref="containerRef" id="loading">
        <svg viewBox='0 0 50 50'>
            <circle r='25' cx='25' cy='25'></circle>
        </svg>
        <p>LOADING</p>
    </div>
</template>

<script setup>
import { ref } from "vue";

// 通过事件通知父组件，代替 this.$parent.check_loading()
const emit = defineEmits(["check"]);

const containerRef = ref(null);

function trans(next) {
  const conainer = containerRef.value;
  conainer?.classList.remove("loading_out");
  setTimeout(() => {
    next();
    emit("check");
  }, 1000);
}

function out() {
  containerRef.value?.classList.add("loading_out");
}

defineExpose({ trans, out });
</script>

<style scoped>
#loading {
    position: fixed;
    top: 0;
    left: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100vh;
    background-color: #f7f7f7;
    z-index: 100000000;
    transition: 1s ease;
}

#loading svg {
    width: 5rem;
    margin-bottom: 2rem;
    overflow: visible;
    transition: 0.3s ease;
}

#loading svg circle {
    fill: none;
    stroke: #171717;
    stroke-width: 12;
    stroke-dasharray: 160;
    stroke-dashoffset: 160;
    transform-origin: center;
    animation: circle_rotate 3s ease-in infinite;
}

@keyframes circle_rotate {
    0% {
        transform: rotate(0deg);
        stroke-dashoffset: 160;
    }

    100% {
        transform: rotate(360deg);
        stroke-dashoffset: -160;
    }
}

#loading p {
    font-family: sans-serif;
    font-size: 2rem;
    color: #171717;
    font-weight: 900;
    margin: 0;
    transition: 0.3s ease;
}

.loading_out {
    transform: translateY(100%);
}

.loading_out svg,
.loading_out p {
    opacity: 0;
}
</style>
