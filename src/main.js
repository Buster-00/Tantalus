import { createApp } from 'vue'
import './index.css'
import App from './App.vue'
import {router} from "./router/index.js";
import { startLenis } from "./lib/lenis.js";


const app = createApp(App)
app.use(router)
app.mount('#app')

// 全站启用 Lenis 缓动平滑滚动
router.isReady().then(() => startLenis());
