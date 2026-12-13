<template>
  <div class="page-second">
    <p class="page-second__title" @click="trans">
      PAGE <span>2</span>
    </p>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router';

const emit = defineEmits(["next"]);
const router = useRouter()

const trans = () => {
  router.push('/pageFirst')
}
</script>

<style scoped>
.page-second {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100vh;
  background-color: #17f700;
}

.page-second__title {
  margin: 0;
  font-family: sans-serif;
  font-size: 10rem;
  font-weight: 900;
  color: #171717;
  cursor: pointer;
  user-select: none;
}

.page-second__title span {
  color: #f7f7f7;
}
</style>
