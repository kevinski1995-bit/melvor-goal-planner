#!/bin/bash
# mk27.sh: js27d and js27e from their patches
cd /tmp/m17; rm -rf js27d js27e; cp -r js27b js27d; python3 p27d.py js27d && node --check js27d/planner.js && node --check js27d/search.js && node --check js27d/convert.js && cp -r js27d js27e && python3 p27e.py js27e && node --check js27e/planner.js && cp stock_check_z.js js27e/stock_check.js && echo ok
