"""Compile fast.c next to this file (needs: pip install ziglang; no other compiler required)."""
import os, subprocess, sys
D=os.path.dirname(os.path.abspath(__file__))
LIB=os.path.join(D,'fast.dll' if os.name=='nt' else 'libfastcore.so')
def build():
    cmd=[sys.executable,'-m','ziglang','cc','-O3','-shared','-o',LIB,os.path.join(D,'fast.c')]
    if os.name!='nt': cmd+=['-fPIC','-lm']
    subprocess.check_call(cmd); print('ok',LIB)
if __name__=='__main__': build()
