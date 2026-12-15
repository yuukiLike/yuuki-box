# JavaScript 调用 WebAssembly

## 先调用一个真实的小模块

打开[JavaScript 调用 Wasm](../../site/src/pages/labs/wasm-bridge.astro)，点「调用 Wasm add」，再点「试 i32 上限」。

| 输入 | JS 数值 | Wasm 有符号 i32 |
| --- | --- | --- |
| `21 + 21` | 42 | 42 |
| `2147483647 + 1` | 2147483648 | −2147483648 |

`i32` 加法只保留 32 位。最大正数加一后，按有符号整数读取就得到最小负数。

<details>
<summary>查看模块与导出函数</summary>

```wasm
(module
  (func (export "add") (param i32 i32) (result i32)
    local.get 0
    local.get 1
    i32.add))
```

[模块字节与 JavaScript 封装](labs/wasm-add.mjs)

</details>

## 先分清三件事

| 工具 | 主要解决什么问题 | 一个前端例子 |
| --- | --- | --- |
| JavaScript | 应用逻辑、事件和 Web API 组织 | 接收文件、展示进度、更新结果 |
| WebAssembly | 在宿主里执行编译后的模块，通过明确接口交互 | 调用一段编译来的计算库 |
| Web Worker | 把任务放到独立的执行线程，与页面通过消息协作 | 长计算期间让主线程继续处理输入 |

Wasm 通过模块、实例、导入导出和线性内存与 JS 协作，可复用编译后的 C/C++、Rust 库。[MDN WebAssembly 概念](https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Concepts)

<mark class="caution">Wasm 仍可阻塞主线程</mark>；转移计算要另用 Worker。

[![主线程运行 Wasm 仍可能阻塞界面，Worker 用来转移工作并处理通信成本](../../site/public/diagrams/wasm/thread-boundary.svg)](../../site/public/diagrams/wasm/thread-boundary.svg)

## Wasm 的价值从哪里来

<ol class="process-flow">
  <li><b>启动</b>下载、编译和实例化</li>
  <li><b>准备</b>传入数据</li>
  <li><b>计算</b>调用导出函数</li>
  <li><b>返回</b>读取并显示结果</li>
</ol>

对同一份数据比较全程耗时。小函数可能主要耗在启动和参数准备，大任务还要测内存、复制与算法成本。

<div class="heading-alias" id="接着看两个真正相交的地方" aria-hidden="true"></div>

## 扩展：Worker 与浏览器 AI

1. [Worker 与内存搬运](workers-and-memory.md)　用固定计算检查消息、取消、错误和数据归属。
2. [浏览器里的 AI 后端](browser-ai.md)　对照 Wasm、WebGPU 与模型运行时的职责。

[AI 与前端的交织点](../learning/ai-frontend-intersections.md)
