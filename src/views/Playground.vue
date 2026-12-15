<template>
  <div ref="containerRef" class="canvas-container">
    <div class="apple">Absolute</div>
  </div>

</template>

<script setup>
import { onMounted, ref, onUnmounted} from "vue";
import loadingTrans from "@/pages/loadingTrans.vue";
import { useRouter } from "vue-router";
import * as THREE from "three";
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'

const containerRef = ref(null);
let scene, camera, renderer, cube, duck;

function initScene() {
  // 场景
  scene = new THREE.Scene();

  // 相机
  camera = new THREE.PerspectiveCamera(
    75,
    containerRef.value.clientWidth / containerRef.value.clientHeight,
    0.1,
    1000,
  );
  camera.position.z = 5;
  scene.background = new THREE.Color(0xffffff)

  // 渲染器
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(
    containerRef.value.clientWidth,
    containerRef.value.clientHeight,
  );
  // glTF 用的是 PBR 材质（MeshStandardMaterial），必须有光照才能看见颜色
  // 没灯时只会显示为黑色
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const ambient = new THREE.AmbientLight(0xffffff, 1.6);
  scene.add(ambient);
  const dirLight = new THREE.DirectionalLight(0xffffff, 2.2);
  dirLight.position.set(3, 5, 4);
  scene.add(dirLight);

  containerRef.value.appendChild(renderer.domElement);
}

function createCube() {
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshBasicMaterial({
    color: 0x00ff00,
    wireframe: true,
  });
  cube = new THREE.Mesh(geometry, material);
  // scene.add(cube);
}

function animate() {
  cube.rotation.x += 0.01;
  cube.rotation.y += 0.01;

  if (duck) {
    // 绕自身中心自旋：yaw（Y 轴）+ roll（Z 轴）
    duck.rotation.y += 0.01;
    // duck.rotation.x += 0.006;
  }

  renderer.render(scene, camera);
}

function loadModel() {
  const dracoLoader = new DRACOLoader()
  dracoLoader.setDecoderPath('/draco/')

  const loader = new GLTFLoader()
  // 关键：把 Draco 解码器交给 GLTFLoader，否则加载 Draco 压缩的模型会报
  // "No DRACOLoader instance provided"
  loader.setDRACOLoader(dracoLoader)

  loader.load(
    '/models/duck.glb',          // 模型路径（用根路径，避免相对路径踩坑）
    (gltf) => {
      const model = gltf.scene;
      model.scale.setScalar(7);

      // 把模型几何中心对齐到原点，否则旋转会绕“原点”而不是自身中心，
      // 看起来像在甩动而不是自旋
      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      model.position.x -= center.x;
      model.position.y -= center.y;
      model.position.z -= center.z;
      model.rotation.z += 0.4

      duck = model;
      scene.add(duck);
    },
    (progress) => {
      console.log((progress.loaded / progress.total * 100) + '%')
    },
    (error) => {
      console.error('加载失败:', error)
    }
  )
}

onMounted(() => {
  initScene();
  createCube();
  renderer.setAnimationLoop(animate);
  loadModel();
});

onUnmounted(() => {
  // 清理资源，防止内存泄漏
  renderer.setAnimationLoop(null);
  renderer.dispose();
  containerRef.value?.removeChild(renderer.domElement);
});
</script>

<style scoped>
.canvas-container {
  position: relative;
  width: 100%;
  height: 100vh;
}

.apple{
  position: absolute;
  color: white;
}
</style>
