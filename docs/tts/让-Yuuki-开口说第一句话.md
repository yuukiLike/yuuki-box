# TTS 入门：合成并播放中文

在 Mac 终端运行，需 Python 3 与网络。<mark class="caution">edge-tts 会把文字发往微软在线服务。</mark>

```bash
python3 -m venv /tmp/voice-demo
/tmp/voice-demo/bin/pip install edge-tts

/tmp/voice-demo/bin/edge-tts \
  --voice zh-CN-XiaoxiaoNeural \
  --text "你好，我是 Yuuki。你的任务已经完成。" \
  --write-media /tmp/hello.mp3

afplay /tmp/hello.mp3
```

应听到 `--text` 中的中文。换一句再运行合成和播放命令，对比停顿与读音。[edge-tts 参数](https://github.com/rany2/edge-tts#usage)

<details>
<summary>录音转写、人声检测与应用接入</summary>

| 顺序 | 仓库 | 能解决的真实问题 | 免费方式 |
|---|---|---|---|
| **本课** | [edge-tts](https://github.com/rany2/edge-tts) | 把文章、AI 回复读出来 | 在线使用，无需 API Key |
| 下一步 | [whisper.cpp](https://github.com/ggml-org/whisper.cpp) | 把录音变成文字，做语音输入 | 下载模型后本地运行，适合 Mac |
| 以后 | [silero-vad](https://github.com/snakers4/silero-vad) | 检测人声与静音，辅助切分录音 | 本地运行，免费开源 |

Yuuki 语音接入路径：

`语音输入 → Whisper 转写 → AI 回复 → edge-tts 合成`

更多安装和用例见[语音工具安装与用法](README.md)。

</details>

2026-10-14 核对资料；命令未在本机验证。
