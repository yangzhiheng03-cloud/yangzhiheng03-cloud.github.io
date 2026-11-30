import { BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial } from './three-vendor.js';
import { scaleFigure } from './five-states.js';

// Both the standing figure and its floating ice form are positioned by their feet.
export function frozenSwimmer() {
  const figure = new Group();
  const player = scaleFigure();
  const frost = new MeshStandardMaterial({
    color: 0xb7edf3, emissive: 0x19363c, roughness: .25,
    transparent: true, opacity: .55, depthWrite: false
  });
  const ice = new Mesh(new BoxGeometry(1.12, 1.48, 1.09), frost);
  // Outline the ice against pale water and translucent steam at the overview scale.
  const edgeMaterial = new MeshBasicMaterial({color:0x267386, transparent:true, opacity:.82});
  const unitBox = new BoxGeometry(1,1,1);
  const size = [1.12,1.48,1.09];
  for (let axis=0; axis<3; axis++) {
    const across=(axis+1)%3, up=(axis+2)%3;
    for (const side of [-1,1]) for (const end of [-1,1]) {
      const edge=new Mesh(unitBox,edgeMaterial);
      edge.scale.setScalar(.036);
      edge.scale.setComponent(axis,size[axis]);
      edge.position.setComponent(across,side*size[across]/2);
      edge.position.setComponent(up,end*size[up]/2);
      ice.add(edge);
    }
  }
  ice.castShadow = true;
  figure.add(player, ice);
  function setFrozen(amount) {
    const t = Math.max(0, Math.min(1, amount));
    player.scale.y = 1 - t * .22;
    ice.visible = t > .005;
    ice.scale.set(.65 + .35*t, t, .65 + .35*t);
    ice.position.y = .74*t;
    frost.opacity = .55*t;
    edgeMaterial.opacity = .82*t;
  }
  setFrozen(0);
  return { figure, setFrozen };
}
