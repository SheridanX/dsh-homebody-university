# 语音模型（听力朗读）

听力练习的朗读默认使用**本机神经语音**，完全离线；没有安装本地模型时才会退回系统语音（较机械）。

打开「家里蹲大学 → 设置 → 听力语音」即可下载、切换模型和音色，随时可以更换。

| 模型 | 参数量 | 许可 | 大小 | 特点 |
|---|---|---|---|---|
| **Supertonic 3**（推荐） | 99M | 代码 MIT / 权重 OpenRAIL-M | 约 500 MB（含运行环境） | 44.1kHz、语调自然、CPU 实时，支持 31 种语言 |
| Kokoro-82M | 82M | Apache-2.0 | 约 300 MB | 轻量、启动快，适合低配机器 |
| 系统语音 | — | 随系统 | 无需下载 | 零安装兜底，机械感较强 |

## 自动安装

在设置页点「下载并启用」，或在首次进入插件时按弹窗提示下载。安装过程：

1. 在 `~/.dsh/homebody-university/tts/` 下创建独立 Python 虚拟环境；
2. `pip install supertonic[serve]`（ONNX Runtime、soundfile 等，约 200 MB）；
3. 下载模型权重（约 400 MB，由 Hugging Face 提供）；
4. 预热一次合成，确认可以出声。

安装完成后模型由 Host 在需要时启动，只监听 `127.0.0.1`；朗读文字不会上传。

## 音色

- Supertonic 3：`F1`–`F5`（女声）、`M1`–`M5`（男声）
- Kokoro-82M：`af_heart`（默认）、`af_bella`、`af_nicole`、`am_michael`、`bf_emma`、`bm_george`

## 手动检查

```bash
# 查看当前模型与安装状态
curl -s http://127.0.0.1:<DSH 端口>/homebody-university/api/tts/status

# 试听一句话
curl -o /tmp/voice.wav "http://127.0.0.1:<DSH 端口>/homebody-university/api/tts?text=Good%20morning&voice=F1"
```

安装日志与失败原因会显示在设置页；模型文件与虚拟环境都在 `~/.dsh/homebody-university/tts/`，删除该目录即可彻底移除。

## 为什么不是更大的模型

Chatterbox、IndexTTS-2、Qwen3-TTS 等模型情感更丰富，但需要 GPU 与数 GB 权重，本机实时朗读会明显变慢；Supertonic 3 是当前在 CPU 上兼顾音质与实时性的最新一代开源模型。如果你有 GPU，可以自行安装并用 `DSH_HOMEBODY_PYTHON` 指向对应环境后接入。
