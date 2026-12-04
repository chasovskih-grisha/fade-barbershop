// ЗГЕНЕРОВАНО з tokens.json — НЕ РЕДАГУВАТИ
// Tailwind preset: presets: [require('@fade/design-tokens/tailwind-preset.cjs')]
module.exports = { theme: { extend: {
  "text": {
    "dangerText": "#F87171",
    "dangerHoverText": "#FCA5A5",
    "textFg": "#F4F4F6",
    "textFgSecondary": "#9CA0A8",
    "textFgMuted": "#898D94"
  },
  "colors": {
    "surface": {
      "base": "color-mix(in srgb, var(--color-surface-base) calc(<alpha-value> * 100%), transparent)",
      "raised": "color-mix(in srgb, var(--color-surface-raised) calc(<alpha-value> * 100%), transparent)",
      "sunken": "color-mix(in srgb, var(--color-surface-sunken) calc(<alpha-value> * 100%), transparent)"
    },
    "line": {
      "DEFAULT": "color-mix(in srgb, var(--color-border-default) calc(<alpha-value> * 100%), transparent)",
      "strong": "color-mix(in srgb, var(--color-border-strong) calc(<alpha-value> * 100%), transparent)",
      "hairline": "color-mix(in srgb, var(--color-border-hairline) calc(<alpha-value> * 100%), transparent)"
    },
    "fg": {
      "DEFAULT": "color-mix(in srgb, var(--color-text-primary) calc(<alpha-value> * 100%), transparent)",
      "secondary": "color-mix(in srgb, var(--color-text-secondary) calc(<alpha-value> * 100%), transparent)",
      "muted": "color-mix(in srgb, var(--color-text-muted) calc(<alpha-value> * 100%), transparent)"
    },
    "accent": {
      "DEFAULT": "color-mix(in srgb, var(--color-accent-solid) calc(<alpha-value> * 100%), transparent)",
      "fg": "color-mix(in srgb, var(--color-accent-onSolid) calc(<alpha-value> * 100%), transparent)",
      "blue": "color-mix(in srgb, var(--color-accent-blue) calc(<alpha-value> * 100%), transparent)"
    },
    "interactive": {
      "DEFAULT": "color-mix(in srgb, var(--color-interactive-default) calc(<alpha-value> * 100%), transparent)",
      "hover": "color-mix(in srgb, var(--color-interactive-hover) calc(<alpha-value> * 100%), transparent)",
      "active": "color-mix(in srgb, var(--color-interactive-active) calc(<alpha-value> * 100%), transparent)"
    },
    "semantic": {
      "success": "color-mix(in srgb, var(--color-semantic-success) calc(<alpha-value> * 100%), transparent)",
      "warning": "color-mix(in srgb, var(--color-semantic-warning) calc(<alpha-value> * 100%), transparent)",
      "danger": "color-mix(in srgb, var(--color-semantic-danger) calc(<alpha-value> * 100%), transparent)",
      "info": "color-mix(in srgb, var(--color-semantic-info) calc(<alpha-value> * 100%), transparent)"
    },
    "paper": "color-mix(in srgb, var(--color-lightTheme-paper) calc(<alpha-value> * 100%), transparent)",
    "ink": "color-mix(in srgb, var(--color-lightTheme-ink) calc(<alpha-value> * 100%), transparent)",
    "border": "color-mix(in srgb, var(--color-border-default) calc(<alpha-value> * 100%), transparent)",
    "border-strong": "color-mix(in srgb, var(--color-border-strong) calc(<alpha-value> * 100%), transparent)"
  },
  "borderRadius": {
    "input": "8px",
    "card": "12px",
    "pill": "999px",
    "micro": "4px",
    "md": "6px",
    "lg": "10px",
    "full": "9999px",
    "t": "0px"
  },
  "maxWidth": {
    "container": "1200px",
    "app": "800px",
    "hero": "720px",
    "lg": "1024px",
    "md": "768px",
    "sm": "640px",
    "xs": "480px",
    "xl": "1280px",
    "2xl": "1440px",
    "3xl": "1680px",
    "4xl": "1920px",
    "5xl": "2200px",
    "7xl": "2880px"
  },
  "fontFamily": {
    "display": [
      "Fixel Display",
      "system-ui",
      "sans-serif"
    ],
    "text": [
      "Fixel Text",
      "system-ui",
      "sans-serif"
    ]
  },
  "fontSize": {
    "caption": {
      "value": "12px",
      "lineHeight": 1.2
    },
    "text-caption": {
      "value": "12px",
      "lineHeight": 1.2
    },
    "body": {
      "value": "14px",
      "lineHeight": 1.2
    },
    "text-body": {
      "value": "14px",
      "lineHeight": 1.2
    },
    "bodyLg": {
      "value": "16px",
      "lineHeight": 1.2
    },
    "h4": {
      "value": "18px",
      "lineHeight": 1.2
    },
    "text-h4": {
      "value": "18px",
      "lineHeight": 1.2
    },
    "h3": {
      "value": "20px",
      "lineHeight": 1.2
    },
    "text-h3": {
      "value": "20px",
      "lineHeight": 1.2
    },
    "h2": {
      "value": "24px",
      "lineHeight": 1.2
    },
    "text-h2": {
      "value": "24px",
      "lineHeight": 1.2
    },
    "h1": {
      "value": "32px",
      "lineHeight": 1.2
    },
    "text-h1": {
      "value": "32px",
      "lineHeight": 1.2
    },
    "display": {
      "value": "40px",
      "lineHeight": 1.2
    },
    "text-display": {
      "value": "40px",
      "lineHeight": 1.2
    },
    "textCaption": {
      "value": "12px",
      "lineHeight": 1.2
    },
    "text-sm": {
      "value": "13px",
      "lineHeight": 1.2
    },
    "text-xs": {
      "value": "12px",
      "lineHeight": 1.2
    },
    "textBodyS": {
      "value": "13px",
      "lineHeight": 1.2
    },
    "text-body-s": {
      "value": "13px",
      "lineHeight": 1.2
    },
    "textBodyXs": {
      "value": "12px",
      "lineHeight": 1.2
    },
    "text-body-xs": {
      "value": "12px",
      "lineHeight": 1.2
    },
    "textH5": {
      "value": "15px",
      "lineHeight": 1.2
    },
    "textH6": {
      "value": "13px",
      "lineHeight": 1.2
    }
  },
  "lineHeight": {
    "snug": "1.4",
    "normal": "1.6",
    "tight": "1.2"
  },
  "letterSpacing": {
    "tight": 0,
    "wider": "0.05em"
  },
  "transitionDuration": {
    "fast": "100ms",
    "min": "150ms",
    "normal": "200ms",
    "max": "250ms",
    "slow": "300ms"
  },
  "boxShadow": {
    "subtle": "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    "card": "0 4px 12px 0 rgba(0, 0, 0, 0.05)",
    "overlay": "0 0 0 1px rgba(0, 0, 0, 0.1)"
  }
} } };
