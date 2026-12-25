import { pmtilesVaultUrl } from 'places-shared/overlay';
import { App } from "obsidian";
import { type UnitsSystem } from "places-shared/units";
import { IPlaceExtensionSettings } from "places-shared/settings";
import { localProtomapsStyle } from './LocalProtomapsStyle';
import { MapLibreProviderBase, registerPmtilesArchive, setGlRuntime, installMaplibreWorker } from "places-shared/obsidian/maplibre";
import * as maplibregl from "maplibre-gl";
import maplibreWorkerCode from "maplibre-worker-bundle";

import { PROTOMAPS_STYLES, protomapsStyleUrl } from './ProtomapsStyles';
import { styleIds } from 'places-shared/map';
export { PROTOMAPS_STYLES };

export const PROTOMAPS_STYLE_IDS = styleIds(PROTOMAPS_STYLES);

export const DEFAULT_PROTOMAPS_LANGUAGE = 'en';

export class ProtomapsMapBlockProcessor extends MapLibreProviderBase {
  constructor(app: App, extensionSettings: IPlaceExtensionSettings, units: UnitsSystem, developerMode = false) {
    super(app, extensionSettings, units, developerMode);
    installMaplibreWorker(maplibregl, maplibreWorkerCode);
    setGlRuntime(maplibregl);
  }

  getStyleUrl(style: string): string | maplibregl.StyleSpecification | undefined {
    if (!PROTOMAPS_STYLE_IDS.includes(style)) return undefined;
    const { archive, language, apiKey } = this.extensionSettings;
    const lang = language || DEFAULT_PROTOMAPS_LANGUAGE;

    return archive?.trim() ? localProtomapsStyle(archive.trim(), style, lang) : protomapsStyleUrl(style, apiKey, lang);
  }

  override constructMap(options: maplibregl.MapOptions): maplibregl.Map {
    const path = this.extensionSettings.archive?.trim();

    if (!path) return super.constructMap(options);
    const release = registerPmtilesArchive(this.app, pmtilesVaultUrl(path), (name, handler) => this.addMapLibreProtocol(name, handler));

    try {
      const map = super.constructMap(options);

      map.once('remove', release);
      return map;
    } catch (error) {
      release();
      throw error;
    }
  }

  protected override getSupportedStyles(): string[] {
    return PROTOMAPS_STYLE_IDS;
  }

  protected getProviderClassName(): string {
    return 'protomaps';
  }

  protected override getTileCacheProviderName(): string {
    return 'protomaps';
  }
}
