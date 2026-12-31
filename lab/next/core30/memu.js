globalThis.MEMU = () => { globalThis.gc(); return process.memoryUsage().heapUsed / 1048576 }
