---
next: false
---

# 舞台预演台

![舞台预演台与实际 MCP 调用](../../site/public/images/music-space-photo.png)

## 打开剧场

复用[钢琴排练台的启动步骤](07-music-space-mcp.md#打开第一场实验)和 [Pi 登记](07-music-space-mcp.md#接入-pi)。

打开打印的地址，选择“演出舞台预演台”：

1. 点“运行这一步”：`inspect_scene` 读取版本，`update_scene` 把音箱间距改为 8、机位改为 `plan`。
2. 对照俯视图的音箱、间距线与实际调用记录。
3. 点“整体展示”“渲染当前预览”，打开返回的 PNG。

![舞台俯视与音箱间距线](../../site/public/images/music-space-stage-plan.png)

## 用对象清单找到参数

| 对象 | 控制路径 |
| --- | --- |
| `stage.deck` | `presentation.view`：整体、近景、俯视 |
| `stage.screen` | `model.screenHeight`：主屏中心高度 |
| `stage.speakers` | `model.speakerSpread`：音箱间距 |
| `stage.lights` | `cues.light / photo.pulse`：段落与音量响应 |

用 `inspect_scene` 返回的 `sceneId` 和 `revision` 填写 `update_scene` 的 `sceneId` 和 `expectedRevision`。核对返回的 `scene.model` 和新版本。

<mark class="caution">展示比例不是场地或声学测量</mark>，也未验证制造尺寸与承重。

<details>
<summary>更换主屏内容与灯光</summary>

`import_music` 接收 MIDI 或音频，`create_photo_scene` 把 `imagePath` 变为主屏内容；可选透明 `layers` 与灰度 `depthPath` 互斥。背景不透明，最多四个有实际 alpha 的图层；素材与生成提示见 [assets/README.md](../../examples/mcp/piano-and-stage/assets/README.md)。实体部件由代码创建，GLB 内嵌屏幕贴图。

普通音频仅提供音量包络，不识别精确音符或副歌。`cues` 保存关键帧：

```ts
[
  { time: 0, label: '开场', zoom: 1, pan: -0.3, light: 0.2 },
  { time: 12, label: '展开', zoom: 1.1, pan: 0.3, light: 1 },
  { time: 24, label: '收束', zoom: 1, pan: 0, light: 0.3 }
]
```

时间须唯一且在素材时长内；`light` 平滑改变冷暖与强度，音量包络参与响应。示例用 MIDI 完整混音，段落标记来自人工安排。

</details>

## 导出预演

- `render_preview`：当前机位、时刻的 PNG。
- `export_clip`：0.5–20 秒、24/30fps 的 H.264/AAC MP4。
- `export_model`：实体部件、当前布局与内嵌贴图的 GLB，供 Blender 编辑。

回执含本机路径与当前服务下载地址。`scene.json` 自动保存，导出另存固定快照；服务退出后用同数据目录启动 `preview` 可恢复访问，跨机须带上音乐与图片。[目录说明](../../examples/mcp/piano-and-stage/README.md#保存分享与恢复)

<details class="qa" id="为什么导出不用录屏">
<summary>为什么逐帧导出？</summary>

按快照的 `start + frame / fps` 渲染并截同起点音频，独听选择也进入导出；计算慢不改变片段时长，不能超出音乐范围。

</details>

[舞台部件](../../examples/mcp/piano-and-stage/web/stage.ts) · [场景保存](../../examples/mcp/piano-and-stage/src/store.ts) · [逐帧导出](../../examples/mcp/piano-and-stage/src/render.ts)
