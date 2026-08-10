import { App, Plugin } from "obsidian";
import { IPlaceExtensionSettings, IPlacesExtensionHostSettings } from "places-shared/settings";
import { IPlacePluginExtension, IPlacePluginExtensionExports, registerPlaceExtensionLifecycle, settingsOnlyExports, PLACES_EXTENSION_API_VERSION, type ExtensionSettingsGroup } from "places-shared/services";
import { Utilities, configureRequestLogging } from "places-shared/utils";
import { apiKeySettingItem, styleDropdownItem } from "places-shared/ui";
import { buildImageAlignment } from "places-maplibre-base";
import { ProtomapsMapBlockProcessor, protomapsStyleUrl, PROTOMAPS_STYLES, PROTOMAPS_STYLE_IDS, DEFAULT_PROTOMAPS_LANGUAGE } from "./ProtomapsMapBlockProcessor";
import "maplibre-gl/dist/maplibre-gl.css";
import "places-maplibre-base/styles.css";

const DEFAULT_SETTINGS: IPlaceExtensionSettings = {
  defaultStyle: "light",
  language: DEFAULT_PROTOMAPS_LANGUAGE
};

export default class ProtomapsPlugin extends Plugin implements IPlacePluginExtension {

  onload() {
    registerPlaceExtensionLifecycle(this);
  }

  getPlaceExports(app: App, extensionSettings: IPlaceExtensionSettings, mainSettings: IPlacesExtensionHostSettings): IPlacePluginExtensionExports {
    configureRequestLogging(mainSettings.developerMode);
    Utilities.applyDefaults(extensionSettings, DEFAULT_SETTINGS);

    // Every Protomaps request carries the key, so without one the provider has
    // nothing to register beyond its settings.
    if (!extensionSettings.apiKey) {
      return settingsOnlyExports(this.settingsGroup());
    }

    const mapBlockProcessor = new ProtomapsMapBlockProcessor(app, extensionSettings, mainSettings.units, mainSettings.developerMode);
    const getStyleUrl = (style?: string): string => protomapsStyleUrl(
      style || extensionSettings.defaultStyle,
      extensionSettings.language || DEFAULT_PROTOMAPS_LANGUAGE,
      extensionSettings.apiKey,
    );

    return {
      apiVersion: PLACES_EXTENSION_API_VERSION,
      providers: [
        {
          name: "protomaps",
          mapDefaults: { style: extensionSettings.defaultStyle },
          styles: PROTOMAPS_STYLE_IDS,
          features: {
            poiDiscovery: true,
            vector: true,
            tileCache: true
          },
          map: mapBlockProcessor,
          imageAlignment: buildImageAlignment(app, 'Protomaps', getStyleUrl)
        }
      ],
      settingsGroup: this.settingsGroup()
    };
  }

  private settingsGroup(): ExtensionSettingsGroup {
    return {
      heading: "Protomaps",
      items: [
        apiKeySettingItem("Protomaps"),
        {
          name: "Label language",
          desc: "Two-letter language code for map labels",
          control: { type: "text", key: "language", defaultValue: DEFAULT_PROTOMAPS_LANGUAGE },
        },
        styleDropdownItem({
          desc: "Default vector map style for Protomaps",
          styles: PROTOMAPS_STYLES,
          fallbackStyle: "light"
        }),
      ],
    };
  }
}
