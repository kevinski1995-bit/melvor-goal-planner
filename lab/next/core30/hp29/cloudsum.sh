#!/bin/bash
# cloudsum.sh: how many parts of each list are there
tail -n 1 /tmp/hp11/mon.txt | tr ' ' '\n' | grep "cmd4[9]\|cmd5[0-9]\|cmd6[0-9]" | sort | tr '\n' ' '; echo
