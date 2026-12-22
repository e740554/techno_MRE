# MRE Project

This repository contains the MRE project, which includes the Pyo sound synthesis library implementation.

## Project Overview

Pyo is a Python module for digital signal processing aimed at the creation of audio synths and music effects. It provides a wide range of audio processing capabilities for sound synthesis and music creation.

## Installation

### Prerequisites
- Python 3.7 or higher
- pip package manager

### Installing Pyo

The project includes a Pyo library distribution in the `pyo.zip` file. To install:

1. Unzip the `pyo.zip` file
2. Navigate to the extracted directory
3. Run: `pip install .`

Alternatively, you can install directly from the zip file:
```bash
pip install pyo.zip
```

## Components

- `pyo.zip` - Pyo sound synthesis library distribution
- `pyo-1.0.5` - Extracted Pyo source code directory
- `Techno kick loop.py` - Example Python script for audio processing
- `web/` - Browser MVP for a Bach/Escher-inspired techno loop mixer and visualizer
- `.venv` - Python virtual environment

## Usage

The primary purpose of this project is to work with the Pyo audio library for sound synthesis and music creation. The included example file demonstrates how to work with audio loops and processing.

### Browser MVP

Open `web/index.html` in a modern browser to run the Bach Escher Techno Lab prototype.

The MVP is dependency-free and uses:
- Web Audio API for kick, bass, lead, hats, tempo, and mixer levels
- Canvas 2D for recursive Escher-inspired visuals
- Plain HTML/CSS/JavaScript so the prototype can run without npm or CDN setup

Good next libraries once the concept is proven:
- Tone.js for a more robust transport, sequencer, synth, sampler, and effects graph
- p5.js for friendlier creative-coding visuals and responsive generative sketches
- NexusUI or Shoelace if the mixer controls need richer reusable UI widgets

## Troubleshooting

See the Troubleshooting section below for help with common installation issues.

## Troubleshooting Installation Issues

If the Pyo library fails to install from the zip file, this may be due to:
- Missing build dependencies
- Incorrect Python version
- Missing compilation tools
- Platform-specific compatibility issues

Check the pip-pyo-install.log file for detailed installation error messages.

## License

See the LICENSE file in the pyo-1.0.5 directory for licensing information.
