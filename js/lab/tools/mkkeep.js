// mkkeep.js <keep file> <xp2 file of the same case> <out>: the genes of a kept plan (SLOG=<prefix> of logic.js) in the format of xp2.js
const fs=require('fs'),k=JSON.parse(fs.readFileSync(process.argv[2])),d=JSON.parse(fs.readFileSync(process.argv[3]));for(const x of ['blocks','T'])delete d[x];fs.writeFileSync(process.argv[4],JSON.stringify({...d,T:k.T,genes:k.genes}));
