# OpenAI API 实验：语音、音乐与多模态

围绕<mark class="key">可复用的成果</mark>组织实验：语音笔记、有声复习与音乐画面。各项按输入、调用与产物展开。

领取、有效期与模型见[API 入门](openai-api.md)。

以下均为待验证方案；能力核对：**2026-10-31**。仅完成文档设计，未付费调用。

<div class="heading-alias" id="先选一个能留下作品的方向" aria-hidden="true"></div>

## 实验方向

| 目标 | 最小输入 | OpenAI API 职责 | 产物 |
| --- | --- | --- | --- |
| 随口说的想法能接着做 | 3 段各 30 秒的录音 | 转写、整理问题与下一步 | 3 张带原文的灵感卡 |
| 有声复习 | 1 篇学习笔记 | 整理口播稿、语音合成 | 约 90 秒的有声笔记 |
| 开口解释学过的概念 | 1 篇资料、5 个问题 | 语音对话、根据资料追问 | 一份口答记录与待补知识点 |
| 把配乐想法变成可试听的版本 | 1 个场景、3 种编排草案 | 风格描述、歌词草稿、结构设计 | 3 份方案与本地试听音频 |
| 让 MIDI 成为能讲解的作品 | 1 段 MIDI、选定 2 个小节 | 解释结构、生成讲解与旁白 | 对应实际音符的讲解卡 |
| 为音乐做封面和短片 | 1 段音乐、1 套画面构想 | 分镜、图片生成与编辑、旁白 | 封面与一段 4 秒 MP4 |
| 检索已存截图 | 20 张待整理截图 | 看图、生成可检索说明 | 能返回原图的截图索引 |
| 把一个知识点讲成小故事 | 1 个概念、1 张角色参考图 | 分镜、图片生成与编辑 | 3 格学习漫画 |

语音选转写、合成或实时对话；图片用 Images API 或 Responses 图片工具。[音频总览](https://developers.openai.com/api/docs/guides/audio)、[图片指南](https://developers.openai.com/api/docs/guides/image-generation)

<div class="heading-alias" id="语音让输入和复习接起来" aria-hidden="true"></div>

## 语音：转写、合成与复习

<div class="heading-alias" id="1--语音灵感箱走两步说清下一件事" aria-hidden="true"></div>

### 1 · 语音灵感箱：录音转任务卡

以录音保存问题，再转为结构化任务卡。

```text
录一段话 → 转写为文字 → 整理成灵感卡 → 自己确认 → 保存
```

保存转写，再提取“问题、已知、缺失、下一步”；未说出的决定留空。

可以这样要求文本模型：

选做：把任务卡整理成 Issue 草稿，补齐现象、期望和验收条件；人工核对并授权后再提交。[Issue 自动化](../issue-garden/README.md)

> 根据这段转写整理一张灵感卡。保留原话中的犹豫和未确定项，给出一个能在十分钟内验证的下一步，并引用对应原句。

录 3 段，核对术语、否定词、数字及整理是否忠实。文件先用 `gpt-transcribe`；麦克风流另走实时转写。[转写说明](https://developers.openai.com/api/docs/guides/speech-to-text)

### 2 · 有声笔记：把一篇文章变成能听的讲解

选有权处理的笔记，整理约 90 秒讲解稿，核对后合成声音。公式、代码、链接改成口述，文稿保留原文位置。

比较“讲给初学者”与“三个问题复习”，查概念、术语和停顿；保存文稿与音频，仅重生成改动段落。

`tts-1`、`tts-1-hd`、`gpt-4o-mini-tts` 已弃用，计划 2027-01-06 停用。新接入按指引改用 `gpt-realtime-2.1-mini` 与 Realtime API，不能只改模型名；对外标明 AI 合成。[迁移说明](https://developers.openai.com/api/docs/guides/text-to-speech)

本地入门见[TTS 入门：合成并播放中文](../tts/让-Yuuki-开口说第一句话.md)；用同一文稿比较本地与云端声音。

### 3 · 口答复习：解释完，再接一个追问

提供一小节资料，每次问一题、语音作答，助手指出遗漏并追问；五轮后保存“回答、依据、缺口”。

如 KV Cache：先问“改前缀为何影响复用”，再问“只改末尾呢”；仅依据所给资料判答。

首版分开检查“录音 → 转写 → 判答 → 语音”。连续对话再选 GPT-Live（边听边说、后端任务）或 Realtime（语音回合、状态、工具）。[架构选择](https://developers.openai.com/api/docs/guides/audio)、[GPT-Live](https://developers.openai.com/api/docs/guides/live)、[Realtime](https://developers.openai.com/api/docs/guides/realtime)

查听取、打断与复习记录是否正确；结束时关闭会话、保存用量。浏览器由可信后端处理项目 Key，按 API 流程连接。[接入与结束会话](https://developers.openai.com/api/docs/guides/live)

<div class="heading-alias" id="音乐从创作想法走到试听和画面" aria-hidden="true"></div>

<div class="heading-alias" id="音乐选修编排试听与画面" aria-hidden="true"></div>

## 音乐：编排、试听与画面

OpenAI 生成**编排、歌词、说明、配图与旁白**；音乐工具负责生成或渲染音频。

### 4 · 配乐草案：同一个场景，试听三个方向

为“雨夜读书的 Yuuki”设计钢琴、电子、室内乐三版；各列时长、速度、乐器、情绪与结尾，歌词另备。

> 给这个场景设计三份 30 秒配乐草案。每份列出乐器、节奏、前中后三段的变化和结尾。保留我给的场景细节，标出需要试听才能决定的部分。

按[ACE-Step 教程](../windows-local-ai/02-ace-step-music.md)固定其他参数、本地生成并试听。<mark class="caution">OpenAI 额度只支付前面的 API 请求</mark>；ACE-Step 用本地算力，其他服务另计费。未验证 OpenAI 专用歌曲生成接口。

**成果：** 三份配乐描述、试听文件与下一步修改记录。

### 5 · MIDI 讲解卡：让说明对应正在响的音符

沿用[钢琴排练台](../ai-from-scaling/07-music-space-mcp.md)，解析 MIDI 轨道、音高、起点和时值；给模型选定小节的数据，解释声部进入、休止与节奏，生成旁白。

```text
MIDI → 解析后的音符与小节 → 文字讲解 → 人工核对 → 旁白与可视化
```

定位两处小节、独听声部并核对说明；解析、播放与空间渲染留在本地，模型只讲解数据。

**成果：** 两张含小节、数据与试听入口的讲解卡。MP3/WAV 包络只控制画面起伏，准确音符与声部仍用 MIDI。

<div class="heading-alias" id="6--音乐照片短片给一段音乐做一套视觉" aria-hidden="true"></div>

### 6 · 音乐照片短片：分镜与视觉素材

选有权使用的音乐，生成场景、配色、运镜及封面。前中景另做透明图层，查尺寸、遮挡与风格，再交[舞台预演台](../ai-from-scaling/08-music-photo-mcp.md)导入导出。

```text
音乐与主题 → 分镜草案 → 背景 / 透明图层 → 音乐 MCP 时间轴 → MP4
```

先导出 4 秒，查可播放、运动与音画对齐。图片消耗 API；音乐播放、Three.js 与 FFmpeg 在本地执行，旁白另走语音合成。[图片生成与编辑](https://developers.openai.com/api/docs/guides/image-generation)

**成果：** 封面、可编辑图层与有声短片。

<div class="heading-alias" id="图片与日常让生成结果可以找回继续编辑" aria-hidden="true"></div>

## 图片：检索与连续编辑

### 7 · 截图记忆库：问一句话，返回原图

20 张截图编号后，生成说明与可见文字，保存原图路径；查询“粉色侧栏设置页”时返回候选原图。

用五种说法查已知截图并核对命中；仅新增或换图时更新说明，索引可复用。

### 8 · 学习漫画：同一个角色解释三个步骤

选“缓存命中 → 条件变化 → 失效”一个知识点；核对三格分镜后带参考图生成，漂移时单格编辑，公式代码后期排版。

检查知识、角色与因果，保存参考图、分镜、提示词和结果供续作。参考图可用作编辑输入。[图片工作流](https://developers.openai.com/api/docs/guides/image-generation)

<div class="heading-alias" id="给每轮实验留一个停点" aria-hidden="true"></div>

## 实验记录与验收

先选一个方向，用上表的小样本完成一轮。为每份成果保留四项记录：

| 记录 | 用途 |
| --- | --- |
| 输入素材与提示词 | 换模型或调整要求时能否比较 |
| 原始返回与最终成果 | 哪部分来自模型，哪部分经过修改 |
| 模型、用量与实际费用 | 评估实验扩展成本 |
<details>
<summary>社区案例</summary>

<div class="heading-alias" id="community-ideas" aria-hidden="true"></div>

以下为作者自述，本仓库未复现。

- [Trickle：截图检索](https://news.ycombinator.com/item?id=37432793)。原方案用 OCR 和文本模型。
- [Hands-Free Anki：口答复习](https://news.ycombinator.com/item?id=38620389)。
- [Podcastfy：学习播客](https://news.ycombinator.com/item?id=41852401)。
- [连续漫画：用同一角色续作](https://community.openai.com/t/gpt-image-general-ai-art-gallery-art-created-by-users-of-openai-products-2026/1388609?page=61)。
- [Homebox Companion：拍照收纳](https://www.reddit.com/r/homebox/comments/1pf5orf/homebox_companion_ai_powered_photo_cataloging_for/)。选做：从 3 张照片提取物品信息，人工确认存放位置。
- [语音冒险讨论](https://community.openai.com/t/using-chatgpt-as-a-dm-in-dnd/259037)。选做：用 5 回合验证场景和道具存档，重开后核对。

</details>

| 后续任务 | 明确下一轮修改范围 |

在 [Usage](https://platform.openai.com/usage) 查用量，[Billing](https://platform.openai.com/settings/organization/billing/) 查余额与到期。赠额仅抵扣关联组织符合规则的 API，用完会继续扣购买余额。[赠额规则](https://developers.openai.com/api/docs/guides/chatgpt-api-credits)。

先做 **3 张语音灵感卡**，完成后加语音回答；音乐方向走“配乐草案 → 本地试听 → 封面与 4 秒短片”。

返回[Agent 工程总览](README.md)，或查看[语音交互](../tts/README.md)与[音乐 MCP](../ai-from-scaling/07-music-space-mcp.md)。
