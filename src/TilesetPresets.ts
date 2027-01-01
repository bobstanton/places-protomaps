import { featureDetails, pmtilesVaultUrl, vectorTilePresets } from 'places-shared/overlay';
import type { IPlaceExtensionSettings } from 'places-shared/settings';

export function overlayPresets(settings: IPlaceExtensionSettings) {
  return vectorTilePresets({
    provider: 'protomaps',
    tileJson: () => settings.archive?.trim() ? pmtilesVaultUrl(settings.archive.trim())
      : 'https://api.protomaps.com/tiles/v4.json?key=' + encodeURIComponent(settings.apiKey),
    attribution: '© <a href="https://protomaps.com">Protomaps</a> © OpenStreetMap contributors',
  }, [
    { id: 'boundaries-protomaps', description: 'Administrative boundaries', layers: [{ sourceLayer: 'boundaries', layerType: 'line', style: { color: '#8548a4', width: 2 } }] },
    { id: 'buildings-protomaps', description: 'Building footprints', layers: [{ ...featureDetails('Building'), sourceLayer: 'buildings', layerType: 'fill', style: { fillColor: '#985849', fillOpacity: 0.38 } }] },
    { id: 'landcover-protomaps', description: 'Land cover', layers: [{ sourceLayer: 'landcover', layerType: 'fill', style: { fillColor: '#399555', fillOpacity: 0.38 } }] },
    { id: 'landuse-protomaps', description: 'Land use', layers: [{ sourceLayer: 'landuse', layerType: 'fill', style: { fillColor: '#b99141', fillOpacity: 0.38 } }] },
    { id: 'places-protomaps', description: 'Settlement labels', layers: [{ sourceLayer: 'places', layerType: 'symbol', symbolPlacement: 'point', textField: 'name', style: { textColor: '#433738', textHaloColor: '#fff', textHaloWidth: 1.5, textSize: 12 } }] },
    { id: 'pois-protomaps', description: 'Points of interest', layers: [{ sourceLayer: 'pois', layerType: 'circle', ...featureDetails('Point of interest'), hoverStyle: { circleRadius: 7 }, style: { color: '#7a3ca3', circleRadius: 4, strokeColor: '#fff', strokeWidth: 1 } }] },
    { id: 'roads-protomaps', description: 'Road network', layers: [{ sourceLayer: 'roads', layerType: 'line', style: { color: '#b55428', width: 2 } }] },
    { id: 'transit-protomaps', description: 'Railways and transit stops', layers: [{ ...featureDetails('Railway', 'ref', 'kind_detail', 'service', 'is_tunnel', 'is_bridge'), sourceLayer: 'roads', layerType: 'line', filter: ['==', 'kind', 'rail'], style: { color: '#844c95', width: 2 } }, { sourceLayer: 'pois', layerType: 'circle', filter: ['in', 'kind', 'station', 'bus_stop', 'tram_stop', 'subway_entrance'], ...featureDetails('Point of interest'), hoverStyle: { circleRadius: 7 }, style: { color: '#7a3ca3', circleRadius: 4, strokeColor: '#fff', strokeWidth: 1 } }] },
    { id: 'water-protomaps', description: 'Water features', layers: [{ sourceLayer: 'water', layerType: 'fill', style: { fillColor: '#308bd1', fillOpacity: 0.38 } }, { sourceLayer: 'water', layerType: 'line', style: { color: '#308bd1', width: 2 } }] },
    { id: 'parks-protomaps', description: 'Parks', layers: [{ ...featureDetails('Park'), sourceLayer: 'landuse', layerType: 'fill', filter: ['in', 'kind', 'park', 'national_park', 'nature_reserve'], style: { fillColor: '#399555', fillOpacity: 0.38 } }] },
    { id: 'peaks-protomaps', description: 'Mountain peaks', layers: [{ sourceLayer: 'pois', layerType: 'symbol', filter: ['==', 'kind', 'peak'], ...featureDetails('Peak', 'elevation'), hoverStyle: { textSize: 15 }, symbolPlacement: 'point', textField: 'name', style: { textColor: '#433738', textHaloColor: '#fff', textHaloWidth: 1.5, textSize: 12 } }] },
  ]);
}
