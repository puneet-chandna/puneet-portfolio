"""Turns the avatar into the depth map behind the 3D portrait (public/puneet-relief.webp).

Run it again only if the avatar changes. JAW below follows the lower edge of the beard in the current one.
  pip install onnxruntime numpy pillow scipy
  curl -LO https://huggingface.co/onnx-community/depth-anything-v2-small/resolve/main/onnx/model.onnx
  python scripts/bake-relief.py model.onnx
"""
import sys
from pathlib import Path

import numpy as np
import onnxruntime
from PIL import Image, ImageDraw
from scipy.ndimage import binary_erosion, distance_transform_edt, gaussian_filter, label

PUBLIC = Path(__file__).resolve().parent.parent / 'public'
UNIT = 462.5  # avatar pixels per world unit, the same as in glyphScene.js
REGION = (90, 20, 1190, 1030)
TILE = (440, 404)
# Depths are stored as 0..1 over this range.
NEAR, FAR = 0.75, -0.35
JAW = [(380, 0), (380, 560), (449, 560), (462, 600), (486, 657), (510, 697), (545, 729), (590, 750), (640, 757),
       (690, 748), (732, 720), (766, 678), (786, 636), (800, 590), (812, 568), (920, 568), (920, 0)]
EARS = [[(380, 398), (449, 398), (449, 562), (380, 562)], [(818, 420), (920, 420), (920, 572), (808, 572)]]

# The hair behind the ears tapers towards the neck.
BEHIND_EARS = [[(380, 330), (408, 330), (424, 420), (452, 520), (490, 610), (380, 610)],
               [(920, 330), (876, 330), (850, 420), (820, 520), (780, 610), (920, 610)]]

avatar = Image.open(PUBLIC / 'puneet.webp').convert('RGBA')
session = onnxruntime.InferenceSession(sys.argv[1])


def depth(box, size=770):
    flat = Image.new('RGBA', avatar.size, (150, 155, 160, 255))
    flat.alpha_composite(avatar)
    pixels = np.asarray(flat.convert('RGB').crop(box).resize((size, size), 3), float) / 255
    pixels = (pixels - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
    result = session.run(None, {session.get_inputs()[0].name: pixels.transpose(2, 0, 1)[None].astype('f4')})[0][0]
    return np.asarray(Image.fromarray(result).resize((box[2] - box[0], box[3] - box[1]), 3))


def polygon(points):
    image = Image.new('L', avatar.size)
    ImageDraw.Draw(image).polygon(points, fill=1)
    return np.asarray(image) > 0


def spread(values, mask):
    """Continues the values past the edge of the mask, so the mesh has no cliffs there."""
    nearest = distance_transform_edt(~mask, return_distances=False, return_indices=True)
    return values[tuple(nearest)]


def dome(mask, radius):
    """0 at the edge of the mask, rising like a quarter circle to 1 at `radius` pixels inside."""
    inside = np.minimum(distance_transform_edt(mask) / radius, 1)
    return np.sqrt(1 - (1 - inside) ** 2)


solid = np.asarray(avatar)[..., 3] > 127
head = solid & polygon(JAW)
ears = polygon(EARS[0]) | polygon(EARS[1])
body = solid & ~head
body[940:, :110] = body[940:, 1168:] = False  # leftover specks in the avatar
body |= polygon([(492, 540), (768, 540), (768, 770), (492, 770)])  # the neck carries on behind the chin
body[1000:] = body[1000]
parts, _ = label(body)
body = parts == np.bincount(parts.ravel())[1:].argmax() + 1  # drops slivers along the jaw

face = np.zeros(solid.shape, 'f4')
face[30:760, 280:1010] = depth((280, 30, 1010, 760))
head_z = (face - 2.9) * 0.225
# The model makes the nose too long from the side. Keep NOSE of what sticks out past the cheeks.
NOSE = 0.68
rows, columns = np.mgrid[:1280, :1280]
around_nose = np.exp(-(((columns - 632) / 85) ** 4) - ((rows - 475) / 105) ** 4)
head_z -= around_nose * np.maximum(head_z - 0.33, 0) * (1 - NOSE)
# The model sees the hair as nearly flat. Round it off towards the outline, and the temples and jaw only a little.
skull = head & ~ears
back = head & ~polygon(BEHIND_EARS[0]) & ~polygon(BEHIND_EARS[1])
rounding = np.interp(np.arange(len(head)), [270, 390], [0.2, 0.05])[:, None]
head_z -= np.where(ears, 0, (1 - dome(skull, 95)) * rounding)
head_z = gaussian_filter(spread(head_z, binary_erosion(head, iterations=4)), 2.5)

whole = depth((0, 0, 1280, 1280))
body_z = np.clip((whole - 3.0) * 0.2, -0.1, 0.2) - (1 - dome(body, 120)) * 0.12
body_z = gaussian_filter(spread(body_z, binary_erosion(solid & ~head, iterations=5)), 6)

surface = np.where(head, gaussian_filter(head_z, 2), body_z)
slope_y, slope_x = np.gradient(surface * UNIT)
length = np.sqrt(slope_x ** 2 + slope_y ** 2 + 1)
level = lambda z: (z - FAR) / (NEAR - FAR)
tiles = [level(head_z), gaussian_filter(head.astype('f4'), 1), level(body_z), gaussian_filter(body.astype('f4'), 1),
         gaussian_filter(dome(back, 235), 3), 0.5 - slope_x / length / 2, 0.5 + slope_y / length / 2,
         gaussian_filter((distance_transform_edt(~head) < 16).astype('f4'), 5)]  # where the chin shades the neck
strip = Image.new('L', (TILE[0], TILE[1] * len(tiles)))
for i, tile in enumerate(tiles):
    image = Image.fromarray(np.uint8(np.clip(tile, 0, 1) * 255 + 0.5)).crop(REGION).resize(TILE, Image.LANCZOS)
    strip.paste(image, (0, i * TILE[1]))
strip.convert('RGB').save(PUBLIC / 'puneet-relief.webp', quality=92, method=6)
print('head depth', head_z[head].min(), head_z[head].max(), 'body depth', body_z[body].min(), body_z[body].max())
