# Edge preflight | when the model does not apply

Use only ordered captures from the same continuous, ungated upcounter, with active ARR and PSC stable between edges. Both values must be in 0..ARR. Reject reset-on-trigger, downcount and center-aligned operation. Check captures are the requested edges: channel polarity, input prescaler, overcapture flags, DMA ordering and any missed samples matter. A valid elapsed count across several edges may still be the wrong pulse.

The positive-tick model excludes edges recorded inside the same tick. For equal captures ask explicitly if a zero-tick separation is possible. An overflow flag alone cannot count multiple wraps. If the high word and capture were sampled separately near overflow, resolve their ordering before using that high word. This pack analyzes synthetic traces, not a hardware driver.
