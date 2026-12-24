# 资产流程

2026-12-24 项目内原创 Blender 脚本建模。源文件为 blender/scripts/campus.py，按米制生成 public/models/ 中的 international.glb、gate.glb 和 cello.glb。依次为国际大楼外壳、校门组合、大提琴。门厅留空，台阶、楼板和碰撞由运行时代码负责。场景偏移见 src/assets.js。

在仓库根目录用 Blender 4.5.18 LTS 后台重建。这条命令会覆盖上述三个生成文件，调整前保留对应源脚本版本。

```sh
blender --background --factory-startup --python-exit-code 1 --python blender/scripts/campus.py
```

网页构建时由 Vite 拷贝 public 目录。校门、园路、中庭和体育馆由项目代码及上述模型组成。参考视频和照片仅用于比对，未打包。项目尚未决定对外许可。后续引入第三方资产须记录来源、作者、许可、再分发条件和修改内容。大型资产配置 Git LFS 后再提交。
