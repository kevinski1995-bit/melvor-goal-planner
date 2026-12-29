#!/bin/bash
cd /tmp/m17; L='bcases 1 60 3
bcases 3 60 3
bcases 2 60 3
wcases 0 60 3
wcases 1 60 3
vcases 0 60 3
bcases 1 60 4
bcases 3 60 4
wcases 0 60 4
vcases 0 60 4'
echo "$L" | P=2 bash t164.sh dist_166 js60b ev/t30n &
echo "$L" | P=2 bash t164.sh dist_164 js59q ev/t30o
wait
