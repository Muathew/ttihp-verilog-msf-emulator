// Auto-generated from repository firmware/*.s & firmware/msfc/*.msf
window.MSF_FIRMWARE = [
  {
    "name": "adf4351.s",
    "role": "Peripheral Driver",
    "words": 42,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "SR"
    ],
    "clk": "25 MHz",
    "summary": "ADF4351 wideband synthesizer: program the six registers for 2.400 GHz from a 25 MHz"
  },
  {
    "name": "am2302.s",
    "role": "Peripheral Driver",
    "words": 70,
    "wc": 1,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "AM2302 (DHT22) humidity and temperature sensor, read by the chip as the host: the"
  },
  {
    "name": "bridge.s",
    "role": "Instrument",
    "words": 81,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "MT",
      "TX",
      "RX",
      "FIFO",
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "UART -> SPI bridge across the two threads (a serial-to-SPI adapter)."
  },
  {
    "name": "can.s",
    "role": "Bus / Protocol",
    "words": 508,
    "wc": 6,
    "on_purpose": 0,
    "uses": [
      "MT",
      "TX",
      "RX",
      "CRC",
      "FIFO"
    ],
    "clk": "12 MHz*",
    "summary": "CAN 2.0A node (classic CAN, 11-bit identifiers) driven over the UART: it"
  },
  {
    "name": "dali.s",
    "role": "Bus / Protocol",
    "words": 47,
    "wc": 4,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "DALI control device (IEC 62386): forward frames to lighting control gear, every"
  },
  {
    "name": "dcf77.s",
    "role": "RF / IR / Timing",
    "words": 129,
    "wc": 2,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "DCF77 time code: the output of a DCF77 receiver module (high while the carrier is"
  },
  {
    "name": "dmx512.s",
    "role": "Bus / Protocol",
    "words": 53,
    "wc": 4,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "DMX512 controller (a lighting console's output): packets of the NULL start code"
  },
  {
    "name": "draw_cec.s",
    "role": "Random Draw",
    "words": 315,
    "wc": 10,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "HDMI-CEC device at logical address 4 (playback 1)"
  },
  {
    "name": "draw_em4100.s",
    "role": "Random Draw",
    "words": 104,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "TX"
    ],
    "clk": "12 MHz*",
    "summary": "EM4100 read-only RFID tag: the chip sends a tag's 64-bit frame for ever, as a"
  },
  {
    "name": "draw_iec.s",
    "role": "Random Draw",
    "words": 273,
    "wc": 8,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "Commodore serial bus (IEC) controller: the chip is the computer, and device 8"
  },
  {
    "name": "draw_microwire.s",
    "role": "Random Draw",
    "words": 150,
    "wc": 6,
    "on_purpose": 0,
    "uses": [
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "Microwire controller for a 93C46 EEPROM in 16-bit mode (64 words, 6-bit"
  },
  {
    "name": "draw_sda2506.s",
    "role": "Random Draw",
    "words": 153,
    "wc": 16,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "Siemens SDA 2506-5 serial EEPROM (128 x 8), the chip as controller"
  },
  {
    "name": "draw_spdif.s",
    "role": "Random Draw",
    "words": 141,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "TX"
    ],
    "clk": "30.72 MHz",
    "summary": "S/PDIF (IEC 60958, consumer) transmitter: 48 kHz, 16-bit stereo, for ever."
  },
  {
    "name": "ds1307.s",
    "role": "Peripheral Driver",
    "words": 149,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "DS1307 real-time clock over I2C: set the date and time (oscillator running), turn on"
  },
  {
    "name": "ds18b20.s",
    "role": "Peripheral Driver",
    "words": 138,
    "wc": 8,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "DS18B20 1-Wire thermometer (alone on the bus): convert, wait for the conversion by"
  },
  {
    "name": "dshot.s",
    "role": "Bus / Protocol",
    "words": 50,
    "wc": 2,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "DShot ESC throttle output (DShot150 by default): 16-bit frames, every edge on the"
  },
  {
    "name": "eeprom24.s",
    "role": "Peripheral Driver",
    "words": 172,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "24C02 serial EEPROM over I2C: write a page of 8 bytes, poll for the end of the"
  },
  {
    "name": "eth10_rx.s",
    "role": "Bus / Protocol",
    "words": 64,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "ESEL",
      "RX",
      "CRC"
    ],
    "clk": "50 MHz",
    "summary": "10BASE-T receiver, for a 50 MHz clock: 10 Mbit/s is 5 cycles a bit, a half-bit"
  },
  {
    "name": "eth_10baset_tx.s",
    "role": "Bus / Protocol",
    "words": 67,
    "wc": 1,
    "on_purpose": 0,
    "uses": [
      "TX",
      "CRC"
    ],
    "clk": "20 MHz",
    "summary": "10BASE-T transmitter at a 20 MHz clock (one cycle per Manchester half-bit"
  },
  {
    "name": "flight_i2c.s",
    "role": "Flight Recorder",
    "words": 403,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "MT",
      "TX",
      "CAP",
      "FIFO",
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "Bus monitor, I2C, with a flight recorder (flight.inc): as mon_i2c.s, and the"
  },
  {
    "name": "flight_spi.s",
    "role": "Flight Recorder",
    "words": 195,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "MT",
      "TX",
      "CAP",
      "FIFO",
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "Bus monitor, SPI, with a flight recorder (flight.inc): as mon_spi.s, and the"
  },
  {
    "name": "flight_uart.s",
    "role": "Flight Recorder",
    "words": 229,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "MT",
      "TX",
      "RX",
      "CAP",
      "FIFO"
    ],
    "clk": "12 MHz*",
    "summary": "Bus monitor, UART, with a flight recorder (flight.inc): as mon_uart.s, and the"
  },
  {
    "name": "hd44780.s",
    "role": "Peripheral Driver",
    "words": 131,
    "wc": 2,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "HD44780 character LCD, 4-bit bus: initialise by instruction and write two lines."
  },
  {
    "name": "i2c_master.s",
    "role": "Bus / Protocol",
    "words": 144,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "I2C master (open drain, clock stretching aware): one write and/or read"
  },
  {
    "name": "i2c_target.s",
    "role": "Device Target",
    "words": 127,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "I2C target: the chip plays a 128-byte register device (24C01-style EEPROM)"
  },
  {
    "name": "i2s_tx.s",
    "role": "Bus / Protocol",
    "words": 89,
    "wc": 5,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "I2S audio transmitter (the chip as the clock master): 16-bit stereo, a sine on the"
  },
  {
    "name": "interpose_spi.s",
    "role": "Interposer",
    "words": 39,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "MT"
    ],
    "clk": "12 MHz*",
    "summary": "In-line interposer, SPI: sits between a controller and a device, passes the bus"
  },
  {
    "name": "interpose_uart.s",
    "role": "Interposer",
    "words": 126,
    "wc": 2,
    "on_purpose": 0,
    "uses": [
      "MT",
      "TX",
      "RX"
    ],
    "clk": "12 MHz*",
    "summary": "In-line interposer, UART: sits in the wire between two devices and passes both"
  },
  {
    "name": "ir_nec.s",
    "role": "RF / IR / Timing",
    "words": 95,
    "wc": 3,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "NEC infrared remote: the chip drives the IR LED, 38 kHz carrier included"
  },
  {
    "name": "ir_rc5.s",
    "role": "RF / IR / Timing",
    "words": 103,
    "wc": 3,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "Philips RC-5 infrared remote: the chip drives the IR LED, 36 kHz carrier"
  },
  {
    "name": "ir_rc6.s",
    "role": "RF / IR / Timing",
    "words": 150,
    "wc": 3,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "Philips RC-6 (mode 0) infrared remote: the chip drives the IR LED, 36 kHz carrier"
  },
  {
    "name": "jtag.s",
    "role": "Debug Probe",
    "words": 126,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "TX",
      "RX",
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "JTAG probe (IEEE 1149.1 master) driven over the UART: the host resets the"
  },
  {
    "name": "la_stream.s",
    "role": "Instrument",
    "words": 74,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "TX",
      "CAP"
    ],
    "clk": "12 MHz*",
    "summary": "Logic analyser, streaming: records 8 pins in change mode and sends each word"
  },
  {
    "name": "lin_master.s",
    "role": "Bus / Protocol",
    "words": 154,
    "wc": 3,
    "on_purpose": 0,
    "uses": [
      "RX"
    ],
    "clk": "12 MHz*",
    "summary": "LIN master node: one frame the master publishes (header and response), then one"
  },
  {
    "name": "lm75.s",
    "role": "Peripheral Driver",
    "words": 176,
    "wc": 1,
    "on_purpose": 0,
    "uses": [
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "LM75B digital thermometer over I2C: set the over-temperature and hysteresis limits,"
  },
  {
    "name": "logic_analyzer.s",
    "role": "Instrument",
    "words": 88,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "TX",
      "CAP"
    ],
    "clk": "12 MHz*",
    "summary": "Logic analyser: records 8 pins with the capture engine (isa.md \u00a76.6), then"
  },
  {
    "name": "margin_i2c.s",
    "role": "Margin Finder",
    "words": 195,
    "wc": 8,
    "on_purpose": 0,
    "uses": [
      "TX"
    ],
    "clk": "12 MHz*",
    "summary": "Margin finder, I2C: how short an SCL low or high does a device still follow?"
  },
  {
    "name": "margin_spi.s",
    "role": "Margin Finder",
    "words": 176,
    "wc": 5,
    "on_purpose": 0,
    "uses": [
      "TX",
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "Margin finder, SPI: how fast a clock does a device still follow? Runs two"
  },
  {
    "name": "margin_uart.s",
    "role": "Margin Finder",
    "words": 169,
    "wc": 1,
    "on_purpose": 0,
    "uses": [
      "TX",
      "RX"
    ],
    "clk": "12 MHz*",
    "summary": "Margin finder, UART: how far off its baud rate does a device still read us?"
  },
  {
    "name": "max7219.s",
    "role": "Peripheral Driver",
    "words": 37,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "MAX7219 8-digit LED display driver: set it up and show a date, 08.11.2026."
  },
  {
    "name": "mcu_protocol_target.s",
    "role": "FPGA/MCU Test",
    "words": 352,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "MT",
      "TX",
      "RX",
      "CAP",
      "FIFO",
      "FILT",
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "Protocol-test peer for PMOD JA: the core is the target and an LP-MSPM0G3519"
  },
  {
    "name": "mcu_v3_peer.s",
    "role": "FPGA/MCU Test",
    "words": 278,
    "wc": 2,
    "on_purpose": 2,
    "uses": [
      "TX",
      "RX",
      "CRC",
      "GUARD"
    ],
    "clk": "12 MHz",
    "summary": "v3 board peer for PMOD JA: an LP-MSPM0G3519 (mcu_ext/protocol_tests, v3_test.c)"
  },
  {
    "name": "mdio.s",
    "role": "Bus / Protocol",
    "words": 102,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "MDIO station management (IEEE 802.3 clause 22): read a PHY's identifier registers"
  },
  {
    "name": "midi_out.s",
    "role": "Bus / Protocol",
    "words": 66,
    "wc": 4,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "MIDI OUT: plays a short phrase from a table in the program, running status and a"
  },
  {
    "name": "mon_i2c.s",
    "role": "Bus Monitor",
    "words": 319,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "MT",
      "TX",
      "FIFO",
      "SR"
    ],
    "clk": "12 MHz",
    "summary": "Bus monitor, I2C: listens to SDA and SCL without driving them"
  },
  {
    "name": "mon_spi.s",
    "role": "Bus Monitor",
    "words": 104,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "MT",
      "TX",
      "FIFO",
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "Bus monitor, SPI: listens to CS, SCK, MOSI and MISO without driving them."
  },
  {
    "name": "mon_uart.s",
    "role": "Bus Monitor",
    "words": 145,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "MT",
      "TX",
      "RX",
      "FIFO"
    ],
    "clk": "12 MHz",
    "summary": "Bus monitor, UART: listens to an 8N1 line without driving it"
  },
  {
    "name": "morse.s",
    "role": "RF / IR / Timing",
    "words": 59,
    "wc": 3,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "Morse code keyer: keys a transmitter (or a buzzer driver) with a message held in"
  },
  {
    "name": "nec_rx.s",
    "role": "RF / IR / Timing",
    "words": 101,
    "wc": 0,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "NEC infrared receiver: decode the output of an IR receiver module (low while the"
  },
  {
    "name": "nes_pad.s",
    "role": "Peripheral Driver",
    "words": 46,
    "wc": 5,
    "on_purpose": 0,
    "uses": [
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "NES controller reader (the console's side): latch the buttons, clock them out of the"
  },
  {
    "name": "nrf24.s",
    "role": "Peripheral Driver",
    "words": 132,
    "wc": 2,
    "on_purpose": 0,
    "uses": [
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "nRF24L01+ radio as a transmitter: configure it over SPI, load a payload, pulse CE to"
  },
  {
    "name": "onewire.s",
    "role": "Bus / Protocol",
    "words": 247,
    "wc": 8,
    "on_purpose": 0,
    "uses": [
      "TX",
      "RX"
    ],
    "clk": "12 MHz*",
    "summary": "1-Wire master (Maxim/Dallas) driven over the UART: reset and presence,"
  },
  {
    "name": "ow_presence.s",
    "role": "Device Target",
    "words": 26,
    "wc": 2,
    "on_purpose": 0,
    "uses": [
      "AT",
      "TS",
      "ESEL"
    ],
    "clk": "12 MHz*",
    "summary": "1-Wire presence responder (the device side of Maxim's reset and presence), on the v4"
  },
  {
    "name": "pinfind.s",
    "role": "Instrument",
    "words": 830,
    "wc": 1,
    "on_purpose": 0,
    "uses": [
      "RX",
      "CAP"
    ],
    "clk": "12 MHz*",
    "summary": "Pin finder: which of eight unknown wires are a UART, an SWD port or a JTAG port?"
  },
  {
    "name": "ps2_device.s",
    "role": "Device Target",
    "words": 230,
    "wc": 10,
    "on_purpose": 0,
    "uses": [
      "MT",
      "TX",
      "RX",
      "FIFO"
    ],
    "clk": "12 MHz*",
    "summary": "PS/2 keyboard (device side): the chip stands in for a keyboard"
  },
  {
    "name": "pt2262.s",
    "role": "RF / IR / Timing",
    "words": 65,
    "wc": 5,
    "on_purpose": 0,
    "uses": [],
    "clk": "433 MHz",
    "summary": "PT2262-style remote control encoder (the 433 MHz OOK remotes of sockets, gates"
  },
  {
    "name": "quadrature.s",
    "role": "Peripheral Driver",
    "words": 49,
    "wc": 1,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "Incremental encoder emulator: A and B in quadrature and a gated index pulse Z,"
  },
  {
    "name": "replay.s",
    "role": "Instrument",
    "words": 36,
    "wc": 2,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "Replay: re-drives a recording from a table in SRAM, edge for edge, on the"
  },
  {
    "name": "sbus.s",
    "role": "Bus / Protocol",
    "words": 92,
    "wc": 4,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "S.BUS output (an RC receiver's serial bus to a flight controller): 16 channels of"
  },
  {
    "name": "sdspi.s",
    "role": "Peripheral Driver",
    "words": 199,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "SD card in SPI mode: power-up clocks, CMD0, CMD8, ACMD41 until ready, CMD58 (OCR),"
  },
  {
    "name": "seg7.s",
    "role": "Peripheral Driver",
    "words": 35,
    "wc": 3,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz",
    "summary": "Seven-segment display: count 0 to 9 on a common-cathode digit, one digit every"
  },
  {
    "name": "sent.s",
    "role": "Bus / Protocol",
    "words": 106,
    "wc": 3,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "SENT (SAE J2716) sensor transmitter: frames of two 12-bit fast-channel signals, as"
  },
  {
    "name": "servo.s",
    "role": "Peripheral Driver",
    "words": 50,
    "wc": 6,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "RC servo driver, two channels: a frame every 20 ms, channel 1's pulse at the start"
  },
  {
    "name": "spi_flash.s",
    "role": "Device Target",
    "words": 323,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "SPI flash: the chip answers an SPI controller as a small 25xx-style serial"
  },
  {
    "name": "spi_master.s",
    "role": "Bus / Protocol",
    "words": 57,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "SPI master, all four modes, full duplex through the shift register (XFER"
  },
  {
    "name": "spi_target.s",
    "role": "Device Target",
    "words": 240,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "SPI target: the chip plays a 64-register device (sensor or EEPROM style)"
  },
  {
    "name": "ssi_enc.s",
    "role": "Peripheral Driver",
    "words": 49,
    "wc": 1,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "SSI absolute encoder reader: clock a 25-bit Gray-code position (12 bits of turns,"
  },
  {
    "name": "st7735.s",
    "role": "Peripheral Driver",
    "words": 84,
    "wc": 1,
    "on_purpose": 0,
    "uses": [
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "ST7735 TFT display controller over 4-wire SPI: reset, wake, set 16-bit colour, turn"
  },
  {
    "name": "stepper.s",
    "role": "Peripheral Driver",
    "words": 136,
    "wc": 9,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "Stepper motor moves through a STEP/DIR driver, with a computed acceleration ramp:"
  },
  {
    "name": "swd.s",
    "role": "Debug Probe",
    "words": 224,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "TX",
      "RX",
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "SWD probe (ARM ADIv5 Serial Wire Debug host) driven over the UART: line"
  },
  {
    "name": "thread_demo.s",
    "role": "Demo / MT",
    "words": 29,
    "wc": 1,
    "on_purpose": 0,
    "uses": [
      "MT",
      "TX",
      "RX"
    ],
    "clk": "12 MHz",
    "summary": "Two deterministic hardware threads sharing the chip:"
  },
  {
    "name": "tlc5620.s",
    "role": "Peripheral Driver",
    "words": 51,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "TLC5620 quad 8-bit DAC: load all four input registers, update the outputs together"
  },
  {
    "name": "uart_tx.s",
    "role": "Bus / Protocol",
    "words": 29,
    "wc": 1,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "UART transmitter, 8N1, drift-free: every bit edge is scheduled on an"
  },
  {
    "name": "usb_fs_rx.s",
    "role": "Bus / Protocol",
    "words": 56,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "RX",
      "CRC"
    ],
    "clk": "48 MHz",
    "summary": "USB full-speed packet receiver, for a 48 MHz clock: 12 Mbit/s is 4 cycles a"
  },
  {
    "name": "usb_fs_tx.s",
    "role": "Bus / Protocol",
    "words": 62,
    "wc": 1,
    "on_purpose": 0,
    "uses": [
      "TX",
      "CRC"
    ],
    "clk": "48 MHz",
    "summary": "USB full-speed packet transmitter, for a 48 MHz clock: 12 Mbit/s is 4 cycles a"
  },
  {
    "name": "usb_ls_rx.s",
    "role": "Bus / Protocol",
    "words": 61,
    "wc": 0,
    "on_purpose": 0,
    "uses": [
      "RX",
      "CRC"
    ],
    "clk": "12 MHz",
    "summary": "USB 1.x low-speed packet receiver: RX engine in continuous NRZI mode with"
  },
  {
    "name": "usb_ls_tx.s",
    "role": "Bus / Protocol",
    "words": 66,
    "wc": 1,
    "on_purpose": 0,
    "uses": [
      "TX",
      "CRC"
    ],
    "clk": "12 MHz",
    "summary": "USB 1.x low-speed packet transmitter (1.5 Mbit/s at a 12 MHz clock = 8 cycles/bit)."
  },
  {
    "name": "wiegand.s",
    "role": "Bus / Protocol",
    "words": 76,
    "wc": 3,
    "on_purpose": 0,
    "uses": [],
    "clk": "12 MHz*",
    "summary": "Wiegand 26-bit (H10301): the chip is a card reader sending a card to a panel."
  },
  {
    "name": "ws2801.s",
    "role": "Peripheral Driver",
    "words": 48,
    "wc": 1,
    "on_purpose": 0,
    "uses": [
      "SR"
    ],
    "clk": "12 MHz*",
    "summary": "WS2801 LED pixel chain: eight pixels of a rainbow, then the clock held low so the"
  },
  {
    "name": "ws2812.s",
    "role": "Peripheral Driver",
    "words": 52,
    "wc": 1,
    "on_purpose": 0,
    "uses": [
      "TX"
    ],
    "clk": "12 MHz",
    "summary": "WS2812 (\"NeoPixel\") LED chain, 800 kHz: the TX engine sends 5-cycle NRZ"
  },
  {
    "name": "blink.msf",
    "role": "msfc Source",
    "words": 10,
    "wc": 1,
    "on_purpose": 0,
    "uses": [
      "AT",
      "ESEL"
    ],
    "clk": "any",
    "summary": "msfc timed blink example (period 50 cycles, hardware-timed)"
  },
  {
    "name": "uart_tx.msf",
    "role": "msfc Source",
    "words": 38,
    "wc": 1,
    "on_purpose": 0,
    "uses": [
      "AT",
      "ESEL"
    ],
    "clk": "12 MHz",
    "summary": "msfc 8N1 UART transmitter (104 cycles/bit, hardware-timed)"
  },
  {
    "name": "spi_mode0.msf",
    "role": "msfc Source",
    "words": 48,
    "wc": 1,
    "on_purpose": 0,
    "uses": [
      "AT",
      "ESEL"
    ],
    "clk": "any",
    "summary": "msfc SPI Mode 0 byte TX (HALF=16 certified, HALF=4 refused)"
  }
];
