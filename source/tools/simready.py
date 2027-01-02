# Turns NVIDIA's SimReady objects (USD) into the plain glTF the model baker reads.  blender -b --python tools/simready.py -- <name=short> ...
import bpy, sys, os, json
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); src = os.path.join(root, 'assets-src', 'simready'); out = os.path.join(root, 'assets-src', 'models')
for a in sys.argv[sys.argv.index('--') + 1:]:
    name, short = a.split('=')
    bpy.ops.wm.read_factory_settings(use_empty=True)
    d = os.path.join(src, name, 'simready_usd'); f = [x for x in os.listdir(d) if x.startswith('sm_') and x.endswith(('.usda', '.usd'))][0]
    bpy.ops.wm.usd_import(filepath=os.path.join(d, f), import_textures_mode='IMPORT_NONE', import_guide=False, import_proxy=False, import_render=True, support_scene_instancing=False)
    keep = [o for o in bpy.data.objects if o.type == 'MESH' and len(o.data.polygons) and not o.hide_render and 'collision' not in o.name.lower()]
    for o in keep:
        if len(o.data.uv_layers) > 1:
            for u in [u.name for u in o.data.uv_layers][1:]: o.data.uv_layers.remove(o.data.uv_layers[u])
    bpy.ops.object.select_all(action='DESELECT')
    for o in keep: o.select_set(True)
    os.makedirs(os.path.join(out, short), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(out, short, short + '.gltf'), export_format='GLTF_SEPARATE', use_selection=True, export_apply=True, export_image_format='NONE', export_animations=False, export_skins=False, export_morph=False, export_yup=True, export_attributes=False)
    lo = [1e9] * 3; hi = [-1e9] * 3
    for o in keep:
        for c in o.bound_box:
            p = o.matrix_world @ __import__('mathutils').Vector(c)
            for i in range(3): lo[i] = min(lo[i], p[i]); hi[i] = max(hi[i], p[i])
    print('MADE', short, len(keep), 'parts', sum(len(o.data.polygons) for o in keep), 'faces', 'size', [round(hi[i] - lo[i], 3) for i in range(3)], 'foot', round(lo[2], 3), [m.name for m in bpy.data.materials if m.users][:6])
