import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

export async function loadLandmarks(scene, renderer) {
  const loader = new GLTFLoader()
  const landmarks = [
    ['international', -47, 14, 60],
    ['gate', 0, 0, 131],
    ['cello', -47, 14.18, 20],
  ]
  await Promise.all(
    landmarks.map(async ([name, x, y, z]) => {
      const { scene: object } = await loader.loadAsync(
        import.meta.env.BASE_URL + 'models/' + name + '.glb',
      )
      object.position.set(x, y, z)
      object.traverse((child) => {
        if (child.isMesh) child.castShadow = child.receiveShadow = true
      })
      scene.add(object)
      renderer.shadowMap.needsUpdate = true
    }),
  )
}
