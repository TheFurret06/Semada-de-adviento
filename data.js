/**
 * ============================================================================
 * CONFIGURACIÓN DE LA PÁGINA NAVIDEÑA — TERCERA SEMANA DE ADVIENTO
 * ============================================================================
 */

window.CHRISTMAS_CONFIG = {
  // Título de la pestaña del navegador
  pageTitle: "Tercera semana de adviento ❄",

  // --------------------------------------------------------------------------
  // 1. PORTADA DE ENTRADA (Desbloquea el audio en celular y PC)
  // --------------------------------------------------------------------------
  entry: {
    eyebrow: "❄ Tercera semana de adviento",
    buttonText: "Abrir detalle",
    hint: "Activa el sonido para escuchar la música y cada regalo",
  },

  // --------------------------------------------------------------------------
  // 2. MENSAJE INICIAL (Se muestra antes de pasar al arbolito)
  // --------------------------------------------------------------------------
  intro: {
    badge: "❄ Tercera semana de adviento",
    title: "Tercera semana de adviento",
    message: `Hola :D!, bienvenida a tu tercer regalo de la semana de adviento. La verdad tenía varias ideas, de las pocas que pudo generar mi cerebro se me vinieron una que otra, pero quería hacerte un momento un poquito más especial. Como sabrás, la música es algo que nos conecta bastante a los dos porque tenemos muchos sentimientos encontrados con ciertas canciones y tú has llegado a impactar esos sentimientos, ya que hay cierta música que me recuerda mucho a ti, ya sea porque habla de lo que son tus cualidades o porque me recuerda ciertas actitudes de lo que es tu ser, tu persona y todo lo que conlleva ser tú. Entonces, como regalito de Navidad, quiero dedicarte y recordarte esas canciones que tanto me recuerdan a ti. Probablemente alguna ya la hayas escuchado, tal vez haya una que otra que todavía no hayas visto, pero ¿qué te parece si empezamos a dar ese pequeño repaso?`,
    image: "",
    imageAlt: "Imagen de adviento",
    buttonText: "Ir al arbolito",
  },

  // --------------------------------------------------------------------------
  // 3. ESCENA DEL ARBOLITO (Assets gratuitos en assets/images/christmas/)
  // --------------------------------------------------------------------------
  scene: {
    heading: "El arbolito de regalos",
    subheading: "Abre todos los regalos para poder abrir la estrella al final",
    treeImage: "assets/images/christmas/tree-svgrepo1.svg",
    treeAlt: "Árbol de Navidad decorado",
  },

  // --------------------------------------------------------------------------
  // 4. MÚSICA DE FONDO (Se pausa al abrir un regalo y vuelve al cerrarlo)
  // --------------------------------------------------------------------------
  backgroundMusic: {
    enabled: true,
    src: "assets/audio/bg-music.mp3",
    volume: 0.35,
  },

  // --------------------------------------------------------------------------
  // 5. REGALOS BAJO EL ÁRBOL
  // --------------------------------------------------------------------------
  gifts: [
    {
      label: "Primer regalo",
      image: "assets/images/christmas/gift-svgrepo1.svg",
      songTitle: "Magic",
      artist: "John Michael Howell",
      audioSrc: "",
      songUrl: "https://youtu.be/h4s4VLU2RTs?si=ssBNBzAiL2O9gyy6",
      songLinkLabel: "Abrir canción en YouTube",
      reason: `La que más me ha marcado últimamente ese pensamiento en ti es Magic. Creo que esto ya lo sabes porque prácticamente fue de las primeras canciones que te dediqué, pero no vamos a quitar el hecho de que de verdad siento una magia increíble contigo. Cada momento, cada palabra, cada texto, cada llamada, cada trato, cada cariño, absolutamente cada actitud de tu ser hace que me sienta como en un cuento de hadas. A veces veo, pienso y me imagino que simplemente no eres real, pero si de verdad no lo fueras, creo que me hubiera despertado hace rato. Y si todo esto es un sueño y simplemente estoy viviendo el país de las maravillas, pues espero no despertar nunca porque eso sería perderte y la verdad creo que no estoy para eso ahora mismo. Eres tan mágica como esta canción y cada palabra que sale de esa letra tan mística puede ir directamente hacia ti.`,
    },
    {
      label: "Segundo regalo",
      image: "assets/images/christmas/gift-svgrepo3.svg",
      songTitle: "Rift",
      artist: "Good Kid",
      audioSrc: "",
      songUrl: "https://youtu.be/e_OOTwvP-K0?si=emd23PsK0XySEKgV",
      songLinkLabel: "Abrir canción en YouTube",
      reason: `Good Kid es prácticamente una de mis bandas favoritas y a veces me la pongo muy de fondo. Es una banda que me acompaña, una banda que tiene sus épocas, una banda que capaz no escucho todo el tiempo, eso sí, hay meses incluso que llego a no tener nada de sus canciones, pero siempre vuelve. Y como tal, nunca me pongo a analizar mucho las letras de lo que son las canciones porque solo lo disfruto, me gusta el ritmo, me gusta el baile, me gusta que sean energéticas. Pero buscando canciones que dedicarte me encontré con Rift, la cual había escuchado muchas veces antes y siempre me encantaba lo que es la melodía, pero la letra la pasaba de alto, incluso el videoclip nunca lo había visto. Y te recomiendo verlo, te recomiendo verlo antes de seguir leyendo esto porque me parece una mamada, la verdad es increíble, pero la letra es algo un poquito más especial. Sé que la distancia hace que muchas cosas que de verdad quisiéramos hacer juntos no sean posibles y aunque compartir momentos bonitos no sea complicado, claramente es una pared muy grande al momento de hacer detalles. Pero no importan todas esas barricadas, yo voy a seguir luchando y peleando para romper esa barricada y todo lo que te digo, lo que te he dado y todo ese cariño que he querido mostrarte, sé que algún día podré dártelo en persona. Y seguiré peleando. Y como dice la letra, nada ve tan fácil, pero sé que los dos estaremos juntos.`,
    },
    {
      label: "Tercer regalo",
      image: "assets/images/christmas/gift-svgrepo4.svg",
      songTitle: "the cozy part",
      artist: "JVKE, Forrest Frank",
      audioSrc: "",
      songUrl: "https://youtu.be/tovlU5g9Oxw?si=FK_w2MUKoTY1q8i5",
      songLinkLabel: "Abrir canción en YouTube",
      reason: `Y como es Navidad y creo que ese es el tema principal, tocaba mínimamente una canción navideña también. Y aunque ya te había dedicado una y este álbum me parece muy bonito, te quiero dedicar esta en específico. Y aunque casi nunca tuve la oportunidad de dedicarte sus canciones, o ya fue muy en el pasado, las canciones navideñas nunca tuve esa oportunidad de dedicárselas a alguien. Y esta va especialmente para ti. Los dos sabemos que nuestros países son lugares muy contados en los que nieva. Bueno, aquí directamente en Guatemala no nieva mucho y allá creo que hay uno que otro estado donde está nevando y no debería, ya deberíamos preocuparnos por eso. Pero claramente podemos decir que no es un ambiente 100% navideño. Lo único que destaca de este tiempo es el frío. Y quitando que a veces hace un sol tremendo y parece que la calle está hecha para asar huevos o cualquier comida que quieras hacer, lo que me hace recordar a la Navidad es tu calmado e increíble corazón. Esa parte cómoda y esa parte calentita de lo que es tu ser me hace querer seguir disfrutando de la Navidad. Y no importa el clima, no importa cómo estén los demás, no importa cómo es el ambiente, la única parte que necesito de esta experiencia eres tú. Tú me haces también recordar mucho la Navidad por el cariño y la alegría y lo que sientes al llegar a esta época.`,
    },
  ],

  // --------------------------------------------------------------------------
  // 6. ESTRELLA DEL ÁRBOL (Se desbloquea al abrir todos los regalos)
  // --------------------------------------------------------------------------
  star: {
    label: "Estrella del árbol",
    lockedHint: "Abre todos los regalos primero para desbloquear la estrella",
    unlockedTag: "✦ Estrella",
    songTitle: "Último detalle",
    artist: "",
    audioSrc: "",
    songUrl: "",
    songLinkLabel: "Abrir enlace",
    reason: `¡Abriste todos los regalos!

Este espacio queda listo para el mensaje o sorpresa final de la estrella cuando me compartas los detalles.`,
  },
};
