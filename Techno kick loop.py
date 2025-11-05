from pyo import *

# Start the audio server
s = Server().boot()
s.start()

# Define a basic tempo
bpm = 130
beat = 60.0 / bpm

# Create a kick drum using a sine wave and envelope
def kick():
    freq = 60  # Kick pitch
    env = Adsr(attack=0.001, decay=0.1, sustain=0, release=0.1, dur=beat, mul=0.8)
    osc = Sine(freq=freq, mul=env)
    env.play()
    return osc.out()

# Play the kick every beat
pat = Pattern(function=kick, time=beat)
pat.play()

s.gui(locals())
