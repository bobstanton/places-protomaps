# Places - Protomaps

Map provider for [Places](https://community.obsidian.md/plugins/places) using [Protomaps](https://protomaps.com/), with vector maps and POI discovery.

This is not a stand-alone plugin, to use, install along side [Places](https://community.obsidian.md/plugins/places).

See the [sandbox](https://sandbox.places.md/) for interactive examples, configuration options, and usage details.

## Network requests

| Area                 | Request                                         |
| -------------------- | ----------------------------------------------- |
| Map tiles and styles | Loads the selected style and its vector tiles   |
| Glyphs and sprites   | Loads the label fonts and icons the style names |

Hosted style requests go to `https://api.protomaps.com/styles/v5/<style>/<language>.json`. Glyphs and sprites go to `protomaps.github.io/basemaps-assets`.

## Background tasks

None.

## Dependencies

| Library                                                      | Purpose                                        |
| ------------------------------------------------------------ | ---------------------------------------------- |
| [@protomaps/basemaps](https://github.com/protomaps/basemaps) | Local map styles                               |
| [maplibre-gl](https://github.com/maplibre/maplibre-gl-js)    | GL map engine                                  |
| [places-shared](https://github.com/bobstanton/places-shared) | Shared map, overlay, routing, and utility code |
