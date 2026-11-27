/**
 * Projets UI/UX & graphic design — classés depuis assets/graphisme (+ Behance) — descriptions à relire.
 * Chaque projet : titre, petite description, 1 à n images (chemins dans /public).
 * Une image vide ('') affiche un cadre « artboard » en attendant.
 */
export type UiuxProject = {
  slug: string
  title: string
  description: string
  images: { src: string; label: string; ratio?: number; dark?: boolean }[]
}

export const uiuxProjects: UiuxProject[] = [
  {
    "slug": "identity",
    "title": "My personal brand identity",
    "description": "A monogram built from three marks — a dot, a slash, a brace — halfway between a signature and a line of code.",
    "images": [
      {
        "src": "/img/uiux/identity/01.svg",
        "label": "logo — full",
        "ratio": 3.175
      },
      {
        "src": "/img/uiux/identity/02.svg",
        "label": "monogram",
        "ratio": 1.0
      },
      {
        "src": "/img/uiux/identity/03.svg",
        "label": "wordmark",
        "ratio": 2.075
      }
    ]
  },
  {
    "slug": "kumpani",
    "title": "Kumpani — management app",
    "description": "A mobile app concept to manage small businesses and personal activity.",
    "images": [
      {
        "src": "/img/uiux/kumpani/01.jpg",
        "label": "screen 01",
        "ratio": 0.4603
      },
      {
        "src": "/img/uiux/kumpani/02.jpg",
        "label": "screen 02",
        "ratio": 0.4603
      },
      {
        "src": "/img/uiux/kumpani/03.jpg",
        "label": "screen 03",
        "ratio": 0.4603
      },
      {
        "src": "/img/uiux/kumpani/04.jpg",
        "label": "screen 04",
        "ratio": 0.4603
      },
      {
        "src": "/img/uiux/kumpani/05.jpg",
        "label": "screen 05",
        "ratio": 0.4603
      },
      {
        "src": "/img/uiux/kumpani/06.jpg",
        "label": "screen 06",
        "ratio": 0.4603
      },
      {
        "src": "/img/uiux/kumpani/07.jpg",
        "label": "screen 07",
        "ratio": 0.4603
      },
      {
        "src": "/img/uiux/kumpani/08.jpg",
        "label": "screen 08",
        "ratio": 0.4387
      },
      {
        "src": "/img/uiux/kumpani/09.jpg",
        "label": "screen 09",
        "ratio": 0.2828
      },
      {
        "src": "/img/uiux/kumpani/10.jpg",
        "label": "screen 10",
        "ratio": 0.3238
      }
    ]
  },
  {
    "slug": "daktari",
    "title": "Daktari — thesis platform",
    "description": "My PhD project: a medical e-learning platform with a clinical simulator and its virtual patient.",
    "images": [
      {
        "src": "/img/uiux/daktari/01.jpg",
        "label": "screen 01",
        "ratio": 0.4614
      },
      {
        "src": "/img/uiux/daktari/02.jpg",
        "label": "screen 02",
        "ratio": 0.4614
      },
      {
        "src": "/img/uiux/daktari/03.jpg",
        "label": "screen 03",
        "ratio": 0.4614
      },
      {
        "src": "/img/uiux/daktari/04.jpg",
        "label": "screen 04",
        "ratio": 0.4614
      },
      {
        "src": "/img/uiux/daktari/05.jpg",
        "label": "screen 05",
        "ratio": 0.3022
      },
      {
        "src": "/img/uiux/daktari/06.jpg",
        "label": "screen 06",
        "ratio": 0.2941
      },
      {
        "src": "/img/uiux/daktari/07.jpg",
        "label": "screen 07",
        "ratio": 0.4614
      },
      {
        "src": "/img/uiux/daktari/08.jpg",
        "label": "screen 08",
        "ratio": 0.341
      },
      {
        "src": "/img/uiux/daktari/09.jpg",
        "label": "screen 09",
        "ratio": 0.4614
      },
      {
        "src": "/img/uiux/daktari/10.jpg",
        "label": "screen 10",
        "ratio": 0.4614
      },
      {
        "src": "/img/uiux/daktari/11.jpg",
        "label": "screen 11",
        "ratio": 0.3502
      }
    ]
  },
  {
    "slug": "sm-tech",
    "title": "SM Tech — business management",
    "description": "A web application to run a company: clients, projects, partners, invoices, strategy.",
    "images": [
      {
        "src": "/img/uiux/sm-tech/01.jpg",
        "label": "screen 01",
        "ratio": 1.547
      },
      {
        "src": "/img/uiux/sm-tech/02.jpg",
        "label": "screen 02",
        "ratio": 1.547
      },
      {
        "src": "/img/uiux/sm-tech/03.jpg",
        "label": "screen 03",
        "ratio": 1.547
      },
      {
        "src": "/img/uiux/sm-tech/04.jpg",
        "label": "screen 04",
        "ratio": 1.547
      },
      {
        "src": "/img/uiux/sm-tech/05.jpg",
        "label": "screen 05",
        "ratio": 1.547
      },
      {
        "src": "/img/uiux/sm-tech/06.jpg",
        "label": "screen 06",
        "ratio": 1.547
      },
      {
        "src": "/img/uiux/sm-tech/07.jpg",
        "label": "screen 07",
        "ratio": 1.547
      },
      {
        "src": "/img/uiux/sm-tech/08.jpg",
        "label": "screen 08",
        "ratio": 0.8159
      },
      {
        "src": "/img/uiux/sm-tech/09.jpg",
        "label": "screen 09",
        "ratio": 1.3891
      },
      {
        "src": "/img/uiux/sm-tech/10.jpg",
        "label": "screen 10",
        "ratio": 1.547
      },
      {
        "src": "/img/uiux/sm-tech/11.jpg",
        "label": "screen 11",
        "ratio": 1.547
      },
      {
        "src": "/img/uiux/sm-tech/12.jpg",
        "label": "screen 12",
        "ratio": 1.547
      },
      {
        "src": "/img/uiux/sm-tech/13.jpg",
        "label": "screen 13",
        "ratio": 1.547
      }
    ]
  },
  {
    "slug": "travel-app",
    "title": "Travel app (working title)",
    "description": "A mobile app and its admin panel to book travel tickets and seats, with parcel tracking.",
    "images": [
      {
        "src": "/img/uiux/travel-app/01.jpg",
        "label": "screen 01",
        "ratio": 1.547
      },
      {
        "src": "/img/uiux/travel-app/02.jpg",
        "label": "screen 02",
        "ratio": 1.547
      },
      {
        "src": "/img/uiux/travel-app/03.jpg",
        "label": "screen 03",
        "ratio": 1.547
      },
      {
        "src": "/img/uiux/travel-app/04.jpg",
        "label": "screen 04",
        "ratio": 1.547
      },
      {
        "src": "/img/uiux/travel-app/05.jpg",
        "label": "screen 05",
        "ratio": 1.547
      },
      {
        "src": "/img/uiux/travel-app/06.jpg",
        "label": "screen 06",
        "ratio": 1.547
      },
      {
        "src": "/img/uiux/travel-app/07.jpg",
        "label": "screen 07",
        "ratio": 1.547
      },
      {
        "src": "/img/uiux/travel-app/08.jpg",
        "label": "screen 08",
        "ratio": 1.547
      },
      {
        "src": "/img/uiux/travel-app/09.jpg",
        "label": "screen 09",
        "ratio": 0.3981
      },
      {
        "src": "/img/uiux/travel-app/10.jpg",
        "label": "screen 10",
        "ratio": 0.2777
      },
      {
        "src": "/img/uiux/travel-app/11.jpg",
        "label": "screen 11",
        "ratio": 0.4172
      },
      {
        "src": "/img/uiux/travel-app/12.jpg",
        "label": "screen 12",
        "ratio": 0.322
      },
      {
        "src": "/img/uiux/travel-app/13.jpg",
        "label": "screen 13",
        "ratio": 0.4159
      },
      {
        "src": "/img/uiux/travel-app/14.jpg",
        "label": "screen 14",
        "ratio": 0.4147
      }
    ]
  },
  {
    "slug": "ecommerce-app",
    "title": "shopiAPP — e-commerce app",
    "description": "Mobile e-commerce app design: identity, colour and type, components and screens.",
    "images": [
      {
        "src": "/img/uiux/ecommerce-app/b01.jpg",
        "label": "board 01",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/ecommerce-app/b02.jpg",
        "label": "board 02",
        "ratio": 1.7834
      },
      {
        "src": "/img/uiux/ecommerce-app/b03.jpg",
        "label": "board 03",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/ecommerce-app/b04.jpg",
        "label": "board 04",
        "ratio": 1.7834
      },
      {
        "src": "/img/uiux/ecommerce-app/b05.jpg",
        "label": "board 05",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/ecommerce-app/b06.jpg",
        "label": "board 06",
        "ratio": 0.8102
      },
      {
        "src": "/img/uiux/ecommerce-app/b07.jpg",
        "label": "board 07",
        "ratio": 0.2449
      },
      {
        "src": "/img/uiux/ecommerce-app/b08.jpg",
        "label": "board 08",
        "ratio": 0.7365
      },
      {
        "src": "/img/uiux/ecommerce-app/b09.jpg",
        "label": "board 09",
        "ratio": 0.293
      },
      {
        "src": "/img/uiux/ecommerce-app/b10.jpg",
        "label": "board 10",
        "ratio": 0.7365
      }
    ]
  },
  {
    "slug": "zetalk",
    "title": "ZeTalk — podcast mobile app",
    "description": "A concept podcast app: identity, colour and type system, onboarding, authentication and the player.",
    "images": [
      {
        "src": "/img/uiux/zetalk/icon.svg",
        "label": "icon (SVG)",
        "ratio": 0.8077
      },
      {
        "src": "/img/uiux/zetalk/01.jpg",
        "label": "board 01",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/zetalk/02.webp",
        "label": "board 02",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/zetalk/03.jpg",
        "label": "board 03",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/zetalk/04.webp",
        "label": "board 04",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/zetalk/05.webp",
        "label": "board 05",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/zetalk/06.webp",
        "label": "board 06",
        "ratio": 1.43
      },
      {
        "src": "/img/uiux/zetalk/07.webp",
        "label": "board 07",
        "ratio": 1.43
      },
      {
        "src": "/img/uiux/zetalk/08.webp",
        "label": "board 08",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/zetalk/09.webp",
        "label": "board 09",
        "ratio": 1.1956
      },
      {
        "src": "/img/uiux/zetalk/10.webp",
        "label": "board 10",
        "ratio": 1.4156
      },
      {
        "src": "/img/uiux/zetalk/11.jpg",
        "label": "board 11",
        "ratio": 1.4156
      },
      {
        "src": "/img/uiux/zetalk/12.webp",
        "label": "board 12",
        "ratio": 1.4156
      },
      {
        "src": "/img/uiux/zetalk/13.webp",
        "label": "board 13",
        "ratio": 0.8605
      },
      {
        "src": "/img/uiux/zetalk/14.webp",
        "label": "board 14",
        "ratio": 1.4156
      },
      {
        "src": "/img/uiux/zetalk/15.jpg",
        "label": "board 15",
        "ratio": 1.7766
      }
    ]
  },
  {
    "slug": "hiaudio",
    "title": "hiaudio — podcast branding & app",
    "description": "Identity and app for hiaudio, where students share courses as audio: mascot, colours, typography, screens.",
    "images": [
      {
        "src": "/img/uiux/hiaudio/01.svg",
        "label": "logo 01",
        "ratio": 3.7128
      },
      {
        "src": "/img/uiux/hiaudio/02.svg",
        "label": "logo 02",
        "ratio": 1.1977
      },
      {
        "src": "/img/uiux/hiaudio/03.svg",
        "label": "logo 03",
        "ratio": 1.2209
      },
      {
        "src": "/img/uiux/hiaudio/04.webp",
        "label": "screen 01",
        "ratio": 0.435
      },
      {
        "src": "/img/uiux/hiaudio/05.webp",
        "label": "screen 02",
        "ratio": 0.435
      },
      {
        "src": "/img/uiux/hiaudio/06.webp",
        "label": "screen 03",
        "ratio": 0.435
      },
      {
        "src": "/img/uiux/hiaudio/07.webp",
        "label": "screen 04",
        "ratio": 0.435
      },
      {
        "src": "/img/uiux/hiaudio/08.webp",
        "label": "screen 05",
        "ratio": 0.435
      },
      {
        "src": "/img/uiux/hiaudio/09.webp",
        "label": "board 01",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/hiaudio/10.webp",
        "label": "board 02",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/hiaudio/11.webp",
        "label": "board 03",
        "ratio": 2.5225
      },
      {
        "src": "/img/uiux/hiaudio/12.webp",
        "label": "board 04",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/hiaudio/13.webp",
        "label": "board 05",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/hiaudio/14.webp",
        "label": "board 06",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/hiaudio/15.webp",
        "label": "board 07",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/hiaudio/16.webp",
        "label": "board 08",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/hiaudio/17.webp",
        "label": "board 09",
        "ratio": 0.6632
      },
      {
        "src": "/img/uiux/hiaudio/18.jpg",
        "label": "board 10",
        "ratio": 1.5005
      },
      {
        "src": "/img/uiux/hiaudio/19.webp",
        "label": "board 11",
        "ratio": 1.5385
      },
      {
        "src": "/img/uiux/hiaudio/20.jpg",
        "label": "board 12",
        "ratio": 1.5005
      },
      {
        "src": "/img/uiux/hiaudio/21.jpg",
        "label": "board 13",
        "ratio": 1.5005
      }
    ]
  },
  {
    "slug": "yamneko",
    "title": "Yamneko — visual identity",
    "description": "The complete visual identity of Yamneko: logo, patterns, communication pieces and website.",
    "images": [
      {
        "src": "/img/uiux/yamneko/01.svg",
        "label": "logo",
        "ratio": 2.7808
      },
      {
        "src": "/img/uiux/yamneko/02.jpg",
        "label": "board 01",
        "ratio": 1.8935
      },
      {
        "src": "/img/uiux/yamneko/03.jpg",
        "label": "board 02",
        "ratio": 1.8935
      },
      {
        "src": "/img/uiux/yamneko/04.jpg",
        "label": "board 03",
        "ratio": 1.8935
      },
      {
        "src": "/img/uiux/yamneko/05.jpg",
        "label": "board 04",
        "ratio": 1.8935
      },
      {
        "src": "/img/uiux/yamneko/06.jpg",
        "label": "board 05",
        "ratio": 1.8935
      },
      {
        "src": "/img/uiux/yamneko/07.jpg",
        "label": "board 06",
        "ratio": 1.4998
      },
      {
        "src": "/img/uiux/yamneko/08.jpg",
        "label": "board 07",
        "ratio": 1.5
      },
      {
        "src": "/img/uiux/yamneko/09.jpg",
        "label": "board 08",
        "ratio": 1.6
      },
      {
        "src": "/img/uiux/yamneko/10.jpg",
        "label": "board 09",
        "ratio": 1.6
      },
      {
        "src": "/img/uiux/yamneko/11.jpg",
        "label": "board 10",
        "ratio": 1.6
      },
      {
        "src": "/img/uiux/yamneko/12.jpg",
        "label": "board 11",
        "ratio": 1.6
      },
      {
        "src": "/img/uiux/yamneko/13.jpg",
        "label": "board 12",
        "ratio": 1.6
      },
      {
        "src": "/img/uiux/yamneko/14.jpg",
        "label": "board 13",
        "ratio": 1.6
      },
      {
        "src": "/img/uiux/yamneko/15.jpg",
        "label": "board 14",
        "ratio": 1.6
      },
      {
        "src": "/img/uiux/yamneko/16.jpg",
        "label": "board 15",
        "ratio": 1.6
      },
      {
        "src": "/img/uiux/yamneko/17.jpg",
        "label": "board 16",
        "ratio": 1.6
      },
      {
        "src": "/img/uiux/yamneko/18.jpg",
        "label": "board 17",
        "ratio": 1.6
      }
    ]
  },
  {
    "slug": "yenga",
    "title": "Yenga — redesign concept",
    "description": "A redesign concept for Yenga, the mobile app by Kreezus — a Ouagadougou company that makes mobile transfers between operators (Orange → Moov…) simple.",
    "images": [
      {
        "src": "/img/uiux/yenga/01.jpg",
        "label": "screen 01",
        "ratio": 0.4614
      },
      {
        "src": "/img/uiux/yenga/02.jpg",
        "label": "screen 02",
        "ratio": 0.4614
      },
      {
        "src": "/img/uiux/yenga/03.jpg",
        "label": "screen 03",
        "ratio": 0.4614
      },
      {
        "src": "/img/uiux/yenga/04.jpg",
        "label": "screen 04",
        "ratio": 0.4614
      },
      {
        "src": "/img/uiux/yenga/05.jpg",
        "label": "screen 05",
        "ratio": 0.4614
      },
      {
        "src": "/img/uiux/yenga/06.jpg",
        "label": "screen 06",
        "ratio": 0.4614
      }
    ]
  },
  {
    "slug": "enaga",
    "title": "Enaga Studio — branding",
    "description": "Visual identity guidelines for Enaga Studio: logo and variations, palette, typography and collaterals.",
    "images": [
      {
        "src": "/img/uiux/enaga/01.jpg",
        "label": "board 01",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/02.jpg",
        "label": "board 02",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/03.jpg",
        "label": "board 03",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/04.jpg",
        "label": "board 04",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/05.jpg",
        "label": "board 05",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/06.jpg",
        "label": "board 06",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/07.jpg",
        "label": "board 07",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/08.jpg",
        "label": "board 08",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/09.jpg",
        "label": "board 09",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/10.jpg",
        "label": "board 10",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/11.jpg",
        "label": "board 11",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/12.jpg",
        "label": "board 12",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/13.jpg",
        "label": "board 13",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/14.jpg",
        "label": "board 14",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/15.jpg",
        "label": "board 15",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/16.jpg",
        "label": "board 16",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/17.jpg",
        "label": "board 17",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/18.jpg",
        "label": "board 18",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/19.jpg",
        "label": "board 19",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/20.jpg",
        "label": "board 20",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/21.jpg",
        "label": "board 21",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/22.jpg",
        "label": "board 22",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/23.jpg",
        "label": "board 23",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/24.jpg",
        "label": "board 24",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/25.jpg",
        "label": "board 25",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/26.jpg",
        "label": "board 26",
        "ratio": 1.4141
      },
      {
        "src": "/img/uiux/enaga/27.jpg",
        "label": "board 27",
        "ratio": 1.4141
      }
    ]
  },
  {
    "slug": "easy-eat",
    "title": "Easy-Eat — visual identity",
    "description": "Ongoing identity for a food-ordering brand: logo, colours, typography, packaging and goodies.",
    "images": [
      {
        "src": "/img/uiux/easy-eat/01.jpg",
        "label": "board 01",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/easy-eat/02.jpg",
        "label": "board 02",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/easy-eat/03.jpg",
        "label": "board 03",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/easy-eat/04.webp",
        "label": "board 04",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/easy-eat/05.jpg",
        "label": "board 05",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/easy-eat/06.webp",
        "label": "board 06",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/easy-eat/07.webp",
        "label": "board 07",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/easy-eat/08.webp",
        "label": "board 08",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/easy-eat/09.jpg",
        "label": "board 09",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/easy-eat/10.jpg",
        "label": "board 10",
        "ratio": 1.5005
      },
      {
        "src": "/img/uiux/easy-eat/11.jpg",
        "label": "board 11",
        "ratio": 1.3333
      },
      {
        "src": "/img/uiux/easy-eat/12.jpg",
        "label": "board 12",
        "ratio": 1.3333
      },
      {
        "src": "/img/uiux/easy-eat/13.jpg",
        "label": "board 13",
        "ratio": 1.5217
      },
      {
        "src": "/img/uiux/easy-eat/14.jpg",
        "label": "board 14",
        "ratio": 1.5005
      },
      {
        "src": "/img/uiux/easy-eat/15.webp",
        "label": "board 15",
        "ratio": 1.0
      },
      {
        "src": "/img/uiux/easy-eat/16.jpg",
        "label": "board 16",
        "ratio": 1.5005
      },
      {
        "src": "/img/uiux/easy-eat/17.jpg",
        "label": "board 17",
        "ratio": 1.5005
      }
    ]
  },
  {
    "slug": "soukyn",
    "title": "Souky'N — fashion branding",
    "description": "Identity and campaign visuals for Souky'N, a fashion brand — « Faire la différence ».",
    "images": [
      {
        "src": "/img/uiux/soukyn/01.jpg",
        "label": "visual 01",
        "ratio": 1.7779
      },
      {
        "src": "/img/uiux/soukyn/02.jpg",
        "label": "visual 02",
        "ratio": 1.8165
      },
      {
        "src": "/img/uiux/soukyn/03.jpg",
        "label": "visual 03",
        "ratio": 1.7779
      },
      {
        "src": "/img/uiux/soukyn/04.jpg",
        "label": "visual 04",
        "ratio": 0.7583
      },
      {
        "src": "/img/uiux/soukyn/05.jpg",
        "label": "visual 05",
        "ratio": 1.1866
      },
      {
        "src": "/img/uiux/soukyn/06.jpg",
        "label": "visual 06",
        "ratio": 1.0563
      },
      {
        "src": "/img/uiux/soukyn/07.jpg",
        "label": "visual 07",
        "ratio": 0.6819
      },
      {
        "src": "/img/uiux/soukyn/08.jpg",
        "label": "visual 08",
        "ratio": 0.6819
      },
      {
        "src": "/img/uiux/soukyn/09.jpg",
        "label": "visual 09",
        "ratio": 1.3333
      },
      {
        "src": "/img/uiux/soukyn/10.jpg",
        "label": "visual 10",
        "ratio": 1.5005
      },
      {
        "src": "/img/uiux/soukyn/11.jpg",
        "label": "visual 11",
        "ratio": 1.4998
      },
      {
        "src": "/img/uiux/soukyn/12.jpg",
        "label": "visual 12",
        "ratio": 1.3333
      },
      {
        "src": "/img/uiux/soukyn/13.jpg",
        "label": "visual 13",
        "ratio": 1.3333
      },
      {
        "src": "/img/uiux/soukyn/14.jpg",
        "label": "visual 14",
        "ratio": 1.3333
      },
      {
        "src": "/img/uiux/soukyn/15.jpg",
        "label": "visual 15",
        "ratio": 1.5
      },
      {
        "src": "/img/uiux/soukyn/16.jpg",
        "label": "visual 16",
        "ratio": 1.5
      },
      {
        "src": "/img/uiux/soukyn/17.webp",
        "label": "visual 17",
        "ratio": 0.625
      },
      {
        "src": "/img/uiux/soukyn/18.webp",
        "label": "visual 18",
        "ratio": 2.4444
      },
      {
        "src": "/img/uiux/soukyn/19.webp",
        "label": "visual 19",
        "ratio": 1.0703
      },
      {
        "src": "/img/uiux/soukyn/20.jpg",
        "label": "visual 20",
        "ratio": 0.6819
      },
      {
        "src": "/img/uiux/soukyn/21.jpg",
        "label": "visual 21",
        "ratio": 0.6819
      },
      {
        "src": "/img/uiux/soukyn/22.webp",
        "label": "visual 22",
        "ratio": 1.495
      },
      {
        "src": "/img/uiux/soukyn/23.jpg",
        "label": "visual 23",
        "ratio": 0.6819
      },
      {
        "src": "/img/uiux/soukyn/24.jpg",
        "label": "visual 24",
        "ratio": 1.1866
      },
      {
        "src": "/img/uiux/soukyn/25.jpg",
        "label": "visual 25",
        "ratio": 1.1866
      },
      {
        "src": "/img/uiux/soukyn/26.jpg",
        "label": "visual 26",
        "ratio": 1.0563
      },
      {
        "src": "/img/uiux/soukyn/27.jpg",
        "label": "visual 27",
        "ratio": 0.7583
      },
      {
        "src": "/img/uiux/soukyn/28.jpg",
        "label": "visual 28",
        "ratio": 1.4035
      }
    ]
  },
  {
    "slug": "coats-for-me",
    "title": "Coats for ME",
    "description": "Logo and colour variations for a coat brand.",
    "images": [
      {
        "src": "/img/uiux/coats-for-me/01.webp",
        "label": "logo 01",
        "ratio": 1.0
      },
      {
        "src": "/img/uiux/coats-for-me/02.webp",
        "label": "logo 02",
        "ratio": 1.0
      },
      {
        "src": "/img/uiux/coats-for-me/03.webp",
        "label": "logo 03",
        "ratio": 1.0
      },
      {
        "src": "/img/uiux/coats-for-me/04.webp",
        "label": "logo 04",
        "ratio": 1.0
      },
      {
        "src": "/img/uiux/coats-for-me/05.webp",
        "label": "logo 05",
        "ratio": 1.0
      },
      {
        "src": "/img/uiux/coats-for-me/06.webp",
        "label": "logo 06",
        "ratio": 1.1326
      },
      {
        "src": "/img/uiux/coats-for-me/07.webp",
        "label": "logo 07",
        "ratio": 1.13
      },
      {
        "src": "/img/uiux/coats-for-me/08.webp",
        "label": "logo 08",
        "ratio": 0.88
      },
      {
        "src": "/img/uiux/coats-for-me/09.webp",
        "label": "logo 09",
        "ratio": 1.0
      }
    ]
  },
  {
    "slug": "keneya-sira",
    "title": "Keneya Sira",
    "description": "Logo, mascot and app icons for a digital health project — the heartbeat meets a smile.",
    "images": [
      {
        "src": "/img/uiux/keneya-sira/01.svg",
        "label": "mark 01",
        "ratio": 1.0782
      },
      {
        "src": "/img/uiux/keneya-sira/02.svg",
        "label": "mark 02",
        "ratio": 1.5128
      },
      {
        "src": "/img/uiux/keneya-sira/03.svg",
        "label": "mark 03",
        "ratio": 1.5128
      },
      {
        "src": "/img/uiux/keneya-sira/04.svg",
        "label": "mark 04",
        "ratio": 1.5128
      },
      {
        "src": "/img/uiux/keneya-sira/05.svg",
        "label": "mark 05",
        "ratio": 1.5128
      },
      {
        "src": "/img/uiux/keneya-sira/06.webp",
        "label": "mark 06",
        "ratio": 1.0
      },
      {
        "src": "/img/uiux/keneya-sira/07.webp",
        "label": "mark 07",
        "ratio": 1.0
      },
      {
        "src": "/img/uiux/keneya-sira/08.webp",
        "label": "mark 08",
        "ratio": 1.0
      },
      {
        "src": "/img/uiux/keneya-sira/09.svg",
        "label": "mark 09",
        "ratio": 1.5128
      }
    ]
  },
  {
    "slug": "health-brands",
    "title": "CFRTM-Akili & Ekhalan",
    "description": "Identities for digital-health initiatives: CFRTM-Akili « santé digitale » and Ekhalan.",
    "images": [
      {
        "src": "/img/uiux/health-brands/01.svg",
        "label": "logo 01",
        "ratio": 5.2676
      },
      {
        "src": "/img/uiux/health-brands/02.svg",
        "label": "logo 02",
        "ratio": 1.25
      },
      {
        "src": "/img/uiux/health-brands/03.svg",
        "label": "logo 03",
        "ratio": 1.25
      },
      {
        "src": "/img/uiux/health-brands/04.svg",
        "label": "logo 04",
        "ratio": 5.2709
      },
      {
        "src": "/img/uiux/health-brands/05.svg",
        "label": "logo 05",
        "ratio": 1.12
      },
      {
        "src": "/img/uiux/health-brands/06.svg",
        "label": "logo 06",
        "ratio": 3.05
      }
    ]
  },
  {
    "slug": "bf-tlm",
    "title": "BF-TLM — telemedicine platform",
    "description": "Logo of the BF-TLM telemedicine platform.",
    "images": [
      {
        "src": "/img/uiux/bf-tlm/01.svg",
        "label": "logo 01",
        "ratio": 1.5076
      },
      {
        "src": "/img/uiux/bf-tlm/02.svg",
        "label": "logo 02",
        "ratio": 3.7692
      }
    ]
  },
  {
    "slug": "hisia",
    "title": "hisia studio",
    "description": "Identity for hisia studio: a mark built from a pixel « h » and sparkles, its wordmark, and colour and gradient variations.",
    "images": [
      {
        "src": "/img/uiux/hisia/01.svg",
        "label": "logo",
        "ratio": 2.84
      },
      {
        "src": "/img/uiux/hisia/02.svg",
        "label": "mark",
        "ratio": 0.71
      },
      {
        "src": "/img/uiux/hisia/03.svg",
        "label": "wordmark",
        "ratio": 1.98
      },
      {
        "src": "/img/uiux/hisia/04.svg",
        "label": "mark — offset",
        "ratio": 0.7264
      },
      {
        "src": "/img/uiux/hisia/05.svg",
        "label": "logo — red",
        "ratio": 1.6652
      },
      {
        "src": "/img/uiux/hisia/06.svg",
        "label": "logo — black",
        "ratio": 1.6652
      },
      {
        "src": "/img/uiux/hisia/07.svg",
        "label": "on navy",
        "ratio": 1.6652
      },
      {
        "src": "/img/uiux/hisia/08.svg",
        "label": "on burgundy",
        "ratio": 1.6652
      },
      {
        "src": "/img/uiux/hisia/09.svg",
        "label": "on navy — lilac",
        "ratio": 1.6652
      },
      {
        "src": "/img/uiux/hisia/10.svg",
        "label": "gradient",
        "ratio": 1.8913
      },
      {
        "src": "/img/uiux/hisia/11.svg",
        "label": "gradient — violet",
        "ratio": 1.8913
      },
      {
        "src": "/img/uiux/hisia/12.svg",
        "label": "photo fill",
        "ratio": 1.6652
      }
    ]
  },
  {
    "slug": "old-brand",
    "title": "GAIUS — my former brand",
    "description": "GAIUS — the personal brand I used before .Ꝁ: a stacked, condensed wordmark, a bold yellow / navy / red palette, typography and applications.",
    "images": [
      {
        "src": "/img/uiux/identity/04.svg",
        "label": "GAIUS — wordmark",
        "ratio": 0.8333,
        "dark": true
      },
      {
        "src": "/img/uiux/old-brand/b01.jpg",
        "label": "board 01",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/old-brand/b02.jpg",
        "label": "board 02",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/old-brand/b03.jpg",
        "label": "board 03",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/old-brand/b04.jpg",
        "label": "board 04",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/old-brand/b05.jpg",
        "label": "board 05",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/old-brand/b06.jpg",
        "label": "board 06",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/old-brand/b07.jpg",
        "label": "board 07",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/old-brand/b08.jpg",
        "label": "board 08",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/old-brand/b09.jpg",
        "label": "board 09",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/old-brand/b10.jpg",
        "label": "board 10",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/old-brand/b11.jpg",
        "label": "board 11",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/old-brand/b12.jpg",
        "label": "board 12",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/old-brand/b13.jpg",
        "label": "board 13",
        "ratio": 1.3333
      },
      {
        "src": "/img/uiux/old-brand/b14.jpg",
        "label": "board 14",
        "ratio": 1.5005
      }
    ]
  },
  {
    "slug": "logofolio",
    "title": "Logofolio",
    "description": "Logos designed over the years.",
    "images": [
      {
        "src": "/img/uiux/logofolio/01.svg",
        "label": "La ferme Le Naturel",
        "ratio": 2.134
      },
      {
        "src": "/img/uiux/logofolio/02.svg",
        "label": "spice",
        "ratio": 2.1607
      },
      {
        "src": "/img/uiux/logofolio/03.svg",
        "label": "manta",
        "ratio": 3.6991
      },
      {
        "src": "/img/uiux/logofolio/04.svg",
        "label": "afrikalire",
        "ratio": 2.6388
      },
      {
        "src": "/img/uiux/logofolio/05.svg",
        "label": "bar-chart mark",
        "ratio": 1.2958
      },
      {
        "src": "/img/uiux/logofolio/06.svg",
        "label": "cactus landscape",
        "ratio": 1.9433
      },
      {
        "src": "/img/uiux/logofolio/07.svg",
        "label": "One-Stop Barbershop",
        "ratio": 0.9748
      },
      {
        "src": "/img/uiux/logofolio/08.svg",
        "label": "Jonathan Gaius — wordmark",
        "ratio": 1.1579
      },
      {
        "src": "/img/uiux/logofolio/09.svg",
        "label": "_jbrain",
        "ratio": 5.0088
      },
      {
        "src": "/img/uiux/logofolio/21.svg",
        "label": ".Ꝁ Jonathan Gaius",
        "ratio": 3.175
      },
      {
        "src": "/img/uiux/logofolio/22.svg",
        "label": "hiaudio",
        "ratio": 3.7128
      },
      {
        "src": "/img/uiux/logofolio/23.svg",
        "label": "hiaudio — mascot",
        "ratio": 1.2209
      },
      {
        "src": "/img/uiux/logofolio/24.svg",
        "label": "Yamneko",
        "ratio": 2.7808
      },
      {
        "src": "/img/uiux/logofolio/25.svg",
        "label": "Keneya Sira",
        "ratio": 1.0782
      },
      {
        "src": "/img/uiux/logofolio/26.svg",
        "label": "Keneya Sira — mark",
        "ratio": 1.5128
      },
      {
        "src": "/img/uiux/logofolio/27.svg",
        "label": "CFRTM-Akili",
        "ratio": 5.2709
      },
      {
        "src": "/img/uiux/logofolio/28.svg",
        "label": "Ekhalan",
        "ratio": 3.05
      },
      {
        "src": "/img/uiux/logofolio/29.svg",
        "label": "BF-TLM",
        "ratio": 3.7692
      },
      {
        "src": "/img/uiux/logofolio/30.webp",
        "label": "Souky'N",
        "ratio": 2.445
      },
      {
        "src": "/img/uiux/logofolio/31.webp",
        "label": "Souky'N — badge",
        "ratio": 1.0707
      },
      {
        "src": "/img/uiux/logofolio/32.webp",
        "label": "Coats for ME",
        "ratio": 1.0
      },
      {
        "src": "/img/uiux/logofolio/hisia.svg",
        "label": "hisia studio",
        "ratio": 2.84
      },
      {
        "src": "/img/uiux/logofolio/zetalk.svg",
        "label": "ZeTalk",
        "ratio": 0.8077
      },
      {
        "src": "/img/uiux/logofolio/10.webp",
        "label": "sheet 01",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/logofolio/11.webp",
        "label": "sheet 02",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/logofolio/12.webp",
        "label": "sheet 03",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/logofolio/13.webp",
        "label": "sheet 04",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/logofolio/14.webp",
        "label": "sheet 05",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/logofolio/15.webp",
        "label": "sheet 06",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/logofolio/16.webp",
        "label": "sheet 07",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/logofolio/17.webp",
        "label": "sheet 08",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/logofolio/18.webp",
        "label": "sheet 09",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/logofolio/19.webp",
        "label": "sheet 10",
        "ratio": 1.7766
      },
      {
        "src": "/img/uiux/logofolio/20.webp",
        "label": "sheet 11",
        "ratio": 1.7766
      }
    ]
  }
]
