"""Films a UI on a real-looking device with Blender's ray tracer (Cycles).
python scene.py <chat|article|dashboard> <ui frames dir> <assets dir> <out dir> [--fps 30] [--secs 6] [--spp 32] [--scale 100] [--frames 0,60,120]
A shot is a list of camera keys in the screen's own pixels: (time, x, y, width seen, yaw, pitch, roll)."""
import bpy, bmesh, sys, math, os, json
from mathutils import Vector, Matrix
a = sys.argv[1:]; SHOT, UI, TEX, OUT = a[:4]
opt = lambda k, d: type(d)(a[a.index('--' + k) + 1]) if '--' + k in a else d
FPS, SECS, SPP, SCALE, STILLS = opt('fps', 30), opt('secs', 6.0), opt('spp', 32), opt('scale', 100), opt('frames', '')
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene

# ---------- materials ----------
def mat(name, col=(.5,)*3, rough=.5, metal=0, **k):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    for i, v in k.items(): b.inputs[i.replace('_', ' ')].default_value = v
    return m
def tex(m, path, to, data=False, scale=None, tint=1):
    n = m.node_tree; t = n.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path)
    if data: t.image.colorspace_settings.name = 'Non-Color'
    if scale:
        c = n.nodes.new('ShaderNodeTexCoord'); mp = n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,) * 3
        n.links.new(c.outputs['Object'], mp.inputs[0]); n.links.new(mp.outputs[0], t.inputs[0])
    b = n.nodes['Principled BSDF']
    if to == 'Normal':
        nm = n.nodes.new('ShaderNodeNormalMap'); nm.inputs[0].default_value = .5; n.links.new(t.outputs[0], nm.inputs[1]); n.links.new(nm.outputs[0], b.inputs[to])
    elif tint < 1:
        g = n.nodes.new('ShaderNodeHueSaturation'); g.inputs['Saturation'].default_value = .8; g.inputs['Value'].default_value = tint; n.links.new(t.outputs[0], g.inputs['Color']); n.links.new(g.outputs[0], b.inputs[to])
    else: n.links.new(t.outputs[0], b.inputs[to])
    return t
ALU = mat('aluminium', (.36, .365, .37), .34, 1); DARK = mat('graphite', (.075, .077, .08), .36, 1)
GLASS = mat('black glass', (.004,) * 3, .06); KEY = mat('key', (.02,) * 3, .5); RUB = mat('rubber', (.012,) * 3, .7)
WOOD = mat('desk'); tex(WOOD, TEX + '/diff.jpg', 'Base Color', scale=1.1, tint=.34); tex(WOOD, TEX + '/rough.jpg', 'Roughness', True, 1.1); tex(WOOD, TEX + '/nor_gl.jpg', 'Normal', True, 1.1)

# ---------- geometry ----------
def rpoly(w, h, r, n=14):
    return [(sx * (w / 2 - r) + r * math.cos(q), sy * (h / 2 - r) + r * math.sin(q)) for k, (sx, sy) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)])
            for q in [math.pi / 2 * (k + i / n) for i in range(n + 1)]]
def slab(name, w, h, d, r, m, loc=(0, 0, 0), bevel=0, parent=None):
    """a rounded plate: w x h, thickness d upward from loc, soft edges"""
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, y, 0)) for x, y in rpoly(w, h, r)])
    if d:
        e = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[v for v in e['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, d))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); o = bpy.data.objects.new(name, me); S.collection.objects.link(o); o.location = loc; me.materials.append(m)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 5; b.limit_method = 'ANGLE'; b.angle_limit = 1.0
        for p in me.polygons: p.use_smooth = True
        o.modifiers.new('n', 'WEIGHTED_NORMAL').keep_sharp = False
    if parent: o.parent = parent
    return o
def screen(w, h, r, px, parent, z):
    """the display: the UI frame as light, under glass"""
    m = mat('screen', (.004,) * 3, .09, Specular_IOR_Level=.32); t = tex(m, f'{UI}/0000.png', 'Emission Color'); m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 1; t.extension = 'EXTEND'
    o = slab('screen', w, h, 0, r, m, (0, 0, z), parent=parent); uv = o.data.uv_layers.new()
    for l in o.data.loops:
        v = o.data.vertices[l.vertex_index].co; uv.data[l.index].uv = (v.x / w + .5, v.y / h + .5)
    if o.data.polygons[0].normal.z < 0: o.data.flip_normals()
    o['px'] = px; o['w'] = w; o['h'] = h; return o, t
def empty(loc=(0, 0, 0), rot=(0, 0, 0)):
    o = bpy.data.objects.new('e', None); S.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; return o

def phone():
    e = empty((0, 0, .0006), (0, 0, math.radians(-7)))
    slab('body', .0715, .1496, .0083, .0118, DARK, (0, 0, 0), .0021, e)
    slab('glass', .0692, .1473, .0006, .0108, GLASS, (0, 0, .0080), .0004, e)
    for x, y, l in [(.0359, .022, .019), (-.0359, .044, .007), (-.0359, .028, .012), (-.0359, .012, .012)]:
        b = slab('button', .0012, l, .0026, .0005, DARK, (x, y, .0029), .0003, e)
    return screen(.0662, .1435, .0092, 393, e, .00865)
def laptop():
    W, D = .3126, .2212; e = empty()
    slab('base', W, D, .0112, .0105, ALU, (0, 0, .0015), .0016, e)
    slab('deck', .282, .1075, .0002, .003, RUB, (0, .034, .01262), 0, e)
    slab('pad', .13, .079, .0002, .004, mat('pad', (.31, .315, .32), .27, 1), (0, -.0655, .01262), 0, e)
    k = json.load(open(TEX + '/keys.json')); s = .278 / 1140; KM = mat('caps', rough=.55); tex(KM, TEX + '/keys.png', 'Base Color')
    for x, y, w, h, _ in k:
        cx, cy = (x + w / 2) * s - .139, .034 + .0515 - (y + h / 2) * s
        o = slab('key', w * s, h * s, .0009, .0014, KM, (cx, cy, .0127), .0002, e); uv = o.data.uv_layers.new()
        for l in o.data.loops:
            v = o.data.vertices[l.vertex_index].co; uv.data[l.index].uv = ((v.x / s + x + w / 2) / 1140, 1 - (-v.y / s + y + h / 2) / 450)
    lid = empty((0, D / 2 - .003, .0125), (math.radians(72), 0, 0)); lid.parent = e
    slab('lid', W, D - .004, .0042, .0105, ALU, (0, D / 2 - .001, -.0044), .0012, lid)
    slab('bezel', W - .003, D - .007, .0004, .0092, GLASS, (0, D / 2 - .001, -.0003), 0, lid)
    hinge = slab('hinge', .24, .007, .006, .002, RUB, (0, D / 2 - .0035, .008), .001, e)
    o, t = screen(.2994, .1871, .003, 1440, lid, .00016); o.location.y = D / 2 + .0015; return o, t
def monitor():
    e = empty((0, .1, .30), (math.radians(90), 0, 0)); W, H = .6, .3375
    slab('panel', W + .012, H + .012, .012, .005, DARK, (0, 0, -.0125), .0012, e); slab('bezel', W + .009, H + .009, .0004, .004, GLASS, (0, 0, -.0006), 0, e)
    slab('back', .3, .2, .03, .02, DARK, (0, 0, -.042), .006, e)
    slab('foot', .26, .19, .006, .012, DARK, (0, .15, 0), .0015); n = slab('neck', .06, .014, .26, .005, DARK, (0, .17, .004), .001)
    return screen(W, H, .001, 1600, e, .00005)

# ---------- the room ----------
bpy.ops.mesh.primitive_plane_add(size=1); d = bpy.context.object; d.scale = (2.4, 1.1, 1); d.location = (0, .1, 0); bpy.ops.object.transform_apply(scale=True, location=True); d.data.materials.append(WOOD)
def world(name, power, rot):
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; n = w.node_tree; b = n.nodes['Background'] if 'Background' in n.nodes else n.nodes.new('ShaderNodeBackground')
    if 'World Output' in n.nodes: n.links.new(b.outputs[0], n.nodes['World Output'].inputs[0])
    t = n.nodes.new('ShaderNodeTexEnvironment'); t.image = bpy.data.images.load(f'{TEX}/{name}.hdr'); c = n.nodes.new('ShaderNodeTexCoord'); m = n.nodes.new('ShaderNodeMapping'); m.inputs['Rotation'].default_value[2] = math.radians(rot)
    n.links.new(c.outputs['Generated'], m.inputs[0]); n.links.new(m.outputs[0], t.inputs[0]); g = n.nodes.new('ShaderNodeHueSaturation'); g.inputs['Saturation'].default_value = .45; n.links.new(t.outputs[0], g.inputs['Color']); n.links.new(g.outputs[0], b.inputs[0]); b.inputs[1].default_value = power
def area(loc, at, size, power, col=(1, .97, .93)):
    l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = size; l.energy = power; l.color = col; o = bpy.data.objects.new('l', l); S.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (Vector(at) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def plant(loc, s):
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=TEX + '/plant/plant.gltf'); new = [o for o in bpy.data.objects if o not in before]; e = empty(loc); e.scale = (s,) * 3
    for o in new:
        if not o.parent: o.parent = e

def lamp(loc, s=1):
    '''a small table lamp: the practical light in the back of the shot'''
    sh = mat('shade', (.8, .55, .3), .8, Emission_Color=(1, .5, .17, 1), Emission_Strength=1.7)
    bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=.085 * s, radius2=.055 * s, depth=.12 * s, location=(loc[0], loc[1], loc[2] + .30 * s)); bpy.context.object.data.materials.append(sh)
    bpy.ops.mesh.primitive_cylinder_add(radius=.008 * s, depth=.25 * s, location=(loc[0], loc[1], loc[2] + .125 * s)); bpy.context.object.data.materials.append(DARK)
    area((loc[0], loc[1] - .1, loc[2] + .3 * s), (0, 0, 0), (.16, .16), 3.4 * s, (1, .56, .24))
def wall(y, col):
    bpy.ops.mesh.primitive_plane_add(size=6, location=(0, y, 1), rotation=(math.pi / 2, 0, 0)); bpy.context.object.data.materials.append(mat('wall', col, .85))
if SHOT == 'chat':
    SCR, TX = phone(); world('hotel1k', .16, 20); area((-.45, .35, .28), (0, .02, 0), (.25, .2), 6.5, (1, .6, .3)); area((.5, .5, .4), (0, 0, 0), (.5, .3), 4, (.42, .6, 1)); FST = 9
    KEYS = [(0, 208, 172, 384, -15, 36, -4), (1.2, 200, 250, 386, -11, 31, -3), (3.2, 200, 372, 410, -4, 20, -1.5), (5.0, 196, 424, 484, 3, 8, 0), (6.2, 196, 426, 494, 4, 6, .3)]
elif SHOT == 'article':
    SCR, TX = laptop(); world('hotel1k', .07, 200); wall(1.0, (.3, .22, .17)); lamp((-.36, .5, 0)); area((.3, .75, .15), (.2, 1, .45), (.3, .1), 3, (1, .5, .22)); area((.7, .5, .6), (0, 0, .1), (.6, .5), 3.5, (.4, .58, 1)); plant((.27, .42, 0), .5); FST = 2.8
    KEYS = [(0, 400, 330, 900, 26, 7, -1.5), (1.1, 400, 335, 820, 20, 5, -1), (2.5, 500, 540, 860, 8, 3, 0), (3.7, 425, 612, 480, -10, 5, .8), (6.2, 425, 611, 440, -15, 4, 1)]
else:
    SCR, TX = monitor(); world('hotel1k', .07, 160); wall(1.2, (.3, .22, .17)); lamp((-.40, .66, .16), 1.25); area((.3, .85, .3), (.25, 1.2, .75), (.5, .1), 6, (1, .5, .22)); area((.9, .5, .7), (0, .1, .2), (.6, .5), 5, (.4, .58, 1)); plant((.44, .40, 0), .8); FST = 3
    KEYS = [(0, 640, 380, 1080, -30, 6, 2), (1.3, 700, 330, 960, -22, 4, 1.4), (2.4, 916, 170, 700, -9, 0, .4), (3.15, 910, 168, 670, -7, 0, .3), (3.95, 446, 160, 430, 12, 1, -.6), (6.2, 440, 158, 385, 17, 1, -1)]

# ---------- the camera ----------
C = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', C); S.collection.objects.link(cam); S.camera = cam
C.sensor_fit = 'HORIZONTAL'; C.sensor_width = 20.25; C.lens = 50; C.clip_start = .001; C.dof.use_dof = True; C.dof.aperture_fstop = FST; C.dof.aperture_blades = 9
def path(t):
    """monotone cubic through the keys, so the move never stops dead or overshoots"""
    K = KEYS; i = max(0, min(len(K) - 2, sum(k[0] <= t for k in K) - 1)); h = K[i + 1][0] - K[i][0]; u = max(0, min(1, (t - K[i][0]) / h)); r = []
    sl = lambda j, c: (K[j + 1][c] - K[j][c]) / (K[j + 1][0] - K[j][0])
    def tan(j, c):
        if j == 0 or j == len(K) - 1: return sl(0 if j == 0 else j - 1, c) * .6
        p, q = sl(j - 1, c), sl(j, c); return 0 if p * q <= 0 else 2 * p * q / (p + q)
    for c in range(1, 7):
        r.append((2*u**3 - 3*u*u + 1) * K[i][c] + (u**3 - 2*u*u + u) * h * tan(i, c) + (3*u*u - 2*u**3) * K[i + 1][c] + (u**3 - u*u) * h * tan(i + 1, c))
    return r
hand = lambda t, s: .6 * math.sin(t * 1.3 + s) + .4 * math.sin(t * 2.9 + s * 2.3)      # a tripod head, not a robot
bpy.context.view_layer.update(); M = SCR.matrix_world.copy(); px, w, h = SCR['px'], SCR['w'], SCR['h']
R3 = M.to_3x3().normalized()
def place(f):
    t = f / FPS; x, y, vis, yaw, pit, roll = path(t); k = w / px; yaw += .25 * hand(t, 1); pit += .2 * hand(t, 4)
    p = M @ Vector(((x * k - w / 2), h / 2 - y * k, 0)); dist = vis * k / (C.sensor_width / C.lens)
    ya, pi = math.radians(yaw), math.radians(pit)
    d = R3 @ Vector((math.sin(ya) * math.cos(pi), -math.sin(pi) if SHOT == 'chat' else math.sin(pi), math.cos(ya) * math.cos(pi)))
    zc = d.normalized(); up = R3 @ Vector((0, 1, 0)); xc = up.cross(zc).normalized(); yc = zc.cross(xc)
    m = Matrix((xc, yc, zc)).transposed() @ Matrix.Rotation(math.radians(roll), 3, 'Z')
    return p + zc * dist, m.to_quaternion(), dist
N = int(FPS * SECS); cam.rotation_mode = 'QUATERNION'; prev = None
for f in range(N + 1):
    loc, q, dist = place(f)
    if prev: q.make_compatible(prev)
    prev = q; cam.location = loc; cam.rotation_quaternion = q; C.dof.focus_distance = dist
    cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_quaternion', frame=f); C.keyframe_insert('dof.focus_distance', frame=f)

# ---------- the render ----------
S.render.engine = 'CYCLES'; c = S.cycles; c.device = 'CPU'; c.samples = SPP; c.adaptive_min_samples = 5; c.use_light_tree = False; c.use_adaptive_sampling = True; c.adaptive_threshold = opt('thr', .1); c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; c.denoising_prefilter = 'FAST'; c.denoising_quality = opt('dq', 'FAST')
c.max_bounces = 3; c.diffuse_bounces = 1; c.glossy_bounces = 2; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 3; c.blur_glossy = .5
S.render.use_persistent_data = True; S.render.use_motion_blur = True; S.render.motion_blur_shutter = .2; S.render.fps = FPS
S.render.resolution_x, S.render.resolution_y, S.render.resolution_percentage = 1080, 1920, SCALE
S.view_settings.view_transform = 'Standard'; S.render.image_settings.file_format = 'PNG'
os.makedirs(OUT, exist_ok=True); import time
for f in ([int(x) for x in STILLS.split(',')] if STILLS else range(opt('from', 0), opt('to', N))):
    fn = f'{OUT}/{f:04d}.png'
    if os.path.exists(fn) and not STILLS: continue
    t0 = time.time(); src = f'{UI}/{f:04d}.png'
    if os.path.exists(src): TX.image.filepath = src; TX.image.reload()
    S.frame_set(f); S.render.filepath = fn; bpy.ops.render.render(write_still=True); print(f'FRAME {f} {time.time() - t0:.1f}s', flush=True)
