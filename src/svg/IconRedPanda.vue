<!-- components/icons/IconRedPanda.vue -->
<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 120 120"
    :width="size"
    :height="size"
  >
    <circle cx="60" cy="60" r="56" fill="#FBF3E4"/>
    <circle cx="26" cy="30" r="14" fill="#B5502A"/>
    <circle cx="94" cy="30" r="14" fill="#B5502A"/>
    <circle cx="26" cy="30" r="7" fill="#FBF3E4"/>
    <circle cx="94" cy="30" r="7" fill="#FBF3E4"/>
    <ellipse cx="60" cy="66" rx="42" ry="38" fill="#C9602F"/>
    <ellipse cx="60" cy="78" rx="30" ry="24" fill="#FFF8EC"/>
    <ellipse cx="38" cy="60" rx="12" ry="14" fill="#FFF8EC"/>
    <ellipse cx="82" cy="60" rx="12" ry="14" fill="#FFF8EC"/>
    <ellipse cx="38" cy="58" rx="9" ry="10" fill="#A8451F"/>
    <ellipse cx="82" cy="58" rx="9" ry="10" fill="#A8451F"/>
    <circle cx="38" cy="58" r="4" fill="#2B1B12"/>
    <circle cx="82" cy="58" r="4" fill="#2B1B12"/>
    <circle cx="39.5" cy="56.5" r="1.4" fill="#fff"/>
    <circle cx="83.5" cy="56.5" r="1.4" fill="#fff"/>
    <path d="M60 74 q-6 0 -7 5 q-1 4 7 6 q8 -2 7 -6 q-1 -5 -7 -5 z" fill="#2B1B12"/>
    <path d="M60 85 q-7 8 -14 2" fill="none" stroke="#2B1B12" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M60 85 q7 8 14 2" fill="none" stroke="#2B1B12" stroke-width="2.2" stroke-linecap="round"/>
    <ellipse cx="24" cy="76" rx="6" ry="4" fill="#F28C8C" opacity="0.55"/>
    <ellipse cx="96" cy="76" rx="6" ry="4" fill="#F28C8C" opacity="0.55"/>
  </svg>
</template>

<script setup>
defineProps({
  size: { type: [Number, String], default: 120 }
})
</script>
