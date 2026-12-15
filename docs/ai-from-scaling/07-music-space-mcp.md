---
prev: false
next: false
---

# 音乐选修 · 钢琴排练与舞台预演

同一段音乐，MIDI 记录每个声部弹了哪些音，混音只保留合成后的声音。前者可以独听某个声部，后者可以用音量变化驱动灯光。

<div class="heading-alias" id="打开第一场实验" aria-hidden="true"></div>

## 打开工作台

需 Node.js ≥22.22、pnpm 11.14、Chrome 和 FFmpeg。在仓库根目录运行，打开终端打印的本机地址。

```sh
pnpm mcp:piano-and-stage:install
pnpm mcp:piano-and-stage:demo
pnpm mcp:piano-and-stage:preview
```

## 钢琴排练

在「MIDI 钢琴排练台」点「运行这一步」。`inspect_scene` 先读取场景，`set_transport` 再定位到第八小节，独听第二声部 `Counterline`。

选择「操作近景」，点「播放」。对照亮键、音名和实际听到的声部。在「实际 MCP 调用」展开 `set_transport`，核对 `bar: 8` 和 `soloTrackIds: ["track-2"]`。

![钢琴排练台显示当前琴键和定位工具回执。](../../site/public/images/music-space-score.png)

示例每小节 4 拍，每分钟 108 拍。前七小节耗时 7 × 4 × 60 ÷ 108 ≈ **15.556 秒**，正好是第八小节的起点。清空 `soloTrackIds` 可恢复全部声部。

## 舞台预演

切换到「演出舞台预演台」，点「运行这一步」。`update_scene` 将音箱间距改为 8，切换到俯视机位。核对间距线和回执中的 `speakerSpread`，再点「渲染当前预览」，打开返回的 PNG。

![俯视图显示两个音箱的位置和间距。](../../site/public/images/music-space-stage-plan.png)

<mark class="caution">图中间距仅用于预演，不能用于场地或声学测量。</mark>

每个数据目录只运行一个可写服务。修改前用 `inspect_scene` 读取 `revision`，作为 `expectedRevision` 传给 `update_scene`。版本过期时应拒绝修改，避免覆盖他人的改动。

[工作台配置与导出](../../examples/mcp/piano-and-stage/README.md)
