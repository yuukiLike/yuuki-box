# 语音交互：edge-tts 合成、Whisper 转写与 VAD 人声检测

[edge-tts](https://github.com/rany2/edge-tts) 在线合成，无需 API Key，**文字会发往微软**。转写和人声检测可在下载模型后用 [whisper.cpp](https://github.com/ggml-org/whisper.cpp) 和 [silero-vad](https://github.com/snakers4/silero-vad) 在本地完成。

[![TTS 把文字变音频，VAD 找人声时间段，ASR 将录音转写为文字](../../site/public/diagrams/tts/speech-paths.svg)](../../site/public/diagrams/tts/speech-paths.svg)

## 第一站 · edge-tts：先听见一句话

只需试一句中文，见[合成和播放](让-Yuuki-开口说第一句话.md#合成和播放)。生成配音和字幕时，在 Mac 上准备 Python 3 环境。

```bash
mkdir -p ~/voice-lab
cd ~/voice-lab
python3 -m venv .venv
source .venv/bin/activate
python -m pip install edge-tts
```

把可公开的 UTF-8 文本保存为 `~/voice-lab/article.txt`，在同一终端运行。

```bash
edge-tts --voice zh-CN-XiaoxiaoNeural --file article.txt --write-media article.mp3 --write-subtitles article.srt
```

用 `afplay article.mp3` 播放，打开 `article.srt` 核对字幕时间。换终端时回到 `~/voice-lab` 并执行 `source .venv/bin/activate`。

[命令用法](https://github.com/rany2/edge-tts#usage) · [云端语音与额度](../agent-engineering/openai-api.md) · [语音项目](../agent-engineering/openai-api-projects.md)

<details>
<summary>选读：录音转写、人声检测与组合验证</summary>

## 第二站 · whisper.cpp：把声音接回文字

下载安装工具和多语言 `base` 模型（约 142 MiB，支持中文）：

```bash
brew install whisper.cpp ffmpeg
curl -fL https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin -o ggml-base.bin
```

安装包不含模型，需要第二行单独下载。[Homebrew 安装说明](https://formulae.brew.sh/formula/whisper.cpp)、[官方模型说明](https://github.com/ggml-org/whisper.cpp/tree/master/models)

将 `article.mp3` 或其他录音转为 16 kHz 单声道 WAV：

```bash
ffmpeg -i article.mp3 -ar 16000 -ac 1 -c:a pcm_s16le audio.wav
```

用法 ①：中文录音 → 文字文件。

```bash
whisper-cli -m ggml-base.bin -f audio.wav -l zh -otxt -of transcript
```

得到 `transcript.txt`。

用法 ②：中文录音 → 带时间的字幕。

```bash
whisper-cli -m ggml-base.bin -f audio.wav -l zh -osrt -of subtitles
```

得到 `subtitles.srt`。音频留在本机。[官方入门](https://github.com/ggml-org/whisper.cpp#quick-start)、[CLI 参数](https://github.com/ggml-org/whisper.cpp/blob/master/examples/cli/cli.cpp)

## 第三站 · silero-vad：在录音里找出人声

下载安装库和随包模型；`soundfile` 用来读写音频：

```bash
python -m pip install silero-vad soundfile
```

准备 `audio.wav`：① 打印人声起止秒数；② 拼接人声为 `speech.wav`。

整段粘贴到终端：

```bash
python - <<'PY'
import soundfile as sf
import torch
from silero_vad import load_silero_vad, get_speech_timestamps, collect_chunks

torch.set_num_threads(1)
samples, rate = sf.read("audio.wav", dtype="float32")
wav = torch.from_numpy(samples)
spans = get_speech_timestamps(wav, load_silero_vad(), sampling_rate=rate)

# 用法 ①：打印人声时间段
for span in spans:
    print(f"{span['start'] / rate:.2f} 秒 → {span['end'] / rate:.2f} 秒")

# 用法 ②：保留人声片段
if spans:
    sf.write("speech.wav", collect_chunks(spans, wav).numpy(), rate)
    print("已保存 speech.wav")
else:
    print("没有检测到人声")
PY
```

<mark class="caution">VAD 不识别文字，也不去噪</mark>；转写交给 Whisper。[官方用法](https://github.com/snakers4/silero-vad#fast-start)、[音频读写说明](https://python-soundfile.readthedocs.io/en/latest/)

`spans` 对应原录音；拼接后的 `speech.wav` 时间变短，给原视频做字幕须保留原时间或建立映射。

<div class="heading-alias" id="串起来玩一次" aria-hidden="true"></div>

## 组合验证

把 `article.mp3` 转回文字，再打印人声时间；对照声音、转写和区间。接入工作台见[模型与语音基础](../architecture/ai-and-speech-foundation.md)。

</details>

资料核对：2026-10-14。已检查本机 Python/pip 和示例语法；安装、模型下载及实际语音效果尚未执行验证。
