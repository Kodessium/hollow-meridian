import bpy, json, sys, math, bmesh
src, out = sys.argv[sys.argv.index('--') + 1:]
D = json.load(open(src)); P = D['P']; T = D['T']; L = D['L']
me = bpy.data.meshes.new('b'); me.from_pydata([P[i:i + 3] for i in range(0, len(P), 3)], [], [T[i:i + 3] for i in range(0, len(T), 3)]); assert len(me.polygons) == len(L)
ob = bpy.data.objects.new('b', me); bpy.context.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
bpy.ops.object.mode_set(mode='EDIT'); bm = bmesh.from_edit_mesh(me); bm.faces.ensure_lookup_table()
seams = 0
for e in bm.edges:
    f = [x.index for x in e.link_faces]; s = len(f) != 2 or L[f[0]] != L[f[1]]; e.seam = s; seams += s
for f in bm.faces: f.select = True
bm.loops.layers.uv.new('u'); bmesh.update_edit_mesh(me)
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.unwrap(method='ANGLE_BASED', fill_holes=True, margin=0.0)
bm = bmesh.from_edit_mesh(me); bm.faces.ensure_lookup_table(); uv = bm.loops.layers.uv.active; o = []; flip = 0; a = 0
for f in bm.faces:
    q = [l[uv].uv for l in f.loops]; s = (q[1].x - q[0].x) * (q[2].y - q[0].y) - (q[1].y - q[0].y) * (q[2].x - q[0].x); flip += s < 0; a += abs(s) / 2
    vs = [l.vert.index for l in f.loops]; t = T[f.index * 3:f.index * 3 + 3]; r = vs.index(t[0]); assert vs[(r + 1) % 3] == t[1]
    for c in range(3): o += [round(q[(r + c) % 3].x, 6), round(q[(r + c) % 3].y, 6)]
json.dump(o, open(out, 'w')); print('unfold seams', seams, 'flipped', flip, 'filled', round(a, 3))
