// The Unreal map uses centimetres and Z-up. The GLB stores metres about the exporter’s projected bounds centre.
const ueOrigin = [-2380.18913517, -5284.34829551, 1230.91668098];
function world(x, y, z) {
  return [(x - ueOrigin[0]) / 100, (z - ueOrigin[2]) / 100, (ueOrigin[1] - y) / 100];
}

// Only the named parents carry the presentation's exploded offsets.
// The unnamed children carry the compressed mesh decoding transforms and must retain them.
const layers = {
  lower: { index: 8, name: '下层通道与生化池', authoredY: 0, previewY: 0 },
  upper: { index: 9, name: '上层蒸汽工厂', authoredY: 47.3854942, previewY: 0 },
  walkway: { index: 10, name: '架高栈道', authoredY: 65.885498, previewY: 0 },
};

const anchors = {
  eye: world(180, -6106, -135),
  // The first intersection of the sight ray with the closed lid of BP_Treasure2.
  B: world(633.726, -6074.976, -779.7175),
  block2: world(600, -5613, -135),
  nozzle2: world(850, -5620, -80),
  insideNozzle: world(-910, -6550, -760),
  outsideNozzle: world(-2680, -6540, -220),
  barrier: world(-979, -6500, -735),
  block4: world(-920, -5980, -661),
  liftTop: world(-2650, -6350, -280),
  liftBottom: world(-2650, -6350, -880),
};

const cameras = {
  overview: { position: [23.53, 78.00, -111.05], target: [0.5, -23.0, -1.5], width: 144 },
  seeB: { position: world(1900, -4450, 404), target: world(500, -5850, -446), width: 23 },
  reachB: { position: world(-4, -3207, 3876), target: world(-1080, -6008, -572), width: 41.5 },
};

export const factoryRoute = {
  layers, anchors, cameras, sightLine: [anchors.eye, anchors.B],
};
export { world as ueToWorld };
