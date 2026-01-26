import type { ConfigProviderProps } from 'antd';
import light from './light';
import dark from './dark';

const themes: Record<string, ConfigProviderProps> = {
  light,
  dark,
};

export type ThemeName = keyof typeof themes;

export default themes;
