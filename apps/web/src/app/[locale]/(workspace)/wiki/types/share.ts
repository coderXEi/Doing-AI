export type ShareScope = 'space_all' | 'public_all';

export type PasswordStatus = 'none' | 'set';

export type SharePanelView = 'main' | 'scope' | 'password';

export interface ShareSettings {
  isPublic: boolean;
  shareScope: ShareScope;
  passwordSet: boolean;
  passwordHint: string | null;
}

export interface UpdateShareSettingsPayload {
  isPublic?: boolean;
  shareScope?: ShareScope;
}

export interface UpdateShareSettingsResult {
  success: boolean;
  settings: ShareSettings;
}
