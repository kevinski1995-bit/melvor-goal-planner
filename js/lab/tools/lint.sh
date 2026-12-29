#!/bin/bash
# lint.sh <js folder>: names that are nowhere declared (node --check does not see them), assignments to constants, methods that stand there twice
rm -rf /tmp/lint/src; mkdir -p /tmp/lint/src; for f in search planner core arms heaps convert lore bases own; do [ -f /tmp/m17/$1/$f.js ] && cp /tmp/m17/$1/$f.js /tmp/lint/src/; done; cd /tmp/lint; timeout 100 /opt/node22/bin/eslint -c eslint.config.js src 2>&1 | cut -c1-200 | tail -${2:-15}
