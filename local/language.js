(() => {
  const codes = ["en", "zh-Hant", "ja", "es", "pt-BR", "fr", "de", "vi", "ar", "it", "ru"], names = ["English", "\u7E41\u9AD4\u4E2D\u6587", "\u65E5\u672C\u8A9E", "Espa\xF1ol", "Portugu\xEAs (BR)", "Fran\xE7ais", "Deutsch", "Ti\u1EBFng Vi\u1EC7t", "\u0627\u0644\u0639\u0631\u0628\u064A\u0629", "Italiano", "\u0420\u0443\u0441\u0441\u043A\u0438\u0439"];
  let idx = Math.max(0, codes.indexOf(clubProfile.getItem("ink-ui")));
  document.documentElement.lang = codes[idx];
  const el = document.createElement("div");
  el.id = "uiLang", el.innerHTML = '<button aria-label="Language / \u8A9E\u8A00" aria-expanded="false" aria-controls="uiMenu"><svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10" cy="10" r="9"/><ellipse cx="10" cy="10" rx="4" ry="9"/><path d="M1 10H19"/></svg>' + codes[idx].slice(0, 2).toUpperCase() + '<svg width="11" height="11" viewBox="0 0 12 12"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button><div id="uiMenu" hidden>' + names.map((n, i) => '<button lang="' + codes[i] + '" aria-pressed="' + (i === idx) + '"><span>' + codes[i].slice(0, 2).toUpperCase() + "</span>" + n + "</button>").join("") + "</div>", (document.getElementById("lang-slot") || document.querySelector("nav")).append(el);
  const [btn, menu] = el.children;
  function toggle(show) {
    menu.hidden = !show, el.classList.toggle("open", show), btn.setAttribute("aria-expanded", String(show));
  }
  btn.onclick = () => toggle(menu.hidden), document.addEventListener("click", (e) => {
    el.contains(e.target) || toggle(!1);
  }), el.onkeydown = (e) => {
    e.key === "Escape" && (toggle(!1), btn.focus());
  }, Array.from(menu.children).forEach((b, i) => b.onclick = () => {
    if (toggle(!1), i !== idx) {
      if (document.getElementById("manga-list") && !location.hash && document.querySelector("#grid .pick")) {
        const values = ["q", "state", "lang", "order"].map((id) => [id, document.getElementById(id).value]);
        sessionStorage.setItem("ink-view", JSON.stringify({ values, m: mode, start: offset, genres: [...selected], y: scrollY }));
      }
      clubProfile.setItem("ink-ui", codes[i]), location.reload();
    }
  });
  const previous = !document.getElementById("anime-list") && sessionStorage.getItem("ink-view");
  if (sessionStorage.removeItem("ink-view"), previous && !location.hash) {
    const obs = new MutationObserver(() => {
      if (!document.querySelector("#grid .pick")) return;
      obs.disconnect();
      const { values, m, start, genres, y } = JSON.parse(previous);
      for (const [id, v] of values) document.getElementById(id).value = v;
      mode = m, offset = start, genres.forEach((g) => selected.add(g)), draw(), requestAnimationFrame(() => scrollTo(0, y));
    });
    obs.observe(document.getElementById("grid"), { childList: !0 });
  }
  if (!idx) return;
  const dict = new Map([
    ["Browse", "\u700F\u89BD", "\u63A2\u3059", "Explorar", "Explorar", "Explorer", "Entdecken"],
    ["Saved", "\u6536\u85CF", "\u4FDD\u5B58\u6E08\u307F", "Guardados", "Salvos", "Favoris", "Merkliste"],
    ["History", "\u6B77\u53F2", "\u5C65\u6B74", "Historial", "Hist\xF3rico", "Historique", "Verlauf"],
    ["Reading history", "\u95B1\u8B80\u7D00\u9304", "\u95B2\u89A7\u5C65\u6B74", "Historial de lectura", "Hist\xF3rico de leitura", "Historique de lecture", "Leseverlauf"],
    ["MANGA & MANHWA", "\u65E5\u672C\u6F2B\u756B\u8207\u97D3\u6F2B", "\u30DE\u30F3\u30AC \uFF06 \u97D3\u56FD\u30DE\u30F3\u30AC", "MANGA Y MANHWA", "MANG\xC1 E MANHWA", "MANGA ET MANHWA", "MANGA UND MANHWA"],
    ["One more", "\u518D\u8B80", "\u3082\u3046", "Un cap\xEDtulo", "S\xF3 mais", "Encore un", "Noch ein"],
    ["chapter", "\u4E00\u8A71", "\u4E00\u8A71", "m\xE1s", "um cap\xEDtulo", "chapitre", "Kapitel"],
    ["Read Naruto\u3000\u2192", "\u95B1\u8B80\u706B\u5F71\u5FCD\u8005 \u2192", "NARUTO\u3092\u8AAD\u3080 \u2192", "Leer Naruto \u2192", "Ler Naruto \u2192", "Lire Naruto \u2192", "Naruto lesen \u2192"],
    ["The collection", "\u5168\u90E8\u4F5C\u54C1", "\u4F5C\u54C1\u4E00\u89A7", "La colecci\xF3n", "A cole\xE7\xE3o", "La collection", "Sammlung"],
    ["Search by title", "\u641C\u5C0B\u4F5C\u54C1", "\u30BF\u30A4\u30C8\u30EB\u691C\u7D22", "Buscar por t\xEDtulo", "Buscar por t\xEDtulo", "Rechercher un titre", "Titel suchen"],
    ["Genres", "\u985E\u578B", "\u30B8\u30E3\u30F3\u30EB", "G\xE9neros", "G\xEAneros", "Genres", "Genres"],
    ["Match all selected", "\u7B26\u5408\u6240\u6709\u5DF2\u9078\u985E\u578B", "\u3059\u3079\u3066\u306B\u4E00\u81F4", "Todos los seleccionados", "Todos os selecionados", "Tous les genres choisis", "Alle ausgew\xE4hlten Genres"],
    ["Clear genres", "\u6E05\u9664\u985E\u578B", "\u9078\u629E\u3092\u89E3\u9664", "Borrar g\xE9neros", "Limpar g\xEAneros", "Effacer les genres", "Genres zur\xFCcksetzen"],
    ["All languages", "\u6240\u6709\u8A9E\u8A00", "\u3059\u3079\u3066\u306E\u8A00\u8A9E", "Todos los idiomas", "Todos os idiomas", "Toutes les langues", "Alle Sprachen"],
    ["English", "\u82F1\u8A9E", "\u82F1\u8A9E", "Ingl\xE9s", "Ingl\xEAs", "Anglais", "Englisch"],
    ["All statuses", "\u6240\u6709\u72C0\u614B", "\u3059\u3079\u3066\u306E\u72B6\u614B", "Todos los estados", "Todos os estados", "Tous les statuts", "Alle Status"],
    ["Ongoing", "\u9023\u8F09\u4E2D", "\u9023\u8F09\u4E2D", "En curso", "Em andamento", "En cours", "Laufend"],
    ["Completed", "\u5DF2\u5B8C\u7D50", "\u5B8C\u7D50", "Finalizado", "Conclu\xEDdo", "Termin\xE9", "Abgeschlossen"],
    ["Hiatus", "\u4F11\u520A\u4E2D", "\u4F11\u8F09\u4E2D", "En pausa", "Em pausa", "En pause", "Pausiert"],
    ["Cancelled", "\u5DF2\u505C\u520A", "\u6253\u3061\u5207\u308A", "Cancelado", "Cancelado", "Abandonn\xE9", "Eingestellt"],
    ["Most popular", "\u6700\u71B1\u9580", "\u4EBA\u6C17\u9806", "M\xE1s populares", "Mais populares", "Popularit\xE9", "Beliebtheit"],
    ["Highest chapter", "\u7AE0\u7BC0\u6700\u591A", "\u8A71\u6570\u9806", "M\xE1s cap\xEDtulos", "Mais cap\xEDtulos", "Plus de chapitres", "Meiste Kapitel"],
    ["Title A\u2013Z", "\u66F8\u540D A\u2013Z", "\u30BF\u30A4\u30C8\u30EB A\u2013Z", "T\xEDtulo A\u2013Z", "T\xEDtulo A\u2013Z", "Titre A\u2013Z", "Titel A\u2013Z"],
    ["Title Z\u2013A", "\u66F8\u540D Z\u2013A", "\u30BF\u30A4\u30C8\u30EB Z\u2013A", "T\xEDtulo Z\u2013A", "T\xEDtulo Z\u2013A", "Titre Z\u2013A", "Titel Z\u2013A"],
    ["Clear all", "\u5168\u90E8\u6E05\u9664", "\u30EA\u30BB\u30C3\u30C8", "Borrar todo", "Limpar tudo", "Tout effacer", "Alles l\xF6schen"],
    ["Loading titles\u2026", "\u8F09\u5165\u4E2D\u2026", "\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026", "Cargando\u2026", "Carregando\u2026", "Chargement\u2026", "Wird geladen\u2026"],
    ["\u2190 Prev", "\u2190 \u4E0A\u4E00\u9801", "\u2190 \u524D\u3078", "\u2190 Anterior", "\u2190 Anterior", "\u2190 Pr\xE9c\xE9dent", "\u2190 Zur\xFCck"],
    ["Next \u2192", "\u4E0B\u4E00\u9801 \u2192", "\u6B21\u3078 \u2192", "Siguiente \u2192", "Pr\xF3xima \u2192", "Suivant \u2192", "Weiter \u2192"],
    ["\u2190 Back", "\u2190 \u8FD4\u56DE", "\u2190 \u623B\u308B", "\u2190 Volver", "\u2190 Voltar", "\u2190 Retour", "\u2190 Zur\xFCck"],
    ["Width", "\u5BEC\u5EA6", "\u5E45", "Ancho", "Largura", "Largeur", "Breite"],
    ["Next chapter \u2192", "\u4E0B\u4E00\u8A71 \u2192", "\u6B21\u306E\u8A71 \u2192", "Siguiente cap\xEDtulo \u2192", "Pr\xF3ximo cap\xEDtulo \u2192", "Chapitre suivant \u2192", "N\xE4chstes Kapitel \u2192"],
    ["All", "\u5168\u90E8", "\u3059\u3079\u3066", "Todo", "Tudo", "Tout", "Alle"],
    ["Manga", "\u65E5\u6F2B", "\u30DE\u30F3\u30AC", "Manga", "Mang\xE1", "Manga", "Manga"],
    ["Manhwa", "\u97D3\u6F2B", "\u97D3\u56FD\u30DE\u30F3\u30AC", "Manhwa", "Manhwa", "Manhwa", "Manhwa"],
    ["Manhua", "\u83EF\u8A9E\u6F2B\u756B", "\u4E2D\u56FD\u30DE\u30F3\u30AC", "Manhua", "Manhua", "Manhua", "Manhua"],
    ["titles", "\u90E8\u4F5C\u54C1", "\u4F5C\u54C1", "t\xEDtulos", "t\xEDtulos", "titres", "Titel"],
    ["lists", "\u4EFD\u6E05\u55AE", "\u30EA\u30B9\u30C8", "listas", "listas", "listes", "Listen"],
    ["Continue", "\u7E7C\u7E8C\u95B1\u8B80", "\u7D9A\u304D\u3092\u8AAD\u3080", "Continuar", "Continuar", "Continuer", "Weiter"],
    ["Resume Naruto", "\u7E7C\u7E8C\u95B1\u8B80\u706B\u5F71\u5FCD\u8005", "NARUTO\u306E\u7D9A\u304D\u3092\u8AAD\u3080", "Continuar Naruto", "Continuar Naruto", "Reprendre Naruto", "Naruto weiterlesen"],
    ["Ch.", "\u7AE0", "\u8A71", "Cap.", "Cap.", "Ch.", "Kap."],
    ["No matching titles. Try a different name or clear the filters.", "\u627E\u4E0D\u5230\u4F5C\u54C1\u3002\u8ACB\u66F4\u63DB\u95DC\u9375\u5B57\u6216\u6E05\u9664\u7BE9\u9078\u3002", "\u4F5C\u54C1\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002\u691C\u7D22\u6761\u4EF6\u3092\u5909\u66F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "Sin resultados. Prueba otro t\xEDtulo o borra los filtros.", "Sem resultados. Tente outro t\xEDtulo ou limpe os filtros.", "Aucun r\xE9sultat. Changez de titre ou effacez les filtres.", "Keine Treffer. \xC4ndere den Titel oder l\xF6sche die Filter."],
    ["Try again", "\u91CD\u8A66", "\u518D\u8A66\u884C", "Reintentar", "Tentar novamente", "R\xE9essayer", "Erneut versuchen"],
    ["Loading chapters\u2026", "\u8F09\u5165\u7AE0\u7BC0\u4E2D\u2026", "\u5404\u8A71\u3092\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026", "Cargando cap\xEDtulos\u2026", "Carregando cap\xEDtulos\u2026", "Chargement des chapitres\u2026", "Kapitel werden geladen\u2026"],
    ["Opening chapter\u2026", "\u958B\u555F\u7AE0\u7BC0\u4E2D\u2026", "\u958B\u3044\u3066\u3044\u307E\u3059\u2026", "Abriendo cap\xEDtulo\u2026", "Abrindo cap\xEDtulo\u2026", "Ouverture du chapitre\u2026", "Kapitel wird ge\xF6ffnet\u2026"],
    ["Chapter list unavailable.", "\u7121\u6CD5\u8F09\u5165\u7AE0\u7BC0\u3002", "\u8A71\u6570\u4E00\u89A7\u3092\u53D6\u5F97\u3067\u304D\u307E\u305B\u3093\u3002", "Lista no disponible.", "Lista indispon\xEDvel.", "Liste indisponible.", "Kapitelliste nicht verf\xFCgbar."],
    ["pages loaded", "\u9801\u5DF2\u8F09\u5165", "\u30DA\u30FC\u30B8\u8AAD\u307F\u8FBC\u307F\u6E08\u307F", "p\xE1ginas cargadas", "p\xE1ginas carregadas", "pages charg\xE9es", "Seiten geladen"],
    ["unavailable", "\u7121\u6CD5\u8F09\u5165", "\u672A\u53D6\u5F97", "no disponibles", "indispon\xEDveis", "indisponibles", "nicht verf\xFCgbar"],
    ["Close", "\u95DC\u9589", "\u9589\u3058\u308B", "Cerrar", "Fechar", "Fermer", "Schlie\xDFen"],
    ["Browse \u2192", "\u700F\u89BD \u2192", "\u63A2\u3059 \u2192", "Explorar \u2192", "Explorar \u2192", "Explorer \u2192", "Entdecken \u2192"],
    ["Romance", "\u6200\u611B", "\u604B\u611B", "Romance", "Romance", "Romance", "Romantik"],
    ["Comedy", "\u559C\u5287", "\u30B3\u30E1\u30C7\u30A3", "Comedia", "Com\xE9dia", "Com\xE9die", "Kom\xF6die"],
    ["Drama", "\u5287\u60C5", "\u30C9\u30E9\u30DE", "Drama", "Drama", "Drame", "Drama"],
    ["Fantasy", "\u5947\u5E7B", "\u30D5\u30A1\u30F3\u30BF\u30B8\u30FC", "Fantas\xEDa", "Fantasia", "Fantastique", "Fantasy"],
    ["Slice of Life", "\u65E5\u5E38", "\u65E5\u5E38", "Vida cotidiana", "Cotidiano", "Tranche de vie", "Alltag"],
    ["Action", "\u52D5\u4F5C", "\u30A2\u30AF\u30B7\u30E7\u30F3", "Acci\xF3n", "A\xE7\xE3o", "Action", "Action"],
    ["School Life", "\u6821\u5712", "\u5B66\u5712", "Vida escolar", "Vida escolar", "Vie scolaire", "Schulalltag"],
    ["Supernatural", "\u8D85\u81EA\u7136", "\u8D85\u5E38\u73FE\u8C61", "Sobrenatural", "Sobrenatural", "Surnaturel", "\xDCbernat\xFCrlich"],
    ["Oneshot", "\u77ED\u7BC7", "\u8AAD\u307F\u5207\u308A", "Historia corta", "Hist\xF3ria curta", "One-shot", "Kurzgeschichte"],
    ["Full Color", "\u5168\u5F69", "\u30D5\u30EB\u30AB\u30E9\u30FC", "A color", "Colorido", "En couleur", "In Farbe"],
    ["Adventure", "\u5192\u96AA", "\u5192\u967A", "Aventura", "Aventura", "Aventure", "Abenteuer"],
    ["Mystery", "\u61F8\u7591", "\u30DF\u30B9\u30C6\u30EA\u30FC", "Misterio", "Mist\xE9rio", "Myst\xE8re", "Mystery"],
    ["Historical", "\u6B77\u53F2", "\u6B74\u53F2", "Hist\xF3rico", "Hist\xF3rico", "Historique", "Historisch"],
    ["Psychological", "\u5FC3\u7406", "\u5FC3\u7406", "Psicol\xF3gico", "Psicol\xF3gico", "Psychologique", "Psychologisch"],
    ["Magic", "\u9B54\u6CD5", "\u9B54\u6CD5", "Magia", "Magia", "Magie", "Magie"],
    ["Horror", "\u6050\u6016", "\u30DB\u30E9\u30FC", "Terror", "Terror", "Horreur", "Horror"],
    ["Tragedy", "\u60B2\u5287", "\u60B2\u5287", "Tragedia", "Trag\xE9dia", "Trag\xE9die", "Trag\xF6die"],
    ["Martial Arts", "\u6B66\u8853", "\u6B66\u8853", "Artes marciales", "Artes marciais", "Arts martiaux", "Kampfsport"],
    ["Reincarnation", "\u8F49\u751F", "\u8EE2\u751F", "Reencarnaci\xF3n", "Reencarna\xE7\xE3o", "R\xE9incarnation", "Wiedergeburt"],
    ["Sports", "\u904B\u52D5", "\u30B9\u30DD\u30FC\u30C4", "Deportes", "Esportes", "Sport", "Sport"],
    ["Popularity by MyAnimeList list adds \xB7 May 2026 \xB7", "\u4EBA\u6C23\u4F9D MyAnimeList \u6536\u85CF\u6B21\u6578 \xB7 2026 \u5E74 5 \u6708 \xB7", "MyAnimeList \u767B\u9332\u6570\u9806 \xB7 2026\u5E745\u6708 \xB7", "Popularidad seg\xFAn MyAnimeList \xB7 mayo de 2026 \xB7", "Popularidade no MyAnimeList \xB7 maio de 2026 \xB7", "Popularit\xE9 sur MyAnimeList \xB7 mai 2026 \xB7", "Beliebtheit auf MyAnimeList \xB7 Mai 2026 \xB7"],
    [". Matched by title or ID. Unranked titles follow in alphabetical order.", "\u3002\u6309\u66F8\u540D\u6216 ID \u6BD4\u5C0D\u3002\u672A\u6392\u540D\u4F5C\u54C1\u4F9D\u5B57\u6BCD\u6392\u5217\u3002", "\u3002\u30BF\u30A4\u30C8\u30EB\u307E\u305F\u306FID\u3067\u7167\u5408\u3002\u672A\u96C6\u8A08\u4F5C\u54C1\u306F\u30A2\u30EB\u30D5\u30A1\u30D9\u30C3\u30C8\u9806\u3002", ". Coincidencias por t\xEDtulo o ID. El resto sigue en orden alfab\xE9tico.", ". Por t\xEDtulo ou ID. Os demais seguem em ordem alfab\xE9tica.", ". Correspondance par titre ou ID. Les autres suivent par ordre alphab\xE9tique.", ". Zuordnung nach Titel oder ID. \xDCbrige Titel folgen alphabetisch."],
    ["Save", "\u6536\u85CF", "\u4FDD\u5B58", "Guardar", "Salvar", "Enregistrer", "Speichern"],
    ["Previous chapter", "\u4E0A\u4E00\u8A71", "\u524D\u306E\u8A71", "Cap\xEDtulo anterior", "Cap\xEDtulo anterior", "Chapitre pr\xE9c\xE9dent", "Vorheriges Kapitel"],
    ["Next chapter", "\u4E0B\u4E00\u8A71", "\u6B21\u306E\u8A71", "Siguiente cap\xEDtulo", "Pr\xF3ximo cap\xEDtulo", "Chapitre suivant", "N\xE4chstes Kapitel"],
    ["Chapter", "\u7AE0\u7BC0", "\u8A71\u6570", "Cap\xEDtulo", "Cap\xEDtulo", "Chapitre", "Kapitel"],
    ["Source", "\u4F86\u6E90", "\u914D\u4FE1\u5143", "Fuente", "Fonte", "Source", "Quelle"],
    ["Language", "\u8A9E\u8A00", "\u8A00\u8A9E", "Idioma", "Idioma", "Langue", "Sprache"],
    ["Status", "\u72C0\u614B", "\u72B6\u614B", "Estado", "Estado", "Statut", "Status"],
    ["Sort titles", "\u6392\u5E8F", "\u4E26\u3079\u66FF\u3048", "Ordenar t\xEDtulos", "Ordenar t\xEDtulos", "Trier les titres", "Titel sortieren"],
    ["Try MangaPill", "\u8A66\u7528 MangaPill", "MangaPill \u3067\u8AAD\u3080", "Probar MangaPill", "Tentar MangaPill", "Essayer MangaPill", "MangaPill versuchen"],
    ["Could not load the library. Reload to try again.", "\u7121\u6CD5\u8F09\u5165\uFF0C\u8ACB\u91CD\u65B0\u6574\u7406\u3002", "\u518D\u8AAD\u307F\u8FBC\u307F\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "No se pudo cargar. Recarga la p\xE1gina.", "N\xE3o foi poss\xEDvel carregar. Recarregue a p\xE1gina.", "\xC9chec du chargement. Actualisez la page.", "Laden fehlgeschlagen. Seite neu laden."],
    ["Adaptation", "\u6539\u7DE8", "\u539F\u4F5C\u3042\u308A", "Adaptaci\xF3n", "Adapta\xE7\xE3o", "Adaptation", "Adaption"],
    ["Long Strip", "\u689D\u6F2B", "\u7E26\u8AAD\u307F", "Tira vertical", "Tira vertical", "D\xE9filement vertical", "Vertikales Format"],
    ["Monsters", "\u602A\u7269", "\u30E2\u30F3\u30B9\u30BF\u30FC", "Monstruos", "Monstros", "Monstres", "Monster"],
    ["Crime", "\u72AF\u7F6A", "\u72AF\u7F6A", "Crimen", "Crime", "Crime", "Krimi"],
    ["Demons", "\u60E1\u9B54", "\u60AA\u9B54", "Demonios", "Dem\xF4nios", "D\xE9mons", "D\xE4monen"],
    ["Music", "\u97F3\u6A02", "\u97F3\u697D", "M\xFAsica", "M\xFAsica", "Musique", "Musik"],
    ["Military", "\u8ECD\u4E8B", "\u30DF\u30EA\u30BF\u30EA\u30FC", "Militar", "Militar", "Militaire", "Milit\xE4r"],
    ["Survival", "\u751F\u5B58", "\u30B5\u30D0\u30A4\u30D0\u30EB", "Supervivencia", "Sobreviv\xEAncia", "Survie", "\xDCberleben"],
    ["Superhero", "\u8D85\u7D1A\u82F1\u96C4", "\u30D2\u30FC\u30ED\u30FC", "Superh\xE9roes", "Super-her\xF3is", "Super-h\xE9ros", "Superhelden"],
    ["Animals", "\u52D5\u7269", "\u52D5\u7269", "Animales", "Animais", "Animaux", "Tiere"],
    ["Cooking", "\u70F9\u98EA", "\u6599\u7406", "Cocina", "Culin\xE1ria", "Cuisine", "Kochen"],
    ["Time Travel", "\u6642\u7A7A\u65C5\u884C", "\u30BF\u30A4\u30E0\u30C8\u30E9\u30D9\u30EB", "Viajes en el tiempo", "Viagem no tempo", "Voyage temporel", "Zeitreisen"],
    ["Web Comic", "\u7DB2\u8DEF\u6F2B\u756B", "\u30A6\u30A7\u30D6\u6F2B\u753B", "C\xF3mic web", "Quadrinho digital", "BD en ligne", "Webcomic"],
    ["Shoujo", "\u5C11\u5973\u6F2B\u756B", "\u5C11\u5973\u6F2B\u753B", "Sh\u014Djo", "Sh\u014Djo", "Sh\u014Djo", "Sh\u014Djo"],
    ["Shounen", "\u5C11\u5E74\u6F2B\u756B", "\u5C11\u5E74\u6F2B\u753B", "Sh\u014Dnen", "Sh\u014Dnen", "Sh\u014Dnen", "Sh\u014Dnen"],
    ["Doujinshi", "\u540C\u4EBA\u8A8C", "\u540C\u4EBA\u8A8C", "D\u014Djinshi", "D\u014Djinshi", "D\u014Djinshi", "D\u014Djinshi"],
    ["Seinen", "\u9752\u5E74\u6F2B\u756B", "\u9752\u5E74\u6F2B\u753B", "Seinen", "Seinen", "Seinen", "Seinen"],
    ["Yaoi", "\u803D\u7F8E", "\u3084\u304A\u3044", "Yaoi", "Yaoi", "Yaoi", "Yaoi"],
    ["Girls' Love", "\u767E\u5408", "\u30AC\u30FC\u30EB\u30BA\u30E9\u30D6", "Girls\u2019 Love", "Girls\u2019 Love", "Girls\u2019 Love", "Girls\u2019 Love"],
    ["Boys' Love", "\u7537\u7537\u6200", "\u30DC\u30FC\u30A4\u30BA\u30E9\u30D6", "Boys\u2019 Love", "Boys\u2019 Love", "Boys\u2019 Love", "Boys\u2019 Love"],
    ["Isekai", "\u7570\u4E16\u754C", "\u7570\u4E16\u754C", "Isekai", "Isekai", "Isekai", "Isekai"],
    ["Josei", "\u5973\u6027\u6F2B\u756B", "\u5973\u6027\u6F2B\u753B", "Josei", "Josei", "Josei", "Josei"],
    ["Harem", "\u5F8C\u5BAE", "\u30CF\u30FC\u30EC\u30E0", "Har\xE9n", "Har\xE9m", "Harem", "Harem"],
    ["Ecchi", "\u6027\u611F", "\u304A\u8272\u6C17", "Ecchi", "Ecchi", "Ecchi", "Ecchi"],
    ["Sci-Fi", "\u79D1\u5E7B", "SF", "Ciencia ficci\xF3n", "Fic\xE7\xE3o cient\xEDfica", "Science-fiction", "Science-Fiction"],
    ["Webtoon", "\u7DB2\u6F2B", "\u30A6\u30A7\u30D6\u30C8\u30A5\u30FC\u30F3", "Webtoon", "Webtoon", "Webtoon", "Webtoon"],
    ["Gore", "\u8840\u8165", "\u6B8B\u9177\u63CF\u5199", "Gore", "Gore", "Gore", "Splatter"],
    ["Erotica", "\u60C5\u8272", "\u5B98\u80FD", "Er\xF3tica", "Er\xF3tico", "\xC9rotisme", "Erotik"],
    ["Thriller", "\u9A5A\u609A", "\u30B9\u30EA\u30E9\u30FC", "Thriller", "Suspense", "Thriller", "Thriller"],
    ["Shounen Ai", "\u5C11\u5E74\u611B", "\u5C11\u5E74\u611B", "Sh\u014Dnen Ai", "Sh\u014Dnen Ai", "Sh\u014Dnen Ai", "Sh\u014Dnen Ai"],
    ["Self-Published", "\u81EA\u4E3B\u51FA\u7248", "\u81EA\u4E3B\u51FA\u7248", "Autopublicado", "Independente", "Auto\xE9dition", "Eigenverlag"],
    ["Adult", "\u6210\u4EBA\u5411", "\u6210\u4EBA\u5411\u3051", "Adultos", "Adulto", "Adulte", "Erwachsene"],
    ["Video Games", "\u96FB\u5B50\u904A\u6232", "\u30D3\u30C7\u30AA\u30B2\u30FC\u30E0", "Videojuegos", "Videogames", "Jeux vid\xE9o", "Videospiele"],
    ["Anthology", "\u77ED\u7BC7\u96C6", "\u30A2\u30F3\u30BD\u30ED\u30B8\u30FC", "Antolog\xEDa", "Antologia", "Anthologie", "Anthologie"],
    ["Office Workers", "\u4E0A\u73ED\u65CF", "\u4F1A\u793E\u54E1", "Oficinistas", "Vida no escrit\xF3rio", "Vie de bureau", "B\xFCroalltag"],
    ["4-Koma", "\u56DB\u683C\u6F2B\u756B", "4\u30B3\u30DE", "Cuatro vi\xF1etas", "Quatro quadros", "Quatre cases", "Vier Panels"],
    ["Gender Bender", "\u6027\u5225\u8F49\u63DB", "\u6027\u5225\u8EE2\u63DB", "Cambio de g\xE9nero", "Troca de g\xEAnero", "Changement de genre", "Geschlechtertausch"],
    ["Mecha", "\u6A5F\u7532", "\u30E1\u30AB", "Mecha", "Mecha", "Mecha", "Mecha"],
    ["Shoujo Ai", "\u5C11\u5973\u611B", "\u5C11\u5973\u611B", "Sh\u014Djo Ai", "Sh\u014Djo Ai", "Sh\u014Djo Ai", "Sh\u014Djo Ai"],
    ["Monster Girls", "\u9B54\u7269\u5A18", "\u30E2\u30F3\u30B9\u30BF\u30FC\u5A18", "Chicas monstruo", "Garotas monstro", "Filles monstres", "Monsterm\xE4dchen"],
    ["Ghosts", "\u5E7D\u9748", "\u5E7D\u970A", "Fantasmas", "Fantasmas", "Fant\xF4mes", "Geister"],
    ["Crossdressing", "\u8B8A\u88DD", "\u7570\u6027\u88C5", "Travestismo", "Crossdressing", "Travestissement", "Crossdressing"],
    ["Yuri", "\u767E\u5408\u6F2B\u756B", "\u767E\u5408", "Yuri", "Yuri", "Yuri", "Yuri"],
    ["Delinquents", "\u4E0D\u826F\u5C11\u5E74", "\u4E0D\u826F", "Delincuentes", "Delinquentes", "D\xE9linquants", "Stra\xDFengangs"],
    ["Villainess", "\u53CD\u6D3E\u5343\u91D1", "\u60AA\u5F79\u4EE4\u5B22", "Villana", "Vil\xE3", "M\xE9chante", "Schurkin"],
    ["Philosophical", "\u54F2\u5B78", "\u54F2\u5B66", "Filosof\xEDa", "Filosofia", "Philosophie", "Philosophie"],
    ["Vampires", "\u5438\u8840\u9B3C", "\u5438\u8840\u9B3C", "Vampiros", "Vampiros", "Vampires", "Vampire"],
    ["Post-Apocalyptic", "\u672B\u65E5\u5F8C", "\u7D42\u672B\u4E16\u754C", "Posapocal\xEDptico", "P\xF3s-apocal\xEDptico", "Post-apocalyptique", "Postapokalypse"],
    ["Aliens", "\u5916\u661F\u4EBA", "\u5B87\u5B99\u4EBA", "Extraterrestres", "Alien\xEDgenas", "Extraterrestres", "Au\xDFerirdische"],
    ["Wuxia", "\u6B66\u4FE0", "\u6B66\u4FA0", "Wuxia", "Wuxia", "Wuxia", "Wuxia"],
    ["Award Winning", "\u5F97\u734E\u4F5C\u54C1", "\u53D7\u8CDE\u4F5C\u54C1", "Premiados", "Premiados", "\u0152uvres prim\xE9es", "Preisgekr\xF6nt"],
    ["Police", "\u8B66\u5BDF", "\u8B66\u5BDF", "Polic\xEDa", "Pol\xEDcia", "Police", "Polizei"],
    ["Sexual violence", "\u6027\u66B4\u529B", "\u6027\u66B4\u529B", "Violencia sexual", "Viol\xEAncia sexual", "Violence sexuelle", "Sexuelle Gewalt"],
    ["Gyaru", "\u8FA3\u59B9", "\u30AE\u30E3\u30EB", "Gyaru", "Gyaru", "Gyaru", "Gyaru"],
    ["Mafia", "\u9ED1\u5E6B", "\u30DE\u30D5\u30A3\u30A2", "Mafia", "M\xE1fia", "Mafia", "Mafia"],
    ["Magical Girls", "\u9B54\u6CD5\u5C11\u5973", "\u9B54\u6CD5\u5C11\u5973", "Chicas m\xE1gicas", "Garotas m\xE1gicas", "Magical girls", "Magical Girls"],
    ["Medical", "\u91AB\u7642", "\u533B\u7642", "Medicina", "Medicina", "M\xE9decine", "Medizin"],
    ["Zombies", "\u6BAD\u5C4D", "\u30BE\u30F3\u30D3", "Zombis", "Zumbis", "Zombies", "Zombies"],
    ["Overpowered MC", "\u7121\u6575\u4E3B\u89D2", "\u6700\u5F37\u4E3B\u4EBA\u516C", "Protagonista invencible", "Protagonista invenc\xEDvel", "H\xE9ros surpuissant", "\xDCberm\xE4chtige Hauptfigur"],
    ["Reverse Harem", "\u9006\u5F8C\u5BAE", "\u9006\u30CF\u30FC\u30EC\u30E0", "Har\xE9n inverso", "Har\xE9m reverso", "Harem invers\xE9", "Umgekehrter Harem"],
    ["Samurai", "\u6B66\u58EB", "\u4F8D", "Samur\xE1is", "Samurais", "Samoura\xEFs", "Samurai"],
    ["Virtual Reality", "\u865B\u64EC\u5BE6\u5883", "\u4EEE\u60F3\u73FE\u5B9F", "Realidad virtual", "Realidade virtual", "R\xE9alit\xE9 virtuelle", "Virtuelle Realit\xE4t"],
    ["Ninja", "\u5FCD\u8005", "\u5FCD\u8005", "Ninjas", "Ninjas", "Ninjas", "Ninja"],
    ["Official Colored", "\u5B98\u65B9\u4E0A\u8272", "\u516C\u5F0F\u30AB\u30E9\u30FC", "Color oficial", "Cor oficial", "Couleurs officielles", "Offiziell koloriert"],
    ["Traditional Games", "\u50B3\u7D71\u904A\u6232", "\u4F1D\u7D71\u904A\u622F", "Juegos tradicionales", "Jogos tradicionais", "Jeux traditionnels", "Traditionelle Spiele"],
    ["Suspense", "\u61F8\u5FF5", "\u30B5\u30B9\u30DA\u30F3\u30B9", "Suspenso", "Tens\xE3o", "Suspense", "Spannung"],
    ["Fan Colored", "\u7C89\u7D72\u4E0A\u8272", "\u30D5\u30A1\u30F3\u5F69\u8272", "Color de fans", "Colorido por f\xE3s", "Coloris\xE9 par les fans", "Von Fans koloriert"],
    ["Comic", "\u6F2B\u756B", "\u30B3\u30DF\u30C3\u30AF", "C\xF3mic", "Quadrinho", "BD", "Comic"],
    ["Gourmet", "\u7F8E\u98DF", "\u30B0\u30EB\u30E1", "Gastronom\xEDa", "Gastronomia", "Gastronomie", "Feinschmecker"],
    ["Artbook", "\u756B\u96C6", "\u753B\u96C6", "Libro de arte", "Livro de arte", "Livre d\u2019art", "Bildband"],
    ["Mahjong", "\u9EBB\u5C07", "\u9EBB\u96C0", "Mahjong", "Mahjong", "Mah-jong", "Mahjong"],
    ["Super Power", "\u8D85\u80FD\u529B", "\u8D85\u80FD\u529B", "Superpoderes", "Superpoderes", "Super-pouvoirs", "Superkr\xE4fte"],
    ["Game", "\u904A\u6232", "\u30B2\u30FC\u30E0", "Juegos", "Jogos", "Jeux", "Spiele"],
    ["Worth the read", "\u503C\u5F97\u4E00\u8B80", "\u304A\u3059\u3059\u3081", "Recomendados", "Recomendados", "\xC0 d\xE9couvrir", "Lesenswert"],
    ["This chapter isn\u2019t available here.", "\u9019\u88E1\u66AB\u6642\u7121\u6CD5\u95B1\u8B80\u9019\u4E00\u7AE0\u3002", "\u3053\u3053\u3067\u306F\u3053\u306E\u7AE0\u3092\u8AAD\u3081\u307E\u305B\u3093\u3002", "Este cap\xEDtulo no est\xE1 disponible aqu\xED.", "Este cap\xEDtulo n\xE3o est\xE1 dispon\xEDvel aqui.", "Ce chapitre n\u2019est pas disponible ici.", "Dieses Kapitel ist hier nicht verf\xFCgbar."],
    ["Couldn\u2019t load this chapter.", "\u7121\u6CD5\u8F09\u5165\u9019\u4E00\u7AE0\u3002", "\u3053\u306E\u7AE0\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F\u3002", "No se pudo cargar este cap\xEDtulo.", "N\xE3o foi poss\xEDvel carregar este cap\xEDtulo.", "Impossible de charger ce chapitre.", "Dieses Kapitel konnte nicht geladen werden."],
    ["Anime", "\u52D5\u756B", "\u30A2\u30CB\u30E1", "Anime", "Anime", "Anime", "Anime"],
    ["Watch now", "\u7ACB\u5373\u89C0\u770B", "\u4ECA\u3059\u3050\u898B\u308B", "Ver ahora", "Ver agora", "\xC0 voir", "Ansehen"],
    ["All anime", "\u5168\u90E8\u52D5\u756B", "\u3059\u3079\u3066\u306E\u30A2\u30CB\u30E1", "Todo el anime", "Todos os animes", "Tous les anim\xE9s", "Alle Anime"],
    ["Seasons", "\u5B63\u5EA6", "\u30B7\u30FC\u30BA\u30F3", "Temporadas", "Temporadas", "Saisons", "Staffeln"],
    ["Downloads", "\u4E0B\u8F09", "\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9", "Descargas", "Downloads", "T\xE9l\xE9chargements", "Downloads"],
    ["Filters", "\u7BE9\u9078", "\u7D5E\u308A\u8FBC\u307F", "Filtros", "Filtros", "Filtres", "Filter"],
    ["Show results", "\u986F\u793A\u7D50\u679C", "\u7D50\u679C\u3092\u8868\u793A", "Ver resultados", "Ver resultados", "Voir les r\xE9sultats", "Ergebnisse"],
    ["Close filters", "\u95DC\u9589\u7BE9\u9078", "\u7D5E\u308A\u8FBC\u307F\u3092\u9589\u3058\u308B", "Cerrar filtros", "Fechar filtros", "Fermer les filtres", "Filter schlie\xDFen"],
    ["Pick a random title", "\u96A8\u6A5F\u6311\u9078", "\u30E9\u30F3\u30C0\u30E0\u306B\u9078\u3076", "T\xEDtulo al azar", "T\xEDtulo aleat\xF3rio", "Au hasard", "Zuf\xE4lliger Titel"],
    ["Layout", "\u7248\u9762", "\u8868\u793A\u5F62\u5F0F", "Dise\xF1o", "Layout", "Affichage", "Ansicht"],
    ["Grid view", "\u683C\u72C0\u6AA2\u8996", "\u30B0\u30EA\u30C3\u30C9\u8868\u793A", "Cuadr\xEDcula", "Grade", "Grille", "Raster"],
    ["List view", "\u6E05\u55AE\u6AA2\u8996", "\u30EA\u30B9\u30C8\u8868\u793A", "Lista", "Lista", "Liste", "Liste"],
    ["Back to top \u2191", "\u56DE\u5230\u9802\u7AEF \u2191", "\u4E0A\u306B\u623B\u308B \u2191", "Subir \u2191", "Voltar ao topo \u2191", "Haut de page \u2191", "Nach oben \u2191"],
    ["Library", "\u66F8\u5EAB", "\u30E9\u30A4\u30D6\u30E9\u30EA", "Biblioteca", "Biblioteca", "Biblioth\xE8que", "Bibliothek"],
    ["Back to library", "\u56DE\u5230\u66F8\u5EAB", "\u30E9\u30A4\u30D6\u30E9\u30EA\u306B\u623B\u308B", "Volver a la biblioteca", "Voltar \xE0 biblioteca", "Retour \xE0 la biblioth\xE8que", "Zur Bibliothek"],
    ["Full width", "\u5168\u5BEC", "\u5168\u5E45", "Ancho completo", "Largura total", "Pleine largeur", "Volle Breite"],
    ["Pages loaded", "\u5DF2\u8F09\u5165\u9801\u9762", "\u8AAD\u307F\u8FBC\u307F\u6E08\u307F\u30DA\u30FC\u30B8", "P\xE1ginas cargadas", "P\xE1ginas carregadas", "Pages charg\xE9es", "Geladene Seiten"],
    ["All seasons", "\u5168\u90E8\u5B63\u5EA6", "\u5168\u30B7\u30FC\u30BA\u30F3", "Todas las temporadas", "Todas as temporadas", "Toutes les saisons", "Alle Staffeln"],
    ["All years", "\u5168\u90E8\u5E74\u4EFD", "\u3059\u3079\u3066\u306E\u5E74", "Todos los a\xF1os", "Todos os anos", "Toutes les ann\xE9es", "Alle Jahre"],
    ["Movies", "\u96FB\u5F71", "\u6620\u753B", "Pel\xEDculas", "Filmes", "Films", "Filme"],
    ["More", "\u66F4\u591A", "\u305D\u306E\u4ED6", "M\xE1s", "Mais", "Plus", "Mehr"],
    ["Trending", "\u71B1\u9580", "\u8A71\u984C", "Tendencias", "Em alta", "Tendances", "Im Trend"],
    ["Top rated", "\u9AD8\u8A55\u5206", "\u9AD8\u8A55\u4FA1", "Mejor valorados", "Bem avaliados", "Mieux not\xE9s", "Bestbewertet"],
    ["Newest", "\u6700\u65B0", "\u6700\u65B0", "M\xE1s nuevos", "Novidades", "Nouveaut\xE9s", "Neueste"],
    ["Most recent", "\u6700\u8FD1", "\u76F4\u8FD1", "Recientes", "Recentes", "R\xE9cents", "Zuletzt"],
    ["Episodes", "\u96C6\u6578", "\u30A8\u30D4\u30BD\u30FC\u30C9", "Episodios", "Epis\xF3dios", "\xC9pisodes", "Folgen"],
    ["\u2190 All episodes", "\u2190 \u5168\u90E8\u96C6\u6578", "\u2190 \u5168\u8A71", "\u2190 Episodios", "\u2190 Epis\xF3dios", "\u2190 \xC9pisodes", "\u2190 Folgen"],
    ["Theater", "\u5F71\u9662\u6A21\u5F0F", "\u30B7\u30A2\u30BF\u30FC", "Cine", "Cinema", "Cin\xE9ma", "Kino"],
    ["Show list", "\u986F\u793A\u6E05\u55AE", "\u30EA\u30B9\u30C8\u3092\u8868\u793A", "Ver lista", "Ver lista", "Voir la liste", "Liste"],
    ["Auto-next", "\u81EA\u52D5\u7E8C\u64AD", "\u9023\u7D9A\u518D\u751F", "Autoplay", "Autoplay", "Auto", "Autoplay"],
    ["Spotlight", "\u7126\u9EDE", "\u6CE8\u76EE\u4F5C\u54C1", "Destacados", "Destaques", "\xC0 la une", "Im Fokus"],
    ["Display settings", "\u986F\u793A\u8A2D\u5B9A", "\u8868\u793A\u8A2D\u5B9A", "Ajustes de vista", "Op\xE7\xF5es de exibi\xE7\xE3o", "Affichage", "Anzeigeoptionen"],
    ["Close settings", "\u95DC\u9589\u8A2D\u5B9A", "\u8A2D\u5B9A\u3092\u9589\u3058\u308B", "Cerrar ajustes", "Fechar ajustes", "Fermer les options", "Optionen schlie\xDFen"],
    ["Covers per row", "\u6BCF\u5217\u5C01\u9762\u6578", "1\u884C\u306E\u8868\u7D19\u6570", "Portadas por fila", "Capas por linha", "Par rang\xE9e", "Cover pro Zeile"],
    ["Cover captions", "\u5C01\u9762\u8AAA\u660E", "\u8868\u7D19\u306E\u8AAC\u660E", "Ver t\xEDtulos", "Ver t\xEDtulos", "L\xE9gendes", "Beschriftung"],
    ["Effects", "\u7279\u6548", "\u30A8\u30D5\u30A7\u30AF\u30C8", "Efectos", "Efeitos", "Effets", "Effekte"],
    ["Reduced motion is on", "\u5DF2\u958B\u555F\u6E1B\u5C11\u52D5\u614B\u6548\u679C", "\u8996\u5DEE\u52B9\u679C\u3092\u6E1B\u3089\u3059\u8A2D\u5B9A\u304C\u30AA\u30F3\u3067\u3059", "Movimiento reducido", "Movimento reduzido", "Animations r\xE9duites", "Bewegung reduziert"],
    ["Reset", "\u91CD\u8A2D", "\u30EA\u30BB\u30C3\u30C8", "Restablecer", "Redefinir", "R\xE9initialiser", "Zur\xFCcksetzen"],
    ["Previous title", "\u4E0A\u4E00\u90E8\u4F5C\u54C1", "\u524D\u306E\u4F5C\u54C1", "T\xEDtulo anterior", "T\xEDtulo anterior", "Titre pr\xE9c\xE9dent", "Voriger Titel"],
    ["Next title", "\u4E0B\u4E00\u90E8\u4F5C\u54C1", "\u6B21\u306E\u4F5C\u54C1", "T\xEDtulo siguiente", "Pr\xF3ximo t\xEDtulo", "Titre suivant", "N\xE4chster Titel"],
    ["Titles on this page", "\u672C\u9801\u4F5C\u54C1", "\u3053\u306E\u30DA\u30FC\u30B8\u306E\u4F5C\u54C1", "T\xEDtulos en esta p\xE1gina", "T\xEDtulos nesta p\xE1gina", "Titres de cette page", "Titel auf dieser Seite"],
    ["Read now", "\u958B\u59CB\u95B1\u8B80", "\u4ECA\u3059\u3050\u8AAD\u3080", "Leer ahora", "Ler agora", "Lire", "Jetzt lesen"],
    ["View show", "\u67E5\u770B\u4F5C\u54C1", "\u4F5C\u54C1\u3092\u898B\u308B", "Ver ficha", "Ver detalhes", "Voir la fiche", "Details"],
    ["Your rating", "\u4F60\u7684\u8A55\u5206", "\u3042\u306A\u305F\u306E\u8A55\u4FA1", "Tu nota", "Sua nota", "Votre note", "Deine Wertung"],
    ["Storage unavailable", "\u7121\u6CD5\u5132\u5B58", "\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093", "No se pudo guardar", "Falha ao salvar", "Enregistrement impossible", "Speichern fehlgeschlagen"],
    ["Increase", "\u589E\u52A0", "\u5897\u3084\u3059", "Aumentar", "Aumentar", "Augmenter", "Erh\xF6hen"],
    ["Decrease", "\u6E1B\u5C11", "\u6E1B\u3089\u3059", "Disminuir", "Diminuir", "Diminuer", "Verringern"],
    ["Format", "\u985E\u578B", "\u5F62\u5F0F", "Formato", "Formato", "Format", "Format"],
    ["Special", "\u7279\u5225\u7BC7", "\u7279\u5225\u7DE8", "Especial", "Especial", "Hors-s\xE9rie", "Special"],
    ["Ep.", "\u96C6", "\u8A71", "Ep.", "Ep.", "\xC9p.", "Folge"],
    ["Resume", "\u7E7C\u7E8C\u89C0\u770B", "\u8996\u8074\u3092\u518D\u958B", "Continuar", "Continuar", "Reprendre", "Fortsetzen"],
    ["title", "\u4F5C\u54C1", "\u4F5C\u54C1", "t\xEDtulo", "t\xEDtulo", "titre", "Titel"],
    ["Chapters you read will appear here.", "\u4F60\u8B80\u904E\u7684\u7AE0\u7BC0\u6703\u986F\u793A\u5728\u9019\u88E1\u3002", "\u8AAD\u3093\u3060\u30C1\u30E3\u30D7\u30BF\u30FC\u304C\u3053\u3053\u306B\u8868\u793A\u3055\u308C\u307E\u3059\u3002", "Aqu\xED aparecer\xE1n los cap\xEDtulos que leas.", "Seus cap\xEDtulos lidos aparecer\xE3o aqui.", "Les chapitres lus appara\xEEtront ici.", "Gelesene Kapitel erscheinen hier."],
    ["Use the bookmark on a cover to save a title here.", "\u9EDE\u64CA\u5C01\u9762\u4E0A\u7684\u66F8\u7C64\u4F86\u6536\u85CF\u4F5C\u54C1\u3002", "\u8868\u7D19\u306E\u3057\u304A\u308A\u3067\u4F5C\u54C1\u3092\u4FDD\u5B58\u3067\u304D\u307E\u3059\u3002", "Guarda t\xEDtulos con el marcador de la portada.", "Use o marcador na capa para salvar um t\xEDtulo.", "Enregistrez un titre avec le signet de la couverture.", "Mit dem Lesezeichen auf dem Cover speicherst du Titel."],
    ["Anime to manga", "\u52D5\u756B\u8F49\u6F2B\u756B", "\u30A2\u30CB\u30E1\u304B\u3089\u6F2B\u753B\u3078", "De anime a manga", "Do anime ao mang\xE1", "De l\u2019anime au manga", "Anime zu Manga"],
    ["Match", "\u914D\u5C0D", "\u30DE\u30C3\u30C1", "Afinidad", "Afinidade", "Affinit\xE9s", "Treffer"],
    ["Finder", "\u641C\u5C0B", "\u753B\u50CF\u691C\u7D22", "Buscador", "Busca", "Recherche", "Bildsuche"],
    ["Wrapped", "\u56DE\u9867", "\u307E\u3068\u3081", "Resumen", "Retrospectiva", "Bilan", "R\xFCckblick"],
    ["Dark mode", "\u6DF1\u8272\u6A21\u5F0F", "\u30C0\u30FC\u30AF\u30E2\u30FC\u30C9", "Modo oscuro", "Modo escuro", "Mode sombre", "Dunkelmodus"],
    ["Reading mode", "\u95B1\u8B80\u6A21\u5F0F", "\u8AAD\u307F\u65B9", "Modo de lectura", "Modo de leitura", "Mode de lecture", "Lesemodus"],
    ["Single page", "\u55AE\u9801", "\u5358\u30DA\u30FC\u30B8", "Una p\xE1gina", "P\xE1gina \xFAnica", "Une page", "Einzelseite"],
    ["Scroll", "\u6372\u52D5", "\u30B9\u30AF\u30ED\u30FC\u30EB", "Desplazar", "Rolagem", "D\xE9filement", "Scrollen"],
    ["Two pages", "\u96D9\u9801", "\u898B\u958B\u304D", "Dos p\xE1ginas", "Duas p\xE1ginas", "Deux pages", "Doppelseite"],
    ["Right to left", "\u7531\u53F3\u81F3\u5DE6", "\u53F3\u304B\u3089\u5DE6", "De derecha a izquierda", "Da direita para a esquerda", "De droite \xE0 gauche", "Rechts nach links"],
    ["Mark as read", "\u6A19\u793A\u5DF2\u8B80", "\u65E2\u8AAD\u306B\u3059\u308B", "Marcar como le\xEDdo", "Marcar como lido", "Marquer comme lu", "Als gelesen markieren"],
    ["My list", "\u6211\u7684\u6E05\u55AE", "\u30DE\u30A4\u30EA\u30B9\u30C8", "Mi lista", "Minha lista", "Ma liste", "Meine Liste"]
  ].map((row) => [row[0], row[idx] || row[0]]));
  if (idx >= 7) {
    const labels = `Home|Trang ch\u1EE7|\u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629|Home|\u0413\u043B\u0430\u0432\u043D\u0430\u044F
History|L\u1ECBch s\u1EED|\u0627\u0644\u0633\u062C\u0644|Cronologia|\u0418\u0441\u0442\u043E\u0440\u0438\u044F
My list|Danh s\xE1ch|\u0642\u0627\u0626\u0645\u062A\u064A|La mia lista|\u041C\u043E\u0439 \u0441\u043F\u0438\u0441\u043E\u043A
All|T\u1EA5t c\u1EA3|\u0627\u0644\u0643\u0644|Tutti|\u0412\u0441\u0435
Anime|Anime|\u0623\u0646\u0645\u064A|Anime|\u0410\u043D\u0438\u043C\u0435
Manga|Manga|\u0645\u0627\u0646\u063A\u0627|Manga|\u041C\u0430\u043D\u0433\u0430
Manhwa|Manhwa|\u0645\u0627\u0646\u0647\u0648\u0627|Manhwa|\u041C\u0430\u043D\u0445\u0432\u0430
Manhua|Manhua|\u0645\u0627\u0646\u0647\u0648\u0627 \u0635\u064A\u0646\u064A\u0629|Manhua|\u041C\u0430\u043D\u044C\u0445\u0443\u0430
The collection|B\u1ED9 s\u01B0u t\u1EADp|\u0627\u0644\u0645\u062C\u0645\u0648\u0639\u0629|Collezione|\u041A\u043E\u043B\u043B\u0435\u043A\u0446\u0438\u044F
Anime to manga|T\u1EEB anime sang manga|\u0645\u0646 \u0627\u0644\u0623\u0646\u0645\u064A \u0625\u0644\u0649 \u0627\u0644\u0645\u0627\u0646\u063A\u0627|Da anime a manga|\u041E\u0442 \u0430\u043D\u0438\u043C\u0435 \u043A \u043C\u0430\u043D\u0433\u0435
Match|G\u1EE3i \xFD|\u0627\u062E\u062A\u064A\u0627\u0631|Consigli|\u041F\u043E\u0434\u0431\u043E\u0440
Finder|T\xECm \u1EA3nh|\u0627\u0644\u0628\u0627\u062D\u062B|Cerca|\u041F\u043E\u0438\u0441\u043A
Wrapped|T\u1ED5ng k\u1EBFt|\u0645\u0644\u062E\u0635|Riepilogo|\u0418\u0442\u043E\u0433\u0438
Filters|B\u1ED9 l\u1ECDc|\u0645\u0631\u0634\u062D\u0627\u062A|Filtri|\u0424\u0438\u043B\u044C\u0442\u0440\u044B
Search by title|T\xECm theo t\xEAn|\u0627\u0628\u062D\u062B \u0628\u0627\u0644\u0639\u0646\u0648\u0627\u0646|Cerca per titolo|\u041F\u043E\u0438\u0441\u043A \u043F\u043E \u043D\u0430\u0437\u0432\u0430\u043D\u0438\u044E
Settings|C\xE0i \u0111\u1EB7t|\u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A|Impostazioni|\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438
Display settings|Hi\u1EC3n th\u1ECB|\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0627\u0644\u0639\u0631\u0636|Schermo|\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u044D\u043A\u0440\u0430\u043D\u0430
Dark mode|N\u1EC1n t\u1ED1i|\u0627\u0644\u0648\u0636\u0639 \u0627\u0644\u062F\u0627\u0643\u0646|Tema scuro|\u0422\u0451\u043C\u043D\u0430\u044F \u0442\u0435\u043C\u0430
Effects|Hi\u1EC7u \u1EE9ng|\u0627\u0644\u0645\u0624\u062B\u0631\u0627\u062A|Effetti|\u042D\u0444\u0444\u0435\u043A\u0442\u044B
Covers per row|B\xECa m\u1ED7i h\xE0ng|\u0639\u062F\u062F \u0627\u0644\u0623\u063A\u0644\u0641\u0629|Copertine per riga|\u041E\u0431\u043B\u043E\u0436\u0435\u043A \u0432 \u0440\u044F\u0434\u0443
Cover captions|T\xEAn truy\u1EC7n|\u0639\u0646\u0627\u0648\u064A\u0646 \u0627\u0644\u0623\u063A\u0644\u0641\u0629|Titoli in copertina|\u041F\u043E\u0434\u043F\u0438\u0441\u0438
Reset display|\u0110\u1EB7t l\u1EA1i|\u0625\u0639\u0627\u062F\u0629 \u0636\u0628\u0637 \u0627\u0644\u0639\u0631\u0636|Ripristina|\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u0432\u0438\u0434
Language|Ng\xF4n ng\u1EEF|\u0627\u0644\u0644\u063A\u0629|Lingua|\u042F\u0437\u044B\u043A
Show results|K\u1EBFt qu\u1EA3|\u0639\u0631\u0636 \u0627\u0644\u0646\u062A\u0627\u0626\u062C|Mostra risultati|\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C
All languages|M\u1ECDi ng\xF4n ng\u1EEF|\u0643\u0644 \u0627\u0644\u0644\u063A\u0627\u062A|Tutte le lingue|\u0412\u0441\u0435 \u044F\u0437\u044B\u043A\u0438
Genres|Th\u1EC3 lo\u1EA1i|\u0627\u0644\u0623\u0646\u0648\u0627\u0639|Generi|\u0416\u0430\u043D\u0440\u044B
Status|Tr\u1EA1ng th\xE1i|\u0627\u0644\u062D\u0627\u0644\u0629|Stato|\u0421\u0442\u0430\u0442\u0443\u0441
All statuses|M\u1ECDi tr\u1EA1ng th\xE1i|\u0643\u0644 \u0627\u0644\u062D\u0627\u0644\u0627\u062A|Tutti gli stati|\u041B\u044E\u0431\u043E\u0439 \u0441\u0442\u0430\u0442\u0443\u0441
Ongoing|\u0110ang ra|\u0645\u0633\u062A\u0645\u0631|In corso|\u0412\u044B\u0445\u043E\u0434\u0438\u0442
Completed|Ho\xE0n th\xE0nh|\u0645\u0643\u062A\u0645\u0644|Completato|\u0417\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u043E
Hiatus|T\u1EA1m d\u1EEBng|\u0645\u062A\u0648\u0642\u0641 \u0645\u0624\u0642\u062A\u064B\u0627|In pausa|\u041F\u0440\u0438\u043E\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u043E
Cancelled|\u0110\xE3 h\u1EE7y|\u0645\u0644\u063A\u0649|Annullato|\u041E\u0442\u043C\u0435\u043D\u0435\u043D\u043E
Clear all|X\xF3a h\u1EBFt|\u0645\u0633\u062D \u0627\u0644\u0643\u0644|Azzera|\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C
Clear genres|X\xF3a th\u1EC3 lo\u1EA1i|\u0645\u0633\u062D \u0627\u0644\u0623\u0646\u0648\u0627\u0639|Azzera generi|\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u0436\u0430\u043D\u0440\u044B
Most popular|Ph\u1ED5 bi\u1EBFn|\u0627\u0644\u0623\u0643\u062B\u0631 \u0634\u0639\u0628\u064A\u0629|Pi\xF9 popolari|\u041F\u043E\u043F\u0443\u043B\u044F\u0440\u043D\u044B\u0435
Highest chapter|Nhi\u1EC1u ch\u01B0\u01A1ng|\u0623\u0639\u0644\u0649 \u0641\u0635\u0644|Pi\xF9 capitoli|\u0411\u043E\u043B\u044C\u0448\u0435 \u0433\u043B\u0430\u0432
Downloads|\u0110\xE3 t\u1EA3i|\u0627\u0644\u062A\u0646\u0632\u064A\u0644\u0627\u062A|Download|\u0417\u0430\u0433\u0440\u0443\u0437\u043A\u0438
Chapter|Ch\u01B0\u01A1ng|\u0627\u0644\u0641\u0635\u0644|Capitolo|\u0413\u043B\u0430\u0432\u0430
Chapters|C\xE1c ch\u01B0\u01A1ng|\u0627\u0644\u0641\u0635\u0648\u0644|Capitoli|\u0413\u043B\u0430\u0432\u044B
Previous chapter|Ch\u01B0\u01A1ng tr\u01B0\u1EDBc|\u0627\u0644\u0641\u0635\u0644 \u0627\u0644\u0633\u0627\u0628\u0642|Capitolo precedente|\u041F\u0440\u0435\u0434\u044B\u0434\u0443\u0449\u0430\u044F \u0433\u043B\u0430\u0432\u0430
Next chapter|Ch\u01B0\u01A1ng sau|\u0627\u0644\u0641\u0635\u0644 \u0627\u0644\u062A\u0627\u0644\u064A|Prossimo capitolo|\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0430\u044F \u0433\u043B\u0430\u0432\u0430
Reader|Tr\xECnh \u0111\u1ECDc|\u0627\u0644\u0642\u0627\u0631\u0626|Lettore|\u0427\u0442\u0435\u043D\u0438\u0435
Reading mode|Ki\u1EC3u \u0111\u1ECDc|\u0648\u0636\u0639 \u0627\u0644\u0642\u0631\u0627\u0621\u0629|Modo di lettura|\u0420\u0435\u0436\u0438\u043C \u0447\u0442\u0435\u043D\u0438\u044F
Scroll|Cu\u1ED9n|\u062A\u0645\u0631\u064A\u0631|Scorrimento|\u041F\u0440\u043E\u043A\u0440\u0443\u0442\u043A\u0430
Right to left|Ph\u1EA3i sang tr\xE1i|\u0645\u0646 \u0627\u0644\u064A\u0645\u064A\u0646 \u0625\u0644\u0649 \u0627\u0644\u064A\u0633\u0627\u0631|Da destra a sinistra|\u0421\u043F\u0440\u0430\u0432\u0430 \u043D\u0430\u043B\u0435\u0432\u043E
Two pages|Hai trang|\u0635\u0641\u062D\u062A\u0627\u0646|Due pagine|\u0414\u0432\u0435 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u044B
Single page|M\u1ED9t trang|\u0635\u0641\u062D\u0629 \u0648\u0627\u062D\u062F\u0629|Pagina singola|\u041E\u0434\u043D\u0430 \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0430
Mark as read|\u0110\xE3 \u0111\u1ECDc|\u062A\u062D\u062F\u064A\u062F \u0643\u0645\u0642\u0631\u0648\u0621|Segna come letto|\u041F\u0440\u043E\u0447\u0438\u0442\u0430\u043D\u043E
Mark as unread|Ch\u01B0a \u0111\u1ECDc|\u062A\u062D\u062F\u064A\u062F \u0643\u063A\u064A\u0631 \u0645\u0642\u0631\u0648\u0621|Da leggere|\u041D\u0435 \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u043D\u043E
Previous page|Trang tr\u01B0\u1EDBc|\u0627\u0644\u0635\u0641\u062D\u0629 \u0627\u0644\u0633\u0627\u0628\u0642\u0629|Pagina precedente|\u041F\u0440\u0435\u0434\u044B\u0434\u0443\u0449\u0430\u044F \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0430
Next page|Trang sau|\u0627\u0644\u0635\u0641\u062D\u0629 \u0627\u0644\u062A\u0627\u0644\u064A\u0629|Pagina successiva|\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0430\u044F \u0441\u0442\u0440\u0430\u043D\u0438\u0446\u0430
Reading|\u0110ang \u0111\u1ECDc|\u0623\u0642\u0631\u0623 \u0627\u0644\u0622\u0646|In lettura|\u0427\u0438\u0442\u0430\u044E
Watching|\u0110ang xem|\u0623\u0634\u0627\u0647\u062F \u0627\u0644\u0622\u0646|In visione|\u0421\u043C\u043E\u0442\u0440\u044E
Plan to read|Mu\u1ED1n \u0111\u1ECDc|\u0644\u0644\u0642\u0631\u0627\u0621\u0629|Da leggere|\u0411\u0443\u0434\u0443 \u0447\u0438\u0442\u0430\u0442\u044C
On hold|T\u1EA1m ng\u01B0ng|\u0645\u0624\u062C\u0644|In pausa|\u041E\u0442\u043B\u043E\u0436\u0435\u043D\u043E
Dropped|B\u1ECF d\u1EDF|\u0645\u062A\u0631\u0648\u0643|Abbandonato|\u0411\u0440\u043E\u0448\u0435\u043D\u043E
Episodes|C\xE1c t\u1EADp|\u0627\u0644\u062D\u0644\u0642\u0627\u062A|Episodi|\u0421\u0435\u0440\u0438\u0438
Seasons|C\xE1c m\xF9a|\u0627\u0644\u0645\u0648\u0627\u0633\u0645|Stagioni|\u0421\u0435\u0437\u043E\u043D\u044B
Watch now|Xem ngay|\u0634\u0627\u0647\u062F \u0627\u0644\u0622\u0646|Guarda ora|\u0421\u043C\u043E\u0442\u0440\u0435\u0442\u044C
All anime|T\u1EA5t c\u1EA3 anime|\u0643\u0644 \u0627\u0644\u0623\u0646\u0645\u064A|Tutti gli anime|\u0412\u0441\u0435 \u0430\u043D\u0438\u043C\u0435
Back|Quay l\u1EA1i|\u0631\u062C\u0648\u0639|Indietro|\u041D\u0430\u0437\u0430\u0434
Try again|Th\u1EED l\u1EA1i|\u062D\u0627\u0648\u0644 \u0645\u062C\u062F\u062F\u064B\u0627|Riprova|\u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u044C
Reading days|Ng\xE0y \u0111\u1ECDc|\u0623\u064A\u0627\u0645 \u0627\u0644\u0642\u0631\u0627\u0621\u0629|Giorni di lettura|\u0414\u043D\u0438 \u0447\u0442\u0435\u043D\u0438\u044F
Most read|\u0110\u1ECDc nhi\u1EC1u|\u0627\u0644\u0623\u0643\u062B\u0631 \u0642\u0631\u0627\u0621\u0629|Pi\xF9 letti|\u0421\u0430\u043C\u043E\u0435 \u0447\u0438\u0442\u0430\u0435\u043C\u043E\u0435
Season or film|M\xF9a hay phim|\u0627\u0644\u0645\u0648\u0633\u0645 \u0623\u0648 \u0627\u0644\u0641\u064A\u0644\u0645|Stagione o film|\u0421\u0435\u0437\u043E\u043D \u0438\u043B\u0438 \u0444\u0438\u043B\u044C\u043C
Last watched|\u0110\xE3 xem|\u0622\u062E\u0631 \u0645\u0634\u0627\u0647\u062F\u0629|Ultimo visto|\u041F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0435\u043D\u043E`;
    for (const row of labels.split(`
`)) {
      const columns = row.split("|");
      dict.set(columns[0], columns[idx - 6]);
    }
  }
  const tr = (s) => dict.get(s) || s;
  window.otakuUI.translate = tr, window.otakuUI.shelf?.localize(), document.querySelectorAll("option:not([value])").forEach((o) => o.value = o.textContent), document.querySelector("#q").placeholder = tr("Search by title");
  for (let [a, b] of [["Retry", "Try again"], ["One shot", "Oneshot"], ["One Shot", "Oneshot"]]) dict.set(a, tr(b));
  function translate(n) {
    if (!n.parentElement || n.parentElement.closest("script,style,#uiLang,strong,[data-raw],#title,#paper,.logo,.kana")) return;
    let s = n.data.trim(), v = tr(s);
    s && (s.startsWith("Popularity by MyAnimeList list adds \xB7 May 2026 \xB7") && (v = s.replace("Popularity by MyAnimeList list adds \xB7 May 2026 \xB7", tr).replace(". Matched by title or ID. Unranked titles follow in alphabetical order.", tr)), s === v && (v = s.replace(/ of (?=\d)/, " / ").replace(/^(Continue|Resume Naruto|Genres|Manga|Manhwa|Manhua)(?= ·| →| ×)|(?<=\d )(titles|title|lists|pages loaded|unavailable)\b|Ch\.(?= )/g, tr)), s !== v && (n.data = n.data.replace(s, v)));
  }
  function scan(root) {
    if (root.nodeType === 3) return translate(root);
    if (root.nodeType !== 1) return;
    for (const a of [root, ...root.querySelectorAll("[aria-label],[title]")]) {
      a.hasAttribute("title") && (a.title = tr(a.title));
      const t = a.getAttribute("aria-label");
      t && a.setAttribute("aria-label", t.startsWith("Save ") ? tr("Save") + t.slice(4) : tr(t));
    }
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (; w.nextNode(); ) translate(w.currentNode);
  }
  scan(document.body), new MutationObserver((rs) => {
    for (let r of rs) r.type === "characterData" ? translate(r.target) : r.addedNodes.forEach(scan);
  }).observe(document.body, { subtree: !0, childList: !0, characterData: !0 });
})();
