# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an audio synthesis and music creation project using the **Pyo** library - a Python DSP (Digital Signal Processing) module written in C. The project focuses on creating audio synths, music effects, and sound synthesis chains using Python scripting.

## Environment Setup

The project uses a Python virtual environment located in `.venv/`.

**Activate the virtual environment:**
- Windows: `.venv\Scripts\activate`
- macOS/Linux: `source .venv/bin/activate`

**Installing Pyo library:**
```bash
pip install pyo.zip
```

If installation fails, check `pip-pyo-install.log` for detailed error messages. Common issues include missing build dependencies, incorrect Python version, or platform-specific compatibility problems.

## Architecture

### Core Components

- **Pyo Library** (`pyo-1.0.5/`): The DSP engine providing audio signal processing primitives, filters, delays, synthesis generators, granulation algorithms, and audio manipulations
- **Audio Scripts**: Python files that use Pyo to create audio processing chains (e.g., `Techno kick loop.py`)

### Pyo Server Pattern

All Pyo scripts follow this standard initialization pattern:

```python
from pyo import *

# 1. Create and boot the audio server
s = Server().boot()
s.start()

# 2. Create audio processing chains
# ... your DSP code here ...

# 3. Output audio
s.gui(locals())  # Opens GUI for interaction
```

### Key Pyo Concepts

- **Server**: The audio engine that must be booted and started before any audio processing
- **Audio Objects**: DSP primitives like `Sine`, `SfPlayer`, `Granulator`, `Osc` that process or generate audio
- **Envelopes**: `Adsr`, `CosTable`, `HannTable` control amplitude and modulation over time
- **Patterns**: `Pattern`, `Metro` trigger events at specified time intervals
- **Output**: Call `.out()` on audio objects to route them to the speakers

## Running Audio Scripts

To run a Pyo script:
```bash
python "Techno kick loop.py"
```

The script will open a GUI window (via `s.gui(locals())`) where you can:
- Control audio parameters in real-time
- Start/stop the audio server
- Monitor audio levels

## Documentation

- Official Pyo documentation: https://belangeo.github.io/pyo/
- Local documentation in `pyo-1.0.5/docs/` and `pyo-1.0.5/documentation/`
- Examples and reference implementations in `pyo-1.0.5/scripts/`

## Common Pyo Operations

**Playing audio files:**
```python
sf = SfPlayer("path/to/sound.aif", speed=1, loop=True).out()
```

**Granular synthesis:**
```python
snd = SndTable("path/to/sound.aif")
g = Granulator(snd, env, [1, 1.001], pos, dur, 24, mul=.1).out()
```

**Pattern-based sequencing:**
```python
pat = Pattern(function=callback_function, time=interval)
pat.play()
```

## Supported Platforms

- macOS 10.10+
- Linux
- Windows XP/Vista/7/8/10

Pyo supports OSC (Open Sound Control) and MIDI protocols for external control and sound event generation.
