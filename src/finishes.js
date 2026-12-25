import * as T from 'three'

// World-space joints keep the tile size constant across separate slabs and instances.
export function pavingMaterial(vertexColors = false) {
  const material = new T.MeshLambertMaterial({ vertexColors })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 sitePos;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
      vec4 siteLocal=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        siteLocal=instanceMatrix*siteLocal;
      #endif
      sitePos=(modelMatrix*siteLocal).xyz;
      #include <project_vertex>`,
      )
    shader.fragmentShader =
      `
      varying vec3 sitePos;
      float grain(vec2 p){
        vec3 q=fract(vec3(p.xyx)*.1031);
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
    ` +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      vec2 p=sitePos.xz;
      vec2 cell=p/vec2(1.2,.6);
      cell.x+=.5*mod(floor(cell.y),2.);
      vec2 aa=clamp(fwidth(p)/vec2(1.2,.6),.0001,.35);
      vec2 border=min(fract(cell),1.-fract(cell));
      vec2 edge=1.-smoothstep(vec2(0.),aa+vec2(.007,.014),border);
      float up=normalize(cross(dFdx(sitePos),dFdy(sitePos))).y;
      float v=diffuseColor.g;
      if(up>.98 && v>.29 && abs(v-diffuseColor.r)<.23 && sitePos.y<18.1){
        float variation=.90+.125*grain(floor(cell));
        variation-=.26*max(edge.x,edge.y)*(1.-smoothstep(.025,.19,aa.y));
        diffuseColor.rgb*=variation;
      }
      diffuseColor.rgb*=.964+.072*grain(floor(sitePos.xz*82.+sitePos.y*125.));
    `,
      )
  }
  return material
}

export function planting({ box, tree, shape, crown, random, walls, sign }) {
  const dark = 0x49534c,
    wood = 0x996641
  function bench(x, z, height = 10) {
    const dy = height - 10
    for (const offset of [-1, 1]) {
      box(x + offset, dy + 10.25, z, 0.1, 0.5, 0.53, dark)
      box(x + offset, dy + 10.65, z - 0.23, 0.09, 0.65, 0.09, dark)
    }
    for (let i = 0; i < 4; i++) box(x, dy + 10.49, z - 0.18 + i * 0.12, 2.5, 0.07, 0.105, wood)
    for (let i = 0; i < 3; i++) box(x, dy + 10.68 + i * 0.12, z - 0.23, 2.5, 0.09, 0.07, wood)
    walls.push([x, z, 2.5, 0.54, 9 + dy, 11 + dy])
  }
  // West of the library: the descending service road bends around planted banks.
  box(-162, 10.01, 61, 38, 0.055, 39, 0x708455)
  for (let j = 0; j < 3; j++)
    for (let k = 0; k < 4; k++) {
      const x = -171 + j * 12 + random() * 4,
        z = 43 + k * 9 + random() * 4
      if (z < 54 && x > -164) continue
      tree(x, z, 1.3)
      for (let n = 0; n < 9; n++)
        shape(
          crown,
          x + random() * 8 - 4,
          10.5,
          z + random() * 5 - 2,
          3,
          1.6,
          3,
          n % 2 ? 0x49643e : 0x5e783b,
        )
    }
  for (let j = 0; j < 7; j++) {
    const x = -177 + j * 10
    box(x, 10.1, 82, 8, 0.2, 1.3, 0x777462)
    box(x, 10.43, 82, 7.9, 0.5, 1.19, 0x466339)
  }
  // Dense bands of burgundy groundcover and tall trees in the garden.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const x = s < 0 ? -66 : -18,
        z = [12, 18, 28, 35][j]
      box(x, 14.18, z, 5, 0.3, 5, 0x978d79)
      for (let k = 0; k < 35; k++) {
        shape(
          crown,
          x + random() * 4.5 - 2.25,
          14.58,
          z + random() * 4.6 - 2.3,
          0.93,
          0.72,
          0.98,
          k % 4 ? 0x843e42 : 0x6b8339,
          random() * 2,
        )
      }
    }
    for (const z of [10, 31]) bench(s < 0 ? -68 : -21, z, 14)
  }
  for (const z of [48, 60, 72]) {
    if (z !== 72) bench(-5.2, z + 3.55)
    for (let i = 0; i < 55; i++)
      shape(
        crown,
        -6.6 + random() * 2.8,
        10.74,
        z - 2.75 + random() * 5.5,
        0.78,
        0.62,
        0.7,
        i % 4 ? 0x58773a : 0x977b39,
      )
  }
  // Mesh fence along the raised court; keep the approach open.
  for (const [x, z, n, dx, dz] of [
    [35, 96, 66, 0, 1],
    [35, 162, 154, 1, 0],
    [189, 96, 66, 0, 1],
  ]) {
    for (let j = 0; j <= n; j += 0.5)
      box(x + j * dx, 11.8, z + j * dz, 0.033, j % 3 ? 3.6 : 4, 0.033, dark)
    for (let j = 0; j < 7; j++)
      box(
        x + (n * dx) / 2,
        10.55 + j * 0.5,
        z + (n * dz) / 2,
        dx ? n : 0.025,
        0.029,
        dz ? n : 0.025,
        dark,
      )
    for (let i = 0; i < n; i += 5) box(x + dx * i, 5, z + dz * i, 0.29, 10, 0.29, 0x928b7d)
  }
  for (let i = -6; i <= 6; i++) shape(crown, i * 5, 0.38, 160, 0.76, 0.78, 0.76, 0xaaa69b)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const z = 99.5 + j * 7
      if (s < 0) continue
      const y = 10 - j * 2.5
      shape(crown, 31 * s, y + 3.8, z, 4, 5, 4, 0x406239, j)
      box(31 * s, y + 1.5, z, 0.24, 3, 0.24, 0x614638)
    }
  }
  for (const z of [67, 57, 47]) {
    box(-8.6, 12.6, z, 0.08, 5.2, 0.08, dark)
    box(-8.6, 15.21, z, 1.02, 0.13, 0.36, dark)
    box(-8.6, 15.12, z, 0.92, 0.05, 0.32, 0xfff6df)
    walls.push([-8.6, z, 0.08, 0.08])
  }
}
