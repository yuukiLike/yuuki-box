# Blender 托盘建模与导出

## 生成托盘

在仓库根目录运行。需 Blender、Node.js ≥22.22、pnpm 11.14。仓库记录使用 Blender 5.2.3 LTS。

```sh
pnpm mcp:blender-tray:install
pnpm mcp:blender-tray:demo
```

![此前生成的 80 × 50 × 12 mm 托盘](../../site/public/images/blender-mcp-practice-tray.png)

按终端路径打开本次产物。脚本用固定参数建模，三次调用共用 `modelId`，每次运行生成新目录。

<ol class="process-flow">
  <li><b>create_model</b>生成 .blend 和 PNG</li>
  <li><b>inspect_model</b>核对尺寸与闭合</li>
  <li><b>export_stl</b>检查通过后导出 STL</li>
</ol>

<mark class="caution">`closed=true` 只说明通过了网格检查。</mark> STL 无单位，本例按毫米解释。切片前核对尺寸、壁厚和支撑，实际打印未验证。

## 加宽托盘，保持壁厚

在 [demo.ts](../../examples/mcp/blender-tray/src/demo.ts) 中找到 `parts`。第一个长方体是外盒，第二个挖去内腔。`size` 是长宽高，`position` 是中心坐标，单位为毫米。

[![托盘俯视与剖面。外宽 80 减去内宽 74 后两边各留 3 mm。内腔从 Z=3 开始，底厚 3 mm。](../../site/public/diagrams/ai-from-scaling/05-blender-geometry.svg)](../../site/public/diagrams/ai-from-scaling/05-blender-geometry.svg)

| 外宽 | 内宽 | 单侧壁厚 |
| ---: | ---: | ---: |
| 80 | 74 | 3 mm |
| 100 | 74 | 13 mm |
| 100 | 94 | 3 mm |

把两处 `size` 的第一项改为 **100 和 94**，重跑 `pnpm mcp:blender-tray:demo`。新尺寸应为 `100 × 50 × 12`，底部高度不变。

<details>
<summary>从工具参数追到 Blender</summary>

[![服务根据 modelId 找到模型，检查和导出会重新打开该文件。](../../site/public/diagrams/ai-from-scaling/05-blender-pipeline.svg)](../../site/public/diagrams/ai-from-scaling/05-blender-pipeline.svg)

[server.ts](../../examples/mcp/blender-tray/src/server.ts) 接收参数 → [blender.ts](../../examples/mcp/blender-tray/src/blender.ts) 启动后台进程 → [worker.py](../../examples/mcp/blender-tray/worker.py) 用 `bpy` 做布尔减法。

手动编辑须保留 `MCP_Model`。导出失败时旧 STL 仍可能存在，应检查本次回执。运行 `pnpm mcp:blender-tray:check` 测试建模、网格和导出失败路径。

</details>

<details id="接入日常客户端">
<summary>接入 Claude Code 或 Pi</summary>

保留整个示例目录和 `worker.py`。安装后编译，再选择一条客户端命令。

```sh
pnpm mcp:blender-tray:build
MCP_SERVER="$PWD/examples/mcp/blender-tray/dist/src/stdio.js"
```

```sh title="Claude Code" frame="code"
claude mcp add --transport stdio yuuki-blender -- "$(command -v node)" "$MCP_SERVER"
```

```sh title="Pi" frame="code"
pi mcp add yuuki-blender -- "$(command -v node)" "$MCP_SERVER"
```

客户端连接和模型选参需另行验证。[目录与 Blender 路径](../../examples/mcp/blender-tray/README.md) · [建模参数](../../examples/mcp/blender-tray/src/contracts.ts)

</details>
