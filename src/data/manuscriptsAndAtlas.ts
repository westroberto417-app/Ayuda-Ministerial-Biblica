import { AtlasSite, ManuscriptDocument, ReadingPlan, SermonOutline, TopicalStudy, VerseNote } from '../types/bible';

export const HISTORICAL_MANUSCRIPTS: ManuscriptDocument[] = [
  {
    id: '1qisaa',
    title: 'Gran Rollo de Isaías (1QIsaᵃ)',
    hebrewOrGreekName: 'מגילת ישעיהו הגדולה',
    date: 'c. 125 a.C.',
    origin: 'Cueva 1 de Qumrán, Mar Muerto',
    repository: 'Santuario del Libro, Museo de Israel (Jerusalén)',
    language: 'Hebreo bíblico (escritura asmonea cuadrada)',
    material: '17 hojas de pergamino cosidas · 7.34 metros de longitud · 54 columnas',
    imageUrl: '/src/assets/images/manuscript_dead_sea_scroll_1795475058557.jpg',
    significance:
      'Es el manuscrito completo más antiguo de un libro bíblico jamás descubierto. Precede en más de mil años al Códice de Leningrado y confirma la extraordinaria fidelidad en la transmisión del texto profético de Isaías.',
    famousVariant: {
      reference: 'Isaías 53:11',
      readingA: '1QIsaᵃ / LXX: "Verá la luz y quedará satisfecho" (יִרְאֶה אוֹר יִשְׂבָּע)',
      readingB: 'Texto Masorético (Leningrado): "Verá [el fruto] y quedará satisfecho" (יִרְאֶה יִשְׂבָּע)',
      commentary:
        'La inclusión de "luz" (אוֹר) en 1QIsaᵃ, 1QIsaᵇ, 4QIsaᵈ y la Septuaginta aclara el objeto directo de la visión del Siervo tras su muerte sacrificial, apuntando a su vindicación.'
    },
    linkedBookId: 'isa',
    linkedChapter: 53
  },
  {
    id: 'leningrado-b19a',
    title: 'Códice de Leningrado (B19ᴬ)',
    hebrewOrGreekName: 'כתר לנינגרד',
    date: '1008–1009 d.C.',
    origin: 'El Cairo, Egipto (copiado por Samuel ben Jacob)',
    repository: 'Biblioteca Nacional de Rusia, San Petersburgo',
    language: 'Hebreo y Arameo con puntuación masorética tiberiense (Niqqud y Te’amim)',
    material: '491 folios de pergamino fino · 3 columnas por página',
    imageUrl: '/src/assets/images/archival_study_desk_1795475059566.jpg',
    significance:
      'Manuscrito completo más antiguo del Texto Masorético de la Biblia Hebrea. Constituye el texto base de la Biblia Hebraica Stuttgartensia (BHS) y de la Biblia Hebraica Quinta (BHQ), sobre las cuales se traducen las versiones modernas.',
    famousVariant: {
      reference: 'Génesis 1:1',
      readingA: 'Leningrado (vocalización masorética בְּרֵאשִׁית)',
      readingB: 'Tradición de Rashi (cláusula temporal: "Al comenzar Dios a crear...")',
      commentary:
        'La vocalización y acentuación masorética preserve la lectura clásica "En el principio creó Dios", reflejada en RVR1960 y Diario Vivir.'
    },
    linkedBookId: 'gen',
    linkedChapter: 1
  },
  {
    id: 'codex-sinaiticus',
    title: 'Códice Sinaítico (א / 01)',
    hebrewOrGreekName: 'Κῶδιξ Σιναϊτικός',
    date: 'c. 330–360 d.C.',
    origin: 'Egipto o Cesarea Marítima (descubierto en el Monasterio de Santa Catalina)',
    repository: 'Biblioteca Británica (Londres) y repositorios asociados',
    language: 'Griego Koiné (escritura uncial mayúscula sin separación de palabras)',
    material: 'Pergamino de vitela fina · 4 columnas por página',
    imageUrl: '/src/assets/images/manuscript_codex_sinaiticus_1795475058692.jpg',
    significance:
      'Contiene el Nuevo Testamento completo más antiguo que ha sobrevivido junto con extensas porciones de la Septuaginta. Es pilar fundamental de la crítica textual moderna junto con el Códice Vaticano y los papiros Bodmer.',
    famousVariant: {
      reference: 'Juan 1:18',
      readingA: 'Sinaítico (א*), Vaticano, P66, P75: "el unigénito Dios" (μονογενὴς θεός)',
      readingB: 'Texto Bizantino / RVR1960: "el unigénito Hijo" (ὁ μονογενὴς υἱός)',
      commentary:
        'La convergencia de los papiros del siglo II–III con los grandes unciales del siglo IV otorga un peso decisivo a la lectura cristológica "el unigénito Dios".'
    },
    linkedBookId: 'jhn',
    linkedChapter: 1
  }
];

export const BIBLICAL_ATLAS_SITES: AtlasSite[] = [
  {
    id: 'jerusalem',
    name: 'Jerusalén',
    ancientName: 'Urusalim / Yerushaláyim',
    region: 'Montañas de Judea',
    era: 'Edad del Bronce — Siglo I d.C.',
    xPercent: 42,
    yPercent: 60,
    description:
      'Centro litúrgico, político y teológico de Israel desde el reinado de David. Escenario del Templo de Salomón, la predicación de Isaías y la crucifixión y resurrección de Jesús.',
    archaeologicalEvidence:
      'Túnel de Ezequías e Inscripción de Siloé (siglo VIII a.C.), rollos de plata de Ketef Hinnom (bendición sacerdotal de Nm 6:24–26, c. 600 a.C.), y escalinata sur del Segundo Templo.',
    keyPassage: { label: 'Salmos 23 · Isaías 53', bookId: 'isa', chapter: 53 }
  },
  {
    id: 'qumran',
    name: 'Qumrán (Mar Muerto)',
    ancientName: 'Khirbet Qumrán',
    region: 'Desierto de Judea',
    era: 'Siglo II a.C. — 68 d.C.',
    xPercent: 44,
    yPercent: 63,
    description:
      'Asentamiento junto al Mar Muerto donde fueron ocultos más de 900 manuscritos bíblicos y sectarios en once cuevas antes de la destrucción romana del 68 d.C.',
    archaeologicalEvidence:
      'Gran Rollo de Isaías (1QIsaᵃ), fragmentos de todos los libros del Antiguo Testamento excepto Ester, tinteros del scriptorium y mikvaot rituales.',
    keyPassage: { label: 'Isaías 53 (1QIsaᵃ)', bookId: 'isa', chapter: 53 }
  },
  {
    id: 'galilee',
    name: 'Mar de Galilea / Capernaúm',
    ancientName: 'Kinneret / Kefar Nahum',
    region: 'Baja Galilea',
    era: 'Siglo I d.C.',
    xPercent: 44,
    yPercent: 51,
    description:
      'Eje del ministerio público de Jesús en Galilea. A lo largo de sus riberas predicó el Sermón del Monte, llamó a los discípulos pescadores y enseñó las parábolas del Reino.',
    archaeologicalEvidence:
      'Sinagoga de basalto del siglo I bajo la sinagoga blanca de Capernaúm, casa de Pedro y barca de Galilea del siglo I d.C.',
    keyPassage: { label: 'Juan 1 · Mateo 5', bookId: 'jhn', chapter: 1 }
  },
  {
    id: 'antioch',
    name: 'Antioquía del Orontes',
    ancientName: 'Ἀντιόχεια',
    region: 'Siria Romana',
    era: 'Siglo I d.C.',
    xPercent: 47,
    yPercent: 25,
    description:
      'Tercera ciudad más grande del Imperio Romano y cuna de la misión cristiana hacia los gentiles. Allí los discípulos fueron llamados "cristianos" por primera vez (Hch 11:26).',
    archaeologicalEvidence:
      'Mosaicos romanos de Daphne, vías porticadas y registro epigráfico de comunidades judías y helenísticas multiétnicas.',
    keyPassage: { label: 'Efesios 2 · Romanos 8', bookId: 'eph', chapter: 2 }
  },
  {
    id: 'babylon',
    name: 'Babilonia',
    ancientName: 'Bābili',
    region: 'Mesopotamia (río Éufrates)',
    era: 'Siglos VII–VI a.C.',
    xPercent: 85,
    yPercent: 50,
    description:
      'Capital del Imperio Neobabilónico y lugar del exilio de Judá (586–539 a.C.). Contexto histórico de Daniel, Ezequiel y del contraste teológico de Génesis 1 frente a la cosmología mesopotámica.',
    archaeologicalEvidence:
      'Puerta de Ishtar, tablillas cuneiformes de raciones del rey Joaquín (2 R 25:27–30) y Cilindro de Ciro.',
    keyPassage: { label: 'Génesis 1 · Salmos 23', bookId: 'gen', chapter: 1 }
  }
];

export const INITIAL_SERMONS: SermonOutline[] = [
  {
    id: 'sermon-1',
    title: 'El Pastor que camina en el valle oscuro',
    passage: 'Salmo 23:1–6',
    bookId: 'psa',
    chapter: 23,
    occasion: 'Consolación y Fortaleza Pastoral',
    centralProposition:
      'La seguridad del creyente no nace de la ausencia de valles oscuros, sino de la presencia activa e ininterrumpida del Pastor del Pacto.',
    introduction:
      'David escribe desde la experiencia doble de pastor en las colinas de Belén y rey perseguido en el desierto de Judá. En el idioma hebreo, "YHWH Roí" es un participio activo: el Señor está pastoreando ahora mismo.',
    points: [
      {
        heading: '1. Provisión continua frente a la escasez (vv. 1–3)',
        subpoints: [
          'El nombre pactual YHWH garantiza fidelidad más allá de nuestra fuerza.',
          'Restaurar el alma (yeshovev nafshi) significa devolver el aliento y corregir el rumbo por sendas justas.'
        ],
        illustration:
          'Las ovejas no beben de torrentes agitados por temor a hundirse con el peso de su lana; el pastor excava remansos de aguas serenas.'
      },
      {
        heading: '2. Compañía íntima en el valle de sombra (v. 4)',
        subpoints: [
          'El salmo cambia de tercera persona ("Él") a segunda persona ("Tú estás conmigo").',
          'La vara defiende del depredador; el cayado sostiene y rescata del precipicio.'
        ],
        illustration:
          'En los cañones estrechos del Wadi Qelt, entre Jerusalén y Jericó, el sol desaparece al mediodía dejando sombra densa (tsalmavet).'
      },
      {
        heading: '3. Perseguidos por la gracia hasta la casa del Padre (vv. 5–6)',
        subpoints: [
          'Dios invierte el código de persecución: ahora el bien y el jesed (amor leal) persiguen (radaf) al peregrino.',
          'Nuestro destino final no es el desierto, sino morar en la comunión eterna de su casa.'
        ],
        illustration:
          'En la hospitalidad antigua del Cercano Oriente, sentarse a la mesa del anfitrión colocaba al huésped bajo su protección irrevocable.'
      }
    ],
    conclusion:
      'Cuando la ansiedad anuncie carencia, responde con la confesión del v. 1; cuando llegue la sombra, pasa de hablar acerca de Dios a hablar directamente con Él.',
    createdAt: '2026-11-10T10:00:00.000Z'
  },
  {
    id: 'sermon-2',
    title: 'Ninguna condenación: la arquitectura de la gracia',
    passage: 'Romanos 8:1–39',
    bookId: 'rom',
    chapter: 8,
    occasion: 'Enseñanza Doctrinal / Evangelio',
    centralProposition:
      'Quien está unido a Cristo ha pasado definitivamente del tribunal de condenación a la familia de adopción sostenida por el Espíritu.',
    introduction:
      'El término griego katákrima abre el capítulo en posición enfática junto a oudén ("ninguna en absoluto"). No es una tregua temporal, sino una absolución definitiva respaldada por los manuscritos más antiguos.',
    points: [
      {
        heading: '1. Libertad jurídica en Cristo Jesús (vv. 1–4)',
        subpoints: [
          'La ley señaló el diagnóstico, pero no podía producir la vida.',
          'El Padre condenó el pecado en la carne del Hijo para que su justicia se cumpla en nosotros.'
        ],
        illustration:
          'El Papiro P46 y el Códice Vaticano preservan la frase pura "en Cristo Jesús", subrayando que nuestra posición descansa en Él, no en nuestro desempeño.'
      },
      {
        heading: '2. Seguridad soberana en medio del sufrimiento (vv. 28–30)',
        subpoints: [
          'Synergeí: Dios hace cooperar incluso las circunstancias adversas hacia un fin redentor.',
          'El propósito último no es comodidad pasajera, sino ser conformados a la imagen del Hijo.'
        ],
        illustration:
          'Como un tapiz visto desde el reverso, los hilos oscuros parecen desorden hasta contemplar el diseño desde la perspectiva del Artífice.'
      }
    ],
    conclusion:
      'Nada presente ni futuro puede revocar el amor sellado en la cruz y garantizado por la intercesión del Cristo resucitado.',
    createdAt: '2026-11-15T14:30:00.000Z'
  },
  {
    id: 'sermon-3',
    title: 'El Siervo vindicado: luz después de la angustia',
    passage: 'Isaías 53:3–11',
    bookId: 'isa',
    chapter: 53,
    occasion: 'Semana Santa / Cristología del Antiguo Testamento',
    centralProposition:
      'Siete siglos antes de Belén, el texto profético conservado en Qumrán traza el camino del Siervo desde el rechazo vicario hasta la luz de la vindicación.',
    introduction:
      'Comparando el Gran Rollo de Isaías (1QIsaᵃ) con el Texto Masorético, descubrimos cómo la tradición textual preservó con asombro cada detalle de la entrega voluntaria del Siervo justo.',
    points: [
      {
        heading: '1. Solidaridad total con el dolor humano (v. 3)',
        subpoints: [
          'Varón de dolores (ish majovot): no observa el sufrimiento desde lejos.',
          'El rechazo colectivo contrasta con su inocencia personal.'
        ],
        illustration:
          'En 1QIsaᵃ, este pasaje ocupa las columnas centrales del rollo preservado intacto dentro de una vasija de barro en Qumrán.'
      },
      {
        heading: '2. Sustitución pactual y paz restaurada (v. 5)',
        subpoints: [
          'El castigo de nuestra shalom recayó sobre él.',
          'La sanidad espiritual precede y fundamenta toda reconciliación.'
        ],
        illustration:
          'El contraste entre "él" y "nuestras" aparece cuatro veces en un solo versículo hebreo.'
      },
      {
        heading: '3. Verá la luz y quedará satisfecho (v. 11)',
        subpoints: [
          'Los testigos más antiguos (1QIsaᵃ y LXX) añaden "verá la luz", apuntando a la resurrección.',
          'El Justo justifica a muchos cargando sus iniquidades.'
        ],
        illustration:
          'El hallazgo de Qumrán en 1947 validó la lectura griega de la Septuaginta que por siglos se creyó una paráfrasis.'
      }
    ],
    conclusion:
      'La cruz no fue un accidente de la historia, sino el cumplimiento soberano de la promesa profética que hoy nos justifica.',
    createdAt: '2026-11-18T09:15:00.000Z'
  }
];

export const READING_PLANS: ReadingPlan[] = [
  {
    id: 'plan-canon-clave',
    title: 'Fundamentos del Pacto y la Redención',
    durationDays: 6,
    description: 'Recorrido exegético intensivo por los seis pilares textuales del Antiguo y Nuevo Testamento con manuscritos originales.',
    readings: [
      { day: 1, title: 'Día 1 · La Palabra Creadora', bookId: 'gen', chapter: 1, reference: 'Génesis 1' },
      { day: 2, title: 'Día 2 · El Pastor del Pacto', bookId: 'psa', chapter: 23, reference: 'Salmo 23' },
      { day: 3, title: 'Día 3 · El Siervo Sufriente (1QIsaᵃ)', bookId: 'isa', chapter: 53, reference: 'Isaías 53' },
      { day: 4, title: 'Día 4 · El Logos Encarnado (P66)', bookId: 'jhn', chapter: 1, reference: 'Juan 1' },
      { day: 5, title: 'Día 5 · La Vida en el Espíritu (P46)', bookId: 'rom', chapter: 8, reference: 'Romanos 8' },
      { day: 6, title: 'Día 6 · Gracia y Nueva Humanidad', bookId: 'eph', chapter: 2, reference: 'Efesios 2' }
    ]
  },
  {
    id: 'plan-evangelios',
    title: 'Cristología en los Manuscritos Tempranos',
    durationDays: 4,
    description: 'Estudio guiado de la identidad del Mesías desde los cánticos de Isaías hasta los papiros del siglo II.',
    readings: [
      { day: 1, title: 'Día 1 · Profecía del Siervo', bookId: 'isa', chapter: 53, reference: 'Isaías 53' },
      { day: 2, title: 'Día 2 · Prólogo del Cuarto Evangelio', bookId: 'jhn', chapter: 1, reference: 'Juan 1' },
      { day: 3, title: 'Día 3 · Unión con Cristo', bookId: 'rom', chapter: 8, reference: 'Romanos 8' },
      { day: 4, title: 'Día 4 · Obra Maestra en Cristo', bookId: 'eph', chapter: 2, reference: 'Efesios 2' }
    ]
  }
];

export const INITIAL_NOTES: VerseNote[] = [
  {
    id: 'note-1',
    bookId: 'isa',
    bookName: 'Isaías',
    chapter: 53,
    verse: 11,
    reference: 'Isaías 53:11',
    verseText: 'Verá el fruto de la aflicción de su alma, y quedará satisfecho; por su conocimiento justificará mi siervo justo a muchos...',
    category: 'Exégesis',
    title: 'Variante crítica de 1QIsaᵃ: "Verá la luz"',
    content:
      'En el Gran Rollo de Isaías (1QIsaᵃ) de Qumrán, el versículo conserva el sustantivo אוֹר (or = luz), coincidiendo con la Septuaginta. Esto refuerza que la obra del Siervo culmina en vida y vindicación después de su muerte expiatoria.',
    topicId: 'topic-1',
    createdAt: '2026-11-19T16:20:00.000Z',
    updatedAt: '2026-11-19T16:20:00.000Z'
  },
  {
    id: 'note-2',
    bookId: 'jhn',
    bookName: 'Juan',
    chapter: 1,
    verse: 14,
    reference: 'Juan 1:14',
    verseText: 'Y aquel Verbo fue hecho carne, y habitó entre nosotros...',
    category: 'Homilética',
    title: 'Eskénosen y el Tabernáculo del Éxodo',
    content:
      'Excelente puente para predicación expositiva: así como la nube de gloria llenó el tabernáculo en Éxodo 40, el Logos eterno levantó su tienda en medio de nuestra fragilidad humana.',
    topicId: 'topic-2',
    createdAt: '2026-11-20T11:05:00.000Z',
    updatedAt: '2026-11-20T11:05:00.000Z'
  }
];

export const INITIAL_TOPICS: TopicalStudy[] = [
  {
    id: 'topic-1',
    title: 'El Siervo Sufriente y la Crítica Textual',
    subtitle: 'Análisis comparativo entre el Gran Rollo de Isaías (Qumrán) y el Texto Masorético',
    category: 'Cristología del Antiguo Testamento',
    thesis:
      'Los manuscritos de Qumrán demuestran la estabilidad milenaria de Isaías 53 y enriquecen la exégesis mesiánica mediante variantes preservadas en 1QIsaᵃ.',
    content:
      '1. Contexto histórico: cuarto cántico del Siervo (Is 52:13–53:12).\n2. Estructura quiástica: exaltación inicial (52:13) y vindicación final (53:10–12) enmarcan el sufrimiento vicario central (53:4–6).\n3. Hallazgo clave: la lectura "verá la luz" en 1QIsaᵃ (v. 11) conecta directamente con la resurrección.',
    linkedReferences: [
      {
        reference: 'Isaías 53:5',
        bookId: 'isa',
        chapter: 53,
        verse: 5,
        excerpt: 'Mas él herido fue por nuestras rebeliones, molido por nuestros pecados...'
      },
      {
        reference: 'Isaías 53:11',
        bookId: 'isa',
        chapter: 53,
        verse: 11,
        excerpt: 'Verá [la luz] de la aflicción de su alma, y quedará satisfecho...'
      }
    ],
    createdAt: '2026-11-18T12:00:00.000Z',
    updatedAt: '2026-11-19T16:20:00.000Z'
  },
  {
    id: 'topic-2',
    title: 'La Encarnación del Logos y la Teología de la Morada',
    subtitle: 'De Génesis 1 y el Tabernáculo hasta Juan 1:1–18',
    category: 'Teología Bíblica',
    thesis:
      'Juan teje deliberadamente el vocabulario de Génesis 1 y del Tabernáculo de Éxodo para presentar a Jesús como la presencia definitiva de Dios entre su pueblo.',
    content:
      '• En arjé ("En el principio", Jn 1:1) remite directamente a Bereshit (Gn 1:1).\n• Eskénosen ("puso su tabernáculo", Jn 1:14) traduce la presencia de la Shekinah.\n• Exegésato (Jn 1:18): Cristo es la interpretación viva del Padre invisible.',
    linkedReferences: [
      {
        reference: 'Génesis 1:1',
        bookId: 'gen',
        chapter: 1,
        verse: 1,
        excerpt: 'En el principio creó Dios los cielos y la tierra.'
      },
      {
        reference: 'Juan 1:14',
        bookId: 'jhn',
        chapter: 1,
        verse: 14,
        excerpt: 'Y aquel Verbo fue hecho carne, y habitó entre nosotros...'
      }
    ],
    createdAt: '2026-11-20T09:00:00.000Z',
    updatedAt: '2026-11-20T11:05:00.000Z'
  }
];
