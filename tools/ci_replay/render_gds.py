# Render a GDS to a PNG with KLayout (batch mode, no display).
# klayout -b -r render_gds.py -rd gds=<in.gds> -rd out=<out.png> -rd lyp=<layers.lyp> \
#         [-rd w=2400] [-rd h=1000] [-rd hide=TopMetal,Metal4,Metal5] [-rd box=x1,y1,x2,y2]
# hide: comma-separated layer-name prefixes to switch off (whole hierarchy is always shown).
import pya
w = int(globals().get("w", 2400)); h = int(globals().get("h", 1000))
lv = pya.LayoutView()
lv.set_config("text-visible", "false")
lv.load_layout(gds, True)
lv.load_layer_props(lyp)
lv.max_hier()
for p in [s for s in globals().get("hide", "").split(",") if s]:
    it = lv.begin_layers()
    while not it.at_end():
        n = it.current().name or it.current().source_name or ""
        if n.startswith(p) or n.split(".")[0].startswith(p):
            it.current().visible = False
        it.next()
lv.zoom_fit()
if globals().get("box"):
    x1, y1, x2, y2 = [float(v) for v in box.split(",")]
    lv.zoom_box(pya.DBox(x1, y1, x2, y2))
lv.save_image(out, w, h)
print("wrote", out)
