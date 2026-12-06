#!/bin/sh
# usage: run.sh <tcl> [VAR=value ...]   (runs OpenROAD in the LibreLane image)
T=$1; shift
for kv in "$@"; do set -- "$@" -e "$kv"; shift; done
exec docker run --rm -u $(id -u):$(id -g) -e HOME=/tmp -v $HOME:$HOME -w $PWD "$@" \
  ghcr.io/librelane/librelane:3.1.0.dev4 openroad -exit -no_splash -threads 8 $T
