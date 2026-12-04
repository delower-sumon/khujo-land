# District map

`src/lib/districts.json` contains simplified district outlines, Bangla district
and division names, and the number of upazilas in each district. The existing
Natural Earth map, its place labels and its projection are unchanged. The new
outlines are only used for hit testing and the selected district's highlight.

- Source: [Bangladesh Geocode](https://github.com/nuhil/bangladesh-geocode),
  `geojson/districts.geojson`, `districts/districts.csv`, `divisions/divisions.csv`
  and `upazilas/upazilas.csv` (64 districts, 8 divisions, 495 upazilas).
- Boundary and geocode attribution: Bangladesh Bureau of Statistics (BBS),
  via [UN OCHA / HDX](https://data.humdata.org/dataset/cod-ab-bgd),
  [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/).
- Adaptations: projected and simplified outlines, reconciled historical English
  spellings, and counted upazila records by their parent district. These are
  illustrative boundaries, not a survey or an authoritative boundary statement.

To regenerate, place the four source files in one directory and run
`python3 scripts/build-districts.py <directory>`. No mapping service, API key
or extra runtime package is needed.