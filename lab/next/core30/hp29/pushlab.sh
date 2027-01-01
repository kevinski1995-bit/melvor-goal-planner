#!/bin/bash
# pushlab.sh "<text>" <folders of /tmp/m17 ...> -- <files of /tmp/m17 ...>: into the branch lab
T=$1; shift; cd /tmp/m17; while [ "$1" != "--" ] && [ $# -gt 0 ]; do [ -d /tmp/lab/$1 ] || cp -rl /tmp/m17/$1 /tmp/lab/$1; shift; done; shift; for f in "$@"; do mkdir -p /tmp/lab/$(dirname $f); cp --remove-destination /tmp/m17/$f /tmp/lab/$f; done
cd /tmp/lab && git add -A && git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -qm "$T" ; git push -qf origin HEAD:lab 2>&1 | tail -n 2; echo "remote $(git ls-remote origin lab | cut -c1-40) here $(git log -1 --format=%H)"; date -u
