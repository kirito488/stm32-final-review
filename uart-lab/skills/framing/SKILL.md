# Framing witness | the same wrong byte with and without an alarm

Send 0x00 at 9600 baud to an ideal 9000 baud receiver. In 8N1 the line stays low through start and eight data bits, then high for stop. Compare two traces that differ only after the first frame. Measure time in transmitter bit periods from the first falling edge. With perfect synchronization, the receiver samples slot i at (i + 0.5) * 16/15.

The first six data samples read low. D6 lands exactly at 8, between two lows, so its value is also zero. D7 lands at 136/15, inside the high stop bit. The reconstructed byte is 0x80. The receiver tests stop at 152/15, beyond the transmitted stop slot.

| Line after time 10 | Stop sample | First frame |
| --- | --- | --- |
| Idle high | 1 | Silent data error |
| Any adjacent byte starts low | 0 | Framing error |

Use this framing witness to challenge a claim that a clear framing flag guarantees correct data. If a sample coincides with a transition, mark it unknown. Here the only exact boundary joins equal levels. A physical receiver may discard an errored byte. The example predicts sampled bits and makes no claim about recovery of the next frame.
