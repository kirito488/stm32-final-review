# Sampling margin | how far can two UART clocks drift?

Use this ideal 8N1 model for one frame. A falling edge at time zero starts the receiver perfectly. Slot i runs from i to i + 1 in transmitted bit periods. Slot 0 is start, 1 through 8 carry D0 through D7, and 9 is stop. Let r = RX / TX for the two actual baud rates. The lab covers 0.85 through 1.15.

A single center sample lands at t = (i + 0.5) / r. Its signed sampling margin is min(t - i, i + 1 - t), or 0.5 - (i + 0.5) * abs(1/r - 1). Since this can only decrease across the frame, checking stop suffices. Requiring 9 < 9.5/r < 10 gives the exact open interval 19/20 < r < 19/18. This keeps every sample strictly inside its own slot.

At a boundary, inspect both line levels. A transition leaves the value unknown. Equal levels give a definite bit even with zero margin. A negative margin means the sample left its slot and may still read the expected level. Report the ratio, worst margin and actual neighboring bits. Hardware timing limits depend on start detection, voting and clock variation.
