/**
 * Catálogo: tres siluetas clásicas, 5 vistas cada una.
 * Imágenes: /img/catalog-<n>.jpg (índice plano 1-based).
 * Por modelo: 1 = par de frente, 2 = lateral derecho, 3 = medial, 4 = talón, 5 = suela.
 */

/* Imágenes del modelo: par principal, hover y los índices planos de las vistas */
export interface ProductImages {
  main: string
  hover: string
  views: number[]
}

/* Producto del catálogo (datos estáticos del sitio) */
export interface Product {
  id: string
  name: string
  colorway: string
  price: number
  tag: string | null
  art: string
  origin: string
  short: string
  description: string
  benefits: string[]
  soldOut: number[]
  images: ProductImages
  /* Post de Instagram propio del producto; null = caer al perfil */
  igPost?: string | null
}

export const PRODUCTS: Product[] = [
  {
    id: 'dunk-aqua',
    name: 'VOLTA Dunk Low',
    colorway: 'Aqua / Varsity Gold',
    price: 189000,
    tag: null,
    art: 'IR1888700',
    origin: 'Vietnam',
    short: 'Nobuk aqua y dorado con swoosh iridiscente.',
    description:
      'Siempre podés contar con un clásico. La Dunk Low mezcla bloques de color bien contrastados con nobuk de primera y un acolchado suave que no se vence con el uso. El swoosh iridiscente es el único guiño: el resto es la silueta que ya sabés cómo pisa. La pregunta no es si te la vas a poner. Es cómo la vas a usar.',
    benefits: [
      'Suela de goma con punto de pivote: tracción durable y estilo heredado.',
      'El nobuk se amolda con el uso y se gana un look gastado propio.',
      'Entresuela de espuma: amortiguación liviana y respuesta inmediata.',
    ],
    soldOut: [42.5, 44.5],
    images: {
      main: '/img/catalog-1.jpg',
      hover: '/img/catalog-2.jpg',
      views: [1, 2, 3, 4, 5],
    },
    igPost: 'https://www.instagram.com/p/Dgy3sUvDZVf/',
  },
  {
    id: 'dunk-onyx',
    name: 'VOLTA Dunk Low',
    colorway: 'Onyx Black',
    price: 172000,
    tag: 'Nuevo ingreso',
    art: 'IB7746001',
    origin: 'Asia',
    short: 'Gamuza en relieve y textil, todo en negro.',
    description:
      'La misma Dunk Low, pero en clave monocroma. Gamuza en relieve sobre textil para un resultado que se lee de lejos y se disfruta de cerca: el juego está en las texturas, no en el color. Si buscás una zapatilla que combine con todo sin pedir permiso, esta es la puerta de entrada.',
    benefits: [
      'Suela de goma con punto de pivote: tracción durable y estilo heredado.',
      'La parte superior se suaviza y toma un carácter vintage con el uso.',
      'Entresuela de espuma: amortiguación liviana y respuesta inmediata.',
    ],
    soldOut: [39, 45],
    images: {
      main: '/img/catalog-6.jpg',
      hover: '/img/catalog-7.jpg',
      views: [6, 7, 8, 9, 10],
    },
    igPost: 'https://www.instagram.com/p/Dgy4M8ojXh_/',
  },
  {
    id: 'court-sand',
    name: 'VOLTA Court Vision',
    colorway: 'Sand / Gum',
    price: 154000,
    tag: null,
    art: 'HV4506200',
    origin: 'Asia',
    short: 'Cuero arena y suela gum, herencia de básquet.',
    description:
      'El estilo Fastbreak del básquet de los 80 se cruza con la cultura del ritmo actual. La Court Vision parte de una parte superior inspirada en el tenis de la vieja escuela y la baja a una suela cupsole de goma que ya se vio en los estilos más icónicos del pasado. Cuero arena, detalles perforados y una suela gum que no pide permiso.',
    benefits: [
      'La suela cupsole de goma ofrece durabilidad y tracción.',
      'Las perforaciones en la punta y los costados dan mayor transpirabilidad.',
      'La silueta de perfil bajo combina con denim, sastrería o chándal.',
    ],
    soldOut: [40, 43.5],
    images: {
      main: '/img/catalog-11.jpg',
      hover: '/img/catalog-12.jpg',
      views: [11, 12, 13, 14, 15],
    },
    igPost: 'https://www.instagram.com/p/Dgy4khWjVQ5/',
  },
]

/* Talles disponibles en tienda (AR) */
export const SIZES: number[] = [39, 39.5, 40, 41, 41.5, 42, 42.5, 43, 43.5, 44, 44.5, 45]

export const getProduct = (id: string): Product | undefined =>
  PRODUCTS.find((p) => p.id === id)
