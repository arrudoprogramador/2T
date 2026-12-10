import { db, DEFAULT_SETTINGS, upsertSettings } from "./db.js";

const INITIAL_PRODUCTS = [
  {
    slug: "blusa-ludmila",
    name: "Blusa Ludmila",
    category: "Croppeds e Blusas",
    priceCents: 6000,
    sizes: ["P", "M", "G"],
    colors: ["Off-white", "Preto"],
    images: [],
    stock: 14,
    badge: "Mais pedida",
    description: "Modelagem ajustada com toque macio e caimento leve para o dia a dia ou produções noturnas.",
    featured: true
  },
  {
    slug: "cropped-zaya",
    name: "Cropped Zaya",
    category: "Croppeds e Blusas",
    priceCents: 5499,
    sizes: ["P", "M", "G"],
    colors: ["Rosa bebê", "Vinho", "Off-white", "Preto"],
    images: [],
    stock: 18,
    badge: "Novidade",
    description: "Cropped estruturado com decote limpo e alças confortáveis.",
    featured: true
  },
  {
    slug: "blusa-loren",
    name: "Blusa Loren",
    category: "Croppeds e Blusas",
    priceCents: 6500,
    sizes: ["P", "M", "G", "GG"],
    colors: ["Amarelo", "Marrom", "Vinho", "Rosa", "Preto", "Off-white", "Cinza"],
    images: [],
    stock: 22,
    badge: "7 cores",
    description: "Peça versátil de alta procura com cartela ampla de cores.",
    featured: false
  },
  {
    slug: "top-stacy-duplo",
    name: "Top Stacy Duplo Transpassado",
    category: "Croppeds e Blusas",
    priceCents: 6000,
    sizes: ["P", "M", "G"],
    colors: ["Preto", "Vinho", "Off-white", "Amarelo"],
    images: [],
    stock: 12,
    badge: "",
    description: "Tecido duplo que garante sustentação sem transparência.",
    featured: false
  },
  {
    slug: "body-luciana-multiformas",
    name: "Body Luciana Multiformas",
    category: "Bodies",
    priceCents: 6400,
    sizes: ["Único"],
    colors: ["Marrom", "Vermelho", "Rosa", "Off-white", "Amarelo", "Verde", "Vinho", "Preto", "Cinza"],
    images: [],
    stock: 25,
    badge: "9 cores",
    description: "Permite diversas amarrações em uma única peça, vestindo do 36 ao 42 com conforto.",
    featured: true
  },
  {
    slug: "body-nataly",
    name: "Body Nataly",
    category: "Bodies",
    priceCents: 6000,
    sizes: ["P", "M", "G"],
    colors: ["Marrom escuro", "Vinho", "Amarelo", "Off-white", "Preto"],
    images: [],
    stock: 15,
    badge: "",
    description: "Acabamento impecável e fecho inferior prático.",
    featured: false
  },
  {
    slug: "body-ashley",
    name: "Body Ashley",
    category: "Bodies",
    priceCents: 6699,
    sizes: ["P", "M", "G"],
    colors: ["Off-white", "Preto"],
    images: [],
    stock: 10,
    badge: "Destaque",
    description: "Recorte moderno que valoriza a silhueta sem abrir mão do conforto.",
    featured: true
  },
  {
    slug: "body-patricia-tule",
    name: "Body Patrícia Tule",
    category: "Bodies",
    priceCents: 6000,
    sizes: ["P", "M", "G"],
    colors: ["Preto"],
    images: [],
    stock: 8,
    badge: "",
    description: "Tule macio com forro estratégico para composições sofisticadas.",
    featured: false
  },
  {
    slug: "vestido-maite",
    name: "Vestido Maitê",
    category: "Vestidos",
    priceCents: 8400,
    sizes: ["P", "M", "G"],
    colors: ["Vinho", "Off-white", "Rosa bebê", "Preto"],
    images: [],
    stock: 12,
    badge: "Mais pedido",
    description: "Comprimento equilibrado com ótimo caimento no corpo.",
    featured: true
  },
  {
    slug: "vestido-longo-nivea",
    name: "Vestido Longo Nivea",
    category: "Vestidos",
    priceCents: 9000,
    sizes: ["P", "M", "G"],
    colors: ["Vinho", "Preto"],
    images: [],
    stock: 9,
    badge: "",
    description: "Longo fluido para ocasiões especiais ou produções elegantes.",
    featured: false
  },
  {
    slug: "vestido-curto-malibu",
    name: "Vestido Curto Malibu",
    category: "Vestidos",
    priceCents: 7500,
    sizes: ["P", "M", "G"],
    colors: ["Rosa", "Preto", "Off-white", "Cinza"],
    images: [],
    stock: 14,
    badge: "Novidade",
    description: "Leve, fresco e fácil de combinar com salto ou tênis.",
    featured: true
  },
  {
    slug: "vestido-eliza",
    name: "Vestido Eliza",
    category: "Vestidos",
    priceCents: 9000,
    sizes: ["P", "M", "G"],
    colors: ["Vinho", "Preto", "Marrom"],
    images: [],
    stock: 7,
    badge: "",
    description: "Modelagem clássica com ótimo acabamento.",
    featured: false
  },
  {
    slug: "saia-renata-drapeada",
    name: "Saia Renata Drapeada",
    category: "Saias",
    priceCents: 6000,
    sizes: ["P", "M", "G"],
    colors: ["Vermelho", "Vinho", "Rosa", "Preto"],
    images: [],
    stock: 11,
    badge: "Destaque",
    description: "Drapeado lateral que modela e valoriza o caimento.",
    featured: true
  },
  {
    slug: "saia-jessica",
    name: "Saia Jéssica",
    category: "Saias",
    priceCents: 6900,
    sizes: ["P", "M", "G"],
    colors: ["Amarelo", "Vinho", "Off-white", "Vermelho", "Preto"],
    images: [],
    stock: 15,
    badge: "",
    description: "Corte limpo e cintura confortável.",
    featured: false
  },
  {
    slug: "mini-saia-taina",
    name: "Mini Saia Tainá",
    category: "Saias",
    priceCents: 7500,
    sizes: ["P", "M", "G"],
    colors: ["Preto", "Off-white"],
    images: [],
    stock: 9,
    badge: "",
    description: "Mini saia estruturada para composições modernas.",
    featured: false
  },
  {
    slug: "calca-jeans-pilan",
    name: "Calça Jeans Pilan",
    category: "Jeans",
    priceCents: 10300,
    sizes: ["36", "38", "40", "42", "44"],
    colors: ["Jeans médio"],
    images: [],
    stock: 16,
    badge: "Grade completa",
    description: "Jeans encorpado com cintura alta e lavagem versátil.",
    featured: true
  },
  {
    slug: "calca-jeans-hillary",
    name: "Calça Jeans Hillary",
    category: "Jeans",
    priceCents: 9000,
    sizes: ["36", "38", "40", "42", "44"],
    colors: ["Preto", "Jeans claro"],
    images: [],
    stock: 14,
    badge: "",
    description: "Modelagem reta confortável com duas opções de lavagem.",
    featured: false
  },
  {
    slug: "jaqueta-jeans-hillary",
    name: "Jaqueta Jeans Hillary",
    category: "Jeans",
    priceCents: 9600,
    sizes: ["P", "M", "G"],
    colors: ["Preto", "Jeans claro"],
    images: [],
    stock: 10,
    badge: "Conjunto",
    description: "Combina perfeitamente com a Calça Jeans Hillary ou sobre vestidos.",
    featured: true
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
