#!/bin/bash
# merge62.sh: the new plans of rn1, rn2 and the local ones together -> pl62, pl62n
cd /tmp/m17; mkdir -p ev/rn12p; cp ev/rn1p/*.json ev/rn12p/; python3 getlg.py rn2 ev/rn2 ev/rn2p | tail -1 | cut -c1-100; cp ev/rn2p/*.json ev/rn12p/ 2>/dev/null; mkdir -p ev/rnl2; cp ev/rnl/summ_1.txt ev/rnl2/check-rnl-0-1.txt 2>/dev/null; python3 getlg.py rnl ev/rnl2 ev/rn12p | tail -1 | cut -c1-100
python3 mk62.py pl60 ev/rn12p ev/whole0.log ev/whole1.log ev/whole2.log ev/whole3.log ev/whole62m_0.log ev/whole62m_1.log ev/whole62m_2.log | cut -c1-${1:-1500}
