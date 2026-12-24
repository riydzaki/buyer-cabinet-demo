export interface ProductPhotoMeta {
  itemId: number;
  src: string;
  alt: string;
  caption: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceFile: string;
  sourceUrl: string;
  isExact: boolean;
}

export const PRODUCT_PHOTOS: Record<number, ProductPhotoMeta> = {
  1: {
    itemId: 1,
    src: './photos/pipe-dn110-3m.webp',
    alt: 'Штабель оранжевых канализационных труб ПВХ диаметром 110 мм',
    caption: 'Реальное фото: оранжевые трубы ПВХ 110 мм для наружной канализации.',
    author: 'W.carter',
    license: 'CC0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en',
    sourceFile: 'File:Orange plastic pipes.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Orange_plastic_pipes.jpg',
    isExact: true,
  },
  2: {
    itemId: 2,
    src: './photos/pipe-dn110-2m.webp',
    alt: 'Рыжие трубы ПВХ для наружной канализации на складской тележке',
    caption: 'Реальное фото: трубы ПВХ для наружной канализации на складе.',
    author: 'Gattigas',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    sourceFile: 'File:Potrubie pvc.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Potrubie_pvc.jpg',
    isExact: true,
  },
  3: {
    itemId: 3,
    src: './photos/elbow-dn110-45.webp',
    alt: 'Пластиковые отводы (колена) ПВХ для труб',
    caption: 'Фото категории: отводы ПВХ (на открытой лицензии нет рыжего отвода 45° DN110).',
    author: 'REisemann3937',
    license: 'CC BY-SA 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
    sourceFile: 'File:PvcElbows.JPG',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:PvcElbows.JPG',
    isExact: false,
  },
  4: {
    itemId: 4,
    src: './photos/elbow-dn110-87.webp',
    alt: 'Рыжий канализационный отвод ПВХ наружной канализации',
    caption: 'Реальное фото: отвод ПВХ для наружной канализации.',
    author: 'Gattigas',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    sourceFile: 'File:Tvarovka Koleno z PVC.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Tvarovka_Koleno_z_PVC.jpg',
    isExact: true,
  },
  5: {
    itemId: 5,
    src: './photos/tee-dn110-45.webp',
    alt: 'Тройник ПВХ канализационный',
    caption: 'Фото категории: тройник ПВХ (на открытой лицензии нет рыжего тройника 45° DN110).',
    author: 'Mini.fb',
    license: 'CC0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en',
    sourceFile: 'File:Tés de plomberie.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:T%C3%A9s_de_plomberie.jpg',
    isExact: false,
  },
  6: {
    itemId: 6,
    src: './photos/coupling-dn110.webp',
    alt: 'Раструбная муфта наружной канализации ПВХ NW 100',
    caption: 'Реальное фото: раструбное соединение наружной канализации ПВХ.',
    author: 'Fix 1998',
    license: 'CC BY-SA 3.0 de',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/de/deed.en',
    sourceFile: 'File:Steckmuffe.JPG',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Steckmuffe.JPG',
    isExact: true,
  },
  7: {
    itemId: 7,
    src: './photos/cap-dn110.webp',
    alt: 'Торцы оранжевых безнапорных канализационных труб ПВХ с раструбами',
    caption: 'Фото категории: наружные трубы и раструбы ПВХ (отдельного свободного фото заглушки DN110 нет).',
    author: 'Стрелец Игорь',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0',
    sourceFile: 'File:PVC nonpressure.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:PVC_nonpressure.jpg',
    isExact: false,
  },
  8: {
    itemId: 8,
    src: './photos/pipe-dn160-3m.webp',
    alt: 'Оранжевая канализационная труба ПВХ с раструбом и уплотнительным кольцом',
    caption: 'Реальное фото: канализационная труба ПВХ с раструбом и уплотнителем.',
    author: 'Leo Miregalitheo',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    sourceFile: 'File:Abwasser-Grundleitung Kunststoff orange.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Abwasser-Grundleitung_Kunststoff_orange.jpg',
    isExact: true,
  },
  9: {
    itemId: 9,
    src: './photos/check-valve-dn110.webp',
    alt: 'Пластиковый пружинный обратный клапан с уплотнительным кольцом',
    caption: 'Фото категории: пластиковый обратный клапан с уплотнением.',
    author: 'Fabio Sergio',
    license: 'CC BY-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0',
    sourceFile: 'File:Plastic Check Valve.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Plastic_Check_Valve.jpg',
    isExact: false,
  },
  10: {
    itemId: 10,
    src: './photos/tee-dn160-110-45.webp',
    alt: 'Набор пластиковых канализационных фитингов и переходных тройников ПВХ',
    caption: 'Фото категории: тройники и фасонные части ПВХ (точного свободного фото переходного тройника DN160/110 45° нет).',
    author: 'Tomasz Zugaj',
    license: 'CC0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/deed.en',
    sourceFile: 'File:Kształtki hydrauliczne.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Kszta%C5%82tki_hydrauliczne.jpg',
    isExact: false,
  },
};

export function getProductPhoto(itemId: number): ProductPhotoMeta {
  return PRODUCT_PHOTOS[itemId] ?? PRODUCT_PHOTOS[1];
}
