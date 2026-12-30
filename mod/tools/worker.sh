#!/bin/sh
# mod/src/worker.js from its version before 0.5.14, the template of the core and the changes of the mod
set -e; cd "$(dirname "$0")/../.."; git show 004d49242:mod/src/worker.js > mod/src/worker.js; python3 js/lab/tools/worker_launch.py mod/src/worker.js; python3 mod/tools/fail_potion.py; python3 mod/tools/worker_show.py mod/src/worker.js; python3 mod/tools/worker_task.py mod/src/worker.js
