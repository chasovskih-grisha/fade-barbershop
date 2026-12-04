// ЗГЕНЕРОВАНО з tokens.json — НЕ РЕДАГУВАТИ
module.exports.tokens = {
  "$schema": "./tokens.schema.md",
  "meta": {
    "name": "FADE design tokens",
    "sourceOfTruth": "development/platform/docs/design-system.md",
    "comment": "Єдине джерело правди значень UI. Зміни значень — тільки тут і синхронним комітом у design-system.md (governance: зміни токенів = ADR). Генерація: pnpm build у цьому пакеті."
  },
  "color": {
    "surface": {
      "base": {
        "value": "#0E0E10",
        "comment": "Night — база всіх поверхонь"
      },
      "raised": {
        "value": "#151619",
        "comment": "Картки, шіти, дропдауни"
      },
      "sunken": {
        "value": "#0A0A0C",
        "comment": "Вкладені зони, поля вводу"
      }
    },
    "border": {
      "default": {
        "value": "#63666C",
        "comment": "1px-межі; 3.35:1 на surface.base і 3.14:1 на surface.raised — WCAG 2.2 1.4.11 для меж полів/контролів"
      },
      "strong": {
        "value": "#7A7E85",
        "comment": "Акцентна межа (hover/піли); тримає ієрархію сильніша за default"
      },
      "hairline": {
        "value": "#3A3D42",
        "comment": "Декоративні 1px-контури карток/списків (~1.6:1): не межа контрола, тож поза 3:1-гейтом; для полів і фокус-контролів — border.default"
      },
      "input": {
        "value": "#63666C",
        "comment": "Поля вводу — border-default (3.35:1)"
      },
      "card": {
        "value": "#63666C",
        "comment": "Межі карток — border-default (3.35:1)"
      },
      "pill": {
        "value": "#7A7E85",
        "comment": "Межі бейдж/пілів — border-strong"
      },
      "micro": {
        "value": "#63666C",
        "comment": "Мікро-межі всередині карток — border-default (3.35:1)"
      }
    },
    "text": {
      "primary": {
        "value": "#F4F4F6",
        "comment": "Bone — контраст на base 17.6:1 (AAA)"
      },
      "secondary": {
        "value": "#9CA0A8",
        "comment": "Контраст 7.35:1 (AA)"
      },
      "muted": {
        "value": "#898D94",
        "comment": "Контраст 5.7:1 (AA) — підписи, placeholders, muted-стани"
      },
      "dangerText": {
        "value": "#F87171",
        "comment": "text-red-600 — помилки/попередження"
      },
      "dangerHoverText": {
        "value": "#FCA5A5",
        "comment": "hover:text-red-700"
      },
      "textFg": {
        "value": "#F4F4F6",
        "comment": "alias for text.primary"
      },
      "textFgSecondary": {
        "value": "#9CA0A8",
        "comment": "alias for text.secondary"
      },
      "textFgMuted": {
        "value": "#898D94",
        "comment": "alias for text.muted"
      }
    },
    "accent": {
      "solid": {
        "value": "#F4F4F6",
        "comment": "Інверсія: заливка CTA. Ніколи — великі фонові площі"
      },
      "onSolid": {
        "value": "#0E0E10",
        "comment": "Вміст на accent-заливці"
      },
      "blue": {
        "value": "#5C7CFA",
        "comment": "steel blue, 5.6:1 на base. ЛИШЕ: AI-флоу і focus-visible, малі площі. Фінальний тон — контраст-тест T-004"
      },
      "gold": {
        "value": "#C8A96A",
        "comment": "Преміум-акцент для дрібних деталей/виділень. Не для focus-visible (там accent.blue) і не для великих заливок."
      }
    },
    "interactive": {
      "default": {
        "value": "#26282C",
        "comment": "CTA і лінки; hover/active — сходинками сірої шкали, не кольором"
      },
      "hover": {
        "value": "#3A3D42"
      },
      "active": {
        "value": "#4A4E55"
      }
    },
    "semantic": {
      "success": {
        "value": "#4ADE80",
        "comment": "Дозуються до бейджів/пілів, не фони"
      },
      "warning": {
        "value": "#FBBF24"
      },
      "danger": {
        "value": "#F87171"
      },
      "info": {
        "value": "#93C5FD"
      }
    },
    "lightTheme": {
      "paper": {
        "value": "#F4F1EA",
        "comment": "Світла тема: роздруківки, email, документи — не основні поверхні"
      },
      "ink": {
        "value": "#111111"
      },
      "surface": {
        "base": {
          "value": "#f4f1ea",
          "comment": "Аркуш: тло світлої теми"
        },
        "raised": {
          "value": "#ffffff",
          "comment": "Картки, шіти, дропдауни"
        },
        "sunken": {
          "value": "#eae6dd",
          "comment": "Вкладені зони, поля вводу"
        }
      },
      "border": {
        "default": {
          "value": "#d8d3c8"
        },
        "strong": {
          "value": "#b8b2a6"
        }
      },
      "text": {
        "primary": {
          "value": "#111111",
          "comment": "Ink; контраст на base 17.7:1 (AAA)"
        },
        "secondary": {
          "value": "#4a4a4a",
          "comment": "Контраст 7.9:1 (AA)"
        },
        "muted": {
          "value": "#5f5f5f",
          "comment": "Контраст 5.5:1 (AA)"
        },
        "dangerText": {
          "value": "#b42318"
        },
        "dangerHoverText": {
          "value": "#912018"
        }
      },
      "accent": {
        "solid": {
          "value": "#111111",
          "comment": "Інверсія: заливка CTA"
        },
        "onSolid": {
          "value": "#f4f1ea",
          "comment": "Вміст на accent-заливці"
        },
        "blue": {
          "value": "#3b5bdb",
          "comment": "Лише AI-флоу і focus-visible, малі площі"
        },
        "gold": {
          "value": "#9A7740",
          "comment": "Світла тема: теплий преміум-акцент для дрібних деталей."
        }
      },
      "interactive": {
        "default": {
          "value": "#e4dfd4"
        },
        "hover": {
          "value": "#d8d3c8"
        },
        "active": {
          "value": "#ccc6b8"
        }
      },
      "semantic": {
        "success": {
          "value": "#067647"
        },
        "warning": {
          "value": "#b54708"
        },
        "danger": {
          "value": "#b42318"
        },
        "info": {
          "value": "#175cd3"
        }
      }
    }
  },
  "visitStatus": {
    "comment": "Семантична мапа статусів візиту — компонент StatusPill, однаково на всіх поверхнях",
    "booked": {
      "tone": "neutral"
    },
    "confirmed": {
      "tone": "info"
    },
    "in_progress": {
      "tone": "accent"
    },
    "completed": {
      "tone": "success"
    },
    "cancelled": {
      "tone": "muted"
    },
    "no_show": {
      "tone": "danger"
    },
    "waitlist_hold": {
      "tone": "warning"
    }
  },
  "typography": {
    "fontFamily": {
      "display": {
        "value": "Fixel Display",
        "comment": "Заголовки, ціни, hero. Дефолт 2026-09-19, очікує підтвердження засновника"
      },
      "text": {
        "value": "Fixel Text",
        "comment": "UI, форми"
      }
    },
    "fontSize": {
      "caption": {
        "value": 12
      },
      "body": {
        "value": 14,
        "comment": "admin (data-dense)"
      },
      "bodyLg": {
        "value": 16,
        "comment": "клієнтські поверхні"
      },
      "h4": {
        "value": 18
      },
      "h3": {
        "value": 20
      },
      "h2": {
        "value": 24
      },
      "h1": {
        "value": 32
      },
      "display": {
        "value": 40
      },
      "textCaption": {
        "value": 12,
        "comment": "12px — alternative caption/micro text"
      },
      "text-sm": {
        "value": 13,
        "comment": "13px — compact text variant (compat class for existing інтерфейси)"
      },
      "text-xs": {
        "value": 12,
        "comment": "12px — compat micro text (часто разом зі text-sm)"
      },
      "textBodyS": {
        "value": 13,
        "comment": "13px — secondary micro text (text-body-s, text-bodyS — один токен, дві форми класу)"
      },
      "textBodyXs": {
        "value": 12,
        "comment": "12px — very small text (text-body-xs, text-bodyXs — один токен)"
      },
      "textH5": {
        "value": 15,
        "comment": "15px — subheading H5"
      },
      "textH6": {
        "value": 13,
        "comment": "13px — subheading H6"
      }
    },
    "lineHeight": {
      "min": 1.4,
      "max": 1.6,
      "comment": "display — tracking щільніший",
      "tight": {
        "value": 1.2,
        "comment": "leading-tight"
      }
    },
    "numeric": {
      "value": "tabular-nums",
      "comment": "Таблиці, ціни, календар"
    }
  },
  "email": {
    "comment": "Листи (T-4611a): світла тема Paper/Ink (design-system.md §Кольори), похідна від color.lightTheme. Жодного нового бренд-кольору — лише відтінки Ink на Paper. Темна тема сайту в листі не заходить.",
    "bg": {
      "value": "#F4F1EA",
      "comment": "Тло листа = lightTheme.paper"
    },
    "surface": {
      "value": "#FFFFFF",
      "comment": "Картка листа на тлі — декоративна поверхня, не текст (контраст 1.08:1)"
    },
    "text": {
      "primary": {
        "value": "#111111",
        "comment": "Основний текст = lightTheme.ink; 16.7:1 на bg (AAA)"
      },
      "secondary": {
        "value": "#555452",
        "comment": "60/40 суміш ink/paper; 6.7:1 на bg (AA)"
      }
    },
    "border": {
      "value": "#82817e",
      "comment": "50/50 суміш ink/paper; 3.45:1 на bg — проходить поріг 3:1 для меж"
    },
    "accent": {
      "solid": {
        "value": "#111111",
        "comment": "Заливка CTA = ink"
      },
      "onSolid": {
        "value": "#FFFFFF",
        "comment": "Вміст на accent.solid; 18.9:1"
      }
    },
    "radius": {
      "value": 8,
      "comment": "= radius.input; у листах лише прямий px"
    },
    "spacing": {
      "value": 16,
      "comment": "= spacing.scale[3]; базовий внутрішній відступ листа"
    },
    "fontStack": {
      "value": "-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif",
      "comment": "Системний стек: Fixel у листах НЕ використовується (Gmail вирізає webfont, Outlook не підтримує). Фіксований токеном, не рядком у шаблоні."
    },
    "fontSize": {
      "body": {
        "value": 14,
        "comment": "= typography.fontSize.body; мінімум для тексту листа"
      },
      "caption": {
        "value": 12,
        "comment": "= typography.fontSize.caption; мінімум для підписів"
      },
      "title": {
        "value": 20,
        "comment": "Заголовок листа (h1); єдиний розмір заголовка в email"
      },
      "figure": {
        "value": 28,
        "comment": "Велика цифра (сума, бонуси) — figure-примітив"
      }
    }
  },
  "radius": {
    "input": {
      "value": 8,
      "comment": "Поля, тайли часу, чипи, OTP-комірки"
    },
    "card": {
      "value": 12,
      "comment": "Картки вибору, шіти, модальні, слот QR-таблички"
    },
    "pill": {
      "value": 999,
      "comment": "Бейджі, статуси, прогрес-сегменти — капсули будь-якої висоти"
    },
    "micro": {
      "value": 4,
      "comment": "Лише мікроелементи всередині карток (CSS-змінна kit --radius-sm)"
    },
    "radiusMd": {
      "value": 6,
      "comment": "rounded-md-like 6px"
    },
    "radiusLg": {
      "value": 10,
      "comment": "rounded-lg-like 10px"
    },
    "radiusFull": {
      "value": 9999,
      "comment": "rounded-full"
    },
    "radiusT": {
      "value": 0,
      "comment": "0 for rounded-t-lg compound"
    }
  },
  "spacing": {
    "comment": "База 4px",
    "scale": [
      4,
      8,
      12,
      16,
      24,
      32,
      48,
      64
    ]
  },
  "grid": {
    "web": {
      "columns": 12,
      "container": 1200,
      "comment": "Контейнер контенту ~1200px; мобільна ширина — одна колонка",
      "maxApp": {
        "value": 800,
        "comment": "max-w-app"
      },
      "maxHero": {
        "value": 720,
        "comment": "max-w-hero"
      },
      "maxLg": {
        "value": 1024,
        "comment": "max-w-lg"
      },
      "maxMd": {
        "value": 768,
        "comment": "max-w-md"
      },
      "maxSm": {
        "value": 640,
        "comment": "max-w-sm"
      },
      "maxXs": {
        "value": 480,
        "comment": "max-w-xs"
      },
      "maxXl": {
        "value": 1280,
        "comment": "max-w-xl"
      },
      "max2xl": {
        "value": 1440,
        "comment": "max-w-2xl"
      },
      "max3xl": {
        "value": 1680,
        "comment": "max-w-3xl"
      },
      "max4xl": {
        "value": 1920,
        "comment": "max-w-4xl"
      },
      "max5xl": {
        "value": 2200,
        "comment": "max-w-5xl"
      },
      "max7xl": {
        "value": 2880,
        "comment": "max-w-7xl"
      }
    },
    "mobile": {
      "screenPadding": 16,
      "comment": "База 4pt; зони великого пальця — низ екрана"
    }
  },
  "motion": {
    "duration": {
      "min": 150,
      "max": 250,
      "fast": 100,
      "normal": 200,
      "slow": 300,
      "unit": "ms"
    },
    "easing": {
      "value": "standard",
      "comment": "Жодних анімацій на критичному шляху запису; prefers-reduced-motion поважається"
    },
    "elevation": {
      "subtle": {
        "value": "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
        "comment": "Невеликі елементи, ховер на кнопках"
      },
      "card": {
        "value": "0 4px 12px 0 rgba(0, 0, 0, 0.05)",
        "comment": "Картки, модальні вікна"
      },
      "overlay": {
        "value": "0 0 0 1px rgba(0, 0, 0, 0.1)",
        "comment": "Під модальними вікнами, overlay-панелями"
      }
    }
  },
  "icons": {
    "stroke": {
      "min": 1.5,
      "max": 2
    },
    "grid": {
      "value": 24,
      "comment": "Один набір; змішувати заборонено"
    }
  }
};
module.exports.visitStatusTone = {
  "comment": "Семантична мапа статусів візиту — компонент StatusPill, однаково на всіх поверхнях",
  "booked": {
    "tone": "neutral"
  },
  "confirmed": {
    "tone": "info"
  },
  "in_progress": {
    "tone": "accent"
  },
  "completed": {
    "tone": "success"
  },
  "cancelled": {
    "tone": "muted"
  },
  "no_show": {
    "tone": "danger"
  },
  "waitlist_hold": {
    "tone": "warning"
  }
};
