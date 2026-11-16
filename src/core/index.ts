import { styleIds, type BasemapStyle } from 'places-shared/map';

export const PROTOMAPS_STYLES: ReadonlyArray<BasemapStyle> = [
  { value: 'light', name: 'Light' },
  { value: 'dark', name: 'Dark' },
  { value: 'white', name: 'White' },
  { value: 'black', name: 'Black' },
  { value: 'grayscale', name: 'Grayscale' },
];

export function protomapsStyleUrl(styleId: string, apiKey: string, language = 'en'): string | undefined {
  return styleIds(PROTOMAPS_STYLES).includes(styleId)
    ? `https://api.protomaps.com/styles/v5/${styleId}/${encodeURIComponent(language || 'en')}.json?key=${encodeURIComponent(apiKey)}`
    : undefined;
}
