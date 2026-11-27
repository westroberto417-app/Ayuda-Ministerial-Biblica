import { BibleChapterData } from '../types/bible';

export const SCHOLARLY_CORPUS: Record<string, BibleChapterData> = {
  'gen-1': {
    bookId: 'gen',
    bookName: 'Génesis',
    chapter: 1,
    testament: 'AT',
    historicalContext:
      'Relato cosmológico fundacional del Pentateuco. Contrastado frente a mitologías del Antiguo Cercano Oriente (como Enuma Elish), afirma la creación ex nihilo por la palabra soberana de Elohim, sin teomaquia ni dualismo.',
    primaryManuscript: 'Códice de Leningrado B19ᴬ (1008 d.C.) · 4QGen-b (Qumrán) · Septuaginta (LXX)',
    source: 'corpus',
    verses: [
      {
        verse: 1,
        rvr1960: 'En el principio creó Dios los cielos y la tierra.',
        diarioVivir: 'En el principio, Dios creó los cielos y la tierra.',
        diarioVivirNote:
          'Este versículo establece el fundamento de toda la Escritura: Dios es eterno, personal y creador soberano. La materia no es eterna ni divina; toda la realidad depende de la voluntad creadora de Dios.',
        tla: 'Cuando Dios comenzó a crear el cielo y la tierra,',
        originalScript: 'בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ׃',
        originalTranslit: 'Bereshit bará Elohim et ha-shamayim ve-et ha-arets',
        originalLanguage: 'Hebreo',
        manuscriptWitness: 'TM Leningrado B19ᴬ · 4QGenᵇ · LXX (Ἐν ἀρχῇ)',
        lexicon: [
          {
            word: 'בְּרֵאשִׁית',
            transliteration: 'Bereshit',
            strong: 'H7225',
            morphology: 'Prep. בְּ + Sust. fem. sing. constructo/absoluto',
            gloss: 'En el principio',
            semanticNote:
              'Marca el inicio absoluto del tiempo y del cosmos creado. Rashi y Rashbam discuten si funciona como estado constructo ("Al comenzar Dios a crear...", reflejado en TLA) o absoluto ("En el principio...", RVR1960 y LXX).'
          },
          {
            word: 'בָּרָא',
            transliteration: 'Bará',
            strong: 'H1254',
            morphology: 'Verbo Qal Perfecto 3ª masc. sing.',
            gloss: 'creó',
            semanticNote:
              'En forma Qal, en el Antiguo Testamento tiene exclusivamente a Dios como sujeto gramatical. Denota acción soberana, novedosa e incomparable.'
          },
          {
            word: 'אֱלֹהִים',
            transliteration: 'Elohim',
            strong: 'H430',
            morphology: 'Sust. masc. plural con verbo en singular',
            gloss: 'Dios',
            semanticNote:
              'Plural de majestad o plenitud unido a un verbo en singular (bará), afirmando simultáneamente la trascendencia absoluta y la unidad del Creador.'
          }
        ],
        variants: [
          {
            witness: 'Texto Masorético (Leningrado B19ᴬ)',
            date: '1008 d.C.',
            reading: 'בְּרֵאשִׁית בָּרָא אֱלֹהִים (vocalización masorética be-)',
            significance: 'Sustenta la traducción tradicional "En el principio creó Dios" como cláusula independiente.'
          },
          {
            witness: '4QGenᵇ (Qumrán) y Septuaginta (LXX)',
            date: 'c. 100 a.C. / III a.C.',
            reading: 'Ἐν ἀρχῇ ἐποίησεν ὁ θεός',
            significance: 'Confirma estabilidad consonántica notable entre los rollos del Mar Muerto y el texto masorético medieval.'
          }
        ]
      },
      {
        verse: 2,
        rvr1960: 'Y la tierra estaba desordenada y vacía, y las tinieblas estaban sobre la faz del abismo, y el Espíritu de Dios se movía sobre la faz de las aguas.',
        diarioVivir: 'La tierra no tenía forma y estaba vacía, y la oscuridad cubría las aguas profundas; y el Espíritu de Dios se movía en el aire sobre la superficie de las aguas.',
        diarioVivirNote:
          'La presencia del Espíritu de Dios sobre el caos primordial muestra que el desorden no escapa al control divino. Antes de hablar orden, el Espíritu ya está preparando la vida.',
        tla: 'todo era confusión y no había nada en la tierra. Las tinieblas cubrían los abismos mientras el espíritu de Dios aleteaba sobre la superficie de las aguas.',
        originalScript: 'וְהָאָרֶץ הָיְתָה תֹהוּ וָבֹהוּ וְחֹשֶׁךְ עַל־פְּנֵי תְהוֹם וְרוּחַ אֱלֹהִים מְרַחֶפֶת עַל־פְּנֵי הַמָּיִם׃',
        originalTranslit: 'Ve-ha-arets hayetah tohu va-vohu ve-joshek al-pené tehom ve-ruaj Elohim merajefet al-pené ha-mayim',
        originalLanguage: 'Hebreo',
        manuscriptWitness: 'TM Leningrado B19ᴬ · 4QGenᵍ · LXX',
        lexicon: [
          {
            word: 'תֹהוּ וָבֹהוּ',
            transliteration: 'Tohu va-vohu',
            strong: 'H8414 / H922',
            morphology: 'Endíadis sustantiva aliterativa',
            gloss: 'desordenada y vacía / sin forma y deshabitada',
            semanticNote:
              'Describe una tierra aún inhabitable e improductiva (no necesariamente caos moral), que Dios estructurará en los días 1–3 (forma) y poblará en los días 4–6 (plenitud).'
          },
          {
            word: 'רוּחַ אֱלֹהִים',
            transliteration: 'Ruaj Elohim',
            strong: 'H7307',
            morphology: 'Sust. fem. constructo + Elohim',
            gloss: 'Espíritu / Aliento de Dios',
            semanticNote:
              'Ruaj significa viento, aliento y Espíritu. El participio Piel merajefet ("se cernía / aleteaba", cf. Dt 32:11) evoca el cuidado maternal de un ave sobre su nido.'
          }
        ]
      },
      {
        verse: 3,
        rvr1960: 'Y dijo Dios: Sea la luz; y fue la luz.',
        diarioVivir: 'Entonces Dios dijo: «Que haya luz»; y hubo luz.',
        diarioVivirNote:
          'Dios crea mediante su palabra eficaz. No necesita luchar contra fuerzas opositoras ni manipular materiales preexistentes; su decreto produce existencia inmediata.',
        tla: 'Entonces Dios dijo: «¡Que haya luz!» Y hubo luz.',
        originalScript: 'וַיֹּאמֶר אֱלֹהִים יְהִי אוֹר וַיְהִי־אוֹר׃',
        originalTranslit: 'Vayomer Elohim yehi or vayehi-or',
        originalLanguage: 'Hebreo',
        manuscriptWitness: 'TM Leningrado B19ᴬ · LXX (Γενηθήτω φῶς)',
        lexicon: [
          {
            word: 'יְהִי אוֹר',
            transliteration: 'Yehi or',
            strong: 'H1961 / H216',
            morphology: 'Verbo Qal Yusivo + Sust. masc. sing.',
            gloss: 'Sea la luz',
            semanticNote:
              'La asonancia entre yehi ("sea") y vayehi ("y fue") subraya la correspondencia instantánea entre la palabra divina y la realidad histórica.'
          }
        ]
      },
      {
        verse: 26,
        rvr1960: 'Entonces dijo Dios: Hagamos al hombre a nuestra imagen, conforme a nuestra semejanza; y señoree en los peces del mar, en las aves de los cielos, en las bestias, en toda la tierra, y en todo animal que se arrastra sobre la tierra.',
        diarioVivir: 'Entonces Dios dijo: «Hagamos a los seres humanos a nuestra imagen, para que sean como nosotros. Ellos reinarán sobre los peces del mar, las aves del cielo, los animales domésticos, todos los animales salvajes de la tierra y los animales pequeños que corren por el suelo».',
        diarioVivirNote:
          'La expresión "a nuestra imagen" otorga dignidad inviolable a todo ser humano. Ser portadores de la imago Dei implica capacidad relacional, racionalidad, responsabilidad moral y mayordomía delegada sobre la creación.',
        tla: 'Y dijo: «¡Hagamos ahora al ser humano! Se parecerá a nosotros, y tendrá poder sobre los peces, las aves, los animales domésticos y los salvajes, y sobre los que se arrastran por el suelo».',
        originalScript: 'וַיֹּאמֶר אֱלֹהִים נַעֲשֶׂה אָדָם בְּצַלְמֵנוּ כִּדְמוּתֵנוּ וְיִרְדוּ בִדְגַת הַיָּם וּבְעוֹף הַשָּׁמַיִם וּבַבְּהֵמָה וּבְכָל־הָאָרֶץ וּבְכָל־הָרֶמֶשׂ הָרֹמֵשׂ עַל־הָאָרֶץ׃',
        originalTranslit: 'Vayomer Elohim naaseh adam betsalmenu kidmutenu...',
        originalLanguage: 'Hebreo',
        manuscriptWitness: 'TM Leningrado B19ᴬ · 4QGenᵇ · LXX',
        lexicon: [
          {
            word: 'בְּצַלְמֵנוּ',
            transliteration: 'Betsalmenu',
            strong: 'H6754',
            morphology: 'Prep. בְּ + Sust. tselem + sufijo 1ª plural',
            gloss: 'a nuestra imagen',
            semanticNote:
              'En el Cercano Oriente, el rey erigía su tselem (imagen/estatua) en territorios lejanos como signo de autoridad representativa. La humanidad entera es constituida representante real de Dios.'
          },
          {
            word: 'כִּדְמוּתֵנוּ',
            transliteration: 'Kidmutenu',
            strong: 'H1823',
            morphology: 'Prep. כְּ + Sust. demut + sufijo 1ª plural',
            gloss: 'conforme a nuestra semejanza',
            semanticNote:
              'Complementa y matiza a tselem: el ser humano refleja a Dios como semejanza viviente, no como deidad autónoma.'
          }
        ]
      },
      {
        verse: 27,
        rvr1960: 'Y creó Dios al hombre a su imagen, a imagen de Dios lo creó; varón y hembra los creó.',
        diarioVivir: 'Así que Dios creó a los seres humanos a su propia imagen. A imagen de Dios los creó; hombre y mujer los creó.',
        diarioVivirNote:
          'Tanto el hombre como la mujer portan igualmente la imagen de Dios desde el origen. El diseño binario complementario refleja la comunión para la cual fue creada la humanidad.',
        tla: 'Cuando Dios creó al ser humano, lo creó a su imagen; varón y mujer los creó,',
        originalScript: 'וַיִּבְרָא אֱלֹהִים אֶת־הָאָדָם בְּצַלְמוֹ בְּצֶלֶם אֱלֹהִים בָּרָא אֹתוֹ זָכָר וּנְקֵבָה בָּרָא אֹתָם׃',
        originalTranslit: 'Vayivrá Elohim et-ha-adam betsalmo betselem Elohim bará otó zakar u-nekevah bará otam',
        originalLanguage: 'Hebreo',
        manuscriptWitness: 'TM Leningrado B19ᴬ · LXX',
        lexicon: [
          {
            word: 'הָאָדָם',
            transliteration: 'Ha-adam',
            strong: 'H120',
            morphology: 'Artículo + Sust. colectivo',
            gloss: 'el ser humano / la humanidad',
            semanticNote:
              'El artículo determinado convierte a adam en término colectivo ("la humanidad"), por lo que el final del verso usa el pronombre plural "los creó" (otam).'
          }
        ]
      }
    ]
  },

  'psa-23': {
    bookId: 'psa',
    bookName: 'Salmos',
    chapter: 23,
    testament: 'AT',
    historicalContext:
      'Salmo de confianza atribuido a David (Mizmor le-David). Combina dos metáforas centrales de la vida pastoral y palaciega del antiguo Israel: el Pastor que guía por wadis escarpados y el Anfitrión sagrado que protege al huésped en su tienda.',
    primaryManuscript: 'Códice de Leningrado B19ᴬ · Códice de Alepo · 4QPsᶜ y 11QPsᵃ (Qumrán)',
    source: 'corpus',
    verses: [
      {
        verse: 1,
        rvr1960: 'Jehová es mi pastor; nada me faltará.',
        diarioVivir: 'El Señor es mi pastor; tengo todo lo que necesito.',
        diarioVivirNote:
          'David conocía por experiencia propia los peligros que enfrenta una oveja indefensa. Al llamar a Dios "mi pastor", declara dependencia personal, no solo nacional.',
        tla: 'Dios es mi pastor, nada me falta.',
        originalScript: 'מִזְמוֹר לְדָוִד יְהוָה רֹעִי לֹא אֶחְסָר׃',
        originalTranslit: 'Mizmor le-David; YHWH roí, lo ejsar',
        originalLanguage: 'Hebreo',
        manuscriptWitness: 'TM Alepo · Leningrado B19ᴬ · 4QPsᶜ',
        lexicon: [
          {
            word: 'יְהוָה',
            transliteration: 'YHWH',
            strong: 'H3068',
            morphology: 'Tetragrámaton — Nombre del Pacto',
            gloss: 'Jehová / El Señor',
            semanticNote:
              'Nombre pactual revelado a Moisés en Éxodo 3:14. En los manuscritos de Qumrán a veces se escribía en escritura paleohebrea por reverencia.'
          },
          {
            word: 'רֹעִי',
            transliteration: 'Roí',
            strong: 'H7462',
            morphology: 'Participio Qal + sufijo 1ª sing.',
            gloss: 'el que me pastorea / mi pastor',
            semanticNote:
              'Más que un título estático, el participio hebreo indica acción continua: "El Señor está pastoreándome constantemente".'
          }
        ]
      },
      {
        verse: 2,
        rvr1960: 'En lugares de delicados pastos me hará descansar; junto a aguas de reposo me pastoreará.',
        diarioVivir: 'En verdes praderas me deja descansar; me conduce junto a arroyos tranquilos.',
        diarioVivirNote:
          'Las ovejas no se acuestan si tienen hambre, miedo o sed. El descanso en praderas verdes señala provisión plena y paz interior.',
        tla: 'Me hace descansar en verdes pastos y me lleva a beber a arroyos tranquilos.',
        originalScript: 'בִּנְאוֹת דֶּשֶׁא יַרְבִּיצֵנִי עַל־מֵי מְנֻחוֹת יְנַהֲלֵנִי׃',
        originalTranslit: 'Binot deshe yarbitseni al-me menujot yenahaleni',
        originalLanguage: 'Hebreo',
        manuscriptWitness: 'TM Alepo · Leningrado B19ᴬ',
        lexicon: [
          {
            word: 'מְנֻחוֹת',
            transliteration: 'Menujot',
            strong: 'H4496',
            morphology: 'Sust. fem. plural intensivo',
            gloss: 'reposo profundo / quietud',
            semanticNote:
              'Las ovejas temen las corrientes rápidas por el peso de su lana mojada; buscan aguas serenas donde puedan beber sin peligro.'
          }
        ]
      },
      {
        verse: 3,
        rvr1960: 'Confortará mi alma; me guiará por sendas de justicia por amor de su nombre.',
        diarioVivir: 'Él renueva mis fuerzas. Me guía por sendas correctas, y así da honra a su nombre.',
        diarioVivirNote:
          'La fidelidad de Dios no depende de la perfección del creyente, sino de la integridad de su propio carácter ("por amor de su nombre").',
        tla: 'Me da nuevas fuerzas y me guía por el buen camino, porque así es él.',
        originalScript: 'נַפְשִׁי יְשׁוֹבֵב יַנְחֵנִי בְמַעְגְּלֵי־צֶדֶק לְמַעַן שְׁמוֹ׃',
        originalTranslit: 'Nafshi yeshovev yanjéni bemaaguele-tsedek lemaan shemo',
        originalLanguage: 'Hebreo',
        manuscriptWitness: 'TM Alepo · Leningrado B19ᴬ',
        lexicon: [
          {
            word: 'יְשׁוֹבֵב',
            transliteration: 'Yeshovev',
            strong: 'H7725',
            morphology: 'Verbo Polel imperfecto de shuv',
            gloss: 'restaura / hace volver',
            semanticNote:
              'Literalmente "hace retornar mi vida/ser (nefesh)". Indica tanto recuperación física como restauración espiritual del extravío.'
          }
        ]
      },
      {
        verse: 4,
        rvr1960: 'Aunque ande en valle de sombra de muerte, no temeré mal alguno, porque tú estarás conmigo; tu vara y tu cayado me infundirán aliento.',
        diarioVivir: 'Aun cuando yo pase por el valle más oscuro, no temeré, porque tú estás a mi lado. Tu vara y tu cayado me protegen y me confortan.',
        diarioVivirNote:
          'Nótese el cambio gramatical del verso 1–3 ("Él") al verso 4 ("Tú"). En medio del peligro desaparece la distancia y la oración se vuelve diálogo íntimo directo con Dios.',
        tla: 'Aunque pase por el valle más oscuro, no tendré miedo, pues tú estás conmigo. Tu vara de pastor y tu bastón me protegen y me dan confianza.',
        originalScript: 'גַּם כִּי־אֵלֵךְ בְּגֵיא צַלְמָוֶת לֹא־אִירָא רָע כִּי־אַתָּה עִמָּדִי שִׁבְטְךָ וּמִשְׁעַנְתֶּךָ הֵמָּה יְנַחֲמֻנִי׃',
        originalTranslit: 'Gam ki-elej bege tsalmavet lo-ira ra ki-atah imadi shivtejá u-mishantejá hemah yenajamuni',
        originalLanguage: 'Hebreo',
        manuscriptWitness: 'TM Alepo · Leningrado B19ᴬ · LXX (ἐν μέσῳ σκιᾶς θανάτου)',
        lexicon: [
          {
            word: 'צַלְמָוֶת',
            transliteration: 'Tsalmavet',
            strong: 'H6757',
            morphology: 'Sust. masc. sing.',
            gloss: 'sombra de muerte / oscuridad densa',
            semanticNote:
              'La tradición masorética lo vocaliza como palabra compuesta de tsel ("sombra") + mavet ("muerte"), evocando los cañones profundos de Judea como el Wadi Qelt.'
          }
        ]
      },
      {
        verse: 5,
        rvr1960: 'Aderezas mesa delante de mí en presencia de mis angustiadores; unges mi cabeza con aceite; mi copa está rebosando.',
        diarioVivir: 'Me preparas un banquete en presencia de mis enemigos. Me honras ungiendo mi cabeza con aceite. Mi copa se desborda de bendiciones.',
        diarioVivirNote:
          'En la hospitalidad oriental antigua, una vez que el anfitrión extiende su mesa al invitado, está obligado bajo código de honor a protegerlo de quienes lo persiguen.',
        tla: 'Me preparas un banquete a la vista de mis enemigos; perfumas mi cabeza con aceite y llenas mi copa hasta que rebosa.',
        originalScript: 'תַּעֲרֹךְ לְפָנַי שֻׁלְחָן נֶגֶד צֹרְרָי דִּשַּׁנְתָּ בַשֶּׁמֶן רֹאשִׁי כּוֹסִי רְוָיָה׃',
        originalTranslit: 'Taaroj lefanay shulján neged tsoreray dishanta vashemen roshí kosí revayah',
        originalLanguage: 'Hebreo',
        manuscriptWitness: 'TM Alepo · Leningrado B19ᴬ',
        lexicon: [
          {
            word: 'דִּשַּׁנְתָּ',
            transliteration: 'Dishanta',
            strong: 'H1878',
            morphology: 'Verbo Piel perfecto',
            gloss: 'unges abundantemente',
            semanticNote:
              'Del verbo dashen (enriquecer/ungir con generosidad). Ungir la cabeza del viajero fatigado simbolizaba honor, frescura y consagración.'
          }
        ]
      },
      {
        verse: 6,
        rvr1960: 'Ciertamente el bien y la misericordia me seguirán todos los días de mi vida, y en la casa de Jehová moraré por largos días.',
        diarioVivir: 'Ciertamente tu bondad y tu amor inagotable me seguirán todos los días de mi vida, y en la casa del Señor viviré por siempre.',
        diarioVivirNote:
          'El verbo hebreo traducido "seguirán" (radaf) significa literalmente "perseguir". Así como antes lo perseguían sus enemigos, ahora lo persiguen la bondad y el amor pactual de Dios.',
        tla: 'Estoy seguro de que tu bondad y tu amor me acompañarán todos los días de mi vida, y que para siempre viviré en tu templo, mi Señor.',
        originalScript: 'אַךְ טוֹב וָחֶסֶד יִרְדְּפוּנִי כָּל־יְמֵי חַיָּי וְשַׁבְתִּי בְּבֵית־יְהוָה לְאֹרֶךְ יָמִים׃',
        originalTranslit: 'Aj tov va-jesed yirdefuni kol-yeme jayay ve-shavti be-veit-YHWH le-orej yamim',
        originalLanguage: 'Hebreo',
        manuscriptWitness: 'TM Alepo · Leningrado B19ᴬ · 11QPsᵃ',
        lexicon: [
          {
            word: 'חֶסֶד',
            transliteration: 'Jesed',
            strong: 'H2617',
            morphology: 'Sust. masc. sing.',
            gloss: 'misericordia / amor leal del pacto',
            semanticNote:
              'Término teológico clave del AT: expresa lealtad fiel, bondad inmerecida y compromiso firme de Dios hacia su pueblo.'
          },
          {
            word: 'יִרְדְּפוּנִי',
            transliteration: 'Yirdefuni',
            strong: 'H7291',
            morphology: 'Verbo Qal imperfecto + sufijo 1ª sing.',
            gloss: 'me perseguirán / alcanzarán',
            semanticNote:
              'Radaf se usa normalmente para ejércitos que persiguen; aquí se invierte poéticamente: la gracia de Dios persigue al creyente.'
          }
        ]
      }
    ]
  },

  'isa-53': {
    bookId: 'isa',
    bookName: 'Isaías',
    chapter: 53,
    testament: 'AT',
    historicalContext:
      'Cuarto Cántico del Siervo de YHWH (Isaías 52:13–53:12). Conservado íntegramente en el Gran Rollo de Isaías de Qumrán (1QIsaᵃ, c. 125 a.C.), más de mil años anterior al Códice de Leningrado, demostrando extraordinaria preservación textual y aportando lecturas críticas fascinantes en el v. 11.',
    primaryManuscript: 'Gran Rollo de Isaías 1QIsaᵃ (Qumrán, c. 125 a.C.) · Códice de Alepo · Leningrado B19ᴬ · LXX',
    source: 'corpus',
    verses: [
      {
        verse: 3,
        rvr1960: 'Despreciado y desechado entre los hombres, varón de dolores, experimentado en quebranto; y como que escondimos de él el rostro, fue menospreciado, y no lo estimamos.',
        diarioVivir: 'Fue despreciado y rechazado: hombre de dolores, conocedor del dolor más profundo. Le dimos la espalda y desviamos la mirada; fue despreciado, y no nos importó.',
        diarioVivirNote:
          'El Mesías no triunfa evitando el sufrimiento humano, sino entrando plenamente en él. Conoce de primera mano el rechazo, la soledad y el dolor físico.',
        tla: 'La gente lo despreciaba y lo rechazaba; era un hombre lleno de dolor, acostumbrado al sufrimiento. Todos evitaban mirarlo; lo despreciaban y no lo tomaban en cuenta.',
        originalScript: 'נִבְזֶה וַחֲדַל אִישִׁים אִישׁ מַכְאֹבוֹת וִידוּעַ חֹלִי וּכְמַסְתֵּר פָּנִים מִמֶּנּוּ נִבְזֶה וְלֹא חֲשַׁבְנֻהוּ׃',
        originalTranslit: 'Nivzeh va-jadal ishim ish majovot vi-dua jolí u-jemaster panim mimenu nivzeh ve-lo jashavnuhu',
        originalLanguage: 'Hebreo',
        manuscriptWitness: '1QIsaᵃ col. XLIV · TM Alepo · Leningrado B19ᴬ',
        lexicon: [
          {
            word: 'מַכְאֹבוֹת',
            transliteration: 'Majovot',
            strong: 'H4341',
            morphology: 'Sust. masc. plural',
            gloss: 'dolores / aflicciones',
            semanticNote:
              'Designa tanto el sufrimiento físico punzante como la angustia profunda del corazón.'
          }
        ]
      },
      {
        verse: 5,
        rvr1960: 'Mas él herido fue por nuestras rebeliones, molido por nuestros pecados; el castigo de nuestra paz fue sobre él, y por su llaga fuimos nosotros curados.',
        diarioVivir: 'Pero él fue traspasado por nuestras rebeliones y aplastado por nuestros pecados. Sobre él recayó el castigo que nos trajo paz, y por sus heridas fuimos sanados.',
        diarioVivirNote:
          'Nótese el contraste pronominal repetido ("él... por nuestras"). El texto describe una sustitución vicaria donde el inocente asume las consecuencias jurídicas y espirituales de los culpables.',
        tla: 'Pero él fue herido por nuestras rebeliones, fue golpeado por nuestras maldades; él sufrió en nuestro lugar, y gracias a sus heridas recibimos la paz y fuimos sanados.',
        originalScript: 'וְהוּא מְחֹלָל מִפְּשָׁעֵנוּ מְדֻכָּא מֵעֲוֺנֹתֵינוּ מוּסַר שְׁלוֹמֵנוּ עָלָיו וּבַחֲבֻרָתוֹ נִרְפָּא־לָנוּ׃',
        originalTranslit: 'Ve-hu mejolal mipshaenu meduká me-avonotenu musar shelomenu alav u-vajavurato nirpá-lanu',
        originalLanguage: 'Hebreo',
        manuscriptWitness: '1QIsaᵃ col. XLIV · TM Alepo · LXX',
        lexicon: [
          {
            word: 'מְחֹלָל',
            transliteration: 'Mejolal',
            strong: 'H2490',
            morphology: 'Participio Poal de jalal',
            gloss: 'traspasado / herido mortalmente',
            semanticNote:
              'Verbo mucho más fuerte que un rasguño: indica perforación o herida mortal (1QIsaᵃ presenta variante ortográfica consonántica equivalente).'
          },
          {
            word: 'שְׁלוֹמֵנוּ',
            transliteration: 'Shelomenu',
            strong: 'H7965',
            morphology: 'Sust. shalom + sufijo 1ª plural',
            gloss: 'nuestra paz / reconciliación integral',
            semanticNote:
              'Shalom abarca restauración de la relación con Dios, integridad personal y bienestar completo.'
          }
        ]
      },
      {
        verse: 11,
        rvr1960: 'Verá el fruto de la aflicción de su alma, y quedará satisfecho; por su conocimiento justificará mi siervo justo a muchos, y llevará las iniquidades de ellos.',
        diarioVivir: 'Cuando vea todo lo que se logró mediante su angustia, quedará satisfecho. Y a causa de lo que sufrió, mi siervo justo hará posible que muchos sean contados entre los justos, porque él cargará con todos los pecados de ellos.',
        diarioVivirNote:
          'Este versículo es una de las joyas de la crítica textual bíblica: los rollos del Mar Muerto (1QIsaᵃ y 1QIsaᵇ) incluyen la palabra "luz" ("verá la luz" después de su angustia), anticipando la vindicación más allá de la muerte.',
        tla: 'Después de tanto sufrir, verá la luz y quedará satisfecho. Mi siervo, el justo, justificará a muchos, porque cargará con las maldades de ellos.',
        originalScript: 'מֵעֲמַל נַפְשׁוֹ יִרְאֶה [אוֹר] יִשְׂבָּע בְּדַעְתּוֹ יַצְדִּיק צַדִּיק עַבְדִּי לָרַבִּים וַעֲוֺנֹתָם הוּא יִסְבֹּל׃',
        originalTranslit: 'Me-amal nafshó yireh [or] yisbá bedaató yatsdik tsadik avdí larabim va-avonotam hu yisbol',
        originalLanguage: 'Hebreo',
        manuscriptWitness: '1QIsaᵃ ("yireh or") · 1QIsaᵇ · 4QIsaᵈ · TM Leningrado ("yireh") · LXX (δεῖξαι αὐτῷ φῶς)',
        lexicon: [
          {
            word: 'יִרְאֶה אוֹר',
            transliteration: 'Yireh or',
            strong: 'H7200 / H216',
            morphology: 'Verbo Qal imperf. + Sust. or (en 1QIsaᵃ)',
            gloss: 'verá la luz',
            semanticNote:
              'El Texto Masorético dice "verá [el fruto]" sin objeto directo explícito; 1QIsaᵃ, 1QIsaᵇ, 4QIsaᵈ y la Septuaginta preservan "verá la luz" (referencia a resurrección/vida renovada).'
          }
        ],
        variants: [
          {
            witness: '1QIsaᵃ y 1QIsaᵇ (Qumrán) + LXX',
            date: 'c. 125 a.C. / III a.C.',
            reading: 'יראה אור ישבע ("verá la luz y quedará satisfecho")',
            significance: 'Resuelve la elipsis del objeto directo en el TM; adoptado por TLA, NVI y ediciones críticas modernas como BHS/BHQ.'
          },
          {
            witness: 'Texto Masorético (Leningrado B19ᴬ / Alepo)',
            date: 'c. 930–1008 d.C.',
            reading: 'יִרְאֶה יִשְׂבָּע ("verá [el fruto] y quedará satisfecho")',
            significance: 'RVR1960 suple "el fruto" en cursiva para completar el sentido de la lectura masorética.'
          }
        ]
      }
    ]
  },

  'jhn-1': {
    bookId: 'jhn',
    bookName: 'Juan',
    chapter: 1,
    testament: 'NT',
    historicalContext:
      'El Prólogo del Evangelio según Juan (1:1–18) dialoga tanto con Génesis 1:1 ("En el principio") y la teología judía de la Sabiduría/Memrá, como con el concepto filosófico griego del Logos. Testimoniado tempranamente en los papiros P66 y P75 (c. 175–225 d.C.) y el Códice Sinaítico.',
    primaryManuscript: 'Papiro P66 (c. 200 d.C.) · Papiro P75 · Códice Sinaítico (א) · Códice Vaticano (B)',
    source: 'corpus',
    verses: [
      {
        verse: 1,
        rvr1960: 'En el principio era el Verbo, y el Verbo era con Dios, y el Verbo era Dios.',
        diarioVivir: 'En el principio ya existía el Verbo. El Verbo estaba con Dios, y el Verbo era Dios.',
        diarioVivirNote:
          'Juan declara tres verdades cristológicas simultáneas: la preexistencia eterna del Verbo ("era", imperfecto continuo), su distinción relacional del Padre ("con Dios"), y su plena deidad esencial ("era Dios").',
        tla: 'Antes de que todo comenzara, ya existía aquel que es la Palabra. La Palabra estaba con Dios, y la Palabra era Dios.',
        originalScript: 'Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ ὁ λόγος ἦν πρὸς τὸν θεόν, καὶ θεὸς ἦν ὁ λόγος.',
        originalTranslit: 'En arjé en ho Lógos, kai ho Lógos en pros ton Theón, kai Theós en ho Lógos',
        originalLanguage: 'Griego',
        manuscriptWitness: 'P66 · P75 · Sinaítico (א) · Vaticano (B)',
        lexicon: [
          {
            word: 'ἦν',
            transliteration: 'ēn',
            strong: 'G1510',
            morphology: 'Verbo imperfecto activo 3ª sing. de εἰμί',
            gloss: 'era / ya existía continuamente',
            semanticNote:
              'Contrasta con ἐγένετο ("llegó a ser", v. 3 y v. 14): cuando el principio comenzó, el Verbo ya existía desde la eternidad.'
          },
          {
            word: 'ὁ λόγος',
            transliteration: 'ho Lógos',
            strong: 'G3056',
            morphology: 'Sust. masc. nominativo singular',
            gloss: 'el Verbo / la Palabra',
            semanticNote:
              'Une el trasfondo del "Davar YHWH" creador (Sal 33:6) y la racionalidad divina que ordena el universo.'
          },
          {
            word: 'θεὸς ἦν ὁ λόγος',
            transliteration: 'Theós en ho Lógos',
            strong: 'G2316',
            morphology: 'Predicado nominal anartro antepuesto (Regla de Colwell)',
            gloss: 'el Verbo era Dios',
            semanticNote:
              'Theós sin artículo y colocado antes del verbo indica cualidad/naturaleza divina sin confundir las personas del Padre y del Hijo.'
          }
        ]
      },
      {
        verse: 14,
        rvr1960: 'Y aquel Verbo fue hecho carne, y habitó entre nosotros (y vimos su gloria, gloria como del unigénito del Padre), lleno de gracia y de verdad.',
        diarioVivir: 'Entonces el Verbo se hizo hombre y vino a vivir entre nosotros. Estaba lleno de amor inagotable y fidelidad. Y hemos visto su gloria, la gloria del único Hijo del Padre.',
        diarioVivirNote:
          'El término "habitó" significa literalmente "puso su tabernáculo/tienda entre nosotros", evocando la Tienda de Reunión del Éxodo donde moraba la gloria (Shekinah) de Dios.',
        tla: 'Aquel que es la Palabra se hizo hombre y vivió entre nosotros. Y nosotros vimos su gloria, la gloria que recibió del Padre como su único Hijo, lleno de amor y de verdad.',
        originalScript: 'Καὶ ὁ λόγος σὰρξ ἐγένετο καὶ ἐσκήνωσεν ἐν ἡμῖν, καὶ ἐθεασάμεθα τὴν δόξαν αὐτοῦ, δόξαν ὡς μονογενοῦς παρὰ πατρός, πλήρης χάριτος καὶ ἀληθείας.',
        originalTranslit: 'Kai ho Lógos sarx egéneto kai eskénosen en hemín, kai etheasámetha ten dóxan autoú...',
        originalLanguage: 'Griego',
        manuscriptWitness: 'P66 · P75 · Sinaítico (א) · Alejandrino (A)',
        lexicon: [
          {
            word: 'ἐσκήνωσεν',
            transliteration: 'eskénosen',
            strong: 'G4637',
            morphology: 'Verbo aoristo indicativo activo de σκηνόω',
            gloss: 'habitó / acampó (levantó su tabernáculo)',
            semanticNote:
              'Alude deliberadamente al Tabernáculo del desierto (Ex 25:8; LXX skené). Jesús es el nuevo lugar de encuentro entre Dios y la humanidad.'
          },
          {
            word: 'μονογενοῦς',
            transliteration: 'monogenoús',
            strong: 'G3439',
            morphology: 'Adjetivo genitivo masc. sing.',
            gloss: 'unigénito / único en su género',
            semanticNote:
              'Compuesto de mónos (único) + génos (clase/género). No implica ser creado en el tiempo, sino ser el Hijo único e incomparable.'
          }
        ]
      },
      {
        verse: 18,
        rvr1960: 'A Dios nadie le vio jamás; el unigénito Hijo, que está en el seno del Padre, él le ha dado a conocer.',
        diarioVivir: 'Nadie ha visto jamás a Dios; pero el único Hijo, que es Dios mismo y está en íntima comunión con el Padre, nos lo ha dado a conocer.',
        diarioVivirNote:
          'El verbo griego exegésato ("le ha dado a conocer") es la raíz de nuestra palabra "exégesis": Jesucristo es la exégesis visible del Dios invisible.',
        tla: 'Nadie ha visto nunca a Dios; el único Hijo de Dios, que está siempre junto al Padre, es quien nos ha mostrado cómo es Dios.',
        originalScript: 'Θεὸν οὐδεὶς ἑώρακεν πώποτε· μονογενὴς θεὸς ὁ ὢν εἰς τὸν κόλπον τοῦ πατρὸς ἐκεῖνος ἐξηγήσατο.',
        originalTranslit: 'Theón oudeís heóraken pópote; monogenés Theós ho on eis ton kólpon tou patrós ekeínos exegésato',
        originalLanguage: 'Griego',
        manuscriptWitness: 'P66 (μονογενὴς θεός) · P75 · Sinaítico (א*) · Vaticano (B) vs. Alejandrino (A: υἱός)',
        lexicon: [
          {
            word: 'ἐξηγήσατο',
            transliteration: 'exegésato',
            strong: 'G1834',
            morphology: 'Verbo aoristo deponente medio de ἐξηγέομαι',
            gloss: 'lo dio a conocer / lo explicó (hizo exégesis)',
            semanticNote:
              'Significa narrar, exponer o interpretar cabalmente. Cristo revela de modo definitivo quién es el Padre.'
          }
        ],
        variants: [
          {
            witness: 'Papiro P66, P75, Códice Sinaítico (א*), Vaticano (B)',
            date: 'c. 200–350 d.C.',
            reading: 'μονογενὴς θεός ("el unigénito Dios")',
            significance: 'Lectura más antigua y difícil (lectio difficilior), fuertemente respaldada por los manuscritos alejandrinos tempranos.'
          },
          {
            witness: 'Códice Alejandrino (A), Texto Bizantino / Textus Receptus',
            date: 'Siglo V d.C. en adelante',
            reading: 'ὁ μονογενὴς υἱός ("el unigénito Hijo")',
            significance: 'Lectura reflejada en RVR1960; probablemente surgió por asimilación escribal con Juan 3:16 y 3:18.'
          }
        ]
      }
    ]
  },

  'rom-8': {
    bookId: 'rom',
    bookName: 'Romanos',
    chapter: 8,
    testament: 'NT',
    historicalContext:
      'Cúspide doctrinal de la Epístola a los Romanos (escrita desde Corinto c. 57 d.C.). Pablo desarrolla la transición de la impotencia de la Ley en Romanos 7 a la vida victoriosa y segura en el Espíritu Santo, atestiguada desde el Papiro P46 (c. 200 d.C.).',
    primaryManuscript: 'Papiro P46 (c. 200 d.C.) · Códice Vaticano (B) · Códice Sinaítico (א)',
    source: 'corpus',
    verses: [
      {
        verse: 1,
        rvr1960: 'Ahora, pues, ninguna condenación hay para los que están en Cristo Jesús, los que no andan conforme a la carne, sino conforme al Espíritu.',
        diarioVivir: 'Por lo tanto, ya no hay ninguna condenación para los que pertenecen a Cristo Jesús.',
        diarioVivirNote:
          'La cláusula final ("los que no andan conforme a la carne...") aparece en manuscritos bizantinos tardíos (reflejados en RVR1960), pero está ausente en los testigos más antiguos (P46, Sinaítico, Vaticano), siendo una glosa armonizadora tomada del v. 4.',
        tla: 'Por lo tanto, los que vivimos unidos a Jesucristo ya no seremos castigados.',
        originalScript: 'Οὐδὲν ἄρα νῦν κατάκριμα τοῖς ἐν Χριστῷ Ἰησοῦ.',
        originalTranslit: 'Oudén ára nyn katákrima tois en Jristó Iesoú',
        originalLanguage: 'Griego',
        manuscriptWitness: 'P46 · Sinaítico (א*) · Vaticano (B) vs. Texto Bizantino',
        lexicon: [
          {
            word: 'κατάκριμα',
            transliteration: 'katákrima',
            strong: 'G2631',
            morphology: 'Sust. neutro nominativo sing.',
            gloss: 'sentencia condenatoria',
            semanticNote:
              'Término jurídico forense que designa tanto el veredicto de culpabilidad como la ejecución de la pena. Colocado al inicio con oudén ("ninguna en absoluto") para máximo énfasis.'
          }
        ],
        variants: [
          {
            witness: 'Papiro P46, Sinaítico (א*), Vaticano (B), D*',
            date: 'c. 200–350 d.C.',
            reading: 'Omite "μὴ κατὰ σάρκα περιπατοῦσιν ἀλλὰ κατὰ πνεῦμα"',
            significance: 'Las traducciones críticas contemporáneas (NTV/Diario Vivir, TLA, NVI) terminan el versículo en "en Cristo Jesús", destacando la suficiencia de la unión con Cristo.'
          },
          {
            witness: 'Sinaítico corrector, Textus Receptus',
            date: 'Siglo IV–XVI',
            reading: 'Incluye "los que no andan conforme a la carne, sino conforme al Espíritu"',
            significance: 'Probable interpolación temprana proveniente del versículo 4; conservada en RVR1960.'
          }
        ]
      },
      {
        verse: 28,
        rvr1960: 'Y sabemos que a los que aman a Dios, todas las cosas les ayudan a bien, esto es, a los que conforme a su propósito son llamados.',
        diarioVivir: 'Y sabemos que Dios hace que todas las cosas cooperen para el bien de quienes lo aman y son llamados según el propósito que él tiene para ellos.',
        diarioVivirNote:
          'El pasaje no afirma que todas las cosas sean buenas en sí mismas (el sufrimiento y la injusticia siguen siendo reales), sino que Dios obra soberanamente a través de todas ellas para conformar al creyente a la imagen de su Hijo (v. 29).',
        tla: 'Sabemos que Dios dispone todas las cosas para el bien de quienes lo aman, es decir, de aquellos que él ha llamado de acuerdo con su plan.',
        originalScript: 'Οἴδαμεν δὲ ὅτι τοῖς ἀγαπῶσιν τὸν θεὸν πάντα συνεργεῖ εἰς ἀγαθόν, τοῖς κατὰ πρόθεσιν κλητοῖς οὖσιν.',
        originalTranslit: 'Oídamen de hóti tois agapósin ton Theón pánta synergeí eis agathón, tois katá próthesin kletoís ousín',
        originalLanguage: 'Griego',
        manuscriptWitness: 'P46 (ὁ θεός sujeto) · Vaticano (B) · Sinaítico (א)',
        lexicon: [
          {
            word: 'συνεργεῖ',
            transliteration: 'synergeí',
            strong: 'G4903',
            morphology: 'Verbo presente indicativo activo 3ª sing.',
            gloss: 'coopera / hace obrar juntamente',
            semanticNote:
              'Raíz de "sinergia". En P46 y el Códice Vaticano aparece explícitamente ὁ θεός ("Dios") como sujeto del verbo ("Dios hace cooperar todas las cosas").'
          }
        ]
      },
      {
        verse: 38,
        rvr1960: 'Por lo cual estoy seguro de que ni la muerte, ni la vida, ni ángeles, ni principados, ni potestades, ni lo presente, ni lo por venir,',
        diarioVivir: 'Y estoy convencido de que nada podrá jamás separarnos del amor de Dios. Ni la muerte ni la vida, ni ángeles ni demonios, ni nuestros temores de hoy ni nuestras preocupaciones de mañana.',
        diarioVivirNote:
          'Pablo enumera las fuerzas existenciales, cósmicas y temporales más temidas del mundo grecorromano para demostrar que ninguna tiene jurisdicción sobre el amor de Cristo.',
        tla: 'Estoy completamente seguro de que nada podrá separarnos del amor de Dios: ni la muerte, ni la vida, ni los ángeles, ni los espíritus malignos, ni lo presente, ni el futuro,',
        originalScript: 'Πέπεισμαι γὰρ ὅτι οὔτε θάνατος οὔτε ζωὴ οὔτε ἄγγελοι οὔτε ἀρχαὶ οὔτε ἐνεστῶτα οὔτε μέλλοντα οὔτε δυνάμεις',
        originalTranslit: 'Pépeismai gar hóti oúte thánatos oúte zoé oúte ángeloi oúte arjaí...',
        originalLanguage: 'Griego',
        manuscriptWitness: 'P46 · Sinaítico (א) · Vaticano (B)',
        lexicon: [
          {
            word: 'Πέπεισμαι',
            transliteration: 'Pépeismai',
            strong: 'G3982',
            morphology: 'Verbo perfecto indicativo pasivo de πείθω',
            gloss: 'estoy plenamente persuadido',
            semanticNote:
              'El tiempo perfecto griego expresa una convicción alcanzada en el pasado que permanece firme e inamovible en el presente.'
          }
        ]
      }
    ]
  },

  'eph-2': {
    bookId: 'eph',
    bookName: 'Efesios',
    chapter: 2,
    testament: 'NT',
    historicalContext:
      'Carta circular escrita desde prisión (c. 60–62 d.C.) a las iglesias de Asia Menor encabezadas por Éfeso. El capítulo 2 sintetiza el evangelio en dos dimensiones inseparables: reconciliación vertical (salvación por gracia mediante la fe, vv. 1–10) y reconciliación horizontal (unificación de judíos y gentiles en un solo templo, vv. 11–22).',
    primaryManuscript: 'Papiro P46 (c. 200 d.C.) · Códice Vaticano (B) · Códice Sinaítico (א)',
    source: 'corpus',
    verses: [
      {
        verse: 8,
        rvr1960: 'Porque por gracia sois salvos por medio de la fe; y esto no de vosotros, pues es don de Dios;',
        diarioVivir: 'Dios los salvó por su gracia cuando creyeron. Ustedes no tienen ningún mérito en eso; es un regalo de Dios.',
        diarioVivirNote:
          'La salvación no es una transacción comercial ni una recompensa moral. Tanto la gracia provista como la respuesta completa de la salvación provienen de la iniciativa generosa de Dios.',
        tla: 'Ustedes han sido salvados porque aceptaron el amor de Dios. Ninguno de ustedes se ganó la salvación, sino que Dios se la regaló.',
        originalScript: 'Τῇ γὰρ χάριτί ἐστε σεσῳσμένοι διὰ πίστεως· καὶ τοῦτο οὐκ ἐξ ὑμῶν, θεοῦ τὸ δῶρον·',
        originalTranslit: 'Te gar járiti este sesosménoi diá písteos; kai toúto ouk ex hymón, Theoú to dóron',
        originalLanguage: 'Griego',
        manuscriptWitness: 'P46 · Sinaítico (א) · Vaticano (B)',
        lexicon: [
          {
            word: 'ἐστε σεσῳσμένοι',
            transliteration: 'este sesosménoi',
            strong: 'G4982',
            morphology: 'Perífrasis de presente + participio perfecto pasivo',
            gloss: 'habéis sido (y seguís estando) salvados',
            semanticNote:
              'La construcción perifrástica perfecta enfatiza un estado presente permanente resultante de una acción salvífica completada.'
          },
          {
            word: 'χάριτί',
            transliteration: 'járiti',
            strong: 'G5485',
            morphology: 'Sust. fem. dativo instrumental',
            gloss: 'por gracia / favor inmerecido',
            semanticNote:
              'La gracia es el fundamento eficiente de la salvación; la fe (diá písteos) es el instrumento receptor.'
          }
        ]
      },
      {
        verse: 10,
        rvr1960: 'Porque somos hechura suya, creados en Cristo Jesús para buenas obras, las cuales Dios preparó de antemano para que anduviésemos en ellas.',
        diarioVivir: 'Pues somos la obra maestra de Dios. Él nos creó de nuevo en Cristo Jesús, a fin de que hagamos las cosas buenas que preparó para nosotros tiempo atrás.',
        diarioVivirNote:
          'Las buenas obras no son la raíz de la salvación (v. 9), sino su fruto necesario (v. 10). El término griego poiēma describe una obra artística diseñada intencionalmente.',
        tla: 'Dios mismo nos ha hecho y nos ha dado vida nueva en Cristo Jesús, para que hagamos el bien, tal como él lo planeó desde hace mucho tiempo.',
        originalScript: 'Αὐτοῦ γάρ ἐσμεν ποίημα, κτισθέντες ἐν Χριστῷ Ἰησοῦ ἐπὶ ἔργοις ἀγαθοῖς οἷς προητοίμασεν ὁ θεὸς ἵνα ἐν αὐτοῖς περιπατήσωμεν.',
        originalTranslit: 'Autoú gar esmen poíema, ktisténtes en Jristó Iesoú epí érgois agathoís...',
        originalLanguage: 'Griego',
        manuscriptWitness: 'P46 · Sinaítico (א) · Vaticano (B)',
        lexicon: [
          {
            word: 'ποίημα',
            transliteration: 'poíema',
            strong: 'G4161',
            morphology: 'Sust. neutro nominativo sing.',
            gloss: 'hechura / obra artística (poema)',
            semanticNote:
              'De aquí proviene la palabra "poema". Describe una creación artesanal concebida con propósito estético y ético.'
          }
        ]
      }
    ]
  }
};
