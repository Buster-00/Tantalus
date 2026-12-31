<template>
    <div ref="containerRef" id="loading" class="loading_out">
        <img class="loading-logo" src="../components/route49.svg" alt="49" />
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

.loading-logo {
    width: 6rem;
    height: 6rem;
    margin-bottom: 1.5rem;
    transition: opacity 0.3s ease;
}

@media (prefers-reduced-motion: no-preference) {
    #loading:not(.loading_out) .loading-logo {
        animation: spin-logo 1.6s linear infinite;
    }
}

@keyframes spin-logo {
    to { transform: rotate(1turn); }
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

.loading_out .loading-logo,
.loading_out p {
    opacity: 0;
}
</style>
