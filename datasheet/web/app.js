/* ============================================================================
 * MSFCORE-V4 (tt_um_msf) Interactive Technical Datasheet — Application Logic
 * Zero-dependency vanilla ES6; works identically on file:// and http://
 * ============================================================================ */
(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. Theme Toggle
  // --------------------------------------------------------------------------
  const themeBtn = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("msf_ds_theme");
  if (savedTheme === "dark") document.documentElement.setAttribute("data-theme", "dark");
  function syncThemeBtn() {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    if (themeBtn) themeBtn.textContent = dark ? "Light Mode" : "Dark Mode";
  }
  syncThemeBtn();
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const dark = document.documentElement.getAttribute("data-theme") === "dark";
      if (dark) {
        document.documentElement.removeAttribute("data-theme");
        localStorage.setItem("msf_ds_theme", "light");
      } else {
        document.documentElement.setAttribute("data-theme", "dark");
        localStorage.setItem("msf_ds_theme", "dark");
      }
      syncThemeBtn();
    });
  }

  // Mobile sidebar toggle
  const menuBtn = document.getElementById("menu-toggle");
  const sidebar = document.getElementById("sidebar");
  if (menuBtn && sidebar) {
    menuBtn.addEventListener("click", () => sidebar.classList.toggle("open"));
    sidebar.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => sidebar.classList.remove("open"))
    );
  }

  // --------------------------------------------------------------------------
  // 2. Scroll-Spy Active Sidebar Highlighting
  // --------------------------------------------------------------------------
  const navLinks = Array.from(document.querySelectorAll(".sidebar .nav-link"));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const id = "#" + e.target.id;
          navLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === id));
        }
      });
    },
    { rootMargin: "-15% 0px -70% 0px" }
  );
  sections.forEach((s) => io.observe(s));

  // --------------------------------------------------------------------------
  // 3. Tabs & Copy Buttons & Checklists & Lightbox
  // --------------------------------------------------------------------------
  document.querySelectorAll(".tabs").forEach((bar) => {
    const btns = bar.querySelectorAll(".tab-btn");
    btns.forEach((b) => {
      b.addEventListener("click", () => {
        const target = b.dataset.tab;
        const container = bar.parentElement;
        btns.forEach((x) => x.classList.toggle("active", x === b));
        container.querySelectorAll(".tab-pane").forEach((p) => {
          p.classList.toggle("active", p.id === target);
        });
      });
    });
  });

  document.querySelectorAll("pre").forEach((pre) => {
    if (pre.querySelector(".copy-btn")) return;
    const btn = document.createElement("button");
    btn.className = "copy-btn";
    btn.textContent = "Copy";
    btn.addEventListener("click", () => {
      const code = pre.querySelector("code") ? pre.querySelector("code").innerText : pre.innerText;
      navigator.clipboard?.writeText(code.trim()).then(() => {
        btn.textContent = "Copied!";
        setTimeout(() => (btn.textContent = "Copy"), 1300);
      });
    });
    pre.appendChild(btn);
  });

  document.querySelectorAll(".checklist li").forEach((li) => {
    li.style.cursor = "pointer";
    li.addEventListener("click", () => li.classList.toggle("checked"));
  });

  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lightbox-img");
  document.querySelectorAll("figure.diag img").forEach((img) => {
    img.addEventListener("click", () => {
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lb.classList.add("open");
    });
  });
  if (lb) lb.addEventListener("click", () => lb.classList.remove("open"));

  // --------------------------------------------------------------------------
  // 4. Full-Text Quick Search Modal (Ctrl+K or /)
  // --------------------------------------------------------------------------
  const modal = document.getElementById("search-modal");
  const sInput = document.getElementById("search-input");
  const sRes = document.getElementById("search-results");
  const searchOpen = document.getElementById("search-open");
  const searchIndex = [];
  document.querySelectorAll("section.ds-sec, .cover-card").forEach((sec) => {
    const h = sec.querySelector("h2, h1");
    const id = sec.id || "sec-overview";
    const title = h ? h.innerText.trim() : id;
    const text = sec.innerText.replace(/\s+/g, " ").trim();
    searchIndex.push({ id, title, text });
    sec.querySelectorAll("h3[id], h4[id], .reg-block[id]").forEach((sub) => {
      searchIndex.push({
        id: sub.id,
        title: title.split("\n")[0] + " -> " + sub.innerText.split("\n")[0].slice(0, 60),
        text: sub.parentElement ? sub.innerText.replace(/\s+/g, " ").slice(0, 600) : sub.innerText,
      });
    });
  });
  function openSearch() {
    modal.classList.add("open");
    sInput.value = "";
    renderSearch("");
    setTimeout(() => sInput.focus(), 30);
  }
  function closeSearch() { modal.classList.remove("open"); }
  function renderSearch(q) {
    const ql = q.trim().toLowerCase();
    let matches = searchIndex;
    if (ql) {
      matches = searchIndex.filter(
        (x) => x.title.toLowerCase().includes(ql) || x.text.toLowerCase().includes(ql)
      );
    }
    const fwHits = ql && window.MSF_FIRMWARE
      ? window.MSF_FIRMWARE.filter((f) =>
          f.name.toLowerCase().includes(ql) || f.summary.toLowerCase().includes(ql) || f.role.toLowerCase().includes(ql)
        ).slice(0, 8)
      : [];
    let html = matches.slice(0, 12).map((m) => {
      let snippet = m.text.slice(0, 125) + "...";
      if (ql) {
        const idx = m.text.toLowerCase().indexOf(ql);
        if (idx >= 0) snippet = "..." + m.text.slice(Math.max(0, idx - 35), idx + 95) + "...";
      }
      return `<a class="sr-item" href="#${m.id}"><strong>${esc(m.title)}</strong><span>${esc(snippet)}</span></a>`;
    }).join("");
    if (fwHits.length) {
      html += fwHits.map((f) =>
        `<a class="sr-item" href="#sec-fw-catalog"><strong>Firmware: ${esc(f.name)} (${f.words}w)</strong><span>${esc(f.summary)}</span></a>`
      ).join("");
    }
    if (!html) html = `<div class="sr-item"><span>No matches found for "${esc(q)}".</span></div>`;
    sRes.innerHTML = html;
    sRes.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeSearch));
  }
  if (searchOpen) searchOpen.addEventListener("click", openSearch);
  if (modal) {
    modal.addEventListener("click", (e) => { if (e.target === modal) closeSearch(); });
    sInput.addEventListener("input", () => renderSearch(sInput.value));
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); }
      else if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
      else if (e.key === "Escape") { closeSearch(); lb?.classList.remove("open"); }
    });
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  // --------------------------------------------------------------------------
  // 5. Interactive Pinout Explorer (SVG)
  // --------------------------------------------------------------------------
  const PIN_DATA = {
    clk: { dir: "Input", path: "Clock tree", rst: "Rising-edge clock (falling tap in RX fine mode)", dbg: "Single-stepped or free-running", proto: "Signed off at 50 MHz (20 ns) all corners; AUP-ZU3 runs 12 MHz." },
    rst_n: { dir: "Input", path: "Async assert, 2-FF release sync", rst: "Hold LOW >= 3 clk edges; core cycle 0 = 3rd edge after rise", dbg: "Latches ui_in[2] while rst_s=0", proto: "Does NOT clear SRAM contents." },
    ena: { dir: "Input", path: "Unused", rst: "Ignored (tied into _unused)", dbg: "Ignored", proto: "Tiny Tapeout mux enable externally." },
    "ui[0]": { dir: "Input", path: "2-FF sync (ui_sync[0])", rst: "BOOT_DIRECT: 1=jump SRAM 128; 0=Boot ROM", dbg: "Firmware input only", proto: "Parallel data bit 0 / WAIT_EDGE / RX_UI." },
    "ui[1]": { dir: "Input", path: "2-FF sync + raw dbg mux", rst: "BOOT_PARALLEL: 0=UART, 1=parallel loader", dbg: "Debug Page Select (0=T0/T1/Core, 1=T2/T3) — RAW PAD", proto: "Parallel data bit 1 / RX_UI." },
    "ui[2]": { dir: "Input", path: "2-FF sync + raw dbg mux", rst: "DBG_MODE strap: KEEP LOW FOR BOOT!", dbg: "Debug sel[0] — RAW PAD", proto: "Parallel data bit 2 / RX_UI." },
    "ui[3]": { dir: "Input", path: "2-FF sync + raw dbg mux", rst: "AUTOBAUD (UART boot): 1=measure 0xFF start bit", dbg: "Debug sel[1] — RAW PAD", proto: "Parallel data bit 3 / RX_UI." },
    "ui[4:7]": { dir: "Input", path: "2-FF sync + raw dbg mux", rst: "Ignored in UART; Parallel data bits [7:4]", dbg: "Debug sel[5:2] — RAW PAD", proto: "General input / WAIT_EDGE / CAP_UI / RX_UI." },
    "uo[0]": { dir: "Output", path: "Registered pad_uo FF", rst: "Boot: ST_WAIT (0x01, waiting for frame)", dbg: "Debug byte bit 0 (comb. mux)", proto: "UO[0] / TX_UO / pinfind UART TX." },
    "uo[1]": { dir: "Output", path: "Registered pad_uo FF", rst: "Boot: ST_OK (0x02, last frame OK)", dbg: "Debug byte bit 1", proto: "UO[1] / TX_UO." },
    "uo[2]": { dir: "Output", path: "Registered pad_uo FF", rst: "Boot: ST_CRC (0x04, CRC-8 NAK)", dbg: "Debug byte bit 2", proto: "UO[2] / TX_UO." },
    "uo[3]": { dir: "Output", path: "Registered pad_uo FF", rst: "Boot: ST_GO (0x08, starting firmware)", dbg: "Debug byte bit 3", proto: "UO[3] / TX_UO." },
    "uo[4:6]": { dir: "Output", path: "Registered pad_uo FF", rst: "0 during boot", dbg: "Debug byte bits [6:4]", proto: "UO[6:4] / TX_UO." },
    "uo[7]": { dir: "Output", path: "Registered pad_uo FF", rst: "Boot: PAR_ACK (0x80, mirrors strobe)", dbg: "Debug byte bit 7", proto: "UO[7] / TX_UO." },
    "uio[0]": { dir: "I/O", path: "2-FF + Glitch Filter / pad_out+oe FF", rst: "Boot UART TX (ACK 0x06 / NAK 0x15)", dbg: "Live bidir pin", proto: "UART TX / USB D- / WS2812 / Monitor report. (AUP-ZU3 JA[0], MSPM0 PA8 reversed in mcu_protocol_target!)" },
    "uio[1]": { dir: "I/O", path: "2-FF + Glitch Filter / pad_out+oe FF", rst: "Boot UART RX or Parallel 2-phase strobe", dbg: "Live bidir pin", proto: "UART RX / USB D+ / bridge RX. (AUP-ZU3 JA[1], MSPM0 PA9)" },
    "uio[2]": { dir: "I/O", path: "2-FF + Glitch Filter / pad_out+oe FF", rst: "Hi-Z (OE=0)", dbg: "Live bidir pin", proto: "SPI SCK / ETH TD+ / JTAG TCK / SWCLK / PS/2 CLK. (AUP-ZU3 JA[2], MSPM0 PA1 SCL)" },
    "uio[3]": { dir: "I/O", path: "2-FF + Glitch Filter / pad_out+oe FF", rst: "Hi-Z (OE=0)", dbg: "Live bidir pin", proto: "SPI MOSI / ETH TD- / JTAG TDI / SWDIO / 1-Wire DQ. (AUP-ZU3 JA[3], MSPM0 PA0 SDA)" },
    "uio[4]": { dir: "I/O", path: "2-FF + Glitch Filter / pad_out+oe FF", rst: "Hi-Z (OE=0)", dbg: "Live bidir pin", proto: "SPI MISO / JTAG TDO. (AUP-ZU3 JA[4], MSPM0 PB18 SCLK)" },
    "uio[5]": { dir: "I/O", path: "2-FF + Glitch Filter / pad_out+oe FF", rst: "Hi-Z (OE=0)", dbg: "Live bidir pin", proto: "SPI CS / I2C SDA (open-drain) / JTAG TMS. (AUP-ZU3 JA[5], MSPM0 PC7 CS)" },
    "uio[6]": { dir: "I/O", path: "2-FF + Glitch Filter / pad_out+oe FF", rst: "Hi-Z (OE=0)", dbg: "Live bidir pin", proto: "I2C SCL (open-drain). (AUP-ZU3 JA[6], MSPM0 PB17 MOSI)" },
    "uio[7]": { dir: "I/O", path: "2-FF + Glitch Filter / pad_out+oe FF", rst: "Hi-Z (OE=0)", dbg: "Live bidir pin", proto: "Default SR pin / mon_spi MISO / CAN RXD. (AUP-ZU3 JA[7], MSPM0 PB19 MISO)" },
  };
  const pinBox = document.getElementById("pin-detail");
  document.querySelectorAll(".pin-hit").forEach((el) => {
    el.addEventListener("click", () => {
      const k = el.dataset.pin;
      const d = PIN_DATA[k];
      if (!d || !pinBox) return;
      document.querySelectorAll(".pin-hit").forEach((x) => x.classList.toggle("selected", x === el));
      pinBox.innerHTML = `<strong><code>${esc(k)}</code></strong> &nbsp;<span class="tag tag-teal">${esc(d.dir)}</span> &nbsp;<span class="mono" style="color:var(--muted)">${esc(d.path)}</span><br>
        <b>Reset/Boot:</b> ${esc(d.rst)} &nbsp;|&nbsp; <b>Debug View:</b> ${esc(d.dbg)}<br>
        <b>Firmware / Board Role:</b> ${esc(d.proto)}`;
    });
  });

  // --------------------------------------------------------------------------
  // 6. Interactive Clock & Protocol Envelope Calculator
  // --------------------------------------------------------------------------
  const clkSlider = document.getElementById("clk-slider");
  const clkRead = document.getElementById("clk-mhz-val");
  function fmtRate(hz) {
    if (hz >= 1e6) return (hz / 1e6).toFixed(2) + " Mbps";
    if (hz >= 1e3) return (hz / 1e3).toFixed(1) + " kbps";
    return Math.round(hz) + " bps";
  }
  function updateClockCalc(mhz) {
    if (!clkRead) return;
    mhz = Number(mhz);
    clkRead.textContent = mhz.toFixed(2).replace(/\.00$/, "") + " MHz";
    const tNs = 1000 / mhz;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set("calc-period", tNs.toFixed(2) + " ns");
    set("calc-sync", (2 * tNs).toFixed(1) + " ns");
    set("calc-mips", mhz.toFixed(1) + " / " + (mhz / 4).toFixed(2) + " MIPS");
    set("calc-horizon", ((65280 / (mhz * 1e6)) * 1000).toFixed(2) + " ms");
    set("calc-cnt32", (Math.pow(2, 32) / (mhz * 1e6)).toFixed(1) + " s");
    set("calc-bootbaud", Math.round((mhz * 1e6) / 104).toLocaleString() + " baud");
    set("calc-slowbaud", Math.round((mhz * 1e6) / 65535).toLocaleString() + " baud");
    set("calc-uart4", fmtRate((mhz * 1e6) / 4));
    set("calc-spifw", fmtRate((mhz * 1e6) / 16));
    set("calc-extrx", fmtRate((mhz * 1e6) / 2));
    set("calc-exttx", fmtRate((mhz * 1e6) / 6) + " (" + fmtRate((mhz * 1e6) / 8) + " w/ margin)");
    set("calc-ethdiv", Math.floor(65536 * 10 / mhz) + " (" + (mhz / 10).toFixed(2) + " cyc/bit)");
    set("calc-usbdiv", (mhz / 12).toFixed(2) + " cyc/bit @ 12M FS");
    set("calc-pwr", (22.5 * (mhz / 50)).toFixed(2) + " mW (typ A3 linear est.)");
  }
  if (clkSlider) {
    clkSlider.addEventListener("input", () => updateClockCalc(clkSlider.value));
    document.querySelectorAll("[data-clk]").forEach((b) =>
      b.addEventListener("click", () => { clkSlider.value = b.dataset.clk; updateClockCalc(b.dataset.clk); })
    );
    updateClockCalc(clkSlider.value);
  }

  // --------------------------------------------------------------------------
  // 7. Interactive Register / Config Word Builder
  // --------------------------------------------------------------------------
  const CFG_DEFS = {
    TX_CFG: [
      { bit: 15, w: 1, name: "UO", type: "chk", desc: "Drive uo_out instead of uio" },
      { bit: 14, w: 1, name: "REL (Release)", type: "chk", desc: "Drive pins only while shifting symbol" },
      { bit: 13, w: 1, name: "EN (Enable)", type: "chk", desc: "Enable TX engine", def: 1 },
      { bit: 12, w: 1, name: "IDLE1", type: "chk", desc: "Idle high / NRZI ref 1", def: 1 },
      { bit: 8, w: 4, name: "Width (bits-1)", type: "num", min: 0, max: 15, def: 9, desc: "7=8b, 9=10b (8N1)" },
      { bit: 7, w: 1, name: "LSB-first", type: "chk", desc: "1=LSB first, 0=MSB first", def: 1 },
      { bit: 6, w: 1, name: "STUFF (classic)", type: "chk", desc: "Insert 0 after six 1s" },
      { bit: 4, w: 2, name: "MODE", type: "sel", opts: [[0,"0: NRZ"],[1,"1: NRZI"],[2,"2: Manchester (802.3)"],[3,"3: NRZ"]], def: 0 },
      { bit: 3, w: 1, name: "DIFF", type: "chk", desc: "Differential pair pin & (pin+1)%8" },
      { bit: 0, w: 3, name: "PIN (0..7)", type: "num", min: 0, max: 7, def: 0 },
    ],
    RX_CFG: [
      { bit: 14, w: 1, name: "RESYNC", type: "chk", desc: "Re-centre phase on edges", def: 1 },
      { bit: 13, w: 1, name: "EN (Enable)", type: "chk", desc: "Enable RX engine", def: 1 },
      { bit: 12, w: 1, name: "CHAR (Async)", type: "chk", desc: "Falling-edge start bit", def: 1 },
      { bit: 8, w: 4, name: "Width (bits-1)", type: "num", min: 0, max: 15, def: 7 },
      { bit: 7, w: 1, name: "LSB-first", type: "chk", desc: "1=LSB first", def: 1 },
      { bit: 6, w: 1, name: "DESTUFF", type: "chk", desc: "Drop bit after six 1s" },
      { bit: 4, w: 2, name: "MODE", type: "sel", opts: [[0,"0: NRZ"],[1,"1: NRZI"],[2,"2: Manchester (blanking)"],[3,"3: Mode 3 PLL (10BASE-T)"]], def: 0 },
      { bit: 3, w: 1, name: "UI Bank", type: "chk", desc: "Read ui_in instead of uio_f" },
      { bit: 0, w: 3, name: "PIN (0..7)", type: "num", min: 0, max: 7, def: 1 },
    ],
    TX_EXT: [
      { bit: 13, w: 1, name: "GATE_EN", type: "chk", desc: "Enable gate/CS pin", def: 1 },
      { bit: 12, w: 1, name: "GATE_HI", type: "chk", desc: "1=active high, 0=active low" },
      { bit: 11, w: 1, name: "GATE_UI", type: "chk", desc: "Gate from ui bank" },
      { bit: 8, w: 3, name: "GATE_PIN", type: "num", min: 0, max: 7, def: 5 },
      { bit: 6, w: 1, name: "PRE (TX only)", type: "chk", desc: "Pre-present bit 0 (SPI CPHA=0)", def: 1 },
      { bit: 5, w: 1, name: "EXT_EN", type: "chk", desc: "Use external clock instead of div", def: 1 },
      { bit: 4, w: 1, name: "FALLING", type: "chk", desc: "1=falling edge, 0=rising edge", def: 1 },
      { bit: 3, w: 1, name: "CLK_UI", type: "chk", desc: "Clock from ui bank" },
      { bit: 0, w: 3, name: "CLK_PIN", type: "num", min: 0, max: 7, def: 2 },
    ],
    CAP_CTL: [
      { bit: 15, w: 1, name: "ARM", type: "chk", desc: "1=start recording, 0=stop", def: 1 },
      { bit: 14, w: 1, name: "CHG (Change mode)", type: "chk", desc: "1=word per change, 0=2 samp/word", def: 1 },
      { bit: 13, w: 1, name: "UI Source", type: "chk", desc: "1=record ui_in, 0=uio_sync" },
      { bit: 12, w: 1, name: "EDGE Trigger", type: "chk", desc: "1=edge, 0=level" },
      { bit: 0, w: 10, name: "POST words", type: "num", min: 0, max: 1023, def: 32 },
    ],
    FIFO_CFG: [
      { bit: 13, w: 1, name: "BASE[10] (v4)", type: "chk", desc: "SRAM addr bit 10 (1024..2047)" },
      { bit: 10, w: 3, name: "n (size=2^(n+1))", type: "sel", opts: [[0,"0: 2w"],[1,"1: 4w"],[2,"2: 8w"],[3,"3: 16w"],[4,"4: 32w"],[5,"5: 64w"],[6,"6: 128w"],[7,"7: 256w"]], def: 5 },
      { bit: 0, w: 10, name: "BASE[9:0]", type: "num", min: 0, max: 1023, def: 64 },
    ],
    ESEL: [
      { bit: 1, w: 3, name: "PORT PAGE", type: "sel", opts: [[0,"0: FIFO/Cap/Filt/Guard"],[1,"1: Timed Pins (AT/TS)"],[2,"2: Engine Opts/Ext/Err"],[3,"3: CHIPID/VER/CAPS/CNT_H"]], def: 1 },
      { bit: 0, w: 1, name: "ENGINE SET", type: "sel", opts: [[0,"0: Set 0"],[1,"1: Set 1"]], def: 0 },
    ],
  };
  const cfgSel = document.getElementById("cfg-reg-select");
  const cfgFields = document.getElementById("cfg-fields");
  const cfgHex = document.getElementById("cfg-hex");
  const cfgBin = document.getElementById("cfg-bin");
  const cfgCopy = document.getElementById("cfg-copy-asm");
  function renderCfgBuilder() {
    if (!cfgSel || !cfgFields) return;
    const regName = cfgSel.value;
    const fields = CFG_DEFS[regName] || [];
    cfgFields.innerHTML = fields.map((f, i) => {
      if (f.type === "chk") {
        return `<label style="display:flex;align-items:center;gap:6px;background:var(--surface);border:1px solid var(--border);padding:5px 9px;border-radius:4px;font-size:12px;cursor:pointer">
          <input type="checkbox" data-ci="${i}" ${f.def ? "checked" : ""}> <b>${esc(f.name)}</b> <span class="mono" style="color:var(--muted)">[${f.bit}]</span></label>`;
      }
      if (f.type === "sel") {
        return `<label style="display:flex;align-items:center;gap:6px;background:var(--surface);border:1px solid var(--border);padding:4px 9px;border-radius:4px;font-size:12px">
          <b>${esc(f.name)}</b>: <select data-ci="${i}">${f.opts.map(([v, l]) => `<option value="${v}" ${v === f.def ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>`;
      }
      return `<label style="display:flex;align-items:center;gap:6px;background:var(--surface);border:1px solid var(--border);padding:4px 9px;border-radius:4px;font-size:12px">
        <b>${esc(f.name)}</b>: <input type="number" data-ci="${i}" min="${f.min}" max="${f.max}" value="${f.def ?? 0}" style="width:74px;padding:3px 6px"></label>`;
    }).join("");
    const calc = () => {
      let val = 0;
      fields.forEach((f, i) => {
        const el = cfgFields.querySelector(`[data-ci="${i}"]`);
        const v = f.type === "chk" ? (el.checked ? 1 : 0) : Math.max(f.min ?? 0, Math.min(f.max ?? 0xFFFF, Number(el.value) || 0));
        val |= (v & ((1 << f.w) - 1)) << f.bit;
      });
      const hx = "0x" + (val >>> 0).toString(16).toUpperCase().padStart(regName === "ESEL" ? 2 : 4, "0");
      cfgHex.textContent = hx;
      const b = (val >>> 0).toString(2).padStart(16, "0");
      cfgBin.textContent = b.replace(/(.{4})/g, "$1 ").trim();
      cfgCopy.dataset.asm = regName === "ESEL" ? `ESEL #${hx}` : `LDI R1, ${hx}\n${regName} R1`;
    };
    cfgFields.querySelectorAll("input,select").forEach((el) => el.addEventListener("input", calc));
    calc();
  }
  if (cfgSel) {
    cfgSel.addEventListener("change", renderCfgBuilder);
    cfgCopy?.addEventListener("click", () => {
      navigator.clipboard?.writeText(cfgCopy.dataset.asm || "").then(() => {
        cfgCopy.textContent = "Copied ASM!";
        setTimeout(() => (cfgCopy.textContent = "Copy Assembly"), 1200);
      });
    });
    renderCfgBuilder();
  }

  // --------------------------------------------------------------------------
  // 8. Interactive ISA Explorer
  // --------------------------------------------------------------------------
  const ISA_OPS = [
    ["00000", "LDR rd, #imm8", "I", "1", "—", "rd ← {8'h00, imm8}"],
    ["00001", "ADDS rd, rs, rt", "R", "1", "Z,N", "rd ← rs + rt (16-bit wrap)"],
    ["00010", "SUBS rd, rs, rt", "R", "1", "Z,N", "rd ← rs − rt (16-bit wrap)"],
    ["00011", "AND rd, rs, rt", "R", "1", "—", "rd ← rs & rt (NO flags!)"],
    ["00100", "OR rd, rs, rt", "R", "1", "—", "rd ← rs | rt (NO flags!)"],
    ["00101", "XOR rd, rs, rt", "R", "1", "—", "rd ← rs ^ rt (NO flags!)"],
    ["00110", "SHL rd, rs, #imm3", "R", "1", "—", "rd ← rs << b4..b2 (0..7)"],
    ["00111", "SHR rd, rs, #imm3", "R", "1", "—", "rd ← rs >> b4..b2 (logical)"],
    ["01000", "MOV rd, rs", "R", "1", "—", "rd ← rs"],
    ["01001", "JMP imm11", "A", "2 (1 MT)", "—", "PC ← imm11 (0..2047)"],
    ["01010", "JZ rel9", "B", "1/2 (1 MT)", "—", "If Z=1 branch addr+1+rel9"],
    ["01011", "JNZ rel9", "B", "1/2 (1 MT)", "—", "If Z=0 branch addr+1+rel9"],
    ["01100", "JP rel9", "B", "1/2 (1 MT)", "—", "If N=0 branch"],
    ["01101", "JN rel9", "B", "1/2 (1 MT)", "—", "If N=1 branch"],
    ["01110", "NOP", "—", "1", "—", "0x7000; no side effect"],
    ["01111/0", "SR_LD rb", "X", "1", "—", "SR ← rb"],
    ["01111/1", "SR_RD ra", "X", "1", "—", "ra ← SR"],
    ["01111/2", "XFER", "X", "1", "Z if AT", "Full-duplex SR shift (timed pin write)"],
    ["01111/3", "SER_CFG rb", "X", "1", "—", "po=rb[2:0], pi=rb[5:3], lsb=rb[6]"],
    ["01111/4", "OUT_W rb", "X", "1", "Z if AT", "UO ← rb[7:0] (timed pin write)"],
    ["01111/5", "MEM_A rb", "X", "1", "—", "MEM_W ptr ← rb[10:0]"],
    ["01111/6", "LD ra, rb", "X", "2 (blk)", "Z (tmo)", "ra ← SRAM[rb[10:0]] (always 1 stall)"],
    ["01111/7", "ST ra, rb", "X", "1", "—", "SRAM[ra[10:0]] ← rb"],
    ["01111/8", "SWAP ra, rb", "X", "1", "—", "ra ← {rb[7:0], rb[15:8]}"],
    ["01111/9", "JR rb", "X", "2 (1 MT)", "—", "PC ← rb[10:0]"],
    ["01111/10", "TMO rb", "X", "1", "—", "Thread timeout ← rb (0=infinite)"],
    ["01111/11", "STAT ra", "X", "1", "—", "ra ← STAT (bits 0-4,15 follow ESEL[0])"],
    ["01111/12", "TX_CFG rb", "X", "1", "—", "Configure & reset TX engine (ESEL[0])"],
    ["01111/13", "TX_DIV rb", "X", "1", "—", "TX symbol period (0→1)"],
    ["01111/14", "TX_PUSH rb", "X", "1/1+k (blk)", "Z", "Wait !tx_full, push rb"],
    ["01111/15", "TX_WAIT", "X", "1/1+k (blk)", "Z", "Wait !tx_busy"],
    ["01111/16", "RX_CFG rb", "X", "1", "—", "Configure & reset RX engine (ESEL[0])"],
    ["01111/17", "RX_DIV rb", "X", "1", "—", "RX bit/half-bit/PLL divider"],
    ["01111/18", "RX_POP ra", "X", "1/1+k (blk)", "Z", "Wait rx_avail, pop into ra"],
    ["01111/19", "CRC_CFG rb", "X", "1", "—", "len-1=rb[3:0], refl=rb[4]"],
    ["01111/20", "CRC_W rb", "X", "1/1+k (blk)", "Z", "Wait !crc_busy, feed len bits (1b/cyc)"],
    ["01111/21", "CRC_RDL ra", "X", "1/1+k (blk)", "Z", "Wait !crc_busy, ra ← CRC[15:0]"],
    ["01111/22", "CRC_RDH ra", "X", "1", "—", "ra ← CRC[31:16] (non-blocking)"],
    ["01111/23", "CRC_SETL rb", "X", "1", "—", "CRC[15:0] ← rb"],
    ["01111/24", "CRC_SETH rb", "X", "1", "—", "CRC[31:16] ← rb"],
    ["01111/25", "CRC_POLL rb", "X", "1", "—", "POLY[15:0] ← rb"],
    ["01111/26", "CRC_POLH rb", "X", "1", "—", "POLY[31:16] ← rb"],
    ["01111/27", "TSTART #t, rb", "X", "1", "—", "Start/restart thread t (1-3; 0=T1) at rb[10:0]"],
    ["01111/28", "TSTOP #t", "X", "1", "—", "Stop thread t; cancels held AT event"],
    ["01111/29", "TID ra", "X", "1", "—", "ra ← executing thread id (0..3)"],
    ["01111/30", "PW #p, rb", "X", "1", "Z: FIFO", "Write paged port 8*ESEL[3:1]+p"],
    ["01111/31", "PR ra, #p", "X", "1/2*", "Z: GET", "Read paged port (*2 cyc FIFO_GET)"],
    ["10000", "PIN_W rs", "I", "1", "Z if AT", "OUT ← rs[7:0] (timed pin write)"],
    ["10001", "PIN_R rd", "I", "1", "—", "rd ← {0, uio_f}"],
    ["10010", "SETM sel, #m", "I", "1", "Z if AT", "0:OE| 1:OUT| 2:OUT^ 3:UO| 4:UO^ 5:OE^ 6:ESEL"],
    ["10011", "CLRM sel, #m", "I", "1", "Z if AT", "0:OE&~ 1:OUT&~ 2:OUT= 3:UO&~ 4:UO= 5:OE="],
    ["10100", "CNT_R rd", "I", "1", "—", "rd ← CNT[15:0]"],
    ["10101", "INCR rd", "I", "1", "Z,N", "rd ← rd + 1"],
    ["10110", "DECR rd", "I", "1", "Z,N", "rd ← rd − 1"],
    ["10111", "IN_RD rd", "I", "1", "—", "rd ← {0, ui_sync}"],
    ["11000", "CALL imm11", "A", "2 (1 MT)", "—", "R7 ← addr+1; PC ← imm11"],
    ["11001", "RET", "—", "2 (1 MT)", "—", "PC ← R7[10:0]"],
    ["11010", "WAIT_EDGE #c", "I", "1+k (blk)", "Z", "c[2:0]=pin, c[3]=ui, c[6:4]=0:any 1:r 2:f 4:L 5:H"],
    ["11011", "WAIT_CMP rs", "I", "1+k (blk)", "Z,LATE", "Block until CNT==rs; late(0-255)→Z=1,LATE=1"],
    ["11100", "SHIFT_OUT rs", "I", "1", "Z if AT", "SR bit→OUT[po] (timed), shift in rs[0]"],
    ["11101", "SHIFT_IN", "—", "1", "—", "Shift uio_f[pi] into SR"],
    ["11110", "MEM_W rs", "I", "1", "—", "SRAM[waddr++] ← rs (11-bit wrap)"],
    ["11111", "LDH rd, #imm8", "I", "1", "—", "rd[15:8] ← imm8 (low byte kept)"],
  ];
  const isaBody = document.getElementById("isa-tbody");
  const isaSearch = document.getElementById("isa-search");
  const isaFmt = document.getElementById("isa-fmt");
  const isaCount = document.getElementById("isa-count");
  function renderIsa() {
    if (!isaBody) return;
    const q = (isaSearch?.value || "").trim().toLowerCase();
    const f = isaFmt?.value || "ALL";
    const list = ISA_OPS.filter(([op, mn, fmt, cyc, flg, desc]) => {
      if (f === "BLK" && !cyc.includes("blk")) return false;
      else if (f === "AT" && !flg.includes("AT")) return false;
      else if (f === "FLG" && (flg === "—" || flg === "Z if AT")) return false;
      else if (!["ALL", "BLK", "AT", "FLG"].includes(f) && fmt !== f) return false;
      if (q && !(op + " " + mn + " " + desc + " " + flg).toLowerCase().includes(q)) return false;
      return true;
    });
    isaCount.textContent = `${list.length} / ${ISA_OPS.length} instructions`;
    isaBody.innerHTML = list.map(([op, mn, fmt, cyc, flg, desc]) => `<tr>
      <td class="mono">${esc(op)}</td>
      <td class="mono"><b>${esc(mn)}</b></td>
      <td><span class="tag tag-slate">${esc(fmt)}</span></td>
      <td class="mono">${esc(cyc)}</td>
      <td>${flg.includes("Z,N") ? `<span class="tag tag-pass">${esc(flg)}</span>` : flg.includes("AT") || flg.includes("LATE") ? `<span class="tag tag-red">${esc(flg)}</span>` : esc(flg)}</td>
      <td>${esc(desc)}</td></tr>`).join("");
  }
  isaSearch?.addEventListener("input", renderIsa);
  isaFmt?.addEventListener("change", renderIsa);
  renderIsa();

  // --------------------------------------------------------------------------
  // 9. Interactive Firmware Catalog (80 .s + 3 .msf)
  // --------------------------------------------------------------------------
  const fwBody = document.getElementById("fw-tbody");
  const fwSearch = document.getElementById("fw-search");
  const fwRole = document.getElementById("fw-role");
  const fwCount = document.getElementById("fw-count");
  let fwFeat = "ALL";
  let fwSort = { col: "name", dir: 1 };
  function initFw() {
    if (!fwBody || !window.MSF_FIRMWARE) return;
    const roles = Array.from(new Set(window.MSF_FIRMWARE.map((r) => r.role))).sort();
    roles.forEach((r) => {
      const o = document.createElement("option");
      o.value = r; o.textContent = r; fwRole.appendChild(o);
    });
    document.querySelectorAll("[data-fwfeat]").forEach((ch) => {
      ch.addEventListener("click", () => {
        fwFeat = ch.dataset.fwfeat;
        document.querySelectorAll("[data-fwfeat]").forEach((x) => x.classList.toggle("active", x === ch));
        renderFw();
      });
    });
    document.querySelectorAll("th.sortable[data-sort]").forEach((th) => {
      th.addEventListener("click", () => {
        const c = th.dataset.sort;
        fwSort = { col: c, dir: fwSort.col === c ? -fwSort.dir : 1 };
        renderFw();
      });
    });
    fwSearch.addEventListener("input", renderFw);
    fwRole.addEventListener("change", renderFw);
    renderFw();
  }
  function renderFw() {
    const q = (fwSearch.value || "").trim().toLowerCase();
    const role = fwRole.value;
    let list = window.MSF_FIRMWARE.filter((r) => {
      if (role !== "ALL" && r.role !== role) return false;
      if (fwFeat !== "ALL" && !r.uses.includes(fwFeat)) return false;
      if (q && !(r.name + " " + r.role + " " + r.summary + " " + r.uses.join(" ")).toLowerCase().includes(q)) return false;
      return true;
    });
    list.sort((a, b) => {
      const av = a[fwSort.col], bv = b[fwSort.col];
      return (typeof av === "number" ? av - bv : String(av).localeCompare(String(bv))) * fwSort.dir;
    });
    const tw = list.reduce((s, r) => s + r.words, 0);
    fwCount.textContent = `${list.length} programs (${tw.toLocaleString()} words total)`;
    fwBody.innerHTML = list.map((r) => `<tr>
      <td class="mono"><b>${esc(r.name)}</b></td>
      <td>${esc(r.role)}</td>
      <td class="num">${r.words}</td>
      <td class="num">${r.wc}${r.on_purpose ? "†" : ""}</td>
      <td>${r.uses.length ? r.uses.map((u) => `<span class="tag ${u === "AT" || u === "TS" || u === "ESEL" ? "tag-red" : u === "MT" ? "tag-purp" : "tag-teal"}">${esc(u)}</span>`).join(" ") : `<span style="color:var(--muted);font-size:11px">Core/GPIO</span>`}</td>
      <td class="mono">${esc(r.clk)}</td>
      <td>${esc(r.summary)}</td></tr>`).join("");
  }
  initFw();

  // --------------------------------------------------------------------------
  // 10. Interactive Formal Properties Filter (F1-F21)
  // --------------------------------------------------------------------------
  const FORMAL_DATA = [
    ["F1", "ctrl", "Issued word fetched from issuing thread's own address 2 cyc prior", "PDR", "Caught B1 (PC not advanced)"],
    ["F2", "ctrl", "No skipped or repeated instruction per thread (ghost next-PC)", "PDR", "Caught B1"],
    ["F3", "ctrl", "WAIT_* completes only on own event or TMO+1 (+3 MT); 5 timeout asserts open in PDR", "BMC-16", "Events PDR; caught B2 (mixed WAIT)"],
    ["F4", "ctrl", "Single mode runs only T0; only running threads own cycles", "PDR", "Cover-checked (all 4 threads)"],
    ["F5", "ctrl", "Side effects only from issuing/releasing instr or due AT event", "PDR", "Extended for v4 |due"],
    ["F6", "ctrl", "Flags change only on flag/blk/FIFO_PUT/AT/TSTART", "PDR", "Fixed v4 bug V1 (pwr_do & armed_c)"],
    ["F7", "top", "Fetched word matches registered ROM/SRAM bank select", "BMC-16", "Caught B3 (comb. bank sel, step 14)"],
    ["F8", "ctrl", "FIFO fcount <= fsize; pointers move only on valid push/pop/CFG", "BMC-16", "1 open in PDR; caught full-FIFO push"],
    ["F9", "cap/top", "Capture engine never writes Port B while core uses it", "BMC-16", "Caught Port B collision mutant"],
    ["F10", "ctrl", "Late WAIT_CMP releases in 1st own stall slot (Z=1, <=3 cyc)", "PDR", "Caught B4 (v2.1 wrap behaviour)"],
    ["F11", "ctrl", "LATE rises only on late WAIT_CMP / refused AT; falls on LATE_CLR / TSTART", "PDR", "Extended for v4 t_refuse"],
    ["F12", "ctrl", "Rotation skips no running thread (>=1 slot in any 4)", "PDR", "Mutant caught (F1 first)"],
    ["F13", "ctrl", "Slot timing depends only on running set (no bubbles w/o TSTART/STOP)", "PDR", "Mutant caught (F1 first)"],
    ["F14", "ctrl", "D/E pipeline + forwarding matches 4-file shadow regfile", "PDR", "Caught no-forwarding mutant"],
    ["F15", "ctrl", "Late Guard forces oe_off=gpins next cyc while guarded LATE set", "PDR", "Caught ignore-thread-mask mutant"],
    ["F16", "ni", "2-copy thread non-interference miter (ni_miter.v)", "OPEN", "Unmutated unrun at d16; mutant caught step 8"],
    ["F17", "ctrl", "Timed pins (AT): exact cycle, preserved op, refuse if late/busy", "PROVED", "41 asserts, k-ind depth 4 (yices, <1 min); 3/3 mutants"],
    ["F18", "top", "Registered pad flops equal old combinational expressions every cyc", "BMC-16", "Caught stale-pad-load mutant (step 10)"],
    ["F19", "ctrl", "Engine writes/pops/reads/status strictly bind to ESEL[0]", "PDR", "2/2 mutants caught (step 3)"],
    ["F20", "ctrl", "Running thread's TS = event cycle (or release cycle if none)", "PDR", "Caught overwrite-TS mutant (step 6)"],
    ["F21", "ctrl", "Exact ISA §5 cycle-cost table (basis of msf_timing.py)", "PDR", "Caught LD-not-released mutant (step 3)"],
  ];
  const frmBody = document.getElementById("formal-tbody");
  let frmFilter = "ALL";
  function renderFormal() {
    if (!frmBody) return;
    const list = FORMAL_DATA.filter((r) => frmFilter === "ALL" || r[3] === frmFilter);
    frmBody.innerHTML = list.map(([id, tgt, desc, st, mut]) => {
      const cls = st === "PROVED" || st === "PDR" ? "tag-pass" : st === "OPEN" ? "tag-red" : "tag-warn";
      return `<tr><td class="mono"><b>${id}</b></td><td class="mono">${tgt}</td><td>${esc(desc)}</td><td><span class="tag ${cls}">${st}</span></td><td>${esc(mut)}</td></tr>`;
    }).join("");
  }
  document.querySelectorAll("[data-frm]").forEach((b) => {
    b.addEventListener("click", () => {
      frmFilter = b.dataset.frm;
      document.querySelectorAll("[data-frm]").forEach((x) => x.classList.toggle("active", x === b));
      renderFormal();
    });
  });
  renderFormal();

  // --------------------------------------------------------------------------
  // 11. Interactive 3D GDS Viewer (Tiny Tapeout WebGL, lazy-loaded on click)
  // --------------------------------------------------------------------------
  const gdsLoad = document.getElementById("gds3d-load");
  const gdsOpen = document.getElementById("gds3d-open");
  const gdsWrap = document.getElementById("gds3d-frame-wrap");
  const gdsFrame = document.getElementById("gds3d-frame");
  const gdsStatus = document.getElementById("gds3d-status");
  if (gdsLoad && gdsOpen && gdsWrap && gdsFrame) {
    const isHttp = location.protocol === "http:" || location.protocol === "https:";
    let viewerUrl = "https://muathew.github.io/ttihp-msf-protocol-emulator/";
    const setViewer = (pdk, oasUrl) => {
      viewerUrl = `https://gds-viewer.tinytapeout.com/?pdk=${encodeURIComponent(pdk)}&model=${encodeURIComponent(oasUrl)}`;
      gdsOpen.href = viewerUrl;
    };
    if (isHttp) {
      const oasUrl = new URL("../../tinytapeout.oas", location.href).href;
      setViewer("ihp-sg13cmos5l", oasUrl);
      fetch("../../results.json")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          const pdk = data && data.layout && data.layout.pdk;
          if (pdk) {
            setViewer(pdk, oasUrl);
            if (gdsStatus) gdsStatus.textContent = `Ready: ${pdk} · loads ../../tinytapeout.oas inside Tiny Tapeout's WebGL 3D viewer.`;
          }
        })
        .catch(() => {
          if (gdsStatus) gdsStatus.textContent = "Note: if tinytapeout.oas is not yet deployed alongside this site, deploy pages.yaml with gds_run to enable the inline 3D model.";
        });
    } else if (gdsStatus) {
      gdsStatus.textContent = "Opened via file:// — WebGL requires an HTTP URL to tinytapeout.oas. Click Open Fullscreen to launch the deployed GitHub Pages 3D viewer.";
      gdsLoad.disabled = true;
      gdsLoad.textContent = "Needs HTTP / Pages";
    }
    gdsLoad.addEventListener("click", () => {
      if (!isHttp) return;
      if (gdsWrap.hidden) {
        if (!gdsFrame.src) gdsFrame.src = viewerUrl;
        gdsWrap.hidden = false;
        gdsLoad.textContent = "Hide 3D GDS View";
      } else {
        gdsWrap.hidden = true;
        gdsLoad.textContent = "Load 3D GDS View";
      }
    });
  }
})();
