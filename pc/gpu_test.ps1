# Small speed test of the graphics card against the processor, for the question whether it can help the search.
#   powershell -NoProfile -ExecutionPolicy Bypass -File pc\gpu_test.ps1
# Uses only OpenCL.dll, which comes with the driver of the graphics card. Nothing is installed or downloaded, nothing is written but the output.
# A: rounds of a first-order solver on a linear program of the size of the goal all99m (22'106 rows, 986'524 columns, 16 entries per column)
# B: whole plans of 4'000 blocks with fixed rates (no choice of equipment, no missing material: the roughest possible rating)
$code = @'
using System; using System.Diagnostics; using System.Runtime.InteropServices; using System.Text; using System.Threading.Tasks;
public static class Gpu {
  const string D = "OpenCL.dll";
  [DllImport(D)] static extern int clGetPlatformIDs(uint n, IntPtr[] p, out uint got);
  [DllImport(D)] static extern int clGetDeviceIDs(IntPtr p, ulong type, uint n, IntPtr[] d, out uint got);
  [DllImport(D)] static extern int clGetDeviceInfo(IntPtr d, uint what, UIntPtr size, byte[] v, out UIntPtr got);
  [DllImport(D)] static extern IntPtr clCreateContext(IntPtr props, uint n, IntPtr[] d, IntPtr cb, IntPtr ud, out int err);
  [DllImport(D)] static extern IntPtr clCreateCommandQueue(IntPtr c, IntPtr d, ulong props, out int err);
  [DllImport(D)] static extern IntPtr clCreateBuffer(IntPtr c, ulong flags, UIntPtr size, IntPtr host, out int err);
  [DllImport(D)] static extern IntPtr clCreateProgramWithSource(IntPtr c, uint n, string[] s, IntPtr len, out int err);
  [DllImport(D)] static extern int clBuildProgram(IntPtr p, uint n, IntPtr[] d, string opt, IntPtr cb, IntPtr ud);
  [DllImport(D)] static extern int clGetProgramBuildInfo(IntPtr p, IntPtr d, uint what, UIntPtr size, byte[] v, out UIntPtr got);
  [DllImport(D)] static extern IntPtr clCreateKernel(IntPtr p, string name, out int err);
  [DllImport(D)] static extern int clSetKernelArg(IntPtr k, uint i, UIntPtr size, ref IntPtr v);
  [DllImport(D)] static extern int clEnqueueNDRangeKernel(IntPtr q, IntPtr k, uint dim, UIntPtr[] off, UIntPtr[] glob, UIntPtr[] loc, uint n, IntPtr ev, IntPtr o);
  [DllImport(D)] static extern int clEnqueueReadBuffer(IntPtr q, IntPtr b, uint block, UIntPtr off, UIntPtr size, float[] p, uint n, IntPtr ev, IntPtr o);
  [DllImport(D)] static extern int clFinish(IntPtr q);
  [DllImport(D)] static extern int clReleaseMemObject(IntPtr b);
  static UIntPtr U(long x) { return new UIntPtr((ulong)x); }
  static void Ok(int e, string what) { if (e != 0) throw new Exception(what + ": error " + e); }
  static string Info(IntPtr d, uint w) { var b = new byte[512]; UIntPtr n; clGetDeviceInfo(d, w, U(512), b, out n); return Encoding.ASCII.GetString(b, 0, Math.Max(0, (int)n - 1)); }
  static ulong Num(IntPtr d, uint w) { var b = new byte[8]; UIntPtr n; clGetDeviceInfo(d, w, U(8), b, out n); return BitConverter.ToUInt64(b, 0); }
  const int M = 22106, N = 986524, K = 16, R = 714, V = 2048, B = 4000;
  const string SRC = @"
#ifdef F64
#pragma OPENCL EXTENSION cl_khr_fp64 : enable
typedef double T;
#else
typedef float T;
#endif
uint rnd(uint x) { x ^= x >> 16; x *= 0x7feb352dU; x ^= x >> 15; x *= 0x846ca68bU; x ^= x >> 16; return x; }
kernel void fill(global uint *ri, global T *v, global uint *ci, global T *w) { uint i = get_global_id(0); if (i < 986524u * 16u) { ri[i] = rnd(i + 1) % 22106u; v[i] = (T)(rnd(i + 7) % 1000u) * (T)1e-5; } if (i < 22106u * 714u) { ci[i] = rnd(i + 3) % 986524u; w[i] = (T)(rnd(i + 9) % 1000u) * (T)1e-5; } }
kernel void aty(global const uint *ri, global const T *v, global const T *y, global T *x) { uint j = get_global_id(0); T s = 0; for (uint k = 0; k < 16; k++) { uint n = j + k * 986524u; s += v[n] * y[ri[n]]; } T z = x[j] - (T)0.01 * ((T)1 - s); x[j] = z > 0 ? z : 0; }
kernel void ax(global const uint *ci, global const T *w, global const T *x, global T *y) { uint j = get_global_id(0); T s = 0; for (uint k = 0; k < 714; k++) { uint n = j + k * 22106u; s += w[n] * x[ci[n]]; } y[j] += (T)0.01 * ((T)1 - s); }
kernel void tabs(global float *rate, global float *xpt, global uint *blk) { uint i = get_global_id(0); if (i < 2048u * 100u) rate[i] = 5.0f + (float)(i % 100u) * (1.0f + (float)(rnd(i / 100u) % 100u) * 0.02f); if (i < 101u) xpt[i] = i == 100u ? 1e9f : 83.0f * (pown(1.104f, (int)i) - 1.0f) / 0.104f; if (i < 4000u) blk[i] = rnd(i + 5); }
kernel void plans(global const float *rate, constant float *xpt, global const uint *blk, global float *out) { uint p = get_global_id(0); float xp[24]; float it[32]; for (int i = 0; i < 24; i++) xp[i] = 0; for (int i = 0; i < 32; i++) it[i] = 0; float t = 0, gp = 0; uint at = rnd(p + 11) % 4000u, alt = rnd(p + 13);
  for (uint b = 0; b < 4000u; b++) { uint c = b == at ? alt : blk[b]; uint s = c % 23u, v = (c >> 5) % 2048u, i = (c >> 16) % 32u, o = (c >> 21) % 32u; float goal = xp[s] + 50.0f + 40.0f * (float)b * (float)(c >> 26) * 0.05f;
    for (int n = 0; n < 6 && xp[s] < goal; n++) { int lo = 0, hi = 100; while (hi - lo > 1) { int m = (lo + hi) >> 1; if (xpt[m] <= xp[s]) lo = m; else hi = m; } float r = rate[v * 100u + (uint)lo], d = min((goal - xp[s]) / r, (xpt[lo + 1] - xp[s]) / r + 1e-3f); t += d; xp[s] += r * d; xp[(s + 3u) % 24u] += 0.05f * r * d; it[i] += 0.2f * d; float use = min(it[o], 0.1f * d); it[o] -= use; gp += use * 3.0f; } }
  out[p] = t - gp * 1e-6f; }
";
  static float Rough(float[] rate, float[] xpt, uint[] blk, uint p, float[] xp, float[] it) { Array.Clear(xp, 0, 24); Array.Clear(it, 0, 32); float t = 0, gp = 0; uint at = Rnd(p + 11) % 4000u, alt = Rnd(p + 13);
    for (uint b = 0; b < 4000u; b++) { uint c = b == at ? alt : blk[b]; uint s = c % 23u, v = (c >> 5) % 2048u, i = (c >> 16) % 32u, o = (c >> 21) % 32u; float goal = xp[s] + 50.0f + 40.0f * (float)b * (float)(c >> 26) * 0.05f;
      for (int n = 0; n < 6 && xp[s] < goal; n++) { int lo = 0, hi = 100; while (hi - lo > 1) { int m = (lo + hi) >> 1; if (xpt[m] <= xp[s]) lo = m; else hi = m; } float r = rate[v * 100u + (uint)lo], d = Math.Min((goal - xp[s]) / r, (xpt[lo + 1] - xp[s]) / r + 1e-3f); t += d; xp[s] += r * d; xp[(s + 3u) % 24u] += 0.05f * r * d; it[i] += 0.2f * d; float use = Math.Min(it[o], 0.1f * d); it[o] -= use; gp += use * 3.0f; } }
    return t - gp * 1e-6f; }
  static uint Rnd(uint x) { unchecked { x ^= x >> 16; x *= 0x7feb352dU; x ^= x >> 15; x *= 0x846ca68bU; x ^= x >> 16; return x; } }
  static IntPtr ctx, q; static int e;
  static IntPtr Buf(long bytes) { IntPtr b = clCreateBuffer(ctx, 1, U(bytes), IntPtr.Zero, out e); Ok(e, "buffer"); return b; }
  static void Args(IntPtr k, params IntPtr[] a) { for (int i = 0; i < a.Length; i++) { IntPtr v = a[i]; Ok(clSetKernelArg(k, (uint)i, U(IntPtr.Size), ref v), "arg " + i); } }
  static void Run(IntPtr k, long n) { Ok(clEnqueueNDRangeKernel(q, k, 1, null, new UIntPtr[] { U(n) }, null, 0, IntPtr.Zero, IntPtr.Zero), "run"); }
  static IntPtr Build(IntPtr dev, string opt) { IntPtr p = clCreateProgramWithSource(ctx, 1, new string[] { SRC }, IntPtr.Zero, out e); Ok(e, "source"); int r = clBuildProgram(p, 1, new IntPtr[] { dev }, opt, IntPtr.Zero, IntPtr.Zero); if (r != 0) { var b = new byte[8192]; UIntPtr n; clGetProgramBuildInfo(p, dev, 0x1183, U(8192), b, out n); throw new Exception("build " + r + ": " + Encoding.ASCII.GetString(b, 0, (int)Math.Min(8191, (long)n))); } return p; }
  public static void Main_() {
    uint n; Ok(clGetPlatformIDs(0, null, out n), "platforms"); var pl = new IntPtr[n]; clGetPlatformIDs(n, pl, out n); IntPtr dev = IntPtr.Zero; ulong most = 0;
    foreach (var p in pl) { uint m; if (clGetDeviceIDs(p, 4, 0, null, out m) != 0 || m == 0) continue; var ds = new IntPtr[m]; clGetDeviceIDs(p, 4, m, ds, out m); foreach (var d in ds) { ulong mem = Num(d, 0x101F); Console.WriteLine("card: " + Info(d, 0x102B) + ", driver " + Info(d, 0x102D) + ", " + (Num(d, 0x1002) & 0xffffffff) + " units, " + (mem >> 20) + " MB"); if (mem > most) { most = mem; dev = d; } } }
    if (dev == IntPtr.Zero) { Console.WriteLine("no graphics card with OpenCL"); return; }
    var one = new IntPtr[] { dev }; ctx = clCreateContext(IntPtr.Zero, 1, one, IntPtr.Zero, IntPtr.Zero, out e); Ok(e, "context"); q = clCreateCommandQueue(ctx, dev, 0, out e); Ok(e, "queue");
    foreach (bool dbl in new bool[] { false, true }) { int z = dbl ? 8 : 4; IntPtr p = Build(dev, dbl ? "-DF64" : ""); IntPtr ri = Buf((long)N * K * 4), v = Buf((long)N * K * z), ci = Buf((long)M * R * 4), w = Buf((long)M * R * z), x = Buf((long)N * z), y = Buf((long)M * z);
      IntPtr f = clCreateKernel(p, "fill", out e); Ok(e, "fill"); Args(f, ri, v, ci, w); Run(f, (long)N * K); Ok(clFinish(q), "finish"); IntPtr a = clCreateKernel(p, "aty", out e), b = clCreateKernel(p, "ax", out e); Args(a, ri, v, y, x); Args(b, ci, w, x, y);
      for (int i = 0; i < 20; i++) { Run(a, N); Run(b, M); } clFinish(q); var s = Stopwatch.StartNew(); int rounds = 0; while (s.ElapsedMilliseconds < 4000) { for (int i = 0; i < 20; i++) { Run(a, N); Run(b, M); } Ok(clFinish(q), "finish"); rounds += 20; } Console.WriteLine("A card, " + (dbl ? "64 bit" : "32 bit") + ": " + (rounds / s.Elapsed.TotalSeconds).ToString("0") + " rounds/s"); foreach (var o in new IntPtr[] { ri, v, ci, w, x, y }) clReleaseMemObject(o); }
    { var ri = new uint[N * K]; var v = new float[N * K]; var ci = new uint[M * R]; var w = new float[M * R]; var x = new float[N]; var y = new float[M]; for (uint i = 0; i < ri.Length; i++) { ri[i] = Rnd(i + 1) % M; v[i] = (Rnd(i + 7) % 1000) * 1e-5f; } for (uint i = 0; i < ci.Length; i++) { ci[i] = Rnd(i + 3) % N; w[i] = (Rnd(i + 9) % 1000) * 1e-5f; }
      foreach (bool all in new bool[] { false, true }) { var opt = new ParallelOptions { MaxDegreeOfParallelism = all ? Environment.ProcessorCount : 1 }; var s = Stopwatch.StartNew(); int rounds = 0; while (s.ElapsedMilliseconds < 4000) { Parallel.For(0, 64, opt, t => { for (int j = (int)((long)N * t / 64); j < (int)((long)N * (t + 1) / 64); j++) { float u = 0; for (int k = 0; k < K; k++) { int h = j * K + k; u += v[h] * y[ri[h]]; } float g = x[j] - 0.01f * (1 - u); x[j] = g > 0 ? g : 0; } }); Parallel.For(0, 64, opt, t => { for (int j = M * t / 64; j < M * (t + 1) / 64; j++) { float u = 0; for (int k = 0; k < R; k++) { int h = j * R + k; u += w[h] * x[ci[h]]; } y[j] += 0.01f * (1 - u); } }); rounds++; } Console.WriteLine("A processor, 32 bit, " + (all ? "all threads beside the running search" : "one thread") + ": " + (rounds / s.Elapsed.TotalSeconds).ToString("0.0") + " rounds/s"); } }
    { IntPtr p = Build(dev, ""); IntPtr rate = Buf(V * 100 * 4), xpt = Buf(101 * 4), blk = Buf(B * 4), o = Buf(1 << 20); IntPtr f = clCreateKernel(p, "tabs", out e); Ok(e, "tabs"); Args(f, rate, xpt, blk); Run(f, V * 100); clFinish(q); IntPtr k = clCreateKernel(p, "plans", out e); Ok(e, "plans"); Args(k, rate, xpt, blk, o);
      int many = 16384; Run(k, many); clFinish(q); var s = Stopwatch.StartNew(); long done = 0; while (s.ElapsedMilliseconds < 4000) { Run(k, many); Ok(clFinish(q), "finish"); done += many; } Console.WriteLine("B card: " + (done / s.Elapsed.TotalSeconds).ToString("0") + " rough plans/s"); var r1 = new float[V * 100]; var r2 = new float[101]; var r3 = new float[4]; var r4 = new float[4]; Ok(clEnqueueReadBuffer(q, rate, 1, U(0), U(V * 400), r1, 0, IntPtr.Zero, IntPtr.Zero), "read"); clEnqueueReadBuffer(q, xpt, 1, U(0), U(404), r2, 0, IntPtr.Zero, IntPtr.Zero); clEnqueueReadBuffer(q, o, 1, U(0), U(16), r4, 0, IntPtr.Zero, IntPtr.Zero);
      var bl = new uint[B]; for (uint i = 0; i < B; i++) bl[i] = Rnd(i + 5); var xp = new float[24]; var it = new float[32]; s = Stopwatch.StartNew(); uint c = 0; while (s.ElapsedMilliseconds < 4000) { float t = Rough(r1, r2, bl, c, xp, it); if (c < 4) r3[c] = t; c++; } Console.WriteLine("B processor, one thread: " + (c / s.Elapsed.TotalSeconds).ToString("0") + " rough plans/s"); Console.WriteLine("same results? card " + string.Join(" ", r4) + " | processor " + string.Join(" ", r3)); }
  }
}
'@
$opt = New-Object System.CodeDom.Compiler.CompilerParameters
$opt.CompilerOptions = '/optimize+'
$opt.GenerateInMemory = $true
@('System.dll', 'System.Core.dll') | ForEach-Object { [void]$opt.ReferencedAssemblies.Add($_) }
if ($PSVersionTable.PSVersion.Major -ge 6) { Add-Type -TypeDefinition $code } else { Add-Type -TypeDefinition $code -CompilerParameters $opt }
"processor threads: $([Environment]::ProcessorCount), load now: $((Get-CimInstance Win32_Processor | Measure-Object LoadPercentage -Average).Average) %"
[Gpu]::Main_()
