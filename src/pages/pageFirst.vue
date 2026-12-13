<template>
  <div class="page-first">
    <p class="page-first__title" @click="trans">
      PAGE <span>1</span>
    </p>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';

const emit = defineEmits(["next"]);
const router = useRouter()

const trans = () => {
  router.push('/pageSecond')
}

</script>

<style scoped>
.page-first {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100vh;
  background-color: #171717;
}

.page-first__title {
  margin: 0;
  font-family: sans-serif;
  font-size: 10rem;
  font-weight: 900;
  color: #17f700;
  cursor: pointer;
  user-select: none;
}

.page-first__title span {
  color: #f7f7f7;
}
</style>
