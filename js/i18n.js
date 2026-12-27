// Languages. English is written in the code; Spanish replaces it at start-up when chosen in Settings.
// T('English text {0}', x) returns the Spanish version (or the English one if there is none).
'use strict';
const LANG = PREFS.lang === 'es' ? 'es' : 'en';
document.documentElement.lang = LANG;
const ES_UI = {
  // toasts and HUD
  '<b>{0}</b> nearby. Touch it to try a merge.': '<b>{0}</b> cerca. Tócalo para intentar fusionarte.',
  'The merge failed and the microbe swam off. It will come back with a new question.': 'La fusión falló y el microbio se alejó. Volverá con otra pregunta.',
  'You evolved: {0}.': 'Evolucionaste: {0}.',
  'A pulse needs lots of ATP. You need a mitochondrion first.': 'El pulso necesita mucho ATP. Primero necesitas una mitocondria.',
  'Not enough ATP yet. It refills over time.': 'Aún no hay suficiente ATP. Se recarga con el tiempo.',
  '<b>You formed a spore.</b> You will bounce back in 3 seconds.': '<b>Formaste una espora.</b> Volverás en 3 segundos.',
  '<b>{0} is down.</b> Time moves on.': '<b>{0} ha caído.</b> El tiempo avanza.',
  'To leave this era, merge with <b>{0}</b>.': 'Para salir de esta era, fusiónate con <b>{0}</b>.',
  '<b>You bounced back.</b>': '<b>Te recuperaste.</b>',
  '<b>Oxygen wave!</b> Your mitochondrion can use it. Ride it for ATP.': '<b>¡Ola de oxígeno!</b> Tu mitocondria puede usarla. Atraviésala para ganar ATP.',
  '<b>Oxygen wave coming!</b> Hide in the dark mud.': '<b>¡Viene una ola de oxígeno!</b> Escóndete en el lodo oscuro.',
  '<b>{0} is furious.</b> Its charges come faster.': '<b>{0} está furioso.</b> Sus embestidas son más rápidas.',
  'Controller connected. Stick moves, A dashes, X pulses, Start pauses.': 'Mando conectado. Palanca para moverte, A para impulso, X para pulso, Start para pausa.',
  'Stars fuse hydrogen into carbon, oxygen and iron. When they die, they scatter it.': 'Las estrellas fusionan hidrógeno en carbono, oxígeno y hierro. Al morir, lo esparcen.',
  'Earth forms from that dust 4.54 billion years ago. Oceans settle within a few hundred million years.': 'La Tierra se forma de ese polvo hace 4540 millones de años. Los océanos aparecen unos cientos de millones de años después.',
  'By 3.7 billion years ago, the oceans hold the first cells. One of them is you.': 'Hace 3700 millones de años, los océanos ya tienen las primeras células. Una de ellas eres tú.',
  'Merge: {0}': 'Fusión: {0}', 'Memory check': 'Repaso', 'Before you move on': 'Antes de seguir',
  'YOU': 'TÚ', 'Eras': 'Eras', 'Merges': 'Fusiones', 'Creatures': 'Criaturas', '{0} of {1} found': '{0} de {1} encontrados', 'Play to discover this.': 'Juega para descubrirlo.', 'MERGED': 'FUSIÓN', 'New in your Codex': 'Nuevo en tu Códice', 'Era {0} of {1}': 'Era {0} de {1}', 'What changed': 'Qué cambió', 'You are': 'Eres', 'Your goal': 'Tu meta', "Let's go": 'Vamos', 'Health': 'Salud', 'ATP': 'ATP', 'ATP: locked': 'ATP: bloqueado', 'ATP (needs a mitochondrion)': 'ATP (necesitas una mitocondria)',
  'ready': 'listo', 'Spores': 'Esporas', 'Dash': 'Impulso', 'Knowledge': 'Saber', 'right': 'bien',
  'Find {0}': 'Busca {0}', 'Merged: {0} ✓': 'Fusión: {0} ✓', 'Survive {0}': 'Sobrevive a {0}',
  'Dodge the falling debris': 'Esquiva los escombros', 'Swim through time': 'Nada a través del tiempo', 'Form: {0}': 'Forma: {0}',
  'bn': 'mil M', 'm': 'M', 'now': 'hoy',
  // end screen and menus
  'You made it to today': 'Llegaste al presente', 'Run time {0}': 'Tiempo de partida {0}', 'slowed, so not a record': 'con velocidad reducida, no cuenta como récord', 'new best': 'nuevo récord', 'best {0}': 'récord {0}', 'Your line ended in {0}': 'Tu linaje terminó en {0}',
  'From star dust to an archaeon to you, across 13.8 billion years. Every merge was something you understood.': 'Del polvo de estrellas a una arquea y a ti, en 13 800 millones de años. Cada fusión fue algo que entendiste.',
  'Life has bounced back from worse. Try again, and the questions you missed will come back.': 'La vida se ha recuperado de cosas peores. Inténtalo de nuevo: las preguntas que fallaste volverán.',
  '{0} of {1} questions right ({2}%)': '{0} de {1} preguntas bien ({2}%)', '{0} of {1} merges': '{0} de {1} fusiones',
  '{0} threats cleared': '{0} amenazas eliminadas', '{0} bounce backs': '{0} recuperaciones', '1 bounce back': '1 recuperación',
  'right': 'bien', 'missed': 'falladas', 'To review:': 'Para repasar:', 'No questions answered this run.': 'No respondiste preguntas en esta partida.',
  'Questions right: {0} of {1}.': 'Preguntas bien: {0} de {1}.', 'Sound: on': 'Sonido: sí', 'Sound: off': 'Sonido: no',
  'Mutation! Pick a trait': '¡Mutación! Elige un rasgo', 'Bonus mutation! Pick a trait': '¡Mutación extra! Elige un rasgo',
  '{0}, {1}% of questions right': '{0}, {1}% de preguntas bien',
  'Right!': '¡Bien!', 'This one will come back later.': 'Esta volverá más tarde.',
  'Good memory! +2 health. Pick a trait': '¡Buena memoria! +2 de salud. Elige un rasgo',
  '<b>Swim:</b> touch where you want to go. Your cell follows your finger.': '<b>Nadar:</b> toca donde quieras ir. Tu célula sigue tu dedo.',
  'Steering (touch)': 'Dirección (táctil)', 'Follow finger': 'Seguir el dedo', 'Joystick': 'Joystick',
  '<b>Swim:</b> hold and drag anywhere on the screen.': '<b>Nadar:</b> mantén y arrastra en cualquier parte de la pantalla.',
  '<b>Swim:</b> WASD or the arrow keys.': '<b>Nadar:</b> WASD o las flechas.',
  'Your cell fires enzymes by itself. <b>Dodge</b> the bigger cells; DASH gives a burst of speed.': 'Tu célula dispara enzimas sola. <b>Esquiva</b> las células grandes; IMPULSO te da velocidad.',
  'Find the <b>glowing microbe</b> and swim into it. Answer its question right and you merge with it.': 'Busca el <b>microbio brillante</b> y nada hacia él. Responde bien su pregunta y te fusionarás con él.',
  'Before: {0} of 5 · After: {1} of 5': 'Antes: {0} de 5 · Después: {1} de 5',
  '{0} classroom runs saved on this device, average change {1} of 5.': '{0} partidas de clase guardadas en este dispositivo, cambio medio {1} de 5.',
  'Before you play': 'Antes de jugar', 'After playing': 'Después de jugar', '{0} of {1}': '{0} de {1}',
  'Copied': 'Copiado', 'Copy all results': 'Copiar todos los resultados',
  'none yet': 'ninguna aún', 'Human, today': 'Humano, hoy', 'Correct.': 'Correcto.', 'Not quite.': 'No exactamente.',
};
function T(s, ...args) {
  let out = LANG === 'es' && ES_UI[s] !== undefined ? ES_UI[s] : s;
  args.forEach((a, i) => { out = out.split(`{${i}}`).join(a); });
  return out;
}

// Spanish questions, in the same order as QUESTIONS in data.js (a test checks the count and topics).
const ES_Q = [
  ['hgt', '¿Cómo puede un microbio obtener un gen nuevo sin reproducirse?', ['Tomando ADN de otro microbio', 'Mutando a propósito para conseguirlo', 'Absorbiéndolo de la luz del sol'], 'Los microbios intercambian ADN directamente, mediante plásmidos, virus o ADN suelto en el agua. Se llama transferencia horizontal de genes.'],
  ['hgt', '¿Qué hace la enzima catalasa por una célula?', ['Descompone el peróxido de hidrógeno en agua y oxígeno', 'Copia el ADN', 'Capta energía de la luz'], 'El oxígeno produce moléculas dañinas como el peróxido de hidrógeno. La catalasa lo descompone rápido y protege a la célula.'],
  ['hgt', '¿Por qué el intercambio de genes entre bacterias es un problema en los hospitales?', ['Propaga la resistencia a los antibióticos', 'Hace que las bacterias crezcan más', 'Impide que las vacunas funcionen'], 'Los genes de resistencia suelen estar en plásmidos, que pueden saltar entre especies de bacterias distintas.'],
  ['hgt', '¿Qué grupo de microbios vivos es el pariente más cercano de la célula anfitriona de todos los eucariotas?', ['Las arqueas de Asgard', 'Los virus', 'Las cianobacterias'], 'Las arqueas de Asgard tienen muchos genes que se creían exclusivos de los eucariotas, así que son el mejor parecido vivo con aquella célula antigua.'],
  ['goe', '¿Por qué el aumento del oxígeno fue mortal para muchos microbios antiguos?', ['El oxígeno forma moléculas reactivas que dañan las células', 'El oxígeno congeló los océanos', 'El oxígeno tapó la luz del sol'], 'El oxígeno forma con facilidad moléculas reactivas que destruyen proteínas y ADN. Los microbios sin defensas murieron o se refugiaron donde no había oxígeno.'],
  ['goe', '¿Qué organismos llenaron primero de oxígeno el aire de la Tierra?', ['Las cianobacterias', 'Los volcanes', 'Los primeros animales'], 'Las cianobacterias liberan oxígeno como desecho de la fotosíntesis. Durante cientos de millones de años se acumuló en el aire.'],
  ['goe', '¿Cuándo ocurrió aproximadamente la Gran Oxidación?', ['Hace 2400 millones de años', 'Hace 66 millones de años', 'Hace 10 000 años'], 'Las rocas muestran que el oxígeno aumentó hace unos 2400 millones de años. Hace 66 millones de años se extinguieron los dinosaurios.'],
  ['goe', '¿Dónde sobrevivieron muchos microbios que odiaban el oxígeno?', ['En lugares sin oxígeno, como el lodo profundo', 'En las cimas de las montañas', 'En lo alto de la atmósfera'], 'Los microbios anaerobios aún viven en el lodo, en sedimentos profundos e incluso en tu intestino, donde hay muy poco oxígeno.'],
  ['mito', '¿De dónde se cree que vienen las mitocondrias?', ['De una bacteria que otra célula engulló', 'De un virus que infectó una célula', 'De un trozo del núcleo'], 'Es la teoría endosimbiótica. El ancestro fue una bacteria emparentada con las alfaproteobacterias actuales.'],
  ['mito', '¿Qué pista muestra que las mitocondrias fueron bacterias?', ['Tienen su propio ADN circular y se dividen solas', 'Son verdes', 'Solo existen en las plantas'], 'Las mitocondrias tienen un pequeño genoma circular, ribosomas como los de las bacterias, y se dividen en dos como ellas.'],
  ['mito', '¿Qué fabrican las mitocondrias que la célula usa como energía?', ['ATP', 'Glucosa', 'ADN'], 'Las mitocondrias usan oxígeno para convertir el alimento en ATP, la moneda energética de la célula. Con oxígeno se obtiene mucho más ATP.'],
  ['mito', '¿Quién defendió la endosimbiosis en 1967?', ['Lynn Margulis', 'Charles Darwin', 'Gregor Mendel'], 'El artículo de Lynn Margulis fue rechazado muchas veces antes de publicarse. Los estudios de ADN le dieron la razón.'],
  ['mito', '¿Cuántas membranas rodean a una mitocondria?', ['Dos', 'Una', 'Cuatro'], 'Dos membranas encajan con la historia: la interna vino de la bacteria y la externa de cuando el anfitrión la envolvió.'],
  ['chloro', '¿De qué tipo de bacteria vienen los cloroplastos?', ['De las cianobacterias', 'De E. coli', 'De Salmonella'], 'Una célula que ya tenía mitocondrias engulló una cianobacteria. Sus descendientes se convirtieron en algas y plantas.'],
  ['chloro', '¿Qué ocurre dentro de un cloroplasto?', ['La fotosíntesis', 'La digestión de alimentos', 'El almacenamiento del ADN principal'], 'Los cloroplastos usan luz, agua y dióxido de carbono para fabricar azúcar, y liberan oxígeno.'],
  ['chloro', '¿Qué células tienen mitocondrias y cloroplastos a la vez?', ['Las de plantas y algas', 'Las de animales', 'Las bacterias'], 'Las plantas y algas siguen necesitando mitocondrias para hacer ATP de noche y en las raíces. Las células animales solo tienen mitocondrias.'],
  ['chloro', '¿En qué orden ocurrieron las dos grandes fusiones?', ['Primero las mitocondrias, después los cloroplastos', 'Primero los cloroplastos', 'Al mismo tiempo'], 'Todo eucariota tiene o tuvo mitocondrias, pero solo algunos tienen cloroplastos. Así que la mitocondria llegó primero.'],
  ['ice', '¿Qué fue la Tierra bola de nieve?', ['Una época en que el hielo quizá cubrió casi todo el planeta', 'Un cometa de hielo que chocó con la Tierra', 'La última glaciación, hace 20 000 años'], 'Hace entre 700 y 635 millones de años, los glaciares llegaron al ecuador. Duró millones de años.'],
  ['ice', '¿Dónde podía sobrevivir la vida en un planeta congelado?', ['Cerca de aguas termales, fuentes hidrotermales y hielo delgado', 'Solo en tierra seca', 'Dentro de glaciares sin luz'], 'Las fuentes hidrotermales, los puntos volcánicos y el hielo delgado que dejaba pasar la luz dieron refugio a la vida.'],
  ['ice', '¿Qué terminó probablemente con la Tierra bola de nieve?', ['El dióxido de carbono de los volcanes se acumuló y calentó el planeta', 'Un cometa derritió el hielo', 'La Luna se acercó'], 'Con los océanos congelados, el dióxido de carbono volcánico no se eliminaba, y se acumuló hasta que el efecto invernadero derritió el hielo.'],
  ['multi', '¿Cuál suele ser el primer paso para volverse multicelular?', ['Las células hijas se quedan pegadas al dividirse', 'Las células dejan de dividirse', 'Las células pierden su ADN'], 'En un experimento, la levadura formó racimos en forma de copo de nieve en pocas semanas, solo porque las células hijas no se separaban.'],
  ['multi', '¿Cuántas veces evolucionó la vida multicelular?', ['Muchas veces por separado', 'Solo una vez', 'Nunca en las plantas'], 'Animales, plantas, hongos, algas rojas, algas pardas y otros se volvieron multicelulares por su cuenta, al menos 25 veces en total.'],
  ['multi', 'En un cuerpo multicelular, las células suelen...', ['Especializarse en tareas distintas', 'Hacer todas exactamente lo mismo', 'Vivir para siempre'], 'La división del trabajo es la gran ventaja. Unas células se mueven, otras sienten, otras digieren y otras forman la siguiente generación.'],
  ['multi', '¿Qué grupo unicelular es el pariente vivo más cercano de los animales?', ['Los coanoflagelados', 'Las cianobacterias', 'Los hongos'], 'Los coanoflagelados se parecen muchísimo a las células de collar de las esponjas, y algunos forman colonias.'],
  ['cambrian', '¿Qué pasó en la explosión cámbrica, hace unos 540 millones de años?', ['La mayoría de los grandes grupos de animales aparecen en los fósiles', 'Empezó la vida', 'Las plantas crecieron por primera vez en tierra'], 'En unos 20 millones de años aparecen fósiles de artrópodos, moluscos, gusanos y los primeros cordados.'],
  ['cambrian', '¿Qué era Anomalocaris?', ['Un gran depredador cámbrico con patas delanteras para agarrar', 'Un tipo de bacteria', 'Un dinosaurio'], 'Con hasta un metro de largo, Anomalocaris fue de los animales más grandes de su época. Tenía grandes ojos compuestos y patas delanteras con espinas.'],
  ['cambrian', '¿Cómo pudieron los depredadores acelerar la evolución?', ['Las presas desarrollaron conchas, espinas y ojos para sobrevivir', 'Los depredadores se comieron todas las plantas', 'Los depredadores impidieron la reproducción'], 'Una carrera armamentista entre cazadores y presas favoreció la armadura, la velocidad y mejores sentidos en ambos lados.'],
  ['cosmos', '¿Qué edad tiene más o menos el universo?', ['13 800 millones de años', '4500 millones de años', '6000 años'], 'El brillo residual del Big Bang (el fondo cósmico de microondas) data el universo en unos 13 800 millones de años. La Tierra tiene unos 4540 millones.'],
  ['cosmos', '¿De dónde vienen el carbono y el oxígeno de tu cuerpo?', ['Se formaron dentro de estrellas y se esparcieron al morir', 'Se formaron en el Big Bang', 'Los hicieron las primeras bacterias'], 'El Big Bang hizo casi solo hidrógeno y helio. Los elementos más pesados se forjaron en las estrellas y se dispersaron con las supernovas.'],
  ['cosmos', '¿Cuál es la prueba más antigua de vida en la Tierra?', ['Fósiles microbianos y huellas químicas de 3500 a 3700 millones de años', 'Huesos de dinosaurio', 'Fósiles de los primeros peces'], 'Los estromatolitos (capas construidas por microbios) de Australia Occidental tienen unos 3500 millones de años, y algunas huellas de carbono en Groenlandia podrían ser más antiguas.'],
  ['land', '¿Qué socios ayudaron a las primeras plantas a sobrevivir en tierra?', ['Hongos que vivían en y alrededor de sus raíces', 'Los dinosaurios', 'Los virus'], 'Fósiles de Rhynie (Escocia), de unos 407 millones de años, muestran hongos dentro de plantas antiguas. Hoy casi todas las plantas intercambian azúcar por agua y minerales con hongos micorrícicos.'],
  ['land', '¿Qué era Tiktaalik?', ['Un pez con aletas fuertes y cuello, cercano a los primeros animales de cuatro patas', 'La primera ave', 'Un insecto gigante'], 'Tiktaalik vivió hace unos 375 millones de años. Tenía branquias y pulmones, cabeza plana y aletas con huesos parecidos a una muñeca.'],
  ['land', '¿Por qué las plantas tuvieron que colonizar la tierra antes que los animales?', ['Los animales necesitan plantas para comer y refugiarse', 'Las plantas calentaron la tierra', 'Las plantas ahuyentaron a los depredadores'], 'Las plantas fueron la base de las primeras redes alimentarias en tierra. Los artrópodos llegaron con ellas, y los vertebrados siguieron la comida.'],
  ['dino', '¿Qué animales vivos son dinosaurios?', ['Las aves', 'Los cocodrilos', 'Los lagartos'], 'Las aves evolucionaron de pequeños terópodos con plumas, el mismo grupo que Tyrannosaurus. Una paloma es un dinosaurio vivo; un cocodrilo es un primo.'],
  ['dino', '¿Durante cuánto tiempo dominaron la tierra los dinosaurios?', ['Unos 165 millones de años', 'Alrededor de 1 millón de años', 'Unos 10 000 años'], 'Los dinosaurios aparecieron hace unos 230 millones de años y dominaron hasta hace 66 millones. Los humanos llevamos unos 300 000 años.'],
  ['dino', '¿Se conocieron Tyrannosaurus y Stegosaurus?', ['No, los separan unos 80 millones de años', 'Sí, vivieron juntos', 'Solo en Asia'], 'Stegosaurus vivió hace unos 150 millones de años. Tyrannosaurus vivió hace 68 a 66 millones: más cerca de nosotros que de Stegosaurus.'],
  ['impact', '¿Qué terminó con la era de los dinosaurios hace 66 millones de años?', ['Un asteroide de unos 10 km chocó contra México', 'Una glaciación', 'Los primeros humanos los cazaron'], 'El cráter de Chicxulub está bajo la península de Yucatán. Una capa de arcilla rica en iridio, en todo el mundo, marca el impacto.'],
  ['impact', '¿Qué animales tenían más probabilidades de sobrevivir al impacto?', ['Los pequeños que podían esconderse y comer de todo', 'Los depredadores más grandes', 'Los que solo comían una planta'], 'La luz del sol quedó bloqueada durante meses y las cadenas alimentarias colapsaron. Los animales pequeños con dietas flexibles, como los primeros mamíferos y aves, sobrevivieron.'],
  ['impact', '¿Qué parte de la vida en la Tierra se extinguió en ese evento?', ['Unas tres de cada cuatro especies', 'Casi ninguna', 'Todo ser vivo'], 'Desapareció cerca del 75% de las especies, incluidos todos los dinosaurios no avianos. Los sobrevivientes ocuparon el mundo vacío, y los mamíferos se expandieron.'],
  ['today', '¿Cuántas bacterias viven en y sobre un cuerpo humano, más o menos?', ['Casi tantas como las células del propio cuerpo', 'Unas 10 bacterias', 'Ninguna en una persona sana'], 'Una estimación de 2016 calcula unos 38 billones de bacterias frente a unos 30 billones de células humanas, una proporción cercana a 1 a 1 (el viejo "10 a 1" era falso).'],
  ['today', '¿Qué hacen por ti las bacterias intestinales?', ['Digieren fibra, fabrican algunas vitaminas y entrenan al sistema inmune', 'Nada útil', 'Bombean sangre'], 'Los microbios intestinales convierten la fibra en ácidos grasos de cadena corta, fabrican vitamina K y algunas vitaminas B, y enseñan al sistema inmune qué ignorar.'],
  ['today', '¿Qué parte de cada una de tus células fue antes una bacteria libre?', ['Las mitocondrias', 'El núcleo', 'La membrana celular'], 'La fusión que hiciste hace dos mil millones de años sigue dentro de ti. Tus mitocondrias tienen su propio ADN, heredado de tu madre.'],
  ['hgt', '¿Cómo se llama el paso de genes entre microbios vivos, no de padres a hijos?', ['Transferencia horizontal de genes', 'Selección natural', 'Fotosíntesis'], 'La transferencia horizontal (o lateral) ocurre al tomar ADN, cuando un virus lleva genes o cuando dos células se unen para intercambiar plásmidos.'],
  ['hgt', '¿Qué proceso permite que dos bacterias se toquen y se pasen un plásmido?', ['La conjugación', 'La mitosis', 'La fermentación'], 'En la conjugación una célula construye un tubo fino (un pilus) hacia la otra y le copia un plásmido.'],
  ['hgt', '¿Cómo puede un virus llevar un gen de una bacteria a otra?', ['Empaqueta por error ADN del anfitrión y lo inyecta en la siguiente célula', 'Se come el gen', 'Se convierte en bacteria'], 'Se llama transducción. Los bacteriófagos a veces llevan trozos del ADN de su último anfitrión.'],
  ['goe', '¿Qué capas de roca registran el aumento del oxígeno en el océano antiguo?', ['Las formaciones de hierro bandeado', 'Las vetas de carbón', 'Los arrecifes de coral'], 'El hierro disuelto se encontró con el oxígeno y se oxidó, dejando capas rojas de hierro en el fondo del mar.'],
  ['goe', '¿Qué proceso libera el oxígeno que producen las cianobacterias?', ['La ruptura del agua en la fotosíntesis', 'Quemar azúcar', 'Descomponer rocas'], 'La fotosíntesis oxigénica rompe el agua para obtener electrones. El oxígeno queda como desecho.'],
  ['goe', 'Antes de la Gran Oxidación, ¿cuánto oxígeno libre había en el aire?', ['Casi nada', 'Más o menos como hoy', 'Mucho más que hoy'], 'El aire primitivo casi no tenía oxígeno. Hoy tiene alrededor de un 21%.'],
  ['mito', '¿Por qué una célula con mitocondrias saca mucha más energía del alimento?', ['Usar oxígeno libera mucho más ATP por azúcar que la fermentación', 'Las mitocondrias se comen otras células', 'Las mitocondrias guardan luz solar'], 'La respiración aeróbica produce unos 30 ATP por glucosa, frente a 2 de la fermentación.'],
  ['mito', '¿De cuál de tus padres heredas las mitocondrias?', ['De tu madre', 'De tu padre', 'De los dos por igual'], 'Las mitocondrias pasan en el óvulo. Las del espermatozoide suelen destruirse tras la fecundación.'],
  ['chloro', '¿Por qué es verde un cloroplasto?', ['La clorofila absorbe luz roja y azul y refleja la verde', 'Está lleno de agua verde', 'Contiene cobre'], 'La clorofila absorbe sobre todo luz roja y azul. La luz verde que rebota es la que vemos.'],
  ['chloro', 'Como las mitocondrias, los cloroplastos tienen su propio...', ['ADN y ribosomas', 'núcleo', 'esqueleto'], 'El ADN del cloroplasto y sus ribosomas de tipo bacteriano son restos de la cianobacteria libre.'],
  ['chloro', '¿Qué parte del oxígeno de la Tierra viene de las algas y cianobacterias del océano?', ['Alrededor de la mitad', 'Casi nada', 'Todo'], 'El fitoplancton marino hace cerca de la mitad de la fotosíntesis de la Tierra. Las plantas terrestres hacen casi todo el resto.'],
  ['ice', '¿Por qué el hielo enfría todavía más un planeta?', ['El hielo blanco refleja la luz del sol al espacio', 'El hielo produce frío', 'El hielo tapa los volcanes'], 'Se llama efecto albedo del hielo. Más hielo refleja más luz, lo que forma más hielo.'],
  ['ice', '¿Qué rocas muestran que el hielo llegó a los trópicos?', ['Depósitos glaciares formados cerca del antiguo ecuador', 'Nidos de dinosaurio', 'Vidrio volcánico'], 'Las pistas magnéticas de las rocas indican dónde se formaron. Aparecen piedras dejadas por glaciares en rocas formadas cerca del ecuador.'],
  ['ice', '¿Qué llegó poco después del fin de la Tierra bola de nieve?', ['Los primeros animales grandes y complejos', 'Las primeras bacterias', 'Los dinosaurios'], 'Los animales de Ediacara aparecen tras la última bola de nieve, hace unos 575 millones de años, y luego llega el Cámbrico.'],
  ['multi', 'En un experimento de 2012, ¿qué vieron evolucionar en la levadura en unos 60 días?', ['Racimos de células con forma de copo de nieve', 'Patas', 'Cloroplastos'], 'Al seleccionar cada día los grumos más grandes, la levadura evolucionó para quedarse pegada al dividirse, formando "copos de nieve".'],
  ['multi', '¿Por qué pudo ayudar a las primeras células quedarse juntas?', ['Los racimos grandes son más difíciles de comer para los depredadores', 'Las hace invisibles', 'Ya no necesitan comer'], 'Ser demasiado grande para ser tragado fue probablemente una ventaja temprana, junto con repartir el trabajo y los nutrientes.'],
  ['cambrian', '¿Qué famoso yacimiento de Canadá conserva animales cámbricos de cuerpo blando?', ['El esquisto de Burgess', 'Los pozos de brea de La Brea', 'El Gran Cañón'], 'El esquisto de Burgess, en Columbia Británica, de unos 508 millones de años, conserva incluso partes blandas como tripas y patas.'],
  ['cambrian', '¿Qué animales cámbricos tuvieron los primeros ojos complejos, de muchas lentes?', ['Los trilobites y otros artrópodos', 'Las medusas', 'Las esponjas'], 'Los ojos de los trilobites tenían lentes de calcita. Anomalocaris también tenía grandes ojos compuestos.'],
  ['cambrian', 'Nuestro grupo, los animales con columna, tiene parientes en el Cámbrico. ¿Cuál?', ['Pikaia y los primeros cordados parecidos a peces', 'Anomalocaris', 'Los trilobites'], 'Pequeños cordados como Pikaia y Myllokunmingia nadaban en los mares cámbricos.'],
  ['cosmos', '¿De qué estaban hechas sobre todo las primeras estrellas?', ['Hidrógeno y helio', 'Hierro y carbono', 'Hielo y roca'], 'El Big Bang produjo casi solo hidrógeno y helio, con una pizca de litio. Todo lo más pesado vino después, de las estrellas.'],
  ['cosmos', '¿Por qué pudo haber agua líquida en la Tierra joven?', ['La Tierra está a la distancia justa del Sol y es lo bastante grande para retener aire', 'La Luna la calentaba', 'Está hecha de hielo'], 'La Tierra está en la zona habitable del Sol, y su gravedad retiene una atmósfera que evita que el agua hierva o se congele del todo.'],
  ['land', '¿Cuáles estuvieron entre los primeros animales en vivir en tierra?', ['Artrópodos como milpiés y arañas antiguas', 'Los mamíferos', 'Las aves'], 'Los artrópodos ya estaban en tierra hace unos 420 millones de años, mucho antes que los animales de cuatro patas.'],
  ['land', '¿Qué capa cerosa ayuda a las plantas terrestres a no secarse?', ['La cutícula', 'Un caparazón', 'Una pared celular de hueso'], 'La cutícula y los poros llamados estomas permiten a la planta guardar agua y a la vez tomar dióxido de carbono.'],
  ['dino', '¿Qué tenían muchos dinosaurios pequeños que las aves aún tienen?', ['Plumas', 'Pelo', 'Solo escamas'], 'Fósiles de China muestran plumas en muchos terópodos, y algunos tenían alas mucho antes de volar.'],
  ['dino', '¿Dónde vivían los mamíferos en la era de los dinosaurios?', ['Junto a ellos, casi todos pequeños y nocturnos', 'Aún no existían', 'Solo en el mar'], 'Los mamíferos aparecieron casi al mismo tiempo que los dinosaurios, pero casi todos siguieron siendo pequeños hasta que los dinosaurios desaparecieron.'],
  ['dino', '¿Cómo sabemos que algunos dinosaurios cuidaban a sus crías?', ['Fósiles de adultos echados sobre nidos de huevos', 'Pinturas antiguas', 'ADN de dinosaurio'], 'Se han hallado dinosaurios tipo Oviraptor empollando, con los brazos abiertos sobre los huevos como las aves.'],
  ['impact', '¿Qué pista encontró el equipo de Alvarez en rocas de hace 66 millones de años?', ['Una capa fina de arcilla rica en iridio, raro en la Tierra pero común en asteroides', 'Huellas de dinosaurio', 'Hielo congelado'], 'En 1980 hallaron iridio de más en esa capa en todo el mundo, lo que apuntaba a un impacto de asteroide.'],
  ['today', '¿Por qué los antibióticos suelen sentar mal al estómago?', ['Matan bacterias intestinales útiles junto con las dañinas', 'Añaden bacterias', 'Están hechos de azúcar'], 'Muchos antibióticos atacan a muchas bacterias, así que la comunidad intestinal se altera durante un tiempo.'],
  ['today', '¿Hace cuánto aparecieron los humanos modernos?', ['Hace unos 300 000 años', 'Hace 66 millones de años', 'Hace 5000 años'], 'Los fósiles de Homo sapiens más antiguos, de Jebel Irhoud (Marruecos), tienen unos 300 000 años.'],
  ['today', '¿Cuál es una forma en que los microbios ayudan hoy a las personas?', ['Haciendo yogur, pan y algunas medicinas', 'Haciendo rocas', 'Cargando teléfonos'], 'Los microbios fermentan alimentos, y bacterias modificadas fabrican insulina y muchas otras medicinas.'],
  ['spore', '¿Por qué cuesta matar en los hospitales a las bacterias que forman endosporas?', ['Las esporas resisten el calor, la sequedad y muchos desinfectantes', 'Las esporas son invisibles', 'Las esporas son virus'], 'Las esporas de C. difficile, por ejemplo, resisten los geles de alcohol, así que lavarse con agua y jabón es importante.'],
  ['flag', '¿Qué mueve el motor del flagelo bacteriano?', ['Protones que cruzan la membrana', 'La luz del sol en la cola', 'Músculos diminutos'], 'El flagelo es un verdadero motor giratorio. Los protones que entran en la célula lo hacen girar más de 100 veces por segundo.'],
  ['crispr', '¿Contra qué evolucionó CRISPR en los microbios?', ['Los virus', 'El oxígeno', 'El frío'], 'Los microbios guardan trozos de ADN viral para reconocer y cortar ese virus la próxima vez. Los científicos lo convirtieron en una herramienta de edición genética.'],
  ['spore', '¿Qué permite a algunas bacterias sobrevivir años a la ebullición y la sequedad?', ['Las endosporas', 'Los flagelos', 'Los cloroplastos'], 'Una endospora es una forma latente y blindada. Puede despertar y crecer de nuevo cuando mejoran las condiciones.'],
  ['biofilm', '¿Qué es una biopelícula?', ['Una comunidad viscosa de microbios pegada a una superficie', 'Una célula gigante', 'Un tipo de virus'], 'La placa dental es una biopelícula. La baba protege a los microbios de secarse y de los ataques.'],
  ['wall', '¿Qué ataca la lisozima de las lágrimas y la saliva?', ['Las paredes celulares de las bacterias', 'El ADN de los virus', 'Los glóbulos rojos'], 'La lisozima corta el peptidoglicano, la malla que sostiene muchas paredes bacterianas. Alexander Fleming la descubrió en 1922.'],
  ['eye', '¿Qué hacían las primeras manchas oculares de las células?', ['Detectar la luz para nadar hacia ella o alejarse', 'Formar imágenes detalladas', 'Detectar sonidos'], 'El alga Chlamydomonas tiene una mancha ocular que la dirige hacia la luz que usa para la fotosíntesis.'],
  ['toxin', '¿Qué son las bacteriocinas?', ['Proteínas que fabrican las bacterias para matar a bacterias rivales', 'Vitaminas que las bacterias hacen para nosotros', 'Bacterias que viven en el hielo'], 'Las bacteriocinas suelen atacar a parientes cercanos que compiten por la misma comida. Algunas se usan para conservar alimentos.'],
];

const ES_DATA = {
  story: [
    ['Todo empieza como hidrógeno. Las estrellas lo cocinan en el carbono y el oxígeno de los que está hecha la vida.', 'Polvo de estrellas que será la primera célula.', 'Nada un momento. Una pregunta te lleva a la Tierra.'],
    ['La Tierra se enfrió y tiene océanos. La vida ya empezó, pero aún no hay oxígeno.', 'Una pequeña arquea: una célula simple.', 'Busca la bacteria brillante y tócala. Responde bien para tomar uno de sus genes.'],
    ['Las cianobacterias aprendieron a fabricar alimento con la luz. Sueltan oxígeno, y para casi todas las células es veneno.', 'Una arquea con un gen prestado.', 'Escóndete en el lodo oscuro cuando llegue la ola de oxígeno. Fusiónate con la bacteria que respira oxígeno.'],
    ['La bacteria que tragaste se volvió una mitocondria, una central de energía dentro de ti. Ahora las células grandes se cazan entre sí.', 'El primer eucariota: una célula con núcleo y mitocondrias.', 'Engulle una cianobacteria para vivir de la luz.'],
    ['Se gastó tanto gas de efecto invernadero que todo el planeta se congeló.', 'Un alga que vive de la luz del sol.', 'Quédate cerca de las fuentes cálidas. Fusiónate con tu célula hija para ser muchas células.'],
    ['La vida de muchas células despegó. Aparecen casi de golpe animales con ojos, conchas y garras.', 'Una colonia de células que funciona como un solo cuerpo.', 'Sobrevive al depredador gigante Anomalocaris.'],
    ['Las plantas salen a tierra, pero necesitan hongos para sacar alimento de la roca y el suelo.', 'Una pequeña criatura de muchas células cerca de la orilla.', 'Asóciate con un hongo de raíz.'],
    ['La vida cubre todos los continentes. Los dinosaurios llevan 160 millones de años al mando.', 'Un mamífero pequeño y rápido a sus pies.', 'Resiste a Tyrannosaurus.'],
    ['Un asteroide de 10 km choca contra México. Casi todos los dinosaurios mueren. Los pequeños sobrevivientes se recuperan.', 'Un pequeño mamífero que intenta sobrevivir.', 'Evita los círculos rojos hasta que se asiente el polvo.'],
    ['Esos pequeños mamíferos se volvieron primates y luego personas. Cada célula tuya aún lleva aquella primera mitocondria.', 'Un ser humano, hecho de 30 billones de células.', 'Haz tu última fusión: las bacterias de tu intestino.'],
  ],
  eras: [
    ['Desde el Big Bang', 'hace 13 800 millones de años', 'El hidrógeno del Big Bang forma estrellas. Ellas forjan carbono y oxígeno, explotan y siembran mundos nuevos. La Tierra se forma hace 4540 millones de años. Nada.'],
    ['El océano arcaico', 'hace 3500 millones de años', 'Eres una pequeña arquea en un mar rico en hierro y sin oxígeno. Busca la bacteria brillante y tómale un gen.'],
    ['La Gran Oxidación', 'hace 2400 millones de años', 'Las cianobacterias llenan el mar de oxígeno, y es tóxico. Escóndete en el lodo oscuro cuando llegue una ola, y fusiónate con una bacteria que use oxígeno.'],
    ['Las primeras algas', 'hace 1500 millones de años', 'Grandes células depredadoras cazan en las aguas soleadas. Engulle una cianobacteria y podrás vivir de la luz.'],
    ['La Tierra bola de nieve', 'hace 700 millones de años', 'El hielo se cierra por todos lados. Quédate cerca de las fuentes cálidas y mantén cerca a tus células hijas.'],
    ['La explosión cámbrica', 'hace 540 millones de años', 'Llegaron los animales, y con ellos un depredador gigante. Sobrevive a Anomalocaris.'],
    ['La vida llega a tierra', 'hace 375 millones de años', 'Las plantas salen del agua con ayuda de los hongos. Asóciate con un hongo de raíz y sigue la comida hasta la orilla.'],
    ['La era de los dinosaurios', 'hace 68 millones de años', 'Los dinosaurios dominan la tierra. Eres un animal pequeño y rápido a sus pies. Resiste a Tyrannosaurus.'],
    ['El impacto', 'hace 66 millones de años', 'Un asteroide de 10 km chocó contra México. Llueven escombros. Evita los círculos rojos y recupérate.'],
    ['Hoy', 'hoy', 'Treinta billones de células, cada una aún con la mitocondria de tu primera fusión. Un último socio: las bacterias de tu intestino.'],
  ],
  gates: {
    hgt: ['Bacteria que comparte genes', 'una bacteria que comparte genes', 'Arquea con un gen prestado', 'Gen', 'Obtuviste el gen de la catalasa. El oxígeno te hace la mitad de daño y ganas 2 de salud.'],
    mito: ['Bacteria que usa oxígeno', 'una bacteria que usa oxígeno', 'Primer eucariota', 'Mitocondria', 'La bacteria vive ahora dentro de ti como mitocondria. Las olas de oxígeno te dan ATP en vez de dañarte, y se desbloquea el pulso.'],
    chloro: ['Cianobacteria', 'una cianobacteria', 'Alga', 'Cloroplasto', 'Tienes un cloroplasto. Te curas con la luz del sol y disparas un proyectil extra.'],
    multi: ['Tu propia célula hija', 'tu célula hija', 'Colonia multicelular', 'Muchas células', 'Tus células hijas se quedaron pegadas a ti. Cuatro luchan a tu lado, y ganas 3 de salud.'],
    land: ['Hongo de raíz', 'un hongo de raíz', 'Animal terrestre', 'Tierra', 'Los hongos alimentaron a las primeras plantas terrestres, y las plantas a los animales. Tu linaje sale a tierra: +2 de salud e impulso más rápido.'],
    gut: ['Bacterias intestinales', 'tus bacterias intestinales', 'Humano', 'Microbioma', 'Ahora viven en ti casi tantas bacterias como células humanas. Digieren tu comida y te protegen: +3 de salud y te curas poco a poco.'],
  },
  topics: { cosmos: 'Las estrellas y la Tierra primitiva', land: 'La vida en tierra', dino: 'Los dinosaurios', impact: 'El impacto del asteroide', today: 'La vida hoy', hgt: 'Transferencia de genes', goe: 'La Gran Oxidación', mito: 'Las mitocondrias', chloro: 'Los cloroplastos', ice: 'La Tierra bola de nieve', multi: 'La multicelularidad', cambrian: 'La explosión cámbrica', flag: 'Los flagelos', crispr: 'CRISPR', spore: 'Las esporas', biofilm: 'Las biopelículas', wall: 'Las paredes celulares', eye: 'Las manchas oculares', toxin: 'Las bacteriocinas', plasmid: 'Transferencia de genes', colony: 'La multicelularidad', metab: 'Las mitocondrias' },
  forms: { start: 'Arquea', hgt: 'Gen', mito: 'Mitocondria', chloro: 'Cloroplasto', multi: 'Muchas células', land: 'Tierra', gut: 'Humano' },
  enemies: {
    rival: ['Bacteria rival'], virus: ['Virus'],
    bdello: ['Bdellovibrio', '<b>Bdellovibrio</b> es una bacteria depredadora real. Perfora otras bacterias y se las come por dentro.'],
    protist: ['Protista depredador', 'Los <b>protistas depredadores</b> se tragan células enteras. Así pudo entrar la primera mitocondria en su anfitrión.'],
    raptor: ['Raptor pequeño', 'Los <b>raptores</b> como Velociraptor eran del tamaño de un pavo y tenían plumas, no como los gigantes del cine.'],
    boss: ['Anomalocaris'], rex: ['Tyrannosaurus'],
  },
  upgrades: {
    flag: ['Flagelo', '+18% de velocidad, el impulso se recarga antes', 'El flagelo bacteriano es un motor giratorio movido por protones que entran en la célula.'],
    wall: ['Lisozima', '+35% de daño de enzimas', 'La lisozima rompe las paredes de las bacterias. Está en tus lágrimas y tu saliva.'],
    plasmid: ['Plásmido', '+1 proyectil por disparo', 'Los plásmidos son pequeños anillos de ADN que los microbios intercambian. Suelen llevar genes útiles.'],
    crispr: ['Memoria CRISPR', 'Los virus hacen la mitad de daño y no pueden matar a tus células hijas', 'Los microbios guardan trozos de ADN viral para reconocer y cortar al virus la próxima vez.'],
    biofilm: ['Biopelícula', '+3 de salud máxima, 15% menos de daño', 'Una biopelícula es un hogar viscoso compartido que protege a los microbios de dentro.'],
    spore: ['Endospora', '+1 espora: recupérate tras una derrota', 'Algunas bacterias pueden dormir dentro de una espora dura y sobrevivir a la ebullición y la sequedad.'],
    eye: ['Mancha ocular', 'Ves y disparas a las amenazas desde más lejos', 'Las algas unicelulares usan una mancha sensible a la luz para dirigirse hacia ella.'],
    toxin: ['Bacteriocina', 'El pulso hace +60% de daño y llega más lejos', 'Las bacteriocinas son proteínas que los microbios fabrican para matar a sus rivales cercanos.'],
    colony: ['Colonia mayor', '+2 células hijas, que golpean un 25% más fuerte', 'En un cuerpo multicelular, las células se especializan. Unas defienden, otras se mueven, otras se alimentan.'],
    metab: ['Metabolismo rápido', 'El ATP se recarga un 50% más rápido, +1 de salud', 'Más mitocondrias significa más ATP. Las células musculares pueden tener miles.'],
  },
};

// Static page text, by element id (innerHTML) or by CSS selector list (in order).
const ES_DOM = {
  '#tKick': '13.800 millones de años · unos 5 minutos',
  '#tPitch': 'Empieza como una célula. Fusiónate con otros seres para evolucionar, del primer océano a las bacterias que llevas dentro.',
  '#tFrom': 'Big Bang', '#tTo': 'Hoy', '#ldMsg': 'Creciendo la primera célula…',
  '#startBtn': 'Jugar', '#codexBtn': 'Códice', '#cxTitle': 'Códice', '#cxBack': 'Volver', '#howBtn': 'La ciencia', '#classBtn': 'Clase', '#setBtn': 'Ajustes', '#pSetBtn': 'Ajustes',
  '#scienceUI h2': 'La ciencia detrás de Symbiont',
  '#scienceUI .notes': '<li><b>Endosimbiosis.</b> Las mitocondrias y los cloroplastos fueron bacterias libres. Otras células las engulleron y se quedaron. Lynn Margulis lo defendió en 1967, y el ADN lo confirmó después.</li><li><b>El anfitrión era una arquea.</b> Los genomas señalan a las arqueas de Asgard como los parientes vivos más cercanos de la célula que engulló la primera mitocondria.</li><li><b>El oxígeno fue primero un desastre.</b> Cuando las cianobacterias llenaron el aire de oxígeno hace unos 2400 millones de años, envenenó a muchos microbios. Ganaron las células que podían usarlo.</li><li><b>La Tierra bola de nieve.</b> Hace unos 700 millones de años el hielo quizá cubrió casi todo el planeta. La vida resistió cerca de fuentes termales y hielo delgado.</li><li><b>Muchas células, un cuerpo.</b> La vida multicelular evolucionó muchas veces por separado, a menudo con células hijas que se quedaban pegadas.</li><li><b>La explosión cámbrica.</b> Hace unos 540 millones de años aparecen en los fósiles casi todos los grandes grupos de animales, con depredadores como Anomalocaris.</li><li><b>Tierra, dinosaurios y asteroide.</b> Las plantas y los hongos colonizaron la tierra; los dinosaurios dominaron 165 millones de años, hasta que un asteroide acabó con ellos hace 66 millones. Los mamíferos pequeños sobrevivieron.</li>',
  '#scienceUI .small': 'El juego comprime miles de millones de años en minutos y simplifica algunos pasos. Las preguntas que fallas vuelven para que puedas acertarlas.',
  '#sciBack': 'Volver', '#quizNext': 'Continuar', '#cardUI .small': 'Las teclas 1, 2 y 3 también eligen.',
  '#pauseUI h2': 'En pausa', '#resumeBtn': 'Seguir', '#quitBtn': 'Salir al inicio',
  '#setUI h2': 'Ajustes', '#setUI .small': 'La velocidad del juego está en el menú de pausa. Los ajustes se guardan solo en este dispositivo.', '#setDone': 'Listo',
  '#endUI h2:nth-of-type(2)': 'Lo que aprendiste', '#postBtn': 'Hacer el cuestionario final (5 preguntas)', '#copyBtn': 'Copiar todos los resultados', '#againBtn': 'Jugar otra vez',
  '#bDash': 'IMPULSO', '#bPulse': 'PULSO',
  '#tFoot': 'Mejor partida: <span id="best">ninguna aún</span> · <a href="privacy.html">Privacidad</a>',
};

function applyLang() {
  if (LANG !== 'es') return;
  if (ES_Q.length === QUESTIONS.length) ES_Q.forEach(([t, q, a, why], i) => { const Q = QUESTIONS[i]; if (Q.t !== t) return; Q.q = q; Q.a = a; Q.why = why; });
  ES_DATA.eras.forEach(([name, when, text], i) => { if (ERAS[i]) Object.assign(ERAS[i], { name, when, text }); });
  ES_DATA.story.forEach(([why, you, todo], i) => { if (ERAS[i]) Object.assign(ERAS[i], { why, you, todo }); });
  for (const [k, [partner, goal, form, short, gain]] of Object.entries(ES_DATA.gates)) if (GATES[k]) Object.assign(GATES[k], { partner, goal, form, short, gain });
  Object.assign(TOPIC_NAMES, ES_DATA.topics);
  FORM_ORDER.forEach(f => { if (ES_DATA.forms[f[0]]) f[1] = ES_DATA.forms[f[0]]; });
  for (const [k, [name, fact]] of Object.entries(ES_DATA.enemies)) if (ENEMY_KINDS[k]) { ENEMY_KINDS[k].name = name; if (fact) ENEMY_KINDS[k].fact = fact; }
  for (const u of UPGRADES) { const e = ES_DATA.upgrades[u.id]; if (e) { u.name = e[0]; u.eff = e[1]; u.fact = e[2]; } }
  for (const [sel, html] of Object.entries(ES_DOM)) { const el = document.querySelector(sel); if (el) el.innerHTML = html; }
  const lab = (id, txt) => { const el = document.getElementById(id); if (el && el.parentElement.tagName === 'LABEL') el.parentElement.firstChild.textContent = txt + ' '; };
  lab('sVol', 'Volumen'); lab('sRm', 'Reducir movimiento'); lab('sTimer', 'Cronómetro de speedrun'); lab('speedSel', 'Velocidad');
  const st = document.querySelector('#sSteer'); if (st) { st.parentElement.firstChild.textContent = 'Dirección (táctil)'; ['Seguir el dedo', 'Joystick'].forEach((n, k) => { if (st.children[k]) st.children[k].textContent = n; }); }
  const tz = document.querySelector('#sTz'); if (tz) { tz.parentElement.firstChild.textContent = 'Tamaño del texto'; ['Normal', 'Grande', 'Más grande'].forEach((n, i) => { if (tz.children[i]) tz.children[i].textContent = n; }); }
  document.title = 'Symbiont: la vida se recupera';
  const lg = document.querySelector('#sLang'); if (lg) lg.parentElement.firstChild.textContent = 'Idioma';
}
applyLang();
