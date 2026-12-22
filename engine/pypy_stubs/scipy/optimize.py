"""Stand-in under PyPy: the block planner never calls numpy, the modules it shares with the LP code only import it."""
class _Any:
    def __getattr__(s,n): return _Any()
    def __call__(s,*a,**k): return _Any()
def __getattr__(n):
    if n.startswith('__'): raise AttributeError(n)
    return _Any()
