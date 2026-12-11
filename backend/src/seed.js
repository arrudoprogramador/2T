import { db, DEFAULT_SETTINGS, upsertSettings } from "./db.js";

const INITIAL_PRODUCTS = [
  {
    "slug": "blusa-ludmila",
    "name": "Blusa Ludmila",
    "category": "Croppeds e Blusas",
    "priceCents": 6000,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Off",
      "Preto"
    ],
    "images": [
      "/assets/blusa-ludmila.jpg"
    ],
    "stock": 15,
    "badge": "Destaque",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": true
  },
  {
    "slug": "cropped-zaya",
    "name": "Cropped Zaya",
    "category": "Croppeds e Blusas",
    "priceCents": 5499,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Rosa bebê",
      "Vinho",
      "Off",
      "Preto"
    ],
    "images": [
      "/assets/products/colors/cropped-zaya-rosa-bebe-frente.webp",
      "/assets/products/colors/cropped-zaya-rosa-bebe-verso.webp",
      "/assets/products/colors/cropped-zaya-off-frente.webp",
      "/assets/products/colors/cropped-zaya-off-verso.jpg",
      "/assets/products/colors/cropped-zaya-vinho-frente.webp"
    ],
    "stock": 15,
    "badge": "Destaque",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": true
  },
  {
    "slug": "cropped-liz",
    "name": "Cropped Liz",
    "category": "Croppeds e Blusas",
    "priceCents": 5600,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Amarelo bebê",
      "Marrom escuro",
      "Vinho",
      "Rosa bebê",
      "Preto"
    ],
    "images": [],
    "stock": 15,
    "badge": "Destaque",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": true
  },
  {
    "slug": "blusa-serena",
    "name": "Blusa Serena",
    "category": "Croppeds e Blusas",
    "priceCents": 6000,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Rosa bebê",
      "Off",
      "Preto"
    ],
    "images": [
      "/assets/products/colors/blusa-serena-off-frente.webp",
      "/assets/products/colors/blusa-serena-off-verso.webp",
      "/assets/products/colors/blusa-serena-rosa-bebe-frente.webp",
      "/assets/products/colors/blusa-serena-rosa-bebe-verso.jpg"
    ],
    "stock": 15,
    "badge": "Destaque",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": true
  },
  {
    "slug": "blusa-halley",
    "name": "Blusa Halley",
    "category": "Croppeds e Blusas",
    "priceCents": 6500,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Rosa bebê",
      "Preto",
      "Cinza",
      "Marrom escuro"
    ],
    "images": [],
    "stock": 15,
    "badge": "Destaque",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": true
  },
  {
    "slug": "blusa-kya",
    "name": "Blusa Kya",
    "category": "Croppeds e Blusas",
    "priceCents": 5499,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Vinho",
      "Preto",
      "Off"
    ],
    "images": [
      "/assets/blusa-kya.webp",
      "/assets/products/colors/blusa-kya-off-frente.webp",
      "/assets/products/colors/blusa-kya-off-verso.webp",
      "/assets/products/colors/blusa-kya-vinho-frente.webp",
      "/assets/products/colors/blusa-kya-vinho-verso.webp"
    ],
    "stock": 15,
    "badge": "Destaque",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": true
  },
  {
    "slug": "blusa-maddy",
    "name": "Blusa Maddy",
    "category": "Croppeds e Blusas",
    "priceCents": 6599,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Off",
      "Preto"
    ],
    "images": [
      "/assets/blusa-maddy.webp",
      "/assets/products/colors/blusa-maddy-off-frente.webp",
      "/assets/products/colors/blusa-maddy-off-verso.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": true
  },
  {
    "slug": "blusa-mely",
    "name": "Blusa Mely",
    "category": "Croppeds e Blusas",
    "priceCents": 6599,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Rosa bebê",
      "Cinza",
      "Vinho",
      "Amarelo bebê"
    ],
    "images": [
      "/assets/blusa-mely.webp",
      "/assets/products/colors/blusa-mely-amarelo-bebe-frente.webp",
      "/assets/products/colors/blusa-mely-amarelo-bebe-verso.webp",
      "/assets/products/colors/blusa-mely-rosa-bebe-frente.webp",
      "/assets/products/colors/blusa-mely-rosa-bebe-verso.webp",
      "/assets/products/colors/blusa-mely-vinho-frente.webp",
      "/assets/products/colors/blusa-mely-vinho-verso.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": true
  },
  {
    "slug": "blusa-bel",
    "name": "Blusa Bel",
    "category": "Croppeds e Blusas",
    "priceCents": 5500,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Off",
      "Preto"
    ],
    "images": [
      "/assets/blusa-bel.webp",
      "/assets/products/colors/blusa-bel-off-frente.webp",
      "/assets/products/colors/blusa-bel-off-verso.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": true
  },
  {
    "slug": "cropped-maddy",
    "name": "Cropped Maddy",
    "category": "Croppeds e Blusas",
    "priceCents": 6899,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Cinza",
      "Preto",
      "Off"
    ],
    "images": [],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": true
  },
  {
    "slug": "cropped-thaly",
    "name": "Cropped Thaly",
    "category": "Croppeds e Blusas",
    "priceCents": 6500,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Marrom",
      "Off",
      "Preto"
    ],
    "images": [
      "/assets/cropped-thaly.webp",
      "/assets/products/colors/cropped-thaly-off-frente.webp",
      "/assets/products/colors/cropped-thaly-off-verso.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": true
  },
  {
    "slug": "top-cropped-alix",
    "name": "Top cropped Alix",
    "category": "Croppeds e Blusas",
    "priceCents": 5499,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Preto",
      "Off",
      "Marrom",
      "Rosa",
      "Vinho"
    ],
    "images": [
      "/assets/top-cropped-alix.webp",
      "/assets/products/colors/top-cropped-alix-marrom-frente.webp",
      "/assets/products/colors/top-cropped-alix-marrom-verso.webp",
      "/assets/products/colors/top-cropped-alix-off-frente.webp",
      "/assets/products/colors/top-cropped-alix-off-verso.webp",
      "/assets/products/colors/top-cropped-alix-rosa-frente.webp",
      "/assets/products/colors/top-cropped-alix-rosa-verso.jpg",
      "/assets/products/colors/top-cropped-alix-vinho-frente.webp",
      "/assets/products/colors/top-cropped-alix-vinho-verso.jpg"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": true
  },
  {
    "slug": "regata-maysa",
    "name": "Regata Maysa",
    "category": "Croppeds e Blusas",
    "priceCents": 6000,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Marrom",
      "Vinho",
      "Rosa bebê"
    ],
    "images": [
      "/assets/regata-maysa.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "regata-mariana",
    "name": "Regata Mariana",
    "category": "Croppeds e Blusas",
    "priceCents": 5599,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Marrom",
      "Vinho",
      "Rosa bebê",
      "Preto",
      "Off"
    ],
    "images": [],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "cropped-julie",
    "name": "Cropped Julie",
    "category": "Croppeds e Blusas",
    "priceCents": 5699,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Rosa bebê",
      "Preto"
    ],
    "images": [
      "/assets/cropped-julie.webp",
      "/assets/products/colors/cropped-julie-rosa-bebe-frente.webp",
      "/assets/products/colors/cropped-julie-rosa-bebe-verso.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "cropped-chis",
    "name": "Cropped Chis",
    "category": "Croppeds e Blusas",
    "priceCents": 5899,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Vinho",
      "Amarelo bebê",
      "Preto"
    ],
    "images": [
      "/assets/cropped-chis.webp",
      "/assets/products/colors/cropped-chis-amarelo-bebe-frente.webp",
      "/assets/products/colors/cropped-chis-amarelo-bebe-verso.jpg",
      "/assets/products/colors/cropped-chis-vinho-frente.webp",
      "/assets/products/colors/cropped-chis-vinho-verso.jpg"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "cropped-nathana",
    "name": "Cropped Nathana",
    "category": "Croppeds e Blusas",
    "priceCents": 5999,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Rosa bebê",
      "Vermelho",
      "Marrom",
      "Preto",
      "Amarelo bebê"
    ],
    "images": [],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "cropped-vivian",
    "name": "Cropped Vivian",
    "category": "Croppeds e Blusas",
    "priceCents": 5999,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [],
    "images": [],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "blusa-loren",
    "name": "Blusa Loren",
    "category": "Croppeds e Blusas",
    "priceCents": 6500,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Amarelo",
      "Marrom",
      "Vinho",
      "Rosa",
      "Preto",
      "Off",
      "Cinza"
    ],
    "images": [
      "/assets/blusa-loren.webp",
      "/assets/products/colors/blusa-loren-amarelo-frente.webp",
      "/assets/products/colors/blusa-loren-amarelo-verso.jpg",
      "/assets/products/colors/blusa-loren-cinza-frente.webp",
      "/assets/products/colors/blusa-loren-cinza-verso.jpg",
      "/assets/products/colors/blusa-loren-marrom-frente.webp",
      "/assets/products/colors/blusa-loren-marrom-verso.jpg",
      "/assets/products/colors/blusa-loren-rosa-frente.webp",
      "/assets/products/colors/blusa-loren-rosa-verso.jpg",
      "/assets/products/colors/blusa-loren-vinho-frente.webp",
      "/assets/products/colors/blusa-loren-vinho-verso.webp"
    ],
    "stock": 15,
    "badge": "7 cores",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "top-stacy-duplo-transpassado",
    "name": "Top Stacy duplo transpassado",
    "category": "Croppeds e Blusas",
    "priceCents": 6000,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Preto",
      "Vinho",
      "Off",
      "Amarelo"
    ],
    "images": [
      "/assets/top-stacy-duplo-transpassado.webp",
      "/assets/products/colors/top-stacy-duplo-transpassado-off-frente.webp",
      "/assets/products/colors/top-stacy-duplo-transpassado-off-verso.jpg",
      "/assets/products/colors/top-stacy-duplo-transpassado-vinho-frente.webp",
      "/assets/products/colors/top-stacy-duplo-transpassado-vinho-verso.jpg"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "cropped-nadia",
    "name": "Cropped Nadia",
    "category": "Croppeds e Blusas",
    "priceCents": 6499,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Off",
      "Vinho",
      "Preto"
    ],
    "images": [
      "/assets/cropped-nadia.webp",
      "/assets/products/colors/cropped-nadia-off-frente.webp",
      "/assets/products/colors/cropped-nadia-vinho-frente.webp",
      "/assets/products/colors/cropped-nadia-vinho-verso.jpg"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "cropped-stefany",
    "name": "Cropped Stefany",
    "category": "Croppeds e Blusas",
    "priceCents": 6000,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Preto",
      "Off",
      "Marrom",
      "Rosa bebê",
      "Vinho",
      "Cinza"
    ],
    "images": [
      "/assets/cropped-stefany.webp",
      "/assets/products/colors/cropped-stefany-off-frente.webp"
    ],
    "stock": 15,
    "badge": "6 cores",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "cropped-scarlet",
    "name": "Cropped Scarlet",
    "category": "Croppeds e Blusas",
    "priceCents": 6699,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Cinza",
      "Off",
      "Preto",
      "Vinho"
    ],
    "images": [
      "/assets/cropped-scarlet.webp",
      "/assets/products/colors/cropped-scarlet-cinza-frente.webp",
      "/assets/products/colors/cropped-scarlet-cinza-verso.webp",
      "/assets/products/colors/cropped-scarlet-off-frente.webp",
      "/assets/products/colors/cropped-scarlet-off-verso.webp",
      "/assets/products/colors/cropped-scarlet-vinho-frente.webp",
      "/assets/products/colors/cropped-scarlet-vinho-verso.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "top-cecilia-onca",
    "name": "Top Cecília onça",
    "category": "Croppeds e Blusas",
    "priceCents": 4500,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [],
    "images": [
      "/assets/top-cecilia-onca.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Estampa: onça",
    "featured": false
  },
  {
    "slug": "body-luciana-multiformas",
    "name": "Body Luciana multi formas",
    "category": "Bodies",
    "priceCents": 6400,
    "sizes": [
      "Único"
    ],
    "colors": [
      "Marrom",
      "Vermelho",
      "Rosa",
      "Off",
      "Amarelo",
      "Verde",
      "Lilás",
      "Vinho",
      "Preto",
      "Cinza"
    ],
    "images": [
      "/assets/body-luciana-multiformas.webp",
      "/assets/products/colors/body-luciana-multiformas-amarelo-frente.webp",
      "/assets/products/colors/body-luciana-multiformas-amarelo-verso.webp",
      "/assets/products/colors/body-luciana-multiformas-cinza-frente.webp",
      "/assets/products/colors/body-luciana-multiformas-cinza-verso.webp",
      "/assets/products/colors/body-luciana-multiformas-marrom-frente.webp",
      "/assets/products/colors/body-luciana-multiformas-marrom-verso.jpg",
      "/assets/products/colors/body-luciana-multiformas-off-frente.webp",
      "/assets/products/colors/body-luciana-multiformas-off-verso.jpg",
      "/assets/products/colors/body-luciana-multiformas-rosa-frente.webp",
      "/assets/products/colors/body-luciana-multiformas-rosa-verso.webp",
      "/assets/products/colors/body-luciana-multiformas-verde-frente.jpg",
      "/assets/products/colors/body-luciana-multiformas-verde-verso.jpg",
      "/assets/products/colors/body-luciana-multiformas-vermelho-frente.webp",
      "/assets/products/colors/body-luciana-multiformas-vinho-frente.webp",
      "/assets/products/colors/body-luciana-multiformas-vinho-verso.jpg"
    ],
    "stock": 15,
    "badge": "10 cores",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "body-patricia-tule",
    "name": "Body Patrícia Tule",
    "category": "Bodies",
    "priceCents": 6000,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Preto"
    ],
    "images": [
      "/assets/body-patricia-tule.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "body-lavinia",
    "name": "Body Lavínia",
    "category": "Bodies",
    "priceCents": 5400,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Preto"
    ],
    "images": [
      "/assets/body-lavinia.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "body-nataly",
    "name": "Body Nataly",
    "category": "Bodies",
    "priceCents": 6000,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Marrom escuro",
      "Vinho",
      "Amarelo",
      "Off",
      "Preto"
    ],
    "images": [
      "/assets/body-nataly.webp",
      "/assets/products/colors/body-nataly-amarelo-frente.webp",
      "/assets/products/colors/body-nataly-amarelo-verso.webp",
      "/assets/products/colors/body-nataly-marrom-escuro-frente.webp",
      "/assets/products/colors/body-nataly-marrom-escuro-verso.jpg",
      "/assets/products/colors/body-nataly-off-frente.webp",
      "/assets/products/colors/body-nataly-off-verso.webp",
      "/assets/products/colors/body-nataly-vinho-frente.webp",
      "/assets/products/colors/body-nataly-vinho-verso.jpg"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "body-ashley",
    "name": "Body Ashley",
    "category": "Bodies",
    "priceCents": 6699,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Off",
      "Preto"
    ],
    "images": [
      "/assets/body-ashley.webp",
      "/assets/products/colors/body-ashley-off-frente.webp",
      "/assets/products/colors/body-ashley-off-verso.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "body-dallas",
    "name": "Body Dallas",
    "category": "Bodies",
    "priceCents": 6000,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Preto"
    ],
    "images": [
      "/assets/body-dallas.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "body-jilly",
    "name": "Body Jilly",
    "category": "Bodies",
    "priceCents": 5699,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Marrom"
    ],
    "images": [
      "/assets/body-jilly.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "body-paula",
    "name": "Body Paula",
    "category": "Bodies",
    "priceCents": 6000,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Preto"
    ],
    "images": [
      "/assets/body-paula.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "body-kiki",
    "name": "Body Kiki",
    "category": "Bodies",
    "priceCents": 6000,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Rosa bebê",
      "Preto"
    ],
    "images": [
      "/assets/body-kiki.webp",
      "/assets/products/colors/body-kiki-rosa-bebe-frente.webp",
      "/assets/products/colors/body-kiki-rosa-bebe-verso.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "body-lally-tule",
    "name": "Body Lally Tule",
    "category": "Bodies",
    "priceCents": 6000,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Preto"
    ],
    "images": [
      "/assets/body-lally-tule.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "body-kira",
    "name": "Body Kira",
    "category": "Bodies",
    "priceCents": 5400,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Preto",
      "Vinho"
    ],
    "images": [
      "/assets/body-kira.jpg",
      "/assets/products/colors/body-kira-vinho-frente.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "body-kika",
    "name": "Body Kika",
    "category": "Bodies",
    "priceCents": 5400,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Preto",
      "Off"
    ],
    "images": [
      "/assets/body-kika.webp",
      "/assets/products/colors/body-kika-off-frente.webp",
      "/assets/products/colors/body-kika-off-verso.jpg"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "body-linda-manga-longa",
    "name": "Body Linda manga longa",
    "category": "Bodies",
    "priceCents": 6000,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Preto",
      "Off"
    ],
    "images": [
      "/assets/body-linda-manga-longa.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "body-milao",
    "name": "Body Milão",
    "category": "Bodies",
    "priceCents": 6000,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Preto",
      "Vinho",
      "Off"
    ],
    "images": [
      "/assets/body-milao.webp",
      "/assets/products/colors/body-milao-off-frente.webp",
      "/assets/products/colors/body-milao-off-verso.webp",
      "/assets/products/colors/body-milao-vinho-frente.webp",
      "/assets/products/colors/body-milao-vinho-verso.jpg"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "vestido-maite",
    "name": "Vestido Maitê",
    "category": "Vestidos",
    "priceCents": 8400,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Vinho",
      "Off",
      "Rosa bebê",
      "Preto"
    ],
    "images": [
      "/assets/vestido-maite.jpg",
      "/assets/products/colors/vestido-maite-off-frente.webp",
      "/assets/products/colors/vestido-maite-off-verso.jpg",
      "/assets/products/colors/vestido-maite-rosa-bebe-frente.webp",
      "/assets/products/colors/vestido-maite-rosa-bebe-verso.jpg",
      "/assets/products/colors/vestido-maite-vinho-frente.webp",
      "/assets/products/colors/vestido-maite-vinho-verso.jpg"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "vestido-longo-naomi",
    "name": "Vestido longo Naomi",
    "category": "Vestidos",
    "priceCents": 8500,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Vermelho",
      "Preto"
    ],
    "images": [
      "/assets/vestido-longo-naomi.webp",
      "/assets/products/colors/vestido-longo-naomi-vermelho-frente.webp",
      "/assets/products/colors/vestido-longo-naomi-vermelho-verso.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "vestido-longo-carmeron",
    "name": "Vestido longo Carmeron",
    "category": "Vestidos",
    "priceCents": 8500,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Branco",
      "Vermelho"
    ],
    "images": [
      "/assets/vestido-longo-carmeron.webp",
      "/assets/products/colors/vestido-longo-carmeron-branco-frente.png",
      "/assets/products/colors/vestido-longo-carmeron-branco-verso.png"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "vestido-midi",
    "name": "Vestido midi",
    "category": "Vestidos",
    "priceCents": 6000,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Vermelho",
      "Branco"
    ],
    "images": [
      "/assets/vestido-midi.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Nome do modelo a confirmar; veio marcado com (?) no anexo.",
    "featured": false
  },
  {
    "slug": "vestido-longo-nivea",
    "name": "Vestido longo Nivea",
    "category": "Vestidos",
    "priceCents": 9000,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Vinho",
      "Preto"
    ],
    "images": [
      "/assets/vestido-longo-nivea.webp",
      "/assets/products/colors/vestido-longo-nivea-vinho-frente.webp",
      "/assets/products/colors/vestido-longo-nivea-vinho-verso.jpg"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "vestido-eliza",
    "name": "Vestido Eliza",
    "category": "Vestidos",
    "priceCents": 9000,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Vinho",
      "Preto",
      "Marrom"
    ],
    "images": [
      "/assets/vestido-eliza.webp",
      "/assets/products/colors/vestido-eliza-preto-verso.webp",
      "/assets/products/colors/vestido-eliza-marrom-frente.webp",
      "/assets/products/colors/vestido-eliza-marrom-verso.webp",
      "/assets/products/colors/vestido-eliza-vinho-frente.webp",
      "/assets/products/colors/vestido-eliza-vinho-verso.jpg"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "vestido-curto-malibu",
    "name": "Vestido curto Malibu",
    "category": "Vestidos",
    "priceCents": 7500,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Rosa",
      "Preto",
      "Off",
      "Cinza"
    ],
    "images": [
      "/assets/vestido-curto-malibu.webp",
      "/assets/products/colors/vestido-curto-malibu-preto-verso.webp",
      "/assets/products/colors/vestido-curto-malibu-cinza-frente.webp",
      "/assets/products/colors/vestido-curto-malibu-cinza-verso.jpg",
      "/assets/products/colors/vestido-curto-malibu-off-frente.webp",
      "/assets/products/colors/vestido-curto-malibu-off-verso.jpg",
      "/assets/products/colors/vestido-curto-malibu-rosa-frente.webp",
      "/assets/products/colors/vestido-curto-malibu-rosa-verso.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "vestido-longo-areta",
    "name": "Vestido longo Areta",
    "category": "Vestidos",
    "priceCents": 8500,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Branco",
      "Vermelho",
      "Preto"
    ],
    "images": [
      "/assets/vestido-longo-areta.webp",
      "/assets/products/colors/vestido-longo-areta-branco-frente.webp",
      "/assets/products/colors/vestido-longo-areta-branco-verso.jpg",
      "/assets/products/colors/vestido-longo-areta-vermelho-frente.webp",
      "/assets/products/colors/vestido-longo-areta-vermelho-verso.jpg"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "vestido-iris-manga-longa",
    "name": "Vestido Íris manga longa",
    "category": "Vestidos",
    "priceCents": 7000,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Vinho",
      "Preto"
    ],
    "images": [
      "/assets/vestido-iris-manga-longa.webp",
      "/assets/products/colors/vestido-iris-manga-longa-preto-verso.jpg",
      "/assets/products/colors/vestido-iris-manga-longa-vinho-frente.webp",
      "/assets/products/colors/vestido-iris-manga-longa-vinho-verso.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "saia-mirella-onca",
    "name": "Saia Mirella onça",
    "category": "Saias",
    "priceCents": 6500,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [],
    "images": [],
    "stock": 15,
    "badge": "",
    "description": "Estampa: onça",
    "featured": false
  },
  {
    "slug": "short-saia-jeans",
    "name": "Short saia jeans",
    "category": "Saias",
    "priceCents": 5500,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [],
    "images": [
      "/assets/short-saia-jeans.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "mini-saia-taina",
    "name": "Mini saia Tainá",
    "category": "Saias",
    "priceCents": 7500,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Preto",
      "Off"
    ],
    "images": [
      "/assets/mini-saia-taina.webp",
      "/assets/products/colors/mini-saia-taina-off-frente.webp",
      "/assets/products/colors/mini-saia-taina-off-verso.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "saia-skylar",
    "name": "Saia Skylar",
    "category": "Saias",
    "priceCents": 6000,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Rosa",
      "Amarelo"
    ],
    "images": [
      "/assets/saia-skylar.webp",
      "/assets/products/colors/saia-skylar-rosa-frente.webp",
      "/assets/products/colors/saia-skylar-rosa-verso.png"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "saia-renata-drapeada",
    "name": "Saia Renata drapeada",
    "category": "Saias",
    "priceCents": 6000,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Vermelho",
      "Vinho",
      "Rosa",
      "Preto"
    ],
    "images": [
      "/assets/saia-renata-drapeada.webp",
      "/assets/products/colors/saia-renata-drapeada-preto-verso.jpg",
      "/assets/products/colors/saia-renata-drapeada-rosa-frente.webp",
      "/assets/products/colors/saia-renata-drapeada-rosa-verso.jpg",
      "/assets/products/colors/saia-renata-drapeada-vermelho-frente.webp",
      "/assets/products/colors/saia-renata-drapeada-vermelho-verso.jpg",
      "/assets/products/colors/saia-renata-drapeada-vinho-frente.webp",
      "/assets/products/colors/saia-renata-drapeada-vinho-verso.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "saia-jessica",
    "name": "Saia Jéssica",
    "category": "Saias",
    "priceCents": 6900,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Amarelo",
      "Vinho",
      "Off",
      "Vermelho",
      "Preto"
    ],
    "images": [
      "/assets/saia-jessica.webp",
      "/assets/products/colors/saia-jessica-preto-verso.jpg",
      "/assets/products/colors/saia-jessica-amarelo-frente.webp",
      "/assets/products/colors/saia-jessica-amarelo-verso.webp",
      "/assets/products/colors/saia-jessica-off-frente.webp",
      "/assets/products/colors/saia-jessica-off-verso.webp",
      "/assets/products/colors/saia-jessica-vermelho-frente.webp",
      "/assets/products/colors/saia-jessica-vermelho-verso.jpg",
      "/assets/products/colors/saia-jessica-vinho-frente.webp",
      "/assets/products/colors/saia-jessica-vinho-verso.jpg"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "saia-giselle",
    "name": "Saia Giselle",
    "category": "Saias",
    "priceCents": 6000,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Laranja",
      "Amarelo",
      "Rosa",
      "Vinho",
      "Off",
      "Preto"
    ],
    "images": [
      "/assets/saia-giselle.webp",
      "/assets/products/colors/saia-giselle-preto-verso.webp",
      "/assets/products/colors/saia-giselle-amarelo-frente.webp",
      "/assets/products/colors/saia-giselle-amarelo-verso.jpeg",
      "/assets/products/colors/saia-giselle-laranja-frente.webp",
      "/assets/products/colors/saia-giselle-laranja-verso.jpg",
      "/assets/products/colors/saia-giselle-off-frente.jpg",
      "/assets/products/colors/saia-giselle-off-verso.webp",
      "/assets/products/colors/saia-giselle-rosa-frente.webp",
      "/assets/products/colors/saia-giselle-rosa-verso.webp",
      "/assets/products/colors/saia-giselle-vinho-frente.webp",
      "/assets/products/colors/saia-giselle-vinho-verso.webp"
    ],
    "stock": 15,
    "badge": "6 cores",
    "description": "Nome do modelo a confirmar; veio marcado com (?) no anexo.",
    "featured": false
  },
  {
    "slug": "calca-jeans-pilan",
    "name": "Calça jeans Pilan",
    "category": "Jeans",
    "priceCents": 10300,
    "sizes": [
      "36",
      "38",
      "40",
      "42",
      "44"
    ],
    "colors": [],
    "images": [
      "/assets/products/colors/calca-jeans-pilan-base-frente.webp",
      "/assets/products/colors/calca-jeans-pilan-base-verso.jpg"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "calca-jeans-eloa",
    "name": "Calça jeans Eloá",
    "category": "Jeans",
    "priceCents": 10200,
    "sizes": [
      "36",
      "38",
      "40",
      "42",
      "44"
    ],
    "colors": [],
    "images": [
      "/assets/calca-jeans-eloa.webp",
      "/assets/calca-jeans-eloa-2.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "calca-jeans-liz",
    "name": "Calça jeans Liz",
    "category": "Jeans",
    "priceCents": 10699,
    "sizes": [
      "36",
      "38",
      "40",
      "42",
      "44"
    ],
    "colors": [],
    "images": [
      "/assets/calca-jeans-liz.webp",
      "/assets/calca-jeans-liz-2.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "calca-jeans-kiara",
    "name": "Calça jeans Kiara",
    "category": "Jeans",
    "priceCents": 10299,
    "sizes": [
      "36",
      "38",
      "40",
      "42",
      "44"
    ],
    "colors": [],
    "images": [
      "/assets/calca-jeans-kiara.webp",
      "/assets/calca-jeans-kiara-2.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "calca-jeans-ravena",
    "name": "Calça jeans Ravena",
    "category": "Jeans",
    "priceCents": 12000,
    "sizes": [
      "36",
      "38",
      "40",
      "42",
      "44"
    ],
    "colors": [],
    "images": [
      "/assets/calca-jeans-ravena.webp",
      "/assets/calca-jeans-ravena-2.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "calca-jeans-montana",
    "name": "Calça jeans Montana",
    "category": "Jeans",
    "priceCents": 10799,
    "sizes": [
      "36",
      "38",
      "40",
      "42",
      "44"
    ],
    "colors": [],
    "images": [
      "/assets/calca-jeans-montana.webp",
      "/assets/calca-jeans-montana-2.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "calca-jeans-zoe",
    "name": "Calça jeans Zoe",
    "category": "Jeans",
    "priceCents": 10900,
    "sizes": [
      "36",
      "38",
      "40",
      "42",
      "44"
    ],
    "colors": [],
    "images": [
      "/assets/calca-jeans-zoe.webp",
      "/assets/calca-jeans-zoe-2.jpg"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "calca-jeans-flower",
    "name": "Calça jeans Flower",
    "category": "Jeans",
    "priceCents": 10699,
    "sizes": [
      "36",
      "38",
      "40",
      "42",
      "44"
    ],
    "colors": [],
    "images": [
      "/assets/calca-jeans-flower.jpg",
      "/assets/calca-jeans-flower-2.jpg"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "calca-jeans-hart",
    "name": "Calça jeans Hart",
    "category": "Jeans",
    "priceCents": 11000,
    "sizes": [
      "36",
      "38",
      "40",
      "42",
      "44"
    ],
    "colors": [],
    "images": [
      "/assets/calca-jeans-hart.webp",
      "/assets/calca-jeans-hart-2.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Nome do modelo a confirmar; veio marcado com (?) no anexo.",
    "featured": false
  },
  {
    "slug": "calca-jeans-groco",
    "name": "Calça jeans Groco",
    "category": "Jeans",
    "priceCents": 12000,
    "sizes": [
      "36",
      "38",
      "40",
      "42",
      "44"
    ],
    "colors": [],
    "images": [
      "/assets/calca-jeans-groco.webp",
      "/assets/calca-jeans-groco-2.jpg"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "calca-jeans-cassie",
    "name": "Calça jeans Cassie",
    "category": "Jeans",
    "priceCents": 10500,
    "sizes": [
      "36",
      "38",
      "40",
      "42",
      "44"
    ],
    "colors": [],
    "images": [
      "/assets/calca-jeans-cassie.webp",
      "/assets/calca-jeans-cassie-2.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "calca-jeans-jenny",
    "name": "Calça jeans Jenny",
    "category": "Jeans",
    "priceCents": 10500,
    "sizes": [
      "36",
      "38",
      "40",
      "42",
      "44"
    ],
    "colors": [],
    "images": [
      "/assets/calca-jeans-jenny.webp",
      "/assets/calca-jeans-jenny-2.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "calca-jeans-kim",
    "name": "Calça jeans Kim",
    "category": "Jeans",
    "priceCents": 11000,
    "sizes": [
      "36",
      "38",
      "40",
      "42",
      "44"
    ],
    "colors": [],
    "images": [
      "/assets/calca-jeans-kim.webp",
      "/assets/calca-jeans-kim-2.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "jaqueta-jeans-hillary",
    "name": "Jaqueta jeans Hillary",
    "category": "Jeans",
    "priceCents": 9600,
    "sizes": [
      "P",
      "M",
      "G"
    ],
    "colors": [
      "Preto",
      "Jeans claro"
    ],
    "images": [
      "/assets/jaqueta-jeans-hillary.webp",
      "/assets/jaqueta-jeans-hillary-2.webp",
      "/assets/products/colors/jaqueta-jeans-hillary-preto-frente.webp",
      "/assets/products/colors/jaqueta-jeans-hillary-preto-verso.jpg"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "calca-jeans-hillary",
    "name": "Calça jeans Hillary",
    "category": "Jeans",
    "priceCents": 9000,
    "sizes": [
      "36",
      "38",
      "40",
      "42",
      "44"
    ],
    "colors": [
      "Preto",
      "Jeans claro"
    ],
    "images": [
      "/assets/calca-jeans-hillary.webp",
      "/assets/calca-jeans-hillary-2.webp",
      "/assets/products/colors/calca-jeans-hillary-jeans-claro-frente.webp",
      "/assets/products/colors/calca-jeans-hillary-jeans-claro-verso.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  },
  {
    "slug": "calca-jeans-wedi-lua-avela",
    "name": "Calça jeans Wedi Lua Avelã",
    "category": "Jeans",
    "priceCents": 12000,
    "sizes": [
      "36",
      "38",
      "40",
      "42",
      "44"
    ],
    "colors": [],
    "images": [
      "/assets/calca-jeans-wedi-lua-avela.jpg",
      "/assets/calca-jeans-wedi-lua-avela-2.webp"
    ],
    "stock": 15,
    "badge": "",
    "description": "Peça selecionada Fala Tu Maravilhosa. Consulte disponibilidade e medidas.",
    "featured": false
  }
];

export function seedIfEmpty() {
  const { count } = db.prepare("SELECT COUNT(*) AS count FROM products").get();
  if (count === 0) {
    const insert = db.prepare(`
      INSERT INTO products (slug, name, category, price_cents, sizes_json, colors_json, images_json, stock, badge, description, active, featured)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);
    for (const p of INITIAL_PRODUCTS) {
      insert.run(
        p.slug,
        p.name,
        p.category,
        p.priceCents,
        JSON.stringify(p.sizes),
        JSON.stringify(p.colors),
        JSON.stringify(p.images),
        p.stock,
        p.badge,
        p.description,
        p.featured ? 1 : 0
      );
    }
    console.log(`[seed] ${INITIAL_PRODUCTS.length} produtos iniciais inseridos.`);
  }

  const settingsCount = db.prepare("SELECT COUNT(*) AS count FROM store_settings").get().count;
  if (settingsCount === 0) {
    upsertSettings(DEFAULT_SETTINGS);
    console.log("[seed] Configurações padrão da loja inseridas.");
  }
}

if (process.argv[1] && process.argv[1].endsWith("seed.js")) {
  seedIfEmpty();
}
