# SRAM macro views

`RM_IHPSG13_2P_512x16_c2_bm_bist` is IHP's 512x16 two-port SRAM (IHP Open PDK, Apache-2.0).
The GDS, CDL and liberty files are IHP's, unchanged.

**The LEF differs from IHP's in one way.** In the two bit-cell arrays a VPWR column is `VDD!`
on one side of a 5.845 um gap and `VDDARRAY!` on the other. IHP's LEF covers that gap with a
Metal4 obstruction (16 rectangles, macro y 47.305 to 53.150); this copy leaves them out. Every
power pin is where IHP put it.

* **Why:** our power stripes run the full height of the tile (`odb_sram_stripes.py`), so 26 VPWR
  stripes cross the gap. LibreLane 3.1.0rc1's IR-drop report counts a stripe over an obstruction
  as a short (PSM-0043) and stops (PSM-0069).
* **Why it is safe:** the 16 openings are all on `VDD!`/`VDDARRAY!` columns, and the macro's GDS
  has no Metal4 in any of them (checked with gdstk, 21 Dec 2026). A stripe there joins `VDD!` to
  `VDDARRAY!`, which are both VPWR (`PDN_MACRO_CONNECTIONS` in `src/config.json`).
* **The router cannot use the openings:** `ROUTING_OBSTRUCTIONS` keeps Metal3 and Metal4 closed
  over all four macros.

MarcosAsh/protocol-emulator makes the same change for its one-port macro.
