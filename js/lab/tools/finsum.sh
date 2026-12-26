#!/bin/bash
# finsum.sh <letter new> <letter old>..: last plan of each test of fin3.sh
cd /tmp/m17/ev; for t in all99 all99m over all80 all60 terran crown event straw lava full m3 m150 m800; do echo -n "$t"; for L in "$@"; do echo -n " | $(grep -aE '^[0-9]+ (first|better)' ${L}_$t.log 2>/dev/null | head -1 | awk '{print $1"s",$3}') -> $(grep -aE '^[0-9]+ (first|better|done)' ${L}_$t.log 2>/dev/null | tail -1 | awk '{print $1"s",$3,$4}')"; done; echo; done
