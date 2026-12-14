# LabX 界面抖动与手机适配

在 MCP 调试工作台 LabX 里，先看 `echo` 的「完整报文」，再发送 `pulse`。旧版按钮从 128 px 缩到 93 px，报文闪空，标签跳回「结果」。要找出原因，先观察**请求何时开始、哪些内容需要更新、阅读位置有没有变**。

## 立即发送，延后显示等待提示

[![快请求在 80 ms 完成，全程不显示取消按钮。慢请求从 0 ms 开始拦截重复发送，200 ms 后才显示取消按钮，900 ms 返回。](../../site/public/diagrams/learning/request-feedback.svg)](../../site/public/diagrams/learning/request-feedback.svg)

两条时间线都从点击开始。图中的 80 ms 和 900 ms 是示例耗时。LabX 只给**等待提示和取消入口**设置了约 200 ms 的延迟。

1. **发送时**立即检查并设置忙碌状态，点击和快捷键走同一个入口。保留上次报文和选中的标签。
2. **仍在等待时**，计时器到期才在原按钮上显示「取消请求」。页脚注明「等待响应，当前显示上次结果」。第一次请求没有旧内容时，提示放在空态区。
3. **结束时**清理计时器，写入本次结果或错误，释放发送限制。相同模式下只要标签仍可用，就保留选择。正文换成新报文后从头显示。

按钮预留发送和取消两种状态中较宽的一种。LabX 在 1440、390、360 px 视口下分别测得 153、108、97 px，发送前后保持一致。换字体或文案后要重新测量。

<details>
<summary>怎样让短请求跳过等待提示</summary>

`busy` 负责工作台的请求互斥，`sending` 只跟踪本次发送。Vue 的侦听器在状态变化和组件卸载时清理旧计时器。

```js
const canCancel = ref(false)
watch(sending, (pending, _, cleanup) => {
  canCancel.value = false
  if (!pending) return
  const timer = setTimeout(() => { canCancel.value = true }, 200)
  cleanup(() => clearTimeout(timer))
})
```

把防抖加在发送函数上会推迟请求。需要从第一刻就能取消时，可在发送按钮旁常驻取消入口。若只是转圈图标一闪而过，可给已出现的图标设置最短展示时间，结果仍然立即交付。

[Vue 侦听器清理](https://cn.vuejs.org/guide/essentials/watchers#side-effect-cleanup)

</details>

## 长报文为什么要在手机上左右拖

在上方选择「长行溢出」和「390 px」。整页宽度仍是 390 px。旧版编辑器可见宽度只有 360 px，单行内容占了 1089 px。**需要横向滚动的 729 px 在编辑器里面**。只检查页面总宽度会漏掉这个问题。

- **先让面板收得下。** LabX 在 760 px 及以下将请求和响应改为单栏，用 `minmax(0, 1fr)` 允许网格轨道缩小。面板高 330 px，长报文在内部滚动，页脚保留操作空间。
- **再决定长行怎么读。** 窄屏编辑器隐藏行号，输入框和语法高亮层使用相同的字体、行高、内边距与换行规则。在小屏触控设备上，两层都用 16 px 字号、23 px 行高，避免光标和文字错位。只读响应默认折行，仍可手动切换。
- **需要逐列比对时**，代码或宽表可以在自己的区域横向滚动。不要在整页裁掉读者需要查看的字符。

<details>
<summary>保留原始换行，同时折开没有空格的长串</summary>

```css
.code-pane { flex: 1; min-height: 0; overflow: auto; }
.code-text { min-width: 0; }
.code-paint, textarea {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
```

换行只改变显示。复制报文时仍应拿到原来的字符串。验证时分别读取编辑器滚动容器的 `scrollWidth` 和 `clientWidth`，再检查长行末尾能否输入、选中和复制。

[长串换行规则](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow-wrap)

</details>

## 键盘弹出后，菜单该放在哪里

选择「键盘遮挡」，再切换「键盘弹出」与「页面上滑」。蓝条代表菜单按钮。软键盘可能压缩屏幕的**可见区域**，布局视口仍保持原高。若菜单一直贴在按钮下面，最后几项会被挡住。

示例屏宽 360 px，按钮顶部距屏幕上沿 340 px，高 38 px。键盘弹出后，可见高度为 520 px。扣掉 6 px 间隔和 10 px 边距，上方能用 **324 px**，下方只有 **126 px**。方法菜单原高 391 px，向上展开并限制高度，剩余选项在内部滚动。

1. 打开菜单后读取按钮的 `getBoundingClientRect()` 和 `visualViewport`。可见区域从 `offsetTop` 到 `offsetTop + height`。视口变化或页面滚动时重新计算位置。
2. 搜索框和菜单靠近按钮的一边保持稳定，筛选只更新列表。触屏先聚焦列表，用户点搜索框时再开始输入。
3. 关闭后用 `trigger.focus({ preventScroll: true })` 归还焦点，避免浏览器为显示按钮而把页面滚走。

[可见视口与软键盘](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport) · [聚焦时保留滚动位置](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus)

<details>
<summary>侧栏、弹窗和迟到的请求也会挪动页面</summary>

- **侧栏抢滚动。** 展开时锁住页面滚动，让背景内容进入 `inert` 状态。侧栏自身可以滚动，用 `overscroll-behavior: contain` 限制滚动传到背景。关闭时解除限制，恢复焦点。
- **弹窗上下漂移。** 手机上的连接表单用 `svh` 留出稳定的顶部间距，`dvh` 限制最大高度。传统滚动条出现或消失时，`scrollbar-gutter: stable` 可以预留宽度。
- **目录突然切回旧选择。** 分开记录用户想看的目录和当前显示的目录。加载期间保留上一屏并阻止误点，响应到达时核对最新选择。允许并发刷新同一目录时再加请求序号。

[滚动边界](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overscroll-behavior) · [视口单位](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length) · [滚动条预留空间](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scrollbar-gutter)

</details>

## 如何复核修复

按钮和编辑器数据来自 2026-12-15 的 LabX 本地对照，旧版为 `c8ebee6`，修复版取自当日工作区。页面按采样点重绘关键状态，序号和报文已简化。菜单示例保持布局高度不变，把 `visualViewport.height` 从 840 px 调到 520 px，模拟键盘弹出。图中坐标按整数计算。

- **快慢请求各做一次。** 快速双击，确认只发一次请求。慢请求依次检查发送前、65 ms、395 ms 和返回后，比较按钮位置、宽度、正文节点和当前标签，再取消一次。点击后 500 ms 内的位移可能被 CLS 排除，仍要直接看元素的变化。
- **换三种屏宽。** 在 Chrome 和 WebKit 的 360、390、700 px 触屏模拟下，发送包含 96 个连续 `x` 的单行 `echo` 请求。修复后分别显示为 5、5、3 行，编辑器内容宽度和可见宽度相等。页面滚到 220 px 后用脚本打开再关闭导航，两次切换都保持在 220 px。
- **用真机补测。** 展开搜索、唤起和收起键盘、旋转屏幕、滚动到菜单末尾。检查搜索框、最后一项和关闭入口能否触达，关闭后焦点和阅读位置是否正确。

[布局偏移的统计范围](https://web.dev/articles/cls) · [渲染性能与输入延迟](rendering-performance.md) · [更多性能场景](harness-scenario-lab.md)
