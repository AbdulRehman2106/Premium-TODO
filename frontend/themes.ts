// Define the available themes with their CSS variables
export type ThemeName = 
  | 'glass'
  | 'minimal' 
  | 'neon'
  | 'dark'
  | 'black'
  | 'light'
  | 'blue'
  | 'green'
  | 'purple'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'pink'
  | 'cyan'
  | 'teal'
  | 'lime'
  | 'indigo'
  | 'gray'
  | 'emerald'
  | 'violet'
  | 'multi-color';

export interface Theme {
  id: ThemeName;
  name: string;
  displayName: string;
  cssVariables: Record<string, string>;
  icon: string;
}

export const THEMES: Theme[] = [
  {
    id: 'light',
    name: 'light',
    displayName: 'Light Mode',
    icon: '☀️',
    cssVariables: {
      '--theme-primary': '217.2 83.2% 53.3%',
      '--theme-primary-foreground': '0 0% 100%',
      '--theme-secondary': '210 40% 96.1%',
      '--theme-secondary-foreground': '215.4 16.3% 46.9%',
      '--theme-background': '0 0% 100%',
      '--theme-foreground': '222.2 47.4% 11.2%',
      '--theme-card': '0 0% 100%',
      '--theme-card-foreground': '222.2 47.4% 11.2%',
      '--theme-border': '214.3 31.8% 91.4%',
      '--theme-radius': '0.5rem',
    }
  },
  {
    id: 'multi-color',
    name: 'multi-color',
    displayName: 'Multi-Color',
    icon: '🎨',
    cssVariables: {
      '--theme-primary': '330 100% 50%',
      '--theme-primary-foreground': '0 0% 100%',
      '--theme-secondary': '191 100% 50%',
      '--theme-secondary-foreground': '0 0% 100%',
      '--theme-background': '0 0% 5%',
      '--theme-foreground': '0 0% 100%',
      '--theme-card': '0 0% 10%',
      '--theme-card-foreground': '0 0% 100%',
      '--theme-border': '165 100% 48%',
      '--theme-radius': '0.5rem',
    }
  },
  {
    id: 'dark',
    name: 'dark',
    displayName: 'Dark Mode',
    icon: '🌙',
    cssVariables: {
      '--theme-primary': '242 78% 67%',
      '--theme-primary-foreground': '220 71% 97%',
      '--theme-secondary': '214 20% 27%',
      '--theme-secondary-foreground': '220 71% 97%',
      '--theme-background': '218 86% 11%',
      '--theme-foreground': '206 33% 94%',
      '--theme-card': '213 32% 17%',
      '--theme-card-foreground': '206 33% 94%',
      '--theme-border': '213 25% 27%',
      '--theme-radius': '0.5rem',
    }
  },
  {
    id: 'black',
    name: 'black',
    displayName: 'Midnight Black',
    icon: '🖤',
    cssVariables: {
      '--theme-primary': '0 0% 100%',
      '--theme-primary-foreground': '0 0% 0%',
      '--theme-secondary': '0 0% 14.9%',
      '--theme-secondary-foreground': '0 0% 98%',
      '--theme-background': '0 0% 0%',
      '--theme-foreground': '0 0% 98%',
      '--theme-card': '0 0% 5%',
      '--theme-card-foreground': '0 0% 98%',
      '--theme-border': '0 0% 14.9%',
      '--theme-radius': '0.5rem',
    }
  },
  {
    id: 'glass',
    name: 'glass',
    displayName: 'Glassmorphism',
    icon: '💎',
    cssVariables: {
      '--theme-primary': '242 78% 67%',
      '--theme-primary-foreground': '220 71% 97%',
      '--theme-secondary': '210 40% 96.1%',
      '--theme-secondary-foreground': '215.4 16.3% 46.9%',
      '--theme-background': '0 0% 100% / 0.15',
      '--theme-foreground': '215.4 16.3% 46.9%',
      '--theme-card': '0 0% 100% / 0.10',
      '--theme-card-foreground': '215.4 16.3% 46.9%',
      '--theme-border': '0 0% 100% / 0.2',
      '--theme-radius': '0.5rem',
      '--glass-backdrop': 'blur(12px) saturate(160%)',
    }
  },
  {
    id: 'minimal',
    name: 'minimal',
    displayName: 'Minimal',
    icon: '⬜',
    cssVariables: {
      '--theme-primary': '0 0% 0%',
      '--theme-primary-foreground': '0 0% 100%',
      '--theme-secondary': '240 5% 95.3%',
      '--theme-secondary-foreground': '215.4 16.3% 46.9%',
      '--theme-background': '0 0% 100%',
      '--theme-foreground': '215.4 16.3% 46.9%',
      '--theme-card': '0 0% 100%',
      '--theme-card-foreground': '215.4 16.3% 46.9%',
      '--theme-border': '214.3 31.8% 91.4%',
      '--theme-radius': '0.375rem',
    }
  },
  {
    id: 'neon',
    name: 'neon',
    displayName: 'Neon Tech',
    icon: '⚡',
    cssVariables: {
      '--theme-primary': '180 100% 49.8%',
      '--theme-primary-foreground': '0 0% 0%',
      '--theme-secondary': '312 100% 50%',
      '--theme-secondary-foreground': '0 0% 100%',
      '--theme-background': '0 0% 0%',
      '--theme-foreground': '0 0% 100%',
      '--theme-card': '0 0% 10.2%',
      '--theme-card-foreground': '0 0% 100%',
      '--theme-border': '312 100% 50%',
      '--theme-radius': '0.5rem',
      '--neon-shadow': '0 0 5px #00eeff, 0 0 10px #00eeff, 0 0 20px #00eeff',
    }
  },
  {
    id: 'blue',
    name: 'blue',
    displayName: 'Ocean Blue',
    icon: '🌊',
    cssVariables: {
      '--theme-primary': '217.2 83.2% 53.3%',
      '--theme-primary-foreground': '0 0% 100%',
      '--theme-secondary': '213.3 96.2% 79.4%',
      '--theme-secondary-foreground': '220 71.4% 39.4%',
      '--theme-background': '216 92.3% 90.6%',
      '--theme-foreground': '214.3 64.5% 32.2%',
      '--theme-card': '210 100% 93.7%',
      '--theme-card-foreground': '214.3 64.5% 32.2%',
      '--theme-border': '213.3 96.2% 79.4%',
      '--theme-radius': '0.5rem',
    }
  },
  {
    id: 'green',
    name: 'green',
    displayName: 'Forest Green',
    icon: '🌲',
    cssVariables: {
      '--theme-primary': '162 85.1% 39.4%',
      '--theme-primary-foreground': '0 0% 100%',
      '--theme-secondary': '162 88.2% 81.4%',
      '--theme-secondary-foreground': '172.1 93.8% 20.2%',
      '--theme-background': '150 87.5% 90.2%',
      '--theme-foreground': '172.1 93.8% 20.2%',
      '--theme-card': '150 100% 95.7%',
      '--theme-card-foreground': '172.1 93.8% 20.2%',
      '--theme-border': '162 88.2% 81.4%',
      '--theme-radius': '0.5rem',
    }
  },
  {
    id: 'purple',
    name: 'purple',
    displayName: 'Purple Dream',
    icon: '🔮',
    cssVariables: {
      '--theme-primary': '252 96.5% 65.1%',
      '--theme-primary-foreground': '0 0% 100%',
      '--theme-secondary': '273.5 100% 90.2%',
      '--theme-secondary-foreground': '272.4 80.7% 45.7%',
      '--theme-background': '270 100% 93.7%',
      '--theme-foreground': '272.4 80.7% 45.7%',
      '--theme-card': '270 100% 97.6%',
      '--theme-card-foreground': '272.4 80.7% 45.7%',
      '--theme-border': '273.5 100% 90.2%',
      '--theme-radius': '0.5rem',
    }
  },
  {
    id: 'red',
    name: 'red',
    displayName: 'Red Passion',
    icon: '🌹',
    cssVariables: {
      '--theme-primary': '0 94.5% 61.2%',
      '--theme-primary-foreground': '0 0% 100%',
      '--theme-secondary': '0 94.1% 81.6%',
      '--theme-secondary-foreground': '0 83.3% 36.1%',
      '--theme-background': '0 88.7% 94.9%',
      '--theme-foreground': '0 83.3% 36.1%',
      '--theme-card': '0 87.5% 96.9%',
      '--theme-card-foreground': '0 83.3% 36.1%',
      '--theme-border': '0 94.1% 81.6%',
      '--theme-radius': '0.5rem',
    }
  },
  {
    id: 'orange',
    name: 'orange',
    displayName: 'Sunset Orange',
    icon: '🌇',
    cssVariables: {
      '--theme-primary': '25 96.7% 52.9%',
      '--theme-primary-foreground': '0 0% 100%',
      '--theme-secondary': '25 100% 72.2%',
      '--theme-secondary-foreground': '17 81.8% 33.7%',
      '--theme-background': '35 100% 91.8%',
      '--theme-foreground': '17 81.8% 33.7%',
      '--theme-card': '35 100% 97.6%',
      '--theme-card-foreground': '17 81.8% 33.7%',
      '--theme-border': '25 100% 72.2%',
      '--theme-radius': '0.5rem',
    }
  },
  {
    id: 'yellow',
    name: 'yellow',
    displayName: 'Sunny Yellow',
    icon: '☀️',
    cssVariables: {
      '--theme-primary': '50 91.4% 47.1%',
      '--theme-primary-foreground': '0 0% 100%',
      '--theme-secondary': '54 97.7% 64.1%',
      '--theme-secondary-foreground': '35 79.2% 32.5%',
      '--theme-background': '60 90% 96.9%',
      '--theme-foreground': '35 79.2% 32.5%',
      '--theme-card': '60 90% 96.9%',
      '--theme-card-foreground': '35 79.2% 32.5%',
      '--theme-border': '54 97.7% 64.1%',
      '--theme-radius': '0.5rem',
    }
  },
  {
    id: 'pink',
    name: 'pink',
    displayName: 'Blush Pink',
    icon: '🌸',
    cssVariables: {
      '--theme-primary': '332 85.7% 60.8%',
      '--theme-primary-foreground': '0 0% 100%',
      '--theme-secondary': '330 92.6% 81.2%',
      '--theme-secondary-foreground': '335 86.4% 35.9%',
      '--theme-background': '330 80% 95.7%',
      '--theme-foreground': '335 86.4% 35.9%',
      '--theme-card': '330 75% 97.3%',
      '--theme-card-foreground': '335 86.4% 35.9%',
      '--theme-border': '330 92.6% 81.2%',
      '--theme-radius': '0.5rem',
    }
  },
  {
    id: 'cyan',
    name: 'cyan',
    displayName: 'Cyan Breeze',
    icon: '🧊',
    cssVariables: {
      '--theme-primary': '186.9 92% 42.9%',
      '--theme-primary-foreground': '0 0% 100%',
      '--theme-secondary': '200.3 98.6% 73.3%',
      '--theme-secondary-foreground': '193.8 87.5% 30.6%',
      '--theme-background': '180 100% 96.1%',
      '--theme-foreground': '193.8 87.5% 30.6%',
      '--theme-card': '210 100% 93.7%',
      '--theme-card-foreground': '193.8 87.5% 30.6%',
      '--theme-border': '200.3 98.6% 73.3%',
      '--theme-radius': '0.5rem',
    }
  },
  {
    id: 'teal',
    name: 'teal',
    displayName: 'Teal Serenity',
    icon: '🍵',
    cssVariables: {
      '--theme-primary': '171.4 77.8% 40%',
      '--theme-primary-foreground': '0 0% 100%',
      '--theme-secondary': '166.2 76.9% 65.5%',
      '--theme-secondary-foreground': '173.3 85.7% 26.1%',
      '--theme-background': '173 100% 96.9%',
      '--theme-foreground': '173.3 85.7% 26.1%',
      '--theme-card': '173 100% 96.9%',
      '--theme-card-foreground': '173.3 85.7% 26.1%',
      '--theme-border': '166.2 76.9% 65.5%',
      '--theme-radius': '0.5rem',
    }
  },
  {
    id: 'lime',
    name: 'lime',
    displayName: 'Lime Zest',
    icon: '🍋',
    cssVariables: {
      '--theme-primary': '76.2 74.8% 44.7%',
      '--theme-primary-foreground': '0 0% 100%',
      '--theme-secondary': '78.2 85.3% 68.2%',
      '--theme-secondary-foreground': '84.6 69.4% 23.7%',
      '--theme-background': '78 85.7% 94.9%',
      '--theme-foreground': '84.6 69.4% 23.7%',
      '--theme-card': '78 85.7% 94.9%',
      '--theme-card-foreground': '84.6 69.4% 23.7%',
      '--theme-border': '78.2 85.3% 68.2%',
      '--theme-radius': '0.5rem',
    }
  },
  {
    id: 'indigo',
    name: 'indigo',
    displayName: 'Indigo Nights',
    icon: '🌌',
    cssVariables: {
      '--theme-primary': '239.7 88.1% 67.5%',
      '--theme-primary-foreground': '0 0% 100%',
      '--theme-secondary': '228.6 93.8% 82.2%',
      '--theme-secondary-foreground': '242.9 58.6% 34.5%',
      '--theme-background': '233.3 100% 96.9%',
      '--theme-foreground': '242.9 58.6% 34.5%',
      '--theme-card': '233.3 100% 96.9%',
      '--theme-card-foreground': '242.9 58.6% 34.5%',
      '--theme-border': '228.6 93.8% 82.2%',
      '--theme-radius': '0.5rem',
    }
  },
  {
    id: 'gray',
    name: 'gray',
    displayName: 'Slate Gray',
    icon: '☁️',
    cssVariables: {
      '--theme-primary': '220 9.4% 45.9%',
      '--theme-primary-foreground': '0 0% 100%',
      '--theme-secondary': '214.3 7.8% 65.1%',
      '--theme-secondary-foreground': '218.2 17.1% 27.3%',
      '--theme-background': '220 71.4% 97.6%',
      '--theme-foreground': '220 33.3% 16.5%',
      '--theme-card': '0 0% 100%',
      '--theme-card-foreground': '220 33.3% 16.5%',
      '--theme-border': '214.3 15.1% 84.5%',
      '--theme-radius': '0.5rem',
    }
  },
  {
    id: 'emerald',
    name: 'emerald',
    displayName: 'Emerald',
    icon: '🌿',
    cssVariables: {
      '--theme-primary': '162 85.1% 39.4%',
      '--theme-primary-foreground': '0 0% 100%',
      '--theme-secondary': '158.8 84.2% 70.4%',
      '--theme-secondary-foreground': '169.6 96.6% 24.5%',
      '--theme-background': '150 100% 95.7%',
      '--theme-foreground': '172.1 93.8% 20.2%',
      '--theme-card': '150 100% 95.7%',
      '--theme-card-foreground': '172.1 93.8% 20.2%',
      '--theme-border': '158.8 84.2% 70.4%',
      '--theme-radius': '0.5rem',
    }
  },
  {
    id: 'violet',
    name: 'violet',
    displayName: 'Violet Mist',
    icon: '🟣',
    cssVariables: {
      '--theme-primary': '252 96.5% 65.1%',
      '--theme-primary-foreground': '0 0% 100%',
      '--theme-secondary': '245.7 98.6% 90.2%',
      '--theme-secondary-foreground': '253.3 82% 57.8%',
      '--theme-background': '246 100% 97.3%',
      '--theme-foreground': '249.2 71.8% 52.9%',
      '--theme-card': '246 100% 97.3%',
      '--theme-card-foreground': '249.2 71.8% 52.9%',
      '--theme-border': '245.7 98.6% 90.2%',
      '--theme-radius': '0.5rem',
    }
  }
];

export const DEFAULT_THEME: ThemeName = 'glass';

export function getThemeByName(name: ThemeName): Theme {
  const theme = THEMES.find(t => t.id === name);
  if (!theme) {
    console.warn(`Theme ${name} not found, using default theme`);
    return THEMES.find(t => t.id === DEFAULT_THEME)!;
  }
  return theme;
}
