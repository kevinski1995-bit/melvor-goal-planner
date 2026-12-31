#!/usr/bin/env python3
"""p86bc.py <js folder>: p86b and p86c one after the other"""
import subprocess,sys
for p in ('p86b.py','p86c.py'): subprocess.run([sys.executable,'/tmp/m17/'+p,sys.argv[1]],check=True)
