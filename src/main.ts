import { overlayPresets } from "./TilesetPresets";
import { App, Plugin } from "obsidian";
import { IPlaceExtensionSettings, IPlacesExtensionHostSettings } from "places-shared/settings";
import { IPlacePluginExtension, IPlacePluginExtensionExports, registerPlaceExtensionLifecycle, settingsOnlyExports, PLACES_EXTENSION_API_VERSION, type ExtensionSettingsGroup } from "places-shared/obsidian/services";
import { configureRequestLogging } from "places-shared/utils";
import { apiKeySettingItem, settingsPageStatus, styleDropdownItem } from "places-shared/obsidian/ui";
import { buildImageAlignment } from "places-shared/obsidian/maplibre";
import { PROVIDER_ICON } from "./provider-icon";
import { ProtomapsMapBlockProcessor, PROTOMAPS_STYLES, PROTOMAPS_STYLE_IDS, DEFAULT_PROTOMAPS_LANGUAGE } from "./ProtomapsMapBlockProcessor";
import "maplibre-gl/dist/maplibre-gl.css";

const DEFAULT_SETTINGS: IPlaceExtensionSettings = {
  defaultStyle: "light",
  language: DEFAULT_PROTOMAPS_LANGUAGE
};

export default class ProtomapsPlugin extends Plugin implements IPlacePluginExtension {
  readonly settingsDefaults = DEFAULT_SETTINGS;
  override onload() {
    registerPlaceExtensionLifecycle(this, PROVIDER_ICON);
  }

  getPlaceExports(app: App, extensionSettings: IPlaceExtensionSettings, mainSettings: IPlacesExtensionHostSettings): IPlacePluginExtensionExports {
    configureRequestLogging(mainSettings.developerMode);

    if (!extensionSettings.apiKey && !extensionSettings.archive?.trim()) {
      return settingsOnlyExports(this.settingsGroup(extensionSettings));
    }

    const mapBlockProcessor = new ProtomapsMapBlockProcessor(app, extensionSettings, mainSettings.units, mainSettings.developerMode);
    const getStyleUrl = (style?: string) => mapBlockProcessor.getStyleUrl(style || extensionSettings.defaultStyle)
      ?? mapBlockProcessor.getStyleUrl('light')!;

    return {
      apiVersion: PLACES_EXTENSION_API_VERSION,
      overlayPresets: overlayPresets(extensionSettings),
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
          imageAlignment: buildImageAlignment(app, 'Protomaps', getStyleUrl, options => mapBlockProcessor.constructMap(options))
        }
      ],
      settingsGroup: this.settingsGroup(extensionSettings)
    };
  }

  private settingsGroup(settings: IPlaceExtensionSettings): ExtensionSettingsGroup {
    return {
      heading: "Protomaps",
      ...settingsPageStatus(() => Boolean(settings.apiKey?.trim() || settings.archive?.trim())),
      reloadOn: ["apiKey", "archive", "defaultStyle", "language"],
      items: [
        apiKeySettingItem("Protomaps", "Required for hosted maps."),
        {
          name: "Local basemap",
          desc: "Vault path to a local .pmtiles basemap using the v5 schema.",
          control: { type: "text", key: "archive", defaultValue: "",
            validate: value => !value.trim() || /\.pmtiles$/i.test(value.trim()) ? undefined : "Enter a .pmtiles file path.",
          },
        },
        {
          name: "Label language",
          desc: "Language code for map labels.",
          control: { type: "text", key: "language", defaultValue: DEFAULT_PROTOMAPS_LANGUAGE,
            validate: value => !value.trim() || /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(value.trim()) ? undefined : "Enter a language code.",
          },
        },
        styleDropdownItem({
          styles: PROTOMAPS_STYLES,
          fallbackStyle: "light"
        }),
      ],
    };
  }
}
