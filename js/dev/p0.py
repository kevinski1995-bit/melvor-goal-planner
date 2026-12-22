import sys,json,time; sys.path.insert(0,'/home/user/gpd/engine'); import window as W
g=sys.argv[1]; t=time.time(); d=W.load('/tmp/p0_%s.json'%g); u=json.load(open('/home/user/gpn/runs/plans/%s.json'%g))['seconds']; b,n=W.bound(d,40); print(g,'LP %.2f plan %.2f old %s'%(b/3600,u/3600,json.load(open('/home/user/gpn/runs/bounds/%s.json'%g))),n,'ABOVE' if b>u else '','%.0f s'%(time.time()-t))
