# Clock conversion | from registers to units

For a stable upcounter driven through an integer prescaler, the nominal tick length in seconds is (PSC + 1) / timer_input_hz. The wrap period is (ARR + 1) times that. Use the actual clock at the timer prescaler. Do not substitute a CPU frequency or assume that a bus clock equals timer_input_hz. Confirm clock routing and bus multipliers against the exact part and clock tree.

With a 72 MHz timer input and PSC 71, one tick is one microsecond. Twenty ticks span 20 nominal microseconds. The capture register records ticks. An exact continuous-time pulse width also depends on edge alignment, filtering, synchronization and clock tolerance. Count ambiguity must be settled before quoting a single nominal duration.
