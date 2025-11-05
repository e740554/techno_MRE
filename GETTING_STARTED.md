# Getting Started with Your DJINS Testing Environment

## ✅ Setup Complete!

Your audio synthesis environment is ready to use. Here's what was installed:

- **Python 3.11.14** - Base programming language
- **Virtual Environment** - Isolated Python environment (`.venv/`)
- **Pyo 1.0.5** - Professional audio DSP library

---

## 🚀 Quick Start

### Activate the Virtual Environment

Every time you start a new terminal session, activate the environment:

```bash
source .venv/bin/activate
```

Your prompt will show `(.venv)` when activated.

### Run Your First Synth

Try the included techno kick loop:

```bash
python "Techno kick loop.py"
```

**Note:** GUI features are disabled in this environment, but you can still:
- Generate audio programmatically
- Render audio to files
- Use offline processing mode

---

## 📝 Basic Pyo Pattern

Every Pyo script follows this structure:

```python
from pyo import *

# 1. Create audio server (offline mode for no GUI)
s = Server().boot()
s.start()

# 2. Create your audio processing chain
sine = Sine(freq=440, mul=0.3).out()

# 3. Render to file (for offline processing)
s.recstart("output.wav")
s.start()
time.sleep(2)  # Generate 2 seconds
s.recstop()
s.shutdown()
```

---

## 🎹 What You Can Do

### 1. Synthesis
- Oscillators: `Sine`, `Phasor`, `Osc`, `Blit`
- Noise generators: `Noise`, `PinkNoise`, `BrownNoise`
- FM synthesis: `FM`, `CrossFM`

### 2. Effects
- Filters: `Biquad`, `Tone`, `Port`
- Delays: `Delay`, `SDelay`
- Reverbs: `Freeverb`, `WGVerb`

### 3. Modulation
- Envelopes: `Adsr`, `Linseg`, `Expseg`
- LFOs: Use any oscillator as an LFO
- Pattern sequencing: `Pattern`, `Metro`

### 4. File Operations
- Play audio files: `SfPlayer`
- Record audio: `s.recstart()` / `s.recstop()`
- Granular synthesis: `Granulator`

---

## 📚 Example Scripts

Check out the examples included with Pyo:

```bash
ls .venv/lib/python3.11/site-packages/pyo/examples/
```

Examples include:
- `01-intro/` - Basic concepts
- `03-generators/` - Synthesis techniques
- `07-effects/` - Audio effects
- `algorithmic/` - Generative music

---

## 🔧 Offline Processing Mode

Since GUI is disabled, use offline mode for generating audio:

```python
from pyo import *
import time

# Boot server in offline mode
s = Server(duplex=0).boot()

# Your audio processing
sine = Sine(freq=440, mul=0.3).out()

# Render to file
s.recordOptions(dur=5, filename="output.wav")
s.start()
time.sleep(5)
s.shutdown()
```

---

## 📖 Resources

- **Official Pyo Docs:** http://ajaxsoundstudio.com/pyodoc/
- **Your project docs:** See `CLAUDE.md` for project-specific guidance
- **Example files:** In `.venv/lib/python3.11/site-packages/pyo/examples/`

---

## 🎯 Next Steps

1. Modify `Techno kick loop.py` to experiment with parameters
2. Create new synth scripts in this directory
3. Try different synthesis techniques (FM, additive, granular)
4. Build drum machines, basslines, or melodic generators

Happy synthesizing! 🎵
