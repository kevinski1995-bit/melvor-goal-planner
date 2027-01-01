#!/usr/bin/env python3
"""p87u (Denkfehler 87, last part): a fight for experience counted nothing but experience: for 3 % more of it the plan went without 17 % of the kills (a ring that throws damage back), and with them without their loot and GP. Kills count one fifth there now, as experience does in fights for loot."""
import sys
J = sys.argv[1]; p = J + '/arms.js'; s = open(p).read(); a = '[0.5, 1, 0.2, 0.2]'; assert s.count(a) == 1, s.count(a); open(p, 'w').write(s.replace(a, '[0.5, 0.8, 0.2, 0.2]'))
