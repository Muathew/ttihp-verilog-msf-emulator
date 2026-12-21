<!---

This file is used to generate your project datasheet. Please fill in the information below and delete any unused
sections.

You can also include images in this folder and reference them in the markdown. Each image must be less than
512 kb in size, and the combined size of all images must be less than 1 MB.
-->

## How it works

**msfcore** is a reprogrammable protocol emulator: a small 16-bit CPU whose
instruction set is built for reading pins, writing pins, counting cycles and
hitting timing exactly, so that protocols run as **firmware** loaded at run
time instead of fixed logic. The chip has no UART, SPI or I2C block; it has
generic building blocks that firmware composes into protocols.

### Architecture

| Block | What it does |
|---|---|
| Core | 16-bit RISC, 8 registers per thread, 5-bit opcodes + a 32-entry extension group, single-cycle execute, deterministic cycle costs |
| 4 hardware threads | barrel-interleaved (XMOS-style): the running threads take cycles in turn (T0 alone: every cycle; *n* running: every *n*-th); each thread has its own PC, registers, flags, timeout and stall state, and its timing depends only on which threads run, never on what they do |
| Timed pins (v4) | `AT t` then a pin write: the pad changes on cycle *t* + 1, whatever the four threads are doing, or the write is refused (Z = 1, LATE flag, late guard) if *t* has passed: an edge leaves the chip on its cycle or not at all. `TS` gives the cycle an input event really happened, so a reply is `WAIT_EDGE; TS; ADDS; AT; write`, exactly *delta* cycles after the edge |
| Two engine sets (v4) | a second TX engine, RX engine and CRC unit, chosen per thread by `ESEL` bit 0: two protocols at once, both directions of a link, a monitor that receives and re-sends; no engine is shared between threads on different sets |
| Engine options (v4) | engines on all 24 pins (RX on `ui`, TX on `uo`), bit stuffing of any length and kind (HDLC, CAN, USB), frame / stuff / underrun error flags, and an **external clock**: the engine shifts on edges of a pin gated by another, so an SPI target runs word by word from the master's clock, down to 6 cycles a bit transmit and 2 receive |
| FIFO | a queue between the threads, kept in data RAM with its positions in hardware: one instruction to push (`FIFO_PUT`, 1 cycle) or pop (`FIFO_GET`, 2 cycles), words dropped by a full FIFO counted |
| Blocking ops | `WAIT_EDGE` (any/rising/falling edge or level, on `uio` or `ui` pins), `WAIT_CMP` (cycle counter == register), `LD`, `TX_PUSH`, `TX_WAIT`, `RX_POP`, `CRC_W`, `CRC_RDL` stall the thread with a programmable timeout (Z=1 on timeout) |
| Memory | 2048 x 16 SRAM in four IHP two-port macros (512 words each) + 128-word boot ROM. Fetch: 0-127 ROM, 128-2047 SRAM. Data (`LD`/`ST`/`MEM_W`/FIFO): all 2048 SRAM words, so 0-127 is free data RAM (v4; v2.2 and v3 had 1024) |
| Shift register | 16-bit SR, load/read, `SHIFT_OUT`/`SHIFT_IN`/`XFER` (full duplex) on configurable pins, MSB- or LSB-first |
| SERDES TX | NRZ / NRZI / Manchester, bit stuffing, differential pin pair, 1-16 bit words, programmable symbol period, double buffered (gapless), release mode for exact idle/EOP timing |
| SERDES RX | NRZ / NRZI / Manchester, de-stuffing, edge resync, continuous or async-character (UART-style) start, overrun flag; a phase-tracking Manchester mode for 10BASE-T, which in fine mode (v4) samples the pin on both clock edges and takes 802.3's 13.5 ns of edge jitter |
| CRC unit | any CRC up to 32 bits, normal or reflected, 1-16 bits per write, bit-serial in the background (CRC-8, CRC-5/16 USB, CRC-32 Ethernet ...) |
| Capture engine | a logic analyser: records 8 pins into an SRAM ring buffer every *n* cycles (two samples a word, or a word per change with its time), level or edge trigger with pre-trigger history, using only data-RAM cycles the core leaves free |
| Pins | `uio[7:0]` with per-bit set/clear/toggle/write of OUT and OE (open drain = OE), `uo_out[7:0]` written by firmware, `ui_in[7:0]` readable; all inputs pass a 2-flip-flop synchroniser; an optional glitch filter per `uio` pin removes pulses shorter than 1-15 cycles |
| Identity (v4) | `ESEL #6` then `PR`: chip ID `MS`, ISA version, capability bits, and the high half of a 32-bit cycle counter; a v2.2 or v3 chip reads 0, so a host tool can tell the generations apart |
| Clock | up to 50 MHz in every corner (signed off at 20 ns, slow corner 1.08 V 125 °C included, with 2.27 ns to spare there); `info.yaml` asks for 48 MHz, USB full speed at 4 cycles a bit. The demos run at 12 or 20 MHz (`docs/verification.md` §7) |
| Power | about 1.8-2.1 mW at 12.5 MHz (v2.2, typical corner, estimated from the routed netlist with a gate-level workload; `docs/verification.md` §7b) |

### Timing model (what makes bit-banging exact)

* Single-thread mode: every instruction takes 1 cycle; a taken branch, `JMP`,
  `CALL`, `RET`, `JR` take 2; `LD` takes 2. Multi-thread mode: every
  instruction takes one slot of its thread (*n* cycles with *n* threads
  running), branches included.
* A pin write executed in cycle *t* is on the pad from *t+1*; a pad change in
  cycle *t* is visible to instructions from *t+2*.
* `WAIT_CMP R` releases exactly when the 16-bit cycle counter equals `R`, so a
  bit schedule `target += period; WAIT_CMP target; PIN_W bit` has zero
  accumulated drift.

The full ISA is in `docs/isa.md` (repository).

### Memory map and boot

| Address | Fetch | Data |
|---|---|---|
| 0-127 | boot ROM | data RAM |
| 128-2047 | SRAM (firmware; banks 1-3 from 512, 1024, 1536) | SRAM |

At reset `ui_in[0]` selects: **1** = run firmware already in SRAM at 128;
**0** = boot loader. `ui_in[1]` selects the loader's byte source: **0** = UART
on `uio[1]` (115200 8N1 at 12 MHz), **1** = parallel bytes on `ui_in[7:0]`
with a two-phase strobe on `uio[1]` (byte *k* valid when strobe = *k* mod 2;
acknowledged on `uo_out[7]`). Frames:

```
A5  cmd  addrL addrH  lenL lenH  (wordL wordH)*len  crc8      crc8 = CRC-8/0x07 over cmd..payload
cmd 'W' (0x57): write len words at addr     cmd 'G' (0x47): jump to addr (len 0)
```

Each frame is answered with ACK `0x06` / NAK `0x15` on `uio[0]` (UART) and on
`uo_out[3:0]` (bit0 waiting, bit1 OK, bit2 CRC error, bit3 starting firmware).
`tools/msf_boot.py firmware.s --port COMx` assembles and loads a program.

**Boot at any clock (v4).** With `ui_in[3]` high in UART mode the host sends one 0xFF
byte first; the ROM times its start bit (one bit of low, then eight ones) and sets both
bit-time dividers from it, so the same loader works at any clock and any rate. With
`ui_in[3]` low the old fixed rate (104 cycles a bit, 115200 baud at 12 MHz) is kept.
`tools/msf_boot.py --autobaud` sends the byte.

**Reset (v4).** Hold `rst_n` low for at least three clock cycles. It resets every
flip-flop at once but is released through a two-flop synchroniser, so the core
starts on the third clock edge after `rst_n` rises, the same edge for every flop.
`ui_in[2]` and the boot-mode pins are read while the reset is low and on the two
edges after it rises.

Keep `ui_in[2]` low during reset: high selects the debug view (below), which
takes over `uo_out`, so the loader's status bits and the parallel loader's
acknowledge would not be seen. In parallel mode that means the data bus
must not leave bit 2 high while `rst_n` is low.

The demos' timing constants are set for the clock in the table below; at
another clock, scale each program's timing defines (e.g. `BIT`). No demo
needs more than 20 MHz. The design is signed off at 50 MHz (20 ns) in
every corner, including the slow one (1.08 V, 125 °C) (`docs/verification.md` §7). The boot ROM's UART loader is 115200 baud only
at 12 MHz (its rate scales with the clock); the parallel loader works at
any clock.

### Debug view

Hold `ui_in[2]` high during reset and `uo_out` shows, instead of the
firmware's outputs, the byte of internal state selected by `ui_in[7:2]` on
the page selected by `ui_in[1]`: any thread's registers, the PC and word of
the last instruction issued,
flags, stall state, `CNT`, `SR`, the pin registers and the FIFO (full table
in `docs/isa.md` §8). The select works without a clock edge, so with the
demo board's RP2350 clocking the chip one cycle at a time you can halt,
single-step, stop at a PC and read every register. `host/tt_board.py`
(MicroPython on the demo board) does this, and loads programs through the
parallel or UART loader; it runs against the RTL in simulation, not yet on a board.

## How to test

1. Assemble a demo from `firmware/` (or your own program) with
   `test/assembler.py`, and load it with `tools/msf_boot.py` over a 3.3 V
   USB-UART on `uio[1]` (RX) / `uio[0]` (TX), with `ui_in[1:0] = 00` at reset.
   With the demo board's RP2350 you can use the parallel loader instead
   (`ui_in[1:0] = 10`, strobe on `uio[1]`).
2. The demos (all checked in simulation at the pins by `test/test_firmware.py`):

| Firmware | Clock | Pins | What to observe |
|---|---|---|---|
| `uart_tx.s` | 12 MHz | uio0 TX | 115200 8N1 string, drift-free |
| `spi_master.s` | 12 MHz | uio2 SCK, uio3 MOSI, uio4 MISO, uio5 CS | 1 Mbit/s, modes 0-3, full duplex |
| `i2c_master.s` | 12 MHz | uio5 SDA, uio6 SCL (pull-ups) | 100 kHz write/read, ACK/NACK, clock stretching |
| `usb_ls_tx.s` / `usb_ls_rx.s` | 12 MHz | uio0 D-, uio1 D+ | low-speed packet with CRC16 and exact EOP; receive + CRC check |
| `eth_10baset_tx.s` | 20 MHz | uio2 TD+, uio3 TD- | 10BASE-T frame (preamble, SFD, CRC-32 FCS, TP_IDL) and link pulses |
| `thread_demo.s` | 12 MHz | uio7, uio0/1 | exact square wave on T0 while T1 echoes UART |
| `ws2812.s` | 12 MHz | uio0 | WS2812 LED chain at 800 kHz from the TX engine |

3. Instruments (details and figures in `docs/instruments.md`): the chip as
   a device, as a bus monitor reporting events at 1 Mbaud on `uio0`, as a
   serial-to-SPI adapter, and as a controller that breaks timing on purpose.

| Firmware | Clock | Pins | What to observe |
|---|---|---|---|
| `spi_target.s` | 12 MHz | uio2 SCK, uio3 MOSI, uio4 MISO, uio5 CS | a 64-register SPI device, modes 0-3, up to 750 kHz, no dummy byte |
| `i2c_target.s` | 12 MHz | uio5 SDA, uio6 SCL (pull-ups) | a 128-byte EEPROM at address 0x50; 400 kHz with clock stretching |
| `mon_uart.s` | 12 MHz | uio1 line, uio0 reports | bytes, framing errors, baud error, glitches |
| `mon_i2c.s` | 12 MHz | uio5 SDA, uio6 SCL, uio0 reports | START/STOP, bytes and ACKs, SCL phases shorter than standard mode with their lengths |
| `mon_spi.s` | 12 MHz | uio2 SCK, uio3 MOSI, uio7 MISO, uio5 CS, uio0 reports | MOSI and MISO bytes, mode mismatch, partial bytes |
| `bridge.s` | 12 MHz | uio1 RX, uio0 TX; SPI as `spi_master.s` | length-prefixed SPI transfers driven over the UART, bytes read back returned |
| `logic_analyzer.s` | 12 MHz | uio (or ui) recorded, uio0 TX | a capture of 8 pins with trigger and pre-trigger history, sent at 1 Mbaud |

   Timing knobs (assembler defines) let `uart_tx.s`, `i2c_master.s` and
   `bridge.s` move edges by exact amounts: bit time and stop bit, SCL low
   and high, SCK high and low.

4. In simulation: `cd test && make` (or `python run_tests.py --all` on
   Windows) runs 331 cocotb tests including a random differential check of
   the RTL against an independent ISA model; `python formal/run_formal.py`
   runs the formal properties; `python tools/mutation.py` measures how many
   seeded RTL faults the tests catch (37 of 40; the three left cannot change behaviour).

## External hardware

* USB-UART adapter (3.3 V) for loading firmware, or the TT demo board's RP2350.
* Pull-up resistors (e.g. 4.7 kOhm) for I2C on `uio[5]`/`uio[6]`.
* USB low speed: 1.5 kOhm pull-up on D- (device side) and series resistors.
* 10BASE-T: TD+/TD- through a resistor network into an Ethernet magnetics
  module; to receive, a comparator that turns the line into one logic level for an RX pin.
