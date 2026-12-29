# copies the files of /tmp/shiplist from the development tree into the running one, commits, pushes
cd /home/user/gpd && gzip -kfn js/tables.json && for f in $(cat /tmp/shiplist); do mkdir -p "/home/user/gpn/$(dirname $f)"; cp "$f" "/home/user/gpn/$f.new" && mv "/home/user/gpn/$f.new" "/home/user/gpn/$f"; done
cp js/tables.json /home/user/gpn/js/tables.json.new && mv /home/user/gpn/js/tables.json.new /home/user/gpn/js/tables.json
cp js/tables.json.gz /home/user/gpn/js/tables.json.gz.new && mv /home/user/gpn/js/tables.json.gz.new /home/user/gpn/js/tables.json.gz
cd /home/user/gpn && git add js engine && git add -f $2 2>/dev/null; git commit -q -m "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01VAEDqkXBhEKicKKkTxtDhG" -- js engine $2; git fetch -q origin cloud-runs; git status -sb | head -3 | cut -c1-120; git push -q origin HEAD:cloud-runs && git log --oneline -1
