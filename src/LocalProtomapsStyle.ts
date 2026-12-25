import type * as maplibregl from 'maplibre-gl';
import { layers, namedFlavor } from '@protomaps/basemaps';
import { pmtilesVaultUrl } from 'places-shared/overlay';

export function localProtomapsStyle(path: string, flavor: string, lang: string): maplibregl.StyleSpecification {
  const styleLayers = layers('basemap', namedFlavor(flavor), { lang });

  for (const layer of styleLayers) {
    if (layer.type === 'symbol' && layer.layout) delete layer.layout['icon-image'];
  }
  return {
    version: 8,
    sources: { basemap: {
      type: 'vector', url: pmtilesVaultUrl(path),
      attribution: '© <a href="https://protomaps.com">Protomaps</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    } },
    layers: styleLayers.filter(layer => layer.type !== 'symbol' || layer.layout?.['text-field']),
  };
}
