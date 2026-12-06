# Load a flow step's database for analysis, as the flow's OpenROAD steps see it:
# three corners, an SDC, LibreLane's RC model (LAYERS_RC applied per corner).
# Env: MSF_ENV (a step's _env.tcl, localised), MSF_ODB, MSF_SDC, HOME_PDK;
# optional MSF_SPEF (extracted parasitics) or MSF_GRT=1 (global-route estimate).
set ::env(_TCL_ENV_IN) $::env(MSF_ENV)
source $::env(MSF_ENV)
if {![info exists ::env(SCRIPTS_DIR)]} { set ::env(SCRIPTS_DIR) /nix/store/qs4izsy8n6gxz4zr31bjpwcq83nq2422-python3-3.13.13-env/lib/python3.13/site-packages/librelane/scripts }
source $::env(SCRIPTS_DIR)/openroad/common/io.tcl
set pdk $::env(HOME_PDK)/ciel/ihp-sg13/versions/89d42ee6d2fd9b50b86a1aada6fee6673c3e6008/ihp-sg13cmos5l/libs.ref
set mac [file normalize [file dirname [info script]]/../../macro/RM_IHPSG13_2P_512x16_c2_bm_bist]
set ::corners {nom_fast_1p32V_m40C nom_typ_1p20V_25C nom_slow_1p08V_125C}
define_corners {*}$::corners
foreach {c s io m} {
  nom_fast_1p32V_m40C fast_1p32V_m40C fast_1p32V_3p6V_m40C fast_1p32V_m55C
  nom_typ_1p20V_25C typ_1p20V_25C typ_1p2V_3p3V_25C typ_1p20V_25C
  nom_slow_1p08V_125C slow_1p08V_125C slow_1p08V_3p0V_125C slow_1p08V_125C} {
  read_liberty -corner $c $pdk/sg13cmos5l_stdcell/lib/sg13cmos5l_stdcell_$s.lib
  read_liberty -corner $c $pdk/sg13cmos5l_io/lib/sg13cmos5l_io_$io.lib
  read_liberty -corner $c $mac/RM_IHPSG13_2P_512x16_c2_bm_bist_$m.lib
}
read_db $::env(MSF_ODB)
set_global_vars
read_sdc $::env(MSF_SDC)
set_propagated_clock [all_clocks]
# LAYERS_RC {"*" {Metal1 {res R cap C} ...}} -> _LAYER_RC_<i> "corner layer R C"
set i 0
foreach {pat layers} [lindex $::env(LAYERS_RC) 0] {
  foreach c $::corners {
    if {![string match $pat $c]} continue
    foreach {layer rc} $layers {
      array set v $rc
      set ::env(_LAYER_RC_$i) [list $c $layer $v(res) $v(cap)]
      incr i
    }
  }
}
source $::env(SCRIPTS_DIR)/openroad/common/set_rc.tcl
if {[info exists ::env(MSF_SPEF)]} {
  foreach c $::corners { read_spef -corner $c $::env(MSF_SPEF) }
} elseif {[info exists ::env(MSF_GRT)]} {
  estimate_parasitics -global_routing
} else {
  estimate_parasitics -placement
}
