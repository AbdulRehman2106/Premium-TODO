import { useTheme } from 'next-themes';
import { useMemo } from 'react';

export interface ThemeColors {
  accent: string;
  secondary: string;
  glow: string;
  emissiveIntensity: number;
}

const themeColorMap: Record<string, ThemeColors> = {
  sunset:      { accent: '#FF0080', secondary: '#FF6B35', glow: '#FF0080', emissiveIntensity: 0.6 },
  emerald:     { accent: '#00FF41', secondary: '#00CC33', glow: '#00FF41', emissiveIntensity: 0.8 },
  frost:       { accent: '#00D2FF', secondary: '#0088CC', glow: '#00D2FF', emissiveIntensity: 0.5 },
  neon:        { accent: '#00eeff', secondary: '#ff00ff', glow: '#00eeff', emissiveIntensity: 0.7 },
  cyberpunk:   { accent: '#FCEE09', secondary: '#00FF9F', glow: '#FCEE09', emissiveIntensity: 1.0 },
  midnight:    { accent: '#BB86FC', secondary: '#03DAC6', glow: '#BB86FC', emissiveIntensity: 0.6 },
  'multi-color': { accent: '#FF007F', secondary: '#7F00FF', glow: '#FF007F', emissiveIntensity: 0.7 },
  glass:       { accent: '#6366f1', secondary: '#818cf8', glow: '#6366f1', emissiveIntensity: 0.4 },
  default:     { accent: '#FF0080', secondary: '#6366f1', glow: '#FF0080', emissiveIntensity: 0.5 },
};

export function useThreeTheme() {
  const { theme } = useTheme();
  return useMemo(() => themeColorMap[theme || 'default'] || themeColorMap.default, [theme]);
}
