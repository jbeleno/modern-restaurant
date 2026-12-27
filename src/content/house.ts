import type { PhotoName } from '../photos/photos';

export const cover = {
  sign: ['Falta', 'usted'],
  patioAlt:
    'El patio de Burdo al caer la noche: una cara de piedra gigante con el dedo en los labios, bajo un arco de bambú y faroles de mimbre',
  seat: {
    title: 'Siéntese, que el chicharrón no espera.',
    text: 'Viene con patacón, guacamole y encurtido. Las flores son por respeto.',
    alt: 'Sobre la mesa, un cuenco con chicharrón, patacones, guacamole y encurtido de cebolla',
  },
} as const;

export const caldero = {
  title: 'Pida dos cucharas.',
  text: 'O una, y aguante las miradas. El caldero llega hirviendo.',
  alt: 'Caldero de hierro con arroz dorado, maíz, arvejas y tomate',
} as const;

export const menuNote = 'Carta de muestra. Añada y le sacamos la cuenta.';

/** Un plato que pasa hacia otra mesa mientras se lee. Es de la casa, pero no de la carta de muestra. */
export interface PassingPlate {
  photo: PhotoName;
  /** La comida, recortada de la misma foto: queda por delante del título. */
  front: PhotoName;
  alt: string;
}

export interface Passing {
  plate?: PassingPlate;
  joke: string;
  /** Sin plato que enseñar, lo que dice el neón sobre la mesa vacía. */
  sign?: string;
}

export const openingPlate = {
  plate: {
    photo: 'salmon',
    front: 'salmon-delante',
    alt: 'Salmón a la plancha sobre arroz cremoso, con un nido de fideos crocantes, limón y una flor violeta',
  },
  joke: 'Ese va para la mesa de al lado. Disimule.',
} as const satisfies Passing;

/** Por id de sección de la carta. */
export const passing: Readonly<Partial<Record<string, Passing>>> = {
  especialidades: {
    plate: {
      photo: 'pasta',
      front: 'pasta-delante',
      alt: 'Fettuccine con salsa cremosa, tocineta, queso y pétalos de flores en un plato negro',
    },
    joke: 'Esta pasta se coló. Nadie la ha sacado.',
  },
  'bebidas-y-postres': { joke: 'Del postre no hay foto.', sign: 'No duró.' },
};

export interface TourStop {
  photo: PhotoName;
  alt: string;
  caption: string;
  /** Qué parte se queda, a lo ancho, si la foto no cabe entera. */
  focus?: `${number}%`;
}

export const tour = {
  title: 'Levántese a mirar.',
  text: 'Hay cuatro cosas que ver. La cuarta lo mira a usted.',
  stops: [
    {
      photo: 'faroles',
      alt: 'Techo del salón, con faroles de mimbre encendidos entre enredaderas',
      caption: 'Los faroles. Con esta luz nadie sale mal en la foto.',
      focus: '40%',
    },
    {
      photo: 'jardin',
      alt: 'Lámparas redondas cubiertas de hojas y una guirnalda de bombillos, de noche',
      caption: 'El jardín, que aquí creció del techo para abajo.',
    },
    {
      photo: 'espejo',
      alt: 'Pared de espejos del salón, con el mural y un letrero de neón reflejados',
      caption: 'El espejo. Si el letrero se lee al derecho, pida agua.',
      focus: '30%',
    },
    {
      photo: 'mural',
      alt: 'Mural de una mujer con antifaz y tocado de plumas',
      caption: 'La otra cara de la casa. Sosténgale la mirada, si puede.',
      focus: '27%',
    },
  ] as readonly TourStop[],
};

export const team = {
  hush: 'Ella pide silencio.',
  answer: 'Ellos no le hacen caso.',
  alt: 'El equipo de Burdo, con delantal, delante de la escultura del patio, de noche',
  story: [
    'En la foto son once y una piedra. La piedra es la única que no suda.',
    'Le compran directo al productor local: cada plato sabe de dónde viene.',
  ],
} as const;

/** El letrero del final cambia cuando ya hay mesa. */
export const bookingSign = {
  empty: ['Falta', 'usted'],
  booked: ['Falta', 'poco'],
} as const;

export const farewell = 'Ya puede hablar.';
