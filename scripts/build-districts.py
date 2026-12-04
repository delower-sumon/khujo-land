"""Build the offline district layer from a bangladesh-geocode snapshot.

Pass a directory containing districts.geojson and the districts, divisions and
upazilas CSV files from https://github.com/nuhil/bangladesh-geocode.
This is a data preparation tool, not part of the website's build or runtime.
"""

import csv
import json
import sys
from collections import Counter
from math import hypot
from pathlib import Path


def project(point):
    lon, lat = point[:2]
    return ((lon - 87.7) * 91.59, (26.75 - lat) * 100)


def simplify(points, tolerance=0.75):
    if len(points) < 3:
        return points
    ax, ay = points[0]
    bx, by = points[-1]
    dx, dy = bx - ax, by - ay
    length = dx * dx + dy * dy or 1
    split, largest = 0, 0
    for index, (x, y) in enumerate(points[1:-1], 1):
        t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / length))
        distance = hypot(x - ax - t * dx, y - ay - t * dy)
        if distance > largest:
            split, largest = index, distance
    if largest <= tolerance:
        return [points[0], points[-1]]
    return simplify(points[:split + 1], tolerance)[:-1] + simplify(points[split:], tolerance)


def district_path(geometry):
    polygons = geometry['coordinates']
    if geometry['type'] == 'Polygon':
        polygons = [polygons]
    paths = []
    for polygon in polygons:
        for ring in polygon:
            points = [(round(x), round(y)) for x, y in simplify([project(point) for point in ring])[:-1]]
            if len(set(points)) < 3:
                continue
            # Integer relative segments keep the invisible hit layer small.
            steps = [f'{bx-ax},{by-ay}' for (ax, ay), (bx, by) in zip(points, points[1:])
                     if (ax, ay) != (bx, by)]
            paths.append(f'M{points[0][0]},{points[0][1]}l' + ' '.join(steps) + 'z')
    return ''.join(paths)


source = Path(sys.argv[1])


def rows(table):
    with (source / (table + '.csv')).open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.reader(stream))


renamed = {
    'Barisal': 'Barishal', 'Bogra': 'Bogura', 'Brahamanbaria': 'Brahmanbaria',
    'Chittagong': 'Chattogram', 'Comilla': 'Cumilla', 'Jessore': 'Jashore',
    'Maulvibazar': 'Moulvibazar', 'Nawabganj': 'Chapainababganj',
}
districts = {r[2]: r for r in rows('districts')}
divisions = {r[0]: r[2] for r in rows('divisions')}
counts = Counter(r[1] for r in rows('upazilas'))
features = json.loads((source / 'districts.geojson').read_text())['features']
result = []
for feature in features:
    name = feature['properties']['ADM2_EN']
    row = districts[renamed.get(name, name)]
    x, y = project((float(row[5]), float(row[4])))
    result.append({
        'code': row[7], 'name': row[3], 'division': divisions[row[1]],
        'upazilas': counts[row[0]], 'x': round(x, 1), 'y': round(y, 1),
        'path': district_path(feature['geometry']),
    })

assert len({r['code'] for r in result}) == len(result) == 64
assert all(r['path'] and r['upazilas'] > 0 for r in result)
assert sum(r['upazilas'] for r in result) == len(rows('upazilas'))
result.sort(key=lambda r: r['y'])
destination = Path(__file__).resolve().parents[1] / 'src' / 'lib' / 'districts.json'
destination.write_text('[\n' + ',\n'.join(
    '  ' + json.dumps(row, ensure_ascii=False, separators=(',', ':')) for row in result
) + '\n]\n', encoding='utf-8')
print(f'Built {len(result)} districts ({destination.stat().st_size:,} bytes).')