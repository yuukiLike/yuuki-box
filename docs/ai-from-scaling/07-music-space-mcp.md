---
prev: false
---

# MIDI 钢琴排练台

![钢琴排练台与实际 MCP 调用](../../site/public/images/music-space-score.png)

## 打开第一场实验

需 Node.js ≥22.22、pnpm、Chrome/Chromium、FFmpeg；配置见[示例 README](../../examples/mcp/piano-and-stage/README.md)。根目录执行：

```bash
pnpm mcp:piano-and-stage:install
pnpm mcp:piano-and-stage:demo
pnpm mcp:piano-and-stage:preview
```

打开打印的地址，选择“MIDI 钢琴排练台”：

1. 点“运行这一步”：先 `inspect_scene`，再 `set_transport`，暂停第八小节并独听 `Counterline`。
2. 点“操作近景”与“播放”，核对压下的琴键和音名。
3. 在“实际 MCP 调用”选 `set_transport`、展开详情，对照参数和结构化结果。

<details>
<summary>定位参数与回执</summary>

`sceneId` 换成当前场景返回的 UUID：

```json
{
  "name": "set_transport",
  "arguments": {
    "sceneId": "当前场景的 UUID",
    "bar": 8,
    "playing": false,
    "soloTrackIds": ["track-2"]
  }
}
```

返回 `scene.transport.position`、`soloTrackIds` 与新 `revision`。示例 108 BPM、4/4 拍，第八小节约 15.556 秒；其他文件须按自身速度、拍号换算。空独听数组恢复全部声部。

</details>

<details class="qa" id="为什么声音和画面能对齐">
<summary>声音和画面怎样对齐？</summary>

共用 `AudioContext` 时钟，定位或独听后从同一偏移重建；用户须先点击播放启用声音。导出按 `start + frame / fps` 与相同音频起点渲染。

</details>

## 再改一个可见参数

`inspect_scene.objects` 列出部件与控制路径：

| 对象 | 可以操作什么 |
| --- | --- |
| `piano.keyboard` | 小节、独听与机位 |
| `piano.lid` | `model.lidAngle`，0–65 度 |
| `piano.guide` | `model.showGuide`，接下来四秒的音符提示 |

![钢琴模型整体机位](../../site/public/images/music-space-piano-model.png)

把琴盖改为 45 度，核对 `update_scene` 的 `expectedRevision`、`model.lidAngle: 45`、返回版本与模型变化。<mark class="caution">旧版本修改应被拒绝</mark>；同一数据目录只用一个可写服务实例。

`presentation.view` 的 `overview / detail / plan` 对应整体、近景、俯视；`presentation.labels` 控制标注。拖动环绕后的姿态也经工具保存。

<details>
<summary>输入、播放与保存</summary>

钢琴映射 MIDI 21–108（A0–C8）。范围外的音符参与音频，但没有对应琴键。MP3 和 WAV 缺少精确音符与声部，可用于[舞台预演](08-music-photo-mcp.md)。

网页通过本机 Client 调用工具，外部客户端通过 stdio 连接。`scene.json` 自动保存，导出用固定快照。跨机时需同时复制音乐和场景。

[场景工具](../../examples/mcp/piano-and-stage/src/tools.ts) · [琴键映射](../../examples/mcp/piano-and-stage/web/piano.ts) · [播放时间轴](../../examples/mcp/piano-and-stage/src/timeline.ts)

</details>

<details id="接入-pi">
<summary>接入 Pi</summary>

在仓库根目录编译并登记。钢琴排练台和舞台预演台共用这项服务。

```bash
pnpm mcp:piano-and-stage:build
pi mcp add yuuki-music-space -- \
  "$(command -v node)" "$PWD/examples/mcp/piano-and-stage/dist/src/stdio.js"
```

同一数据目录只开一个可写服务。想从 Pi 操作演示场景时，先停止使用同目录的预览服务。[其他客户端配置](../../examples/mcp/piano-and-stage/README.md#接入-ai-客户端)

</details>
