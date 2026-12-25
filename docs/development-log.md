# 2026-12-24 · 入口路线灰盒
从本机未提交的 v0.1 原型复制源码，原目录不变。取消离线构建，增加 V 双视角、移动加减速、环馆步道、入口校训占位和图书馆外墙碰撞。初始步速 1.65 m/s，跑速 6 m/s，人眼高度 1.65 m，均为体验参数。

npm ci --offline、npm test（5/5）、npm run build 通过。主脚本约 551 kB，超过 Vite 的 500 kB 提示线。新增测试按 0.1 米采样左右阶梯和环馆闭环，验证碰撞数据，不能证明现场位置准确。

npm run dev 在本机无头 Chrome 1280×800 复查，切换视角、移动、转向、隐藏界面、传送、鸟瞰与重置。修正 favicon 请求后复测无控制台错误。出生点静止 60 次动画帧回调约 60.8 次/秒，未测全程、独显或其他平台。截图见下表。

|实机画面|实机画面|
|---|---|
|[校门](screenshots/gate.jpg)|[校名石](screenshots/stone.jpg)|
|[阶梯](screenshots/stairs.jpg)|[第三人称](screenshots/play.jpg)|
|[图书馆正门局部](screenshots/library.jpg)|[图书馆侧向](screenshots/side.jpg)|
|[鸟瞰](screenshots/map.jpg)|待用户现场核对|

## 2026-12-24 · 航拍与现场视频校正
根据用户的 16 张截帧、两张航拍和 36.53 秒视频更新校门台阶、操场、看台、泳池及长楼。增加国际大楼庭院、琴、风车廊道、休息平台、低处道路、图书馆中庭和两段食堂外梯。尺寸均为估算。

npm test 8/8，npm run build 通过，Vite 主脚本约 558 kB，有体积提示。Chrome 1280×800 验证 1–7 落点、鸟瞰、双视角与进馆。测试镜头临时定位到馆内楼梯起点后模拟键盘行走，支撑高度由 10 到 14 再到 18 米。未测试完整校园性能。下层道路暂未延伸，食堂楼梯下方不可穿行，镜头碰撞仍有简化。

[全景](screenshots/overview.jpg) · [平台](screenshots/deck.jpg) · [下层路](screenshots/road.jpg) · [风车](screenshots/garden.jpg) · [琴](screenshots/cello.jpg) · [中庭](screenshots/atrium.jpg) · [三楼](screenshots/level3.jpg) · [食堂](screenshots/food.jpg) · [球场](screenshots/field.jpg) · [泳池](screenshots/pool.jpg)

全景和部分机位使用测试镜头在实机场景内取景，未加入玩家飞行功能。

## 2026-12-24 · 商业街与高差校准

按试玩反馈调整教学楼、两组宿舍、架空层和体育馆。修复原地图步梯与扶梯反向、步梯缺平台、右侧树池挡路的问题。加上门前弯坡和走廊，把镜头改成点击锁定，以角色为中心转向。MCP 未连接，用 Blender 4.5.18 后台脚本生成三个模型。图中楼层与楼距仍为估算。

- npm test 共 13 项通过，含步梯平台、扶梯侧别、树位、弯坡往返、馆内折返、穿行架空层与后区变坡。npm run build 成功，Vite 提示主脚本 673.55 kB 超过 500 kB。
- Chrome 1280×800 测试。键鼠走查采用临时起点，左右校门梯均到 Y=10，左步梯停在平台 Y=12，再到 Y=14。右扶梯不按键可到 Y=14。电梯 E 往返 10 与 14，馆内折返到 Y=18。校名石碰撞、失焦、快捷键及视角切换已检查。
- 直接打开开发页测试，三个 GLB 请求均为 200，未见控制台错误。点击小地图选 6、点击锁定、Esc 释放均通过。无头 Chrome 分别采样 90 个静止画面帧间隔，商业街第一人称约 60.5 FPS、校门第三人称约 59.1 FPS。未测全程及其他设备。
- [入口全景](screenshots/gatewide.jpg) · [商业街](screenshots/street.jpg) · [一体梯组](screenshots/combo.jpg) · [平台](screenshots/rest.jpg) · [架空层](screenshots/market.jpg) · [食堂](screenshots/dining.jpg) · [体育馆](screenshots/court.jpg) · [上层路](screenshots/upper.jpg) · [后区](screenshots/rear.jpg)

局限包括商店仅有立面、电梯以淡出方式过层、教学和宿舍无内部、低处道路只覆盖一段。未同步至远程仓库。

## 2026-12-24 · 鼠标转向恢复

在 Chrome 复现了未锁定、锁定被拒绝、缺少锁定接口及鸟瞰返回后鼠标移动被忽略。改为两种人称均支持直接转向。点击可锁定，锁定失败可用左右边缘连续转向。漫游按 Esc 暂停，点击恢复。

- npm test 通过 16 项。npm run build 成功，主脚本 674.22 kB，保留 Vite 的体积提示。
- 本机无头 Chrome 验证了正常锁定、模拟拒绝及接口缺失。锁定时水平转动 6.75 弧度，超过一周。检查了 V、W 跟随转向、Esc、M、地图选点、1–7、R、H 和滚轮。用临时起点和固定时间步检查两侧校门梯、校名石和楼体滑动，模拟失焦检查清键。未测试其他浏览器。

## 2026-12-24 · 五区结构与室内扩展接口

- 依据红框和视频校正校门、两站玻璃牵引电梯、食堂折返平台、男女宿舍与两处教学区。入口 ID 与室内回调见 [架构说明](architecture.md)。现阶段没有宿舍或教室内部，三楼连廊仅建结构。
- npm test 20 项通过，覆盖过闸、梯组方向、宿舍间道路、上下教学区、入口分层注册和卸载。npm run build 成功，Vite 仍提示主脚本 682.83 kB 超过 500 kB。
- 无头 Chrome 实机测试使用临时起点，按键进玻璃电梯并按 E 往返，检查了轿厢视野、地图选点、1–7、M、Esc、H、R 和滚轮。固定时间步走查两侧台阶、校名石及楼体碰撞、失焦清键。未对照现场测量。
- [全景](screenshots/structure.jpg) · [轿厢](screenshots/cabin.jpg) · [外梯](screenshots/dining-new.jpg) · [后区](screenshots/rear-new.jpg) · [教学连廊](screenshots/skywalk.jpg)

## 2026-12-24 · 商业街和已建区
按用户提供的卫星图校正宿舍和教学楼，补学术报告厅和教师公寓。图书馆侧经二层连廊到汇百味，外梯移向操场。绕商户的另一组梯待近景核对，尺寸均为估值。
24 项测试通过，含上层往返和下层穿行。Chrome 键盘走完商业街至宿舍路，复查传送、地图、缩放、失焦和两侧台阶。构建成功，主包 686.32 kB 超过 Vite 的 500 kB 提示值。
[红圈区域](screenshots/arcade.jpg) · [门头和外梯](screenshots/dining-new.jpg) · [一层](screenshots/underpass.jpg)

## 2026-12-24 · 图书馆前庭与左侧入口
拆去天井纵向窄道，保留横廊。四层路从集中下降改为约 76 米缓降 4 米，短梯折返方向为灰盒假设。敬慎楼 1 栋位置与宽度随路调整。校外左坡接图书馆侧路，学术报告厅增加带休息平台的步梯。
27 项测试通过，构建成功，Vite 提示主包 689.52 kB。Chrome 核对[庭院](screenshots/bend.jpg)、[左侧道路](screenshots/west-route.jpg)和[报告厅](screenshots/auditorium.jpg)。路线往返由 stepTo 测试验证，未实地测量。

## 2026-12-24 · 商业街首梯与架空层纠正
复看视频 16.6–18.1 秒。该段显示上部两组梯，首梯位置依据用户现场描述估算。删除误加的庭院两梯和落脚面，保留横廊。商业街首梯与食堂分开，平台下商户背后留空厅。Chrome 走查至四层，27 项测试通过，构建成功，主包 689.23 kB 仍有体积提示。
[出梯](screenshots/first-landing.jpg) · [右转](screenshots/right-turn.jpg) · [架空层](screenshots/inside-hall.jpg) · [整体](screenshots/arcade.jpg)

## 2026-12-25 · 校内路网与人流
按卫星图标线、现场说明和视频约 9、12、18、30 秒校正前庭、报告厅及宿舍道路。楼梯分组未增加。食堂和三层外平台向大门移约 4 米。上部梯组留出转身距离，商业街增设图书馆侧铺面，调整入口梁、楼板、人物比例和室内镜距。未确认的铺面不标店名。
31 项测试通过，覆盖道路中心线双向、报告厅经宿舍回商业街的环线、两处餐厅门和首梯的并行路线。Chrome 键盘从商业街经平台走到宿舍路，复查两侧校门步梯、碰撞滑动、传送与地图、缩放及失焦。生产构建通过，主脚本 691.98 kB，仍有体积提示。道路坡度和建筑间距待现场测量。
[路网](screenshots/network.jpg) · [平台](screenshots/plaza.jpg) · [前庭](screenshots/garden-links.jpg)
