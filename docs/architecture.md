# 网页运行结构

- src/main.js 初始化 Three.js、输入和地图，管理楼层、乘梯与视角切换。systems/CameraSystem.ts 以角色为中心计算镜头，遇到遮挡时收近。
- src/systems/MouseLook.js 未锁定时取画布内鼠标坐标差，锁定时取相对位移。两种视角共用朝向和俯仰。锁定失败后，左右边缘按帧时间连续转动。离开画布、失焦或进入地图会重置位移和边缘转动。
- src/layout.js 维护地标、楼栋、走道、分层高度和碰撞。surface 结合 X、Z 与上次支撑高度选层，stepTo 限制单步高差。跳跃高度单独叠加。
- src/stairs.js 让踏步几何与脚下坡面共用水平平台。dining.js 提供一体梯组、食堂和体育馆。escalator.js 将实例踏板速度和角色输送速度绑定。电梯用淡出过渡切换楼层。
- src/approach.js 管理校门左弯坡的截面，district.js 与 districtHeight 共用后区坡度，terraces.js 负责庭院、低处路段和球场。library.js 负责中庭。finishes.js 负责植被、场地小品和地面材质。
- src/assets.js 加载三个同源 GLB。campus.js 生成周边几何，合批静态构件。墙体为 [中心 X, 中心 Z, 宽, 深, 最低高度?, 最高高度?]，未注明高度时贯穿全高。新增路径同时改动雷达、地标、碰撞和往返测试。

## 红框版校园接口

- src/levels.js 的 slabs 和 climbs 分别声明平台和台阶。grade 与 district.js 共用定义。校门两站电梯由 entrance.js 构建，scene.userData.moveCabin(y) 同步轿厢和钢索。食堂各层共用同一水平坐标时，diningHeight 按上次支撑高度选面，banks 的 dir 同时控制踏板和乘客方向。
- src/rooms.js 的 entrances 定义稳定的入口 ID、用途和米制坐标。src/main.js 导出 rooms。模块初始化时调用 `const detach = rooms.register('library.main', ({ door, scene }) => openLibrary(door, scene))`，其中 openLibrary 由后续室内模块提供。注册后只在对应层、入口附近显示 E 开门。模块卸载时调用 detach()。门动画、室内布置或界面属于模块，当前没有默认弹窗。实体外墙仍有碰撞，做可穿过的门时还要分割墙体和通行区域。
- 校正尺寸时同步修改 blocks、入口、平台、stairs、地图和回归路线。保留现有米制比例，未得到现场尺寸前不整体拉伸。

src/residences.js 共用楼位与入口 ID，编号看楼名。src/food-route.js 统一梯段朝向、步梯与扶梯位置。src/dining.js 的 decks 同时生成楼板和脚下支撑面，连廊与下方商业街按上一帧落脚高度区分。食堂楼层按校园标高显示。

src/bend.js 以弧长生成四层弯道和相切直道，bendPoint、bendHeight 同步雷达、网格和行走高度。庭院与连廊之间保持平层。首组梯止于商户上方的平台。正门左侧从 approach.js 接入 district.js 的图书馆侧路。

src/courtyard.js 使用绝对标高，维护双风车路、凉棚、大提琴花台和雷达路径。大提琴 GLB 仍由 assets.js 加载。平台与庭院在 z=36 交界，变更时同时检查 dining.js 与 levels.js。

src/roads.js 的折线由道路模型和雷达共用，后排缓坡通过 rearGrade 与 levels.js 对齐。路网测试按 0.2 米以内步长双向调用 stepTo。场景单位为近似米，人物原模型约 1.95 米，按 0.86 倍显示，眼高 1.43 米。商业街入口梁下约 3.46 米，首组步梯宽约 6 米，后两组各约 5 米。均为灰盒值。
