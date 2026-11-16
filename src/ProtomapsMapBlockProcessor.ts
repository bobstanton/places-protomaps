import { App } from "obsidian";
import { type UnitsSystem } from "places-shared/units";
import { IPlaceExtensionSettings } from "places-shared/settings";
import { MapLibreProviderBase, setGlRuntime, installMaplibreWorker } from "places-shared/obsidian/maplibre";
import * as maplibregl from "maplibre-gl";
import maplibreWorkerCode from "maplibre-worker-bundle";

import { PROTOMAPS_STYLES } from './ProtomapsStyles';
import { styleIds } from 'places-shared/map';
export { PROTOMAPS_STYLES };

export const PROTOMAPS_STYLE_IDS = styleIds(PROTOMAPS_STYLES);

export const DEFAULT_PROTOMAPS_LANGUAGE = 'en';

// Style flavor and label language are both path segments, and the key is a query
// parameter: https://api.protomaps.com/styles/v5/<flavor>/<language>.json?key=
export function protomapsStyleUrl(flavor: string, language: string, apiKey: string): string {
  return `https://api.protomaps.com/styles/v5/${flavor}/${encodeURIComponent(language)}.json?key=${encodeURIComponent(apiKey)}`;
}

export class ProtomapsMapBlockProcessor extends MapLibreProviderBase {
  constructor(app: App, extensionSettings: IPlaceExtensionSettings, units: UnitsSystem, developerMode = false) {
    super(app, extensionSettings, units, developerMode);
    installMaplibreWorker(maplibregl, maplibreWorkerCode);
    setGlRuntime(maplibregl);
  }

  protected getStyleUrl(style: string): string | undefined {
    const apiKey = this.extensionSettings.apiKey;

    if (!apiKey) return undefined;
    if (!PROTOMAPS_STYLE_IDS.includes(style)) return undefined;
    const language = this.extensionSettings.language || DEFAULT_PROTOMAPS_LANGUAGE;

    return protomapsStyleUrl(style, language, apiKey);
  }

  protected getSupportedStyles(): string[] {
    return PROTOMAPS_STYLE_IDS;
  }

  protected getProviderClassName(): string {
    return 'protomaps';
  }

  protected override getTileCacheProviderName(): string {
    return 'protomaps';
  }
}
