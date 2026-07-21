# UI 设计指南

> **设计类型**: App 设计（应用架构设计）
> **确认检查**: 本指南适用于可交互的应用/网站/工具。

> ℹ️ Section 1 为设计意图与决策上下文。Code agent 实现时以 Section 2 及之后的具体参数为准。

## 1. Design Archetype (设计原型)

### 1.1 内容理解

- **目标用户**: 现场运维人员，移动端高频巡检，需快速定位异常并处理
- **核心目的**: 引导行动 — 优先暴露待处理报警，其次呈现楼栋概况
- **情绪基调**: 冷静掌控 / 避免焦虑过载；异常时精准警示而非恐吓

### 1.2 设计方向

- **Design Style**: Soft Blocks 柔色块 — 移动端触控友好，卡片化信息分组降低认知负荷，半透明层次区分正常/异常态
- **Application Type**: Mobile Tool / Feishu Mini Program
- **Aesthetic Direction**: 工业洁净感，数据密度适中，状态色即信息

## 2. Color System (色彩系统)

**色彩关系**: 青蓝主色(信任/设备) + 暖橙红警示(行动) + 冷灰白底(呼吸感)
**配色设计理由**: 现场工具需长时间注视不疲劳，青蓝比纯蓝更具环境感知温度；橙红与青蓝互补，异常态无需额外图标即可被周边视觉捕获
**主色推导**: primary 取青蓝 H=174，关联"设备正常运行"语义，用于楼栋卡片激活态、处理按钮等正向操作
**使用比例**: 70% 中性底色 / 20% 青蓝功能色 / 10% 橙红警示色；primary 仅用于主 CTA 与激活态，不用于装饰

### 2.1 主题颜色

| Token                | HSL 值            | 说明                                   |
| -------------------- | ----------------- | -------------------------------------- |
| `background`         | hsl(180 15% 97%)  | 冷灰白底，减少户外强光下的屏幕眩光     |
| `card`               | hsl(0 0% 100%)    | 纯白卡片，与背景形成微差层次           |
| `foreground`         | hsl(174 20% 12%)  | 深墨绿文字，与主色同色相确保和谐       |
| `muted-foreground`   | hsl(174 10% 50%)  | 次要信息，如更新时间、单位标注         |
| `primary`            | hsl(174 65% 42%)  | 青蓝主色，用于处理按钮、激活态、进度条 |
| `primary-foreground` | hsl(0 0% 100%)    | 主色上白色文字                         |
| `accent`             | hsl(174 30% 94%)  | 极浅青蓝，用于卡片 hover/列表项 focus  |
| `accent-foreground`  | hsl(174 20% 25%)  | accent 上的深色文字                    |
| `border`             | hsl(174 12% 88%)  | 低对比边框，不切割视觉流               |

### 2.2 导航区配色

- **基调关系**: 复用主配色系统，顶部导航栏与页面同背景色 + 底部细分割线
- **关键状态**: 激活项用 `text-primary` + 下方 2px `bg-primary` 指示条；hover 用 `bg-accent`
- **边界与背景**: 非透明背景 `hsl(180 15% 97%)`，底部 `border-b border-border` 分隔

### 2.3 语义颜色

| 用途       | HSL 值             | 衍生说明                               |
| ---------- | ------------------ | -------------------------------------- |
| 成功/正常  | hsl(152 60% 45%)   | 绿偏青，与主色协调；背景 hsl(152 40% 95%) |
| 警告/注意  | hsl(38 90% 52%)    | 琥珀黄，大字号可用；背景 hsl(38 70% 94%) |
| 错误/报警  | hsl(8 80% 55%)     | 橙红高饱和，小面积使用；背景 hsl(8 60% 95%) |

## 3. Typography (字体排版)

- **Heading**: "DIN Alternate", "Helvetica Neue", system-ui, sans-serif — 数字/指标优先 DIN 的机械感与等宽特性
- **Body**: "Inter", "PingFang SC", system-ui, sans-serif — 中文回退苹方确保飞书内渲染一致
- **字体策略**: 传感器数值强制 tabular-nums；标题 font-bold，正文 font-normal，层级比 ≥ 1.6x

## 4. Layout Strategy (布局策略)

- **导航意图**: 单页入口无全局 TabBar；首页为双区块线性流（楼栋卡片区 + 报警列表区），详情页通过路由栈返回；至多一套顶部标题栏
- **页面架构**: 移动端竖向单列，`max-w-md` 居中约束桌面预览；卡片间距 `space-y-3`
- **响应式**: 桌面端内容区居中 + 两侧留白；移动端全宽 + `px-4` 安全边距

## 5. Visual Language (视觉语言)

- **形态参数**: 圆角 `rounded-xl (0.75rem)` · 阴影 `shadow-sm (0 1px 3px rgba(0,0,0,0.06))` · 间距基调 standard
- **识别签名**: 报警数量徽标 `rounded-full bg-[hsl(8,80%,55%)] text-white text-xs font-bold px-2 py-0.5`；传感器数值 `text-2xl font-din tabular-nums tracking-tight`
- **装饰策略**: 不使用装饰图形；状态色块本身即为视觉锚点
- **动效原则**: 卡片出现 stagger 100ms；下拉刷新旋转指示器 600ms linear
- **可及性**: 正文对比度 ≥ 5.2:1；报警红底白字对比度 ≥ 4.8:1；触控目标 ≥ 44×44px

## 6. Component Principles (组件原则)

- **状态完整性**: 卡片 Default/Hover(`bg-accent`)/Active(`scale-[0.98]`)/Disabled(`opacity-50`)；报警卡片额外有左侧 3px 色条标识等级
- **层级清晰**: 「处理」按钮 `bg-primary text-primary-foreground rounded-lg py-3 w-full`；次要操作 outline 样式
- **一致性**: 所有数值右对齐带单位；状态标签统一胶囊形 `rounded-full px-2 py-0.5 text-xs`

## 7. Image Direction (图片与视觉资产，按需)

- **Image Role**: 无强制图片需求
- **Image Art Direction**: 空状态插画可选：线性描摹的建筑剖面 + 传感器节点，风格与 DIN 字体几何感呼应
- **Image Prompt Keywords**: architectural line drawing, sensor node overlay, minimal blueprint style, teal accent, clean vector
- **Image Avoidance**: 避免写实建筑照片、3D 渲染图、通用科技粒子特效

## 8. 应避免 (Anti-patterns)

- ❌ 报警列表用红色背景大面积铺满 — 应仅用左侧色条 + 徽标，避免持续视觉压迫
- ❌ 传感器数据用环形图/仪表盘 — 移动端空间有限，直接数值+状态标签更高效
- ❌ 授权管理页加 Dashboard 统计卡片 — 后台配置页保持表单+列表的纯粹工具感