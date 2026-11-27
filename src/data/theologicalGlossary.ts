export type GlossaryCategory =
  | 'Salvación'
  | 'Lectura Bíblica'
  | 'Manuscritos'
  | 'Vida Cristiana';

export interface GlossaryTerm {
  id: string;
  term: string;
  pronunciation: string;
  originalRoot: string;
  category: GlossaryCategory;
  simpleDefinition: string;
  everydayAnalogy: string;
  keyVerse: {
    reference: string;
    text: string;
    bookId: string;
    chapter: number;
  };
}

export const THEOLOGICAL_GLOSSARY: GlossaryTerm[] = [
  {
    id: 'glos-exegesis',
    term: 'Exégesis',
    pronunciation: 'ek-SÉ-je-sis',
    originalRoot: 'Griego: exēgeomai (sacar a la luz / explicar)',
    category: 'Lectura Bíblica',
    simpleDefinition:
      'Es leer un pasaje bíblico preguntando primero qué quiso decir su autor original a las personas de su época, en lugar de inventar significados propios.',
    everydayAnalogy:
      'Como leer una carta de tu abuelo entendiendo cómo vivía en su tiempo, antes de aplicar su consejo a tu vida hoy.',
    keyVerse: {
      reference: 'Nehemías 8:8',
      text: 'Y leían en el libro de la ley de Dios claramente, y ponían el sentido, de modo que entendiesen la lectura.',
      bookId: 'neh',
      chapter: 8,
    },
  },
  {
    id: 'glos-hermeneutica',
    term: 'Hermenéutica',
    pronunciation: 'er-me-NÉU-ti-ka',
    originalRoot: 'Griego: hermēneuō (interpretar con claridad)',
    category: 'Lectura Bíblica',
    simpleDefinition:
      'Son las reglas sencillas de sentido común para entender bien la Biblia: leer el versículo dentro de su capítulo y distinguir si es poesía, historia o consejo directo.',
    everydayAnalogy:
      'Como saber que un poema de amor no se lee igual que una receta de cocina o un manual de instrucciones.',
    keyVerse: {
      reference: '2 Timoteo 2:15',
      text: 'Procura con diligencia presentarte a Dios aprobado, como obrero que no tiene de qué avergonzarse, que usa bien la palabra de verdad.',
      bookId: '2ti',
      chapter: 2,
    },
  },
  {
    id: 'glos-justificacion',
    term: 'Justificación',
    pronunciation: 'jus-ti-fi-ka-SIÓN',
    originalRoot: 'Griego: dikaióō (declarar inocente o justo)',
    category: 'Salvación',
    simpleDefinition:
      'Es el acto en el que Dios perdona todas tus culpas y te declara completamente limpio ante Él, como si nunca hubieras fallado, gracias a Jesús.',
    everydayAnalogy:
      'Es como llegar ante un juez siendo culpable de una deuda enorme, y que alguien pague todo por ti para que salgas con el expediente en blanco.',
    keyVerse: {
      reference: 'Romanos 5:1',
      text: 'Justificados, pues, por la fe, tenemos paz para con Dios por medio de nuestro Señor Jesucristo.',
      bookId: 'rom',
      chapter: 5,
    },
  },
  {
    id: 'glos-santificacion',
    term: 'Santificación',
    pronunciation: 'san-ti-fi-ka-SIÓN',
    originalRoot: 'Hebreo: qadash / Griego: hagiazō (apartar para Dios)',
    category: 'Vida Cristiana',
    simpleDefinition:
      'No significa ser perfecto ni vivir aislado, sino ir cambiando paso a paso con ayuda de Dios para amar más, perdonar mejor y parecerte cada día más a Jesús.',
    everydayAnalogy:
      'Como restaurar una casa antigua poco a poco: ya tiene nuevo dueño desde el primer día, y cada semana queda más limpia y luminosa.',
    keyVerse: {
      reference: '1 Tesalonicenses 5:23',
      text: 'Y el mismo Dios de paz os santifique por completo...',
      bookId: '1th',
      chapter: 5,
    },
  },
  {
    id: 'glos-expiacion',
    term: 'Expiación / Propiciación',
    pronunciation: 'eks-pia-SIÓN',
    originalRoot: 'Hebreo: kippúr (cubrir / borrar la falta)',
    category: 'Salvación',
    simpleDefinition:
      'Significa borrar por completo la mancha del error humano y quitar la barrera que nos separaba de Dios, logrando paz y abrazo entre Dios y nosotros.',
    everydayAnalogy:
      'Como limpiar por completo una deuda rota y reparar la amistad para que no quede rencor ni distancia.',
    keyVerse: {
      reference: '1 Juan 2:2',
      text: 'Y él es la propiciación por nuestros pecados; y no solamente por los nuestros, sino también por los de todo el mundo.',
      bookId: '1jn',
      chapter: 2,
    },
  },
  {
    id: 'glos-redencion',
    term: 'Redención',
    pronunciation: 're-den-SIÓN',
    originalRoot: 'Griego: apolytrōsis (pagar el rescate para liberar)',
    category: 'Salvación',
    simpleDefinition:
      'Comprar la libertad de alguien que estaba atrapado o esclavizado y devolverle su dignidad y hogar sin que deba nada.',
    everydayAnalogy:
      'Como pagar la fianza o el rescate total de un familiar secuestrado para traerlo sano y libre de regreso a casa.',
    keyVerse: {
      reference: 'Efesios 1:7',
      text: 'En quien tenemos redención por su sangre, el perdón de pecados según las riquezas de su gracia.',
      bookId: 'eph',
      chapter: 1,
    },
  },
  {
    id: 'glos-pacto',
    term: 'Pacto (Berit)',
    pronunciation: 'be-RIT',
    originalRoot: 'Hebreo: בְּרִית (compromiso solemne de familia)',
    category: 'Lectura Bíblica',
    simpleDefinition:
      'Mucho más fuerte que un contrato comercial: es una promesa de lealtad para toda la vida donde Dios se compromete a cuidarte y ser tu familia.',
    everydayAnalogy:
      'No es como firmar un contrato de telefonía con letra pequeña, sino como una promesa de matrimonio o adopción donde uno dice: "Siempre estaré contigo".',
    keyVerse: {
      reference: 'Génesis 17:7',
      text: 'Y estableceré mi pacto entre mí y ti, y tu descendencia después de ti en sus generaciones, por pacto perpetuo.',
      bookId: 'gen',
      chapter: 17,
    },
  },
  {
    id: 'glos-gracia',
    term: 'Gracia (Járis)',
    pronunciation: 'JA-ris',
    originalRoot: 'Griego: χάρις (regalo inmerecido / favor hermoso)',
    category: 'Salvación',
    simpleDefinition:
      'Un regalo bueno y generoso que Dios te da por puro amor, sin que hayas hecho méritos para ganarlo ni puedas pagarlo nunca.',
    everydayAnalogy:
      'Recibir una casa completamente pagada el día que menos lo merecías, solo porque alguien te ama de verdad.',
    keyVerse: {
      reference: 'Efesios 2:8',
      text: 'Porque por gracia sois salvos por medio de la fe; y esto no de vosotros, pues es don de Dios.',
      bookId: 'eph',
      chapter: 2,
    },
  },
  {
    id: 'glos-arrepentimiento',
    term: 'Arrepentimiento (Metanoia)',
    pronunciation: 'me-ta-NOI-a',
    originalRoot: 'Griego: μετάνοια (cambiar de mente y dirección)',
    category: 'Vida Cristiana',
    simpleDefinition:
      'No es solo llorar por sentir culpa; es dar un giro de 180 grados en la forma de pensar y caminar en sentido opuesto hacia Dios.',
    everydayAnalogy:
      'Como darte cuenta de que tomaste la carretera equivocada, dar la vuelta en U y tomar por fin la ruta correcta hacia tu destino.',
    keyVerse: {
      reference: 'Hechos 3:19',
      text: 'Así que, arrepentíos y convertíos, para que sean borrados vuestros pecados...',
      bookId: 'act',
      chapter: 3,
    },
  },
  {
    id: 'glos-encarnacion',
    term: 'Encarnación',
    pronunciation: 'en-kar-na-SIÓN',
    originalRoot: 'Latín/Griego: hacerse carne humana (Juan 1:14)',
    category: 'Salvación',
    simpleDefinition:
      'Significa que Dios no se quedó lejos mirando desde el cielo, sino que se hizo un ser humano real en Jesús, con hambre, cansancio, alegría y lágrimas como nosotros.',
    everydayAnalogy:
      'Como un rey que deja su palacio y se viste de obrero para vivir en el mismo barrio que su pueblo y comprender sus luchas desde adentro.',
    keyVerse: {
      reference: 'Juan 1:14',
      text: 'Y aquel Verbo fue hecho carne, y habitó entre nosotros (y vimos su gloria...).',
      bookId: 'jhn',
      chapter: 1,
    },
  },
  {
    id: 'glos-masoretico',
    term: 'Texto Masorético',
    pronunciation: 'ma-so-RÉ-ti-ko',
    originalRoot: 'Hebreo: Masorá (transmisión fiel del texto)',
    category: 'Manuscritos',
    simpleDefinition:
      'Es la copia hebrea tradicional del Antiguo Testamento cuidada letra por letra durante siglos por escribas judíos llamados masoretas, quienes añadieron puntitos para saber cómo pronunciar cada palabra.',
    everydayAnalogy:
      'Como archivistas dedicados que contaban cada letra de cada página para asegurarse de no perder ni una sola coma al copiar libros antiguos a mano.',
    keyVerse: {
      reference: 'Salmos 12:6',
      text: 'Las palabras de Jehová son palabras limpias, como plata refinada en horno de tierra...',
      bookId: 'psa',
      chapter: 12,
    },
  },
  {
    id: 'glos-septuaginta',
    term: 'Septuaginta (LXX)',
    pronunciation: 'sep-tua-JIN-ta',
    originalRoot: 'Latín: setenta (traducción griega antigua)',
    category: 'Manuscritos',
    simpleDefinition:
      'Fue la primera gran traducción del Antiguo Testamento del hebreo al griego (siglo III a.C.), la Biblia que más leían y citaban Jesús y los apóstoles porque casi todos hablaban griego.',
    everydayAnalogy:
      'Como la primera traducción mundial de la Biblia a un idioma común para que millones de personas fuera de Israel pudieran entenderla.',
    keyVerse: {
      reference: 'Lucas 4:18',
      text: 'El Espíritu del Señor está sobre mí, por cuanto me ha ungido para dar buenas nuevas a los pobres...',
      bookId: 'luk',
      chapter: 4,
    },
  },
  {
    id: 'glos-koine',
    term: 'Griego Koiné',
    pronunciation: 'koi-NÉ',
    originalRoot: 'Griego: κοινή (lengua común de la calle)',
    category: 'Manuscritos',
    simpleDefinition:
      'No era el griego difícil de los filósofos, sino el idioma cotidiano de comerciantes, pescadores y familias en el siglo I. Por eso el Nuevo Testamento se escribió para que cualquiera lo entendiera.',
    everydayAnalogy:
      'Es como escribir un libro hoy en el español sencillo que hablan todos en la plaza, en lugar de usar lenguaje complicado de abogados.',
    keyVerse: {
      reference: 'Marcos 12:37',
      text: '...y gran multitud del pueblo le oía de buena gana.',
      bookId: 'mrk',
      chapter: 12,
    },
  },
  {
    id: 'glos-escatologia',
    term: 'Escatología',
    pronunciation: 'es-ka-to-lo-JÍ-a',
    originalRoot: 'Griego: éschatos (lo último / la meta final)',
    category: 'Lectura Bíblica',
    simpleDefinition:
      'Es lo que enseña la Biblia sobre el futuro final de la historia: la esperanza de que Dios renovará el mundo, secará toda lágrima y hará justicia definitiva.',
    everydayAnalogy:
      'Como conocer el último capítulo esperanzador de un libro para no rendirse cuando el capítulo actual está difícil.',
    keyVerse: {
      reference: 'Apocalipsis 21:4',
      text: 'Enjugará Dios toda lágrima de los ojos de ellos; y ya no habrá muerte, ni habrá más llanto...',
      bookId: 'rev',
      chapter: 21,
    },
  },
  {
    id: 'glos-misericordia',
    term: 'Misericordia (Jesed)',
    pronunciation: 'je-SED',
    originalRoot: 'Hebreo: חֶסֶד (amor leal que nunca falla)',
    category: 'Vida Cristiana',
    simpleDefinition:
      'Más que sentir pena por alguien que sufre, es decidir ayudarlo activamente con fidelidad constante, incluso cuando no puede devolverte el favor.',
    everydayAnalogy:
      'Como un amigo que no solo dice "qué pena tu problema", sino que llega temprano con comida, ayuda y compañía hasta que te recuperas.',
    keyVerse: {
      reference: 'Lamentaciones 3:22',
      text: 'Por la misericordia de Jehová no hemos sido consumidos, porque nunca decayeron sus misericordias.',
      bookId: 'lam',
      chapter: 3,
    },
  },
  {
    id: 'glos-soberania',
    term: 'Soberanía de Dios',
    pronunciation: 'so-be-ra-NÍ-a',
    originalRoot: 'Biblia: Rey sobre toda circunstancia (Salmo 103:19)',
    category: 'Vida Cristiana',
    simpleDefinition:
      'Significa que Dios sigue teniendo el control amoroso del universo y nada ocurre por accidente fuera de su alcance, incluso en días confusos.',
    everydayAnalogy:
      'Como viajar en un avión durante una tormenta sabiendo que el piloto experto tiene el control total del vuelo y conoce la ruta segura.',
    keyVerse: {
      reference: 'Romanos 8:28',
      text: 'Y sabemos que a los que aman a Dios, todas las cosas les ayudan a bien...',
      bookId: 'rom',
      chapter: 8,
    },
  },
];
