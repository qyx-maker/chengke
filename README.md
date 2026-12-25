# CK · 重庆城市科技学院巴南校区

非官方的桌面 Three.js 校园探索原型，版本 0.1.0。校门、国际大楼和大提琴使用 Blender 导出的 GLB 模型，其余场景与人物由代码生成。目标是把分层路网和视角操作走通，再按现场依据逐栋校正。

![图书馆与食堂连廊](docs/screenshots/arcade.jpg)

## 玩法

仅维护桌面网页版，需要支持 WebGL 2 的浏览器。按 V 在第一与第三人称之间切换。

| 操作 | 按键 |
| --- | --- |
| 按镜头方向移动、加速、跳跃 | WASD、按住 Shift、空格 |
| 旋转、俯仰、调距离 | 移动鼠标转向，点击画面锁定，第三人称用滚轮缩放 |
| 释放鼠标 | 漫游时按 Esc，点击画面恢复 |
| 前进后退、水平转向 | 方向键 ↑ ↓、← → |
| 鸟瞰与漫游切换 | M 或点击小地图，Esc 返回漫游 |
| 传送 | 1 校门外、2 图书馆、3 求是楼、4 田径场、5 敬雅楼、6 食堂、7 游泳池 |
| 切换视角、隐藏界面 | V、H |
| 乘坐校门或架空层电梯 | 走进电梯区域后按 E |
| 重置位置和镜头 | R |

点击画面后可以连续转身；浏览器拒绝鼠标锁定时，把鼠标停在画面左右边缘可连续转向，移回中间即停。从鸟瞰返回会尝试恢复锁定，按 Esc 退出鸟瞰则保留可见鼠标。

推荐路线：

- **校门与图书馆**：从校外直走，穿保安亭左侧闸机，左转乘玻璃电梯或上大台阶，过横路后左转上平台到图书馆。按 2 进入图书馆，出门直行可到求是楼。面向国际大楼时，双风车道在左，临路休息平台在右。
- **食堂与宿舍**：按 6 进入商业街，沿铺面往里走到食堂。上二层右转经平台到汇百味，靠操场的外梯上三层北山苑，再折返回四层宿舍路。按 5 到敬雅楼。
- **后区教学区**：按 3 直达凹形庭院，绕过侧翼过马路上楼到男生宿舍；返回时向右下到马路，过街经花坛平台到下层教学楼。

## 本地运行

使用 Node.js 22.12+ 和 npm，进入包含 `package.json` 的目录执行：

```sh
npm ci
npm run dev
```

打开终端打印的本地地址。改完代码后执行：

```sh
npm test
npm run build
```

`dist/` 可整体放到静态服务器。GitHub Actions 会运行测试和构建并上传 CK-web 构建产物，不自动发布。

## 项目结构

- `src/layout.js`：地标、楼栋、走道、分层高度与碰撞基准。
- `src/campus.js`：校园周边几何与道路；`src/levels.js`：平台与台阶的统一高度定义。
- `src/stairs.js`、`src/dining.js`、`src/escalator.js`、`src/entrance.js`：梯段、食堂与商业街、扶梯、校门电梯。
- `src/library.js`、`src/courtyard.js`、`src/roads.js`、`src/district.js`、`src/residences.js`：图书馆中庭、庭院与风车路、后区路网、宿舍楼位。
- `src/assets.js` 与 `public/models/`：三处 GLB 模型；重建见 `docs/asset-pipeline.md`。
- `src/player.js`：人物模型与动作；`src/systems/`：镜头与鼠标控制。
- `src/main.js`：输入、视角、地图、主循环与房间入口注册。
- `test/`：基于真实三维几何的回归测试；`docs/`：架构、分层路线、参考资料与计划；`memory/`：技术决策。

## 现状与限制

- 已覆盖校外与校门、玻璃电梯、商业街、食堂、图书馆前三层、庭院与求是楼、宿舍区和下层教学区。
- 教学楼、宿舍与教学连廊只做外部结构；室内入口通过 `src/rooms.js` 的稳定 ID 预留，暂未精建教室和寝室。
- 没有车辆、NPC、任务或联机功能。
- 没有实测总平图。比例、朝向、楼号、层数、台阶高差与地标相对位置均为估值，小地图上方代表进校方向。
- 碰撞为简化模型，台阶按梯段与水平平台计算。适合测试空间感，不能用于现实导航。

[校内路网](docs/screenshots/network.jpg) · [报告厅两侧](docs/screenshots/hall-roads.jpg) · [商业街平台](docs/screenshots/plaza.jpg) · [瑞幸转角](docs/screenshots/luckin.jpg) · [全景](docs/screenshots/structure.jpg) · [校外](docs/screenshots/spawn.jpg) · [玻璃电梯](docs/screenshots/gate-lift.jpg) · [食堂外梯](docs/screenshots/dining-new.jpg) · [后区](docs/screenshots/rear-new.jpg) · [教学连廊](docs/screenshots/skywalk.jpg) · [四层弯道](docs/screenshots/bend.jpg) · [正门左侧进校路线](docs/screenshots/west-route.jpg) · [学术报告厅步梯](docs/screenshots/auditorium.jpg) · [庭院俯视](docs/screenshots/garden-links.jpg) · [风车路](docs/screenshots/pinwheel.jpg) · [平台视野](docs/screenshots/overlook.jpg)

参考文档：[分层路线](docs/campus-layout.md) · [运行结构](docs/architecture.md) · [参考依据](docs/references.md) · [计划](docs/roadmap.md)

## 一起开发

- 调整楼栋先看 `src/layout.js`，修改 `blocks` 中的中心 X、Z、宽、深、层数；改传送点时同步更新 `stops` 与地图标记。
- 建议按区域开分支，例如 `feat/library`。PR 附同机位前后截图与实地依据，注明哪些尺寸仍是估值。
- 提交源码、锁文件和测试，不提交 `node_modules/`、`dist/`、参考原片、密钥或未授权素材。
- 照片请先去掉可识别的人脸、车牌与个人信息。

协作规则与验证清单见 [AGENTS.md](AGENTS.md)，提交约定见 [CONTRIBUTING.md](CONTRIBUTING.md)。项目尚未选定对外授权协议。
