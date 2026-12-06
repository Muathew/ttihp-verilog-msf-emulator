#!/bin/sh
# Rewrite a CI step's _env.tcl (GitHub runner paths) for this machine.
# usage: localize_env.sh <ci run dir> <step dir> > env.tcl
RUN=$(cd "$1" && pwd); ROOT=$(cd "$(dirname "$0")/../.." && pwd)
sed -e "s#/home/runner/work/ttihp-verilog-msf-emulator/ttihp-verilog-msf-emulator/runs/wokwi#$RUN#g" \
    -e "s#/home/runner/work/ttihp-verilog-msf-emulator/ttihp-verilog-msf-emulator#$ROOT#g" \
    -e "s#/home/runner/.ciel#$HOME/ttsetup/pdk/ciel#g" "$2/_env.tcl"
echo 'set ::env(SCRIPTS_DIR) /nix/store/qs4izsy8n6gxz4zr31bjpwcq83nq2422-python3-3.13.13-env/lib/python3.13/site-packages/librelane/scripts'
