import { id } from './utils';

interface StylishSettings {
  classPrefix: string,
  styleSheetId: string,
  id: () => string | number
}

const DEFAULT_OPTIONS: StylishSettings = {
  classPrefix: 'stylish',
  styleSheetId: 'stylish-sheet',
  id
};

let currentSettings: StylishSettings = Object.assign({}, DEFAULT_OPTIONS);

/**
* Updates the stylish configuration object, keeping any settings not passed
* @tutorial config
* @param {Object} options
* @memberof stylish
*/
function config(options?: Partial<StylishSettings>) {
  currentSettings = Object.assign({}, currentSettings, options);
}

/**
* Restores the default stylish configuration
* @tutorial config
* @memberof stylish
*/
function resetConfig() {
  currentSettings = Object.assign({}, DEFAULT_OPTIONS);
}

const settings = () : StylishSettings => currentSettings;

export type { StylishSettings };

export {
  settings,
  config,
  resetConfig
};
