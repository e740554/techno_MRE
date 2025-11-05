#!/usr/bin/env python3
"""
Simple offline audio test for Pyo
Generates a 3-second audio file with a sine wave sweep
"""

from pyo import *

print("🎵 Testing Pyo offline audio generation...")
print("-" * 50)

# Create server in offline mode
s = Server(duplex=0, audio="offline")
s.boot()

print("✓ Server booted successfully")

# Create a simple frequency sweep from 220Hz to 880Hz
freq = Linseg([(0, 220), (3, 880)], loop=False)
sine = Sine(freq=freq, mul=0.3).out()

print("✓ Audio chain created")
print("  - Frequency sweep: 220Hz → 880Hz")
print("  - Duration: 3 seconds")

# Render to file
output_file = "test_output.wav"
s.recordOptions(dur=3, filename=output_file, fileformat=0, sampletype=0)

print(f"✓ Rendering to: {output_file}")

s.start()
s.shutdown()

print("-" * 50)
print(f"✅ SUCCESS! Audio file created: {output_file}")
print("\nYou can now:")
print("  1. Download and play the audio file")
print("  2. Modify this script to create your own sounds")
print("  3. Check GETTING_STARTED.md for more examples")
