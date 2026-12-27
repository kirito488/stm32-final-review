# Bench checklist | test a suspected UART mismatch

Use this bench checklist before blaming baud drift for bad bytes.

1. Confirm compatible logic levels, a shared reference, idle high, eight data bits sent least significant bit first, no parity and one stop bit. Probe at the receiver input. Check for extra transitions, slow edges and inverted polarity.
2. Send repeated 0x55 for alternating levels. Measure elapsed time across several known bit intervals and divide by their count. Its reciprocal is TX in baud. Obtain RX independently from the active peripheral clock, divider and oversampling mode. A decoder set to the requested baud cannot establish RX.
3. Compare isolated 0x00 frames with back-to-back pairs. Keep both clocks fixed. Save raw edges, received bytes and per-byte framing and overrun flags using the device's documented read sequence. For ideal 9600 TX and 9000 RX, the first stop sample is late enough to read the next start. A long idle gap hides that error flag while D7 still reads high.
4. Correct the clock source or divider, remeasure and repeat both traces. If errors persist with ample timing headroom, inspect noise, start qualification, voting, FIFO overruns and capture alignment. Check the part's timing specification before claiming a safe tolerance. Log unexplained differences rather than forcing the trace to fit a single center sample.
