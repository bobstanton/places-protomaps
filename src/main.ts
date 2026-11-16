import { App, Plugin } from "obsidian";
import { IPlaceExtensionSettings, IPlacesExtensionHostSettings } from "places-shared/settings";
import { IPlacePluginExtension, IPlacePluginExtensionExports, registerPlaceExtensionLifecycle, settingsOnlyExports, PLACES_EXTENSION_API_VERSION, type ExtensionSettingsGroup } from "places-shared/obsidian/services";
import { Utilities, configureRequestLogging } from "places-shared/utils";
import { apiKeySettingItem, settingsPageStatus, styleDropdownItem } from "places-shared/obsidian/ui";
import { buildImageAlignment } from "places-shared/obsidian/maplibre";
import { ProtomapsMapBlockProcessor, protomapsStyleUrl, PROTOMAPS_STYLES, PROTOMAPS_STYLE_IDS, DEFAULT_PROTOMAPS_LANGUAGE } from "./ProtomapsMapBlockProcessor";
import "maplibre-gl/dist/maplibre-gl.css";
import "places-shared/maplibre-styles.css";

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

    if (!extensionSettings.apiKey) {
      return settingsOnlyExports(this.settingsGroup(extensionSettings));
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
      settingsGroup: this.settingsGroup(extensionSettings)
    };
  }

  private settingsGroup(settings: IPlaceExtensionSettings): ExtensionSettingsGroup {
    return {
      heading: "Protomaps",
      ...settingsPageStatus(() => Boolean(settings.apiKey?.trim())),
      reloadOn: ["apiKey", "defaultStyle"],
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
