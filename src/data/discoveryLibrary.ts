export interface DictionaryEntry {
  id: string;
  term: string;
  pronunciation: string;
  category: string;
  shortMeaning: string;
  fullExplanation: string;
  hiddenInsight: string;
  imageUrl?: string;
  imageCaption?: string;
  exampleVerse: {
    reference: string;
    text: string;
    bookId: string;
    chapter: number;
  };
}

export interface CustomCuriosity {
  id: string;
  title: string;
  era: string;
  category: string;
  summary: string;
  hiddenDetail: string;
  whyItMatters: string;
  verseRef: string;
  bookId: string;
  chapter: number;
  imageUrl: string;
  imageCaption: string;
}

export interface BibleLifeQuestion {
  id: string;
  question: string;
  category: string;
  shortAnswer: string;
  hiddenTruth: string;
  verses: Array<{
    reference: string;
    text: string;
    bookId: string;
    chapter: number;
  }>;
  dailyStep: string;
}

export interface HiddenTruthCard {
  id: string;
  kicker: string;
  title: string;
  commonReading: string;
  deeperDiscovery: string;
  reference: string;
  bookId: string;
  chapter: number;
}

export const DICTIONARY_ENTRIES: DictionaryEntry[] = [
  {
    id: 'dict-talento',
    term: 'Talento (Lingote y Peso Antiguo)',
    pronunciation: 'ta-LÉN-ton',
    category: 'Objetos y Economía Bíblica',
    shortMeaning: 'Lingote de plata u oro equivalente a unos 20 años de salario.',
    fullExplanation:
      'Hoy llamamos "talento" a una habilidad artística o deportiva, pero en la Biblia era la unidad de peso y dinero más grande del mundo antiguo (unos 34 kilos de metal precioso medidos en balanza).',
    hiddenInsight:
      'En la parábola de Jesús, el siervo que recibió "solo un talento" en realidad recibió una fortuna inmensa equivalente a casi 6.000 días de trabajo.',
    imageUrl: '/src/assets/images/custom_silver_talent_1795491698377.jpg',
    imageCaption: 'Fig. — Lingote de plata de un talento, pesas de piedra y balanza de bronce.',
    exampleVerse: {
      reference: 'Mateo 25:15',
      text: 'A uno dio cinco talentos, y a otro dos, y a otro uno, a cada uno conforme a su capacidad.',
      bookId: 'mat',
      chapter: 25,
    },
  },
  {
    id: 'dict-manto',
    term: 'Túnica, Manto y Flecos (Tzitzit)',
    pronunciation: 'tzi-TZIT',
    category: 'Vestimentas Bíblicas',
    shortMeaning: 'Vestimenta diaria de Israel con cordones azules para recordar la Palabra.',
    fullExplanation:
      'En tiempos de Jesús se vestía una túnica interior de lino (kitonet) ceñida con un cinturón de tela, y encima un manto exterior de lana. Por mandato de Números 15:38, las esquinas del manto llevaban flecos con un hilo azul teñido (tekhelet).',
    hiddenInsight:
      'Cuando la mujer enferma tocó "el borde del manto" de Jesús (Mt 9:20), tocó precisamente estos flecos sagrados (tzitzit) que simbolizaban la fidelidad a los mandamientos de Dios.',
    imageUrl: '/src/assets/images/custom_garments_sandals_1795491699254.jpg',
    imageCaption: 'Fig. — Túnica de lino, manto con flecos azules (tzitzit), cinto y sandalias de cuero.',
    exampleVerse: {
      reference: 'Mateo 9:20',
      text: 'Y he aquí una mujer enferma de flujo de sangre... se le acercó por detrás y tocó el borde de su manto.',
      bookId: 'mat',
      chapter: 9,
    },
  },
  {
    id: 'dict-jesed',
    term: 'Jesed (Misericordia)',
    pronunciation: 'je-SED',
    category: 'Palabra del Corazón de Dios',
    shortMeaning: 'Amor leal que nunca se rinde ni rompe su promesa.',
    fullExplanation:
      'Cuando la Biblia en español dice "misericordia" en el Antiguo Testamento, casi siempre traduce la palabra hebrea Jesed. No es solo sentir lástima por alguien, sino un amor fiel, comprometido y activo que permanece firme incluso cuando la otra persona falla.',
    hiddenInsight:
      'En el Salmo 23:6, David dice que el bien y el Jesed de Dios nos "seguirán" —en el original significa literalmente "nos perseguirán" como alguien que corre tras nosotros para cuidarnos.',
    exampleVerse: {
      reference: 'Salmos 23:6',
      text: 'Ciertamente el bien y la misericordia me seguirán todos los días de mi vida...',
      bookId: 'psa',
      chapter: 23,
    },
  },
  {
    id: 'dict-shalom',
    term: 'Shalom (Paz)',
    pronunciation: 'sha-LOM',
    category: 'Vida Cotidiana y Promesa',
    shortMeaning: 'Plenitud, bienestar completo y armonía en todo tu ser.',
    fullExplanation:
      'Para nosotros, "paz" suele significar simplemente que no haya guerra ni ruido. En el mundo bíblico, Shalom significa mucho más: que nada falte, que el corazón esté sano, las relaciones restauradas y la vida entera en orden bajo la bendición de Dios.',
    hiddenInsight:
      'En Isaías 53:5, "el castigo de nuestra paz fue sobre él" usa Shalom: Jesús no solo trajo calma emocional, sino restauración completa entre Dios, tú y tu prójimo.',
    exampleVerse: {
      reference: 'Isaías 53:5',
      text: 'El castigo de nuestra paz fue sobre él, y por su llaga fuimos nosotros curados.',
      bookId: 'isa',
      chapter: 53,
    },
  },
  {
    id: 'dict-abba',
    term: 'Abba (Padre cercano)',
    pronunciation: 'a-BÁ',
    category: 'Oración y Familia',
    shortMeaning: 'Forma cariñosa e íntima de llamar a papá en casa.',
    fullExplanation:
      'Era la palabra cotidiana en arameo que usaban los niños pequeños y los hijos adultos en Israel para dirigirse con respeto y ternura a su propio padre en la mesa familiar. Nadie en el judaísmo antiguo se atrevía a llamar así a Dios en oración.',
    hiddenInsight:
      'Jesús sorprendió a todos al orar diciendo "Abba" en Getsemaní, y Pablo explica en Romanos 8 que el Espíritu Santo nos da el mismo derecho de hablarle a Dios con esa confianza de hijos.',
    exampleVerse: {
      reference: 'Romanos 8:15',
      text: 'Habéis recibido el espíritu de adopción, por el cual clamamos: ¡Abba, Padre!',
      bookId: 'rom',
      chapter: 8,
    },
  },
  {
    id: 'dict-gracia',
    term: 'Járis (Gracia)',
    pronunciation: 'JA-ris',
    category: 'Salvación',
    shortMeaning: 'Regalo hermoso dado a quien no lo merece ni puede comprarlo.',
    fullExplanation:
      'En el griego común de la época de Jesús, járis significaba belleza, encanto o un favor generoso dado libremente sin esperar pago a cambio. En la Biblia describe el amor de Dios que nos salva por puro regalo, no por méritos propios.',
    hiddenInsight:
      'Efesios 2:8 aclara que incluso la salvación completa es "don de Dios" (regalo), quitando para siempre el peso de intentar ganar el cielo por esfuerzo humano.',
    exampleVerse: {
      reference: 'Efesios 2:8',
      text: 'Porque por gracia sois salvos por medio de la fe; y esto no de vosotros, pues es don de Dios.',
      bookId: 'eph',
      chapter: 2,
    },
  },
];

export const CUSTOMS_AND_CURIOSITIES: CustomCuriosity[] = [
  {
    id: 'cust-lavatorio',
    title: '¿Por qué era tan impactante que Jesús lavara los pies?',
    era: 'Siglo I d.C. · Judea y Galilea',
    category: 'Hospitalidad y Objetos Cotidianos',
    summary:
      'Las calles de Jerusalén no estaban pavimentadas y la gente caminaba con sandalias de cuero abiertas entre polvo y barro. Junto a la puerta siempre había un cántaro de barro y un lebrillo de piedra para lavarse al entrar.',
    hiddenDetail:
      'Era una tarea tan humilde que la ley judía de la época prohibía obligar incluso a un siervo hebreo a lavar los pies de otro; solo los sirvientes extranjeros o los niños pequeños lo hacían.',
    whyItMatters:
      'Cuando Jesús se ciñó la toalla de lino y tomó el lebrillo en la Última Cena, los discípulos quedaron asombrados porque el Maestro ocupó el lugar del último servidor de la casa.',
    verseRef: 'Juan 13:4–5',
    bookId: 'jhn',
    chapter: 13,
    imageUrl: '/src/assets/images/custom_foot_washing_1795491696362.jpg',
    imageCaption: 'Fig. 1 — Cántaro de barro, lebrillo de piedra caliza, toalla de lino y sandalias junto al umbral.',
  },
  {
    id: 'cust-vara-cayado',
    title: '¿Por qué el pastor llevaba dos palos distintos (vara y cayado)?',
    era: 'Antiguo Israel · Vida Pastoril',
    category: 'Oficios y Herramientas Antiguas',
    summary:
      'En el Salmo 23:4 David menciona dos instrumentos separados: "tu vara y tu cayado me infundirán aliento". No eran adornos ni la misma herramienta.',
    hiddenDetail:
      'La vara (shevet) era un garrote corto y pesado de roble con nudos en la punta para defender al rebaño de lobos y ladrones. El cayado (mishénet) era un bastón largo con gancho curvo para rescatar ovejas caídas en barrancos.',
    whyItMatters:
      'Significa que Dios usa su fuerza firme para defenderte del peligro y su ternura cercana para sacarte cuando resbalas.',
    verseRef: 'Salmos 23:4',
    bookId: 'psa',
    chapter: 23,
    imageUrl: '/src/assets/images/custom_shepherd_staff_1795491697200.jpg',
    imageCaption: 'Fig. 2 — Vara corta de defensa (shevet), cayado curvo de rescate (mishénet) y manto de lana.',
  },
  {
    id: 'cust-mesa-enemigos',
    title: 'El código sagrado de sentarse a la mesa en una tienda hebrea',
    era: 'Antiguo Cercano Oriente',
    category: 'Hospitalidad Antigua',
    summary:
      'En el Salmo 23:5 leemos: "Aderezas mesa delante de mí... unges mi cabeza con aceite; mi copa está rebosando". En el desierto antiguo, compartir pan y aceite bajo la tienda de pelo de cabra tenía fuerza de pacto.',
    hiddenDetail:
      'Una vez que el anfitrión ungía la cabeza del viajero fatigado con aceite perfumado y le servía copa llena hasta rebosar, quedaba obligado bajo código de honor a proteger la vida de ese huésped frente a sus perseguidores.',
    whyItMatters:
      'Dios no espera a que desaparezcan todos tus problemas para bendecirte: Él extiende su mesa de paz y honor justo en medio de las dificultades.',
    verseRef: 'Salmos 23:5',
    bookId: 'psa',
    chapter: 23,
    imageUrl: '/src/assets/images/custom_hospitality_table_1795491697542.jpg',
    imageCaption: 'Fig. 3 — Mesa baja de hospitalidad en tienda hebrea con pan sin levadura, frasco de aceite y copa rebosante.',
  },
  {
    id: 'cust-vestimentas',
    title: 'Cómo vestían en tiempos de Jesús: Túnica, Manto y Sandalias',
    era: 'Siglo I d.C. · Galilea y Judea',
    category: 'Vestimentas Bíblicas',
    summary:
      'La ropa bíblica tenía dos piezas clave: una túnica interior de lino o lana ligera (kitonet) sujetada con un cinto ancho, y un manto exterior grueso (simlá / tallit) que también servía de cobija por la noche.',
    hiddenDetail:
      'Las cuatro esquinas del manto llevaban flecos trenzados con hilo azul (tzitzit) ordenados en Números 15 para recordar los mandamientos al caminar. Y para correr o trabajar, se recogía la túnica larga dentro del cinto ("ceñir los lomos").',
    whyItMatters:
      'Explica pasajes como "el que quiera quitarte la túnica, déjale también el manto" (Mt 5:40) o por qué tocar el borde del manto de Jesús era un gesto de fe en las promesas de Dios.',
    verseRef: 'Mateo 5:40 · Mateo 9:20',
    bookId: 'mat',
    chapter: 5,
    imageUrl: '/src/assets/images/custom_garments_sandals_1795491699254.jpg',
    imageCaption: 'Fig. 4 — Túnica interior de lino, manto exterior con flecos azules (tzitzit), cinto tejido y sandalias.',
  },
  {
    id: 'cust-piedra-angular',
    title: 'El secreto de la piedra angular en los muros de Jerusalén',
    era: 'Construcción del Siglo I',
    category: 'Arquitectura y Objetos',
    summary:
      'Cuando Pablo dice en Efesios 2 que Cristo es "la principal piedra del ángulo", no habla de una placa decorativa de inauguración, sino de un enorme bloque tallado con cincel y plomada.',
    hiddenDetail:
      'En la arquitectura antigua sin cemento moderno, la piedra angular unía dos paredes perpendiculares y determinaba la escuadra, la nivelación y el peso de todo el edificio. Si fallaba, los muros se abrían y derrumbaban.',
    whyItMatters:
      'En Efesios 2:20, esas dos paredes distintas representan a judíos y gentiles (dos pueblos enfrentados por siglos) unidos firmemente en una sola casa gracias a Cristo.',
    verseRef: 'Efesios 2:20',
    bookId: 'eph',
    chapter: 2,
    imageUrl: '/src/assets/images/custom_cornerstone_arch_1795491699201.jpg',
    imageCaption: 'Fig. 5 — Piedra angular de caliza herodiana uniendo dos muros con cincel y plomada de bronce.',
  },
  {
    id: 'cust-monedas-balanza',
    title: 'Cómo se pesaba el dinero antiguo: Talentos, Siclos y Balanzas',
    era: 'Antiguo Testamento — Siglo I d.C.',
    category: 'Objetos Económicos',
    summary:
      'Durante gran parte de la historia bíblica, el valor de la plata y el oro no se contaba por billetes impresos, sino pesando lingotes o monedas en una balanza de dos platillos con pesas oficiales de piedra.',
    hiddenDetail:
      'La Biblia condena repetidamente "las pesas falsas" (Pr 11:1) porque algunos comerciantes llevaban dos juegos de piedras en su bolsa: una más pesada para cobrar y otra más liviana para pagar.',
    whyItMatters:
      'Entender la balanza y el enorme peso de un talento (34 kg de metal) revela la magnitud de la gracia en la parábola del rey que perdonó "diez mil talentos" (Mt 18:24): una deuda impagable de por vida.',
    verseRef: 'Mateo 18:24 · Proverbios 11:1',
    bookId: 'mat',
    chapter: 18,
    imageUrl: '/src/assets/images/custom_silver_talent_1795491698377.jpg',
    imageCaption: 'Fig. 6 — Lingote de talento de plata, balanza de bronce, pesas de piedra y monedas antiguas.',
  },
];

export const BIBLE_LIFE_QUESTIONS: BibleLifeQuestion[] = [
  {
    id: 'q-ansiedad',
    question: '¿Qué dice la Biblia acerca de la ansiedad y el miedo al futuro?',
    category: 'Paz Emocional',
    shortAnswer:
      'La Biblia no te culpa por sentir temor; te invita a entregarle tus cargas a un Dios que conoce tus necesidades diarias y camina contigo incluso en los valles más oscuros.',
    hiddenTruth:
      'En el Nuevo Testamento, la palabra griega para "afanarse" (merimnao) significa literalmente "tener la mente partida en pedazos". La paz de Dios funciona como un centinela militar que vigila la puerta de tu corazón.',
    verses: [
      {
        reference: 'Filipenses 4:6–7',
        text: 'Por nada estéis afanosos, sino sean conocidas vuestras peticiones delante de Dios en toda oración y ruego, con acción de gracias.',
        bookId: 'php',
        chapter: 4,
      },
      {
        reference: 'Salmos 23:4',
        text: 'Aunque ande en valle de sombra de muerte, no temeré mal alguno, porque tú estarás conmigo.',
        bookId: 'psa',
        chapter: 23,
      },
    ],
    dailyStep: 'Transforma hoy una preocupación específica en una oración concreta escrita y agradece por un detalle real de este día.',
  },
  {
    id: 'q-perdon',
    question: '¿Qué dice la Biblia acerca de perdonar cuando duele mucho?',
    category: 'Relaciones y Sanidad',
    shortAnswer:
      'Perdonar no significa fingir que no dolió ni justificar el daño recibido. Significa soltar el deseo de venganza y dejar la justicia en manos de Dios para no vivir atado al pasado.',
    hiddenTruth:
      'En el griego bíblico, la palabra "perdonar" (afíemi) significa "soltar una deuda" o "dejar ir a un prisionero", y al final descubres que el prisionero que sale libre eres tú.',
    verses: [
      {
        reference: 'Efesios 4:32',
        text: 'Antes sed benignos unos con otros, misericordiosos, perdonándoos unos a otros, como Dios también os perdonó a vosotros en Cristo.',
        bookId: 'eph',
        chapter: 4,
      },
      {
        reference: 'Romanos 8:1',
        text: 'Ahora, pues, ninguna condenación hay para los que están en Cristo Jesús.',
        bookId: 'rom',
        chapter: 8,
      },
    ],
    dailyStep: 'Recuerda primero cuánto te ha perdonado Dios gratuitamente; desde esa paz, decide entregar hoy el rencor en oración.',
  },
  {
    id: 'q-proposito',
    question: '¿Qué dice la Biblia acerca del propósito de mi vida y mi valor?',
    category: 'Identidad',
    shortAnswer:
      'Desde el primer capítulo de la Biblia se afirma que cada ser humano lleva la imagen de Dios mismo y fue creado con dignidad irrepetible y buenas obras preparadas por delante.',
    hiddenTruth:
      'En el Cercano Oriente antiguo solo los reyes eran llamados "imagen de dios". Génesis 1:27 democratiza esa dignidad: todo hombre y toda mujer común lleva la corona de representar a Dios en la tierra.',
    verses: [
      {
        reference: 'Génesis 1:27',
        text: 'Y creó Dios al hombre a su imagen, a imagen de Dios lo creó; varón y hembra los creó.',
        bookId: 'gen',
        chapter: 1,
      },
      {
        reference: 'Efesios 2:10',
        text: 'Porque somos hechura suya, creados en Cristo Jesús para buenas obras, las cuales Dios preparó de antemano...',
        bookId: 'eph',
        chapter: 2,
      },
    ],
    dailyStep: 'Sirve hoy con excelencia y cariño en lo pequeño que tienes enfrente: allí es donde empieza tu propósito diario.',
  },
  {
    id: 'q-sufrimiento',
    question: '¿Qué dice la Biblia acerca del sufrimiento y las pruebas difíciles?',
    category: 'Esperanza y Fortaleza',
    shortAnswer:
      'La Biblia es profundamente honesta sobre el dolor humano: Dios no siempre evita las tormentas, pero promete que nada podrá separarte de su amor y que Él puede transformar aun lo amargo en bien.',
    hiddenTruth:
      'Romanos 8:28 no dice que todo lo malo que pasa sea bueno, sino que Dios "hace cooperar" (synergeí, raíz de sinergia) todas las piezas —incluso las rotas— hacia un propósito redentor.',
    verses: [
      {
        reference: 'Romanos 8:28',
        text: 'Y sabemos que a los que aman a Dios, todas las cosas les ayudan a bien...',
        bookId: 'rom',
        chapter: 8,
      },
      {
        reference: 'Isaías 53:3',
        text: 'Varón de dolores, experimentado en quebranto...',
        bookId: 'isa',
        chapter: 53,
      },
    ],
    dailyStep: 'Recuerda que Jesús mismo fue llamado "varón de dolores": Él entiende exactamente lo que sientes hoy sin juzgarte.',
  },
  {
    id: 'q-dinero',
    question: '¿Qué dice la Biblia acerca del dinero, el trabajo y la provisión?',
    category: 'Trabajo y Mayordomía',
    shortAnswer:
      'El dinero en sí mismo no es malo; es una herramienta que debe servir al amor y a la generosidad, nunca convertirse en el dueño de tu tranquilidad ni en motivo de codicia.',
    hiddenTruth:
      'En 1 Timoteo 6:10 no dice que el dinero sea la raíz de todos los males, sino "el amor al dinero" —es decir, poner nuestra seguridad última en las riquezas en vez de en Dios.',
    verses: [
      {
        reference: 'Salmos 23:1',
        text: 'Jehová es mi pastor; nada me faltará.',
        bookId: 'psa',
        chapter: 23,
      },
      {
        reference: '1 Timoteo 6:10',
        text: 'Porque raíz de todos los males es el amor al dinero...',
        bookId: '1ti',
        chapter: 6,
      },
    ],
    dailyStep: 'Practica esta semana un acto concreto de generosidad alegre hacia alguien que no pueda devolvértelo.',
  },
  {
    id: 'q-decisiones',
    question: '¿Qué dice la Biblia acerca de cómo tomar decisiones sabias?',
    category: 'Sabiduría Práctica',
    shortAnswer:
      'Dios no juega a esconder su voluntad: promete dar sabiduría con generosidad a quien la pide con corazón sincero, guiándonos mediante su Palabra, la paz interior y el consejo prudente.',
    hiddenTruth:
      'En Santiago 1:5 dice que Dios da sabiduría "sin reproche": nunca te regaña ni se molesta cuando le preguntas una y otra vez qué camino tomar.',
    verses: [
      {
        reference: 'Santiago 1:5',
        text: 'Y si alguno de vosotros tiene falta de sabiduría, pídala a Dios, el cual da a todos abundantemente y sin reproche...',
        bookId: 'jas',
        chapter: 1,
      },
      {
        reference: 'Proverbios 3:5–6',
        text: 'Fíate de Jehová de todo tu corazón, y no te apoyes en tu propia prudencia.',
        bookId: 'pro',
        chapter: 3,
      },
    ],
    dailyStep: 'Antes de decidir algo importante, ora pidiendo claridad, revisa si honra a Dios y escucha a una persona madura y confiable.',
  },
];

export const HIDDEN_TRUTHS_SPOTLIGHT: HiddenTruthCard[] = [
  {
    id: 'ht-isa53',
    kicker: 'Hallazgo en los Rollos del Mar Muerto · 1QIsaᵃ',
    title: 'La palabra escondida en Isaías 53:11: "Verá la luz"',
    commonReading:
      'En biblias clásicas leemos: "Verá el fruto de la aflicción de su alma, y quedará satisfecho".',
    deeperDiscovery:
      'En 1947, el antiguo Rollo de Isaías hallado en las cuevas de Qumrán (copiado 125 años antes de Cristo) reveló que la frase original incluía una palabra hermosa: "Después de su angustia, verá la luz y quedará satisfecho" —un anuncio clarísimo de resurrección tras la cruz.',
    reference: 'Isaías 53:11',
    bookId: 'isa',
    chapter: 53,
  },
  {
    id: 'ht-jn1',
    kicker: 'Papiros del Siglo II · P66 y Códice Sinaítico',
    title: 'Jesús es la "explicación visible" de Dios en Juan 1:18',
    commonReading:
      'Leemos: "A Dios nadie le vio jamás; el unigénito Hijo... él le ha dado a conocer".',
    deeperDiscovery:
      'La palabra griega usada al final es "exegésato" (de donde viene "exégesis"): Jesús es el intérprete perfecto de Dios. Además, los manuscritos más antiguos dicen literalmente "el unigénito Dios que está en el pecho del Padre".',
    reference: 'Juan 1:18',
    bookId: 'jhn',
    chapter: 1,
  },
  {
    id: 'ht-gen1',
    kicker: 'Hebreo Original · Génesis 1:2',
    title: 'El Espíritu de Dios "aleteaba" como un ave sobre su nido',
    commonReading:
      'Leemos: "Y el Espíritu de Dios se movía sobre la faz de las aguas".',
    deeperDiscovery:
      'El verbo hebreo "merajefet" describe el aleteo protector y cálido de un ave sobre sus crías para darles vida. Desde la segunda línea de la Biblia, Dios se muestra como un Creador tierno y cercano.',
    reference: 'Génesis 1:2',
    bookId: 'gen',
    chapter: 1,
  },
];
