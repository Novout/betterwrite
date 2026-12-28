export default {
  editor: {
    new: {
      title: 'Nouveau Projet',
      description1: '',
      description2: 'betterwrite.io ',
      description3:
        'propose des styles de projet pour s’adapter à vos besoins comme vous le souhaitez.',
      name: {
        label: 'Nom du projet',
      },
      blank: {
        title: 'Standard',
        description:
          'L’éditeur par défaut. Recommandé pour les projets simples qui ne demandent pas de fonctionnalités spécifiques.',
        button: 'Créer',
      },
      creative: {
        title: 'Créatif',
        description:
          'Divisez votre projet en chapitres, notes et brouillons. Recommandé pour l’écriture et la conception de livres.',
        button: 'Créer',
      },
      annotations: {
        title: 'Notes',
        description:
          'Utilisez uniquement les fonctionnalités de prise de notes. Recommandé pour les tâches du quotidien.',
        button: 'Créer',
      },
    },
    material: {
      fileController: {
        import: 'Importer',
        export: 'Exporter',
      },
    },
    blocked: {
      title: 'Better Write.',
      introduction: {
        name: 'Introduction',
        description1: '',
      },
      commands: {
        description1:
          'Les commandes sont des éléments flexibles que vous pouvez utiliser pour personnaliser votre projet, allant des éléments saisissables (texte, titre, listes, cases à cocher) aux éléments fixes (image, dessin, saut de ligne/page).',
        description2:
          'Faites un clic droit ou un appui long sur un élément flexible pour ouvrir son menu d’options.',
        description3:
          'Voici les commandes disponibles et leurs raccourcis clavier.',
        menu: {
          delete: 'Supprimer - Supprime l’élément sélectionné.',
          up: 'Haut - Échange la position de l’élément actuel avec l’élément supérieur.',
          down: 'Bas - Échange la position de l’élément actuel avec l’élément inférieur.',
          comments:
            'Commentaire - Disponible uniquement pour les textes, notez des informations rapides à consulter plus tard.',
          swap: 'Changer - Remplace l’élément actuel par un autre.',
          add: 'Ajouter - Insère un nouvel élément sous l’élément actuel.',
          text: 'Texte - Disponible uniquement pour les textes, personnalisez le texte avec de nouveaux styles appliqués lors de la génération du fichier.',
          image:
            'Image - Disponible uniquement pour les images, modifiez les paramètres par défaut de l’image.',
        },
        name: 'Commandes',
      },
    },
    header: {
      project: 'Fichier',
      export: 'Exporter',
      chapters: 'Chapitres',
      tools: 'Outils',
      help: 'Aide',
      login: {
        logout: 'Se déconnecter',
        delete: 'Supprimer',
      },
    },
    cloud: {
      limitProjectSize:
        'La taille maximale du projet dans le cloud ({limit} Mo) a été dépassée ! Enregistrez-le localement (.bw) ou chez l’un des fournisseurs pris en charge (Dropbox) pour ne pas perdre le projet !',
    },
    auth: {
      login: {
        show: 'Se connecter',
        title: 'Se connecter à Better Write',
        error:
          'Une erreur inattendue est survenue lors de l’authentification :(',
        placeholder: 'Saisissez votre e-mail ici.',
        success: 'Connexion réussie !',
        google: 'Se connecter avec Google',
        github: 'Se connecter avec Github',
      },
      logout: {
        error: 'Une erreur inattendue est survenue lors de la déconnexion :(',
      },
      delete: {
        error:
          'Une erreur inattendue est survenue lors de la suppression de vos données :(',
      },
    },
    project: {
      control: {
        title: 'Chapitre {suffix}',
      },
      configuration: {
        title: 'Document',
        creator: 'Auteur',
        name: 'Nom',
        subject: 'Description',
        producer: 'Producteur',
        keywords: 'Mots-clés',
        tooltip: {
          base: 'Ces champs sont utilisés par l’application pour l’exportation de documents et la génération de contenu si nécessaire. En bref, remplissez-les correctement.',
          creator:
            'Nom / Organisation responsable de la création / rédaction du document',
          name: 'Nom du document',
          subject: 'Sujet du document',
          producer: 'Producteur / Éditeur du document',
          keywords: 'Mots-clés du document',
        },
      },
    },
    preferences: {
      header: {
        title: 'Préférences',
        close:
          'Certaines modifications ne prendront effet qu’après le rechargement de l’application. Voulez-vous recharger l’application ?',
      },
      project: {
        title: 'Projet',
      },
      configuration: {
        title: 'Paramètres',
        theme: {
          title: 'Thème',
          define: 'Prédéfini',
          or: 'OU',
        },
        clientStorage: {
          title: 'Stockage local',
          description:
            'Choisissez un mode de stockage local. IndexedDB est recommandé, car il accepte des projets bien plus volumineux que le stockage par local-storage.',
          indexeddb: 'IndexedDB',
          local: 'Local',
        },
        editor: {
          options: {
            googleFonts: {
              title: 'Polices Google API',
              description:
                'Active l’utilisation de polices externes dans l’éditeur. Nécessite une connexion Internet. N’affecte pas les requêtes des générateurs de fichiers.',
            },
            compressFiles: {
              title: 'Compresser les images',
              description:
                'Plus la valeur est basse, plus la qualité de l’image et la taille du fichier sont réduites (1.0 par défaut). Recommandé pour réduire la taille totale du projet (.bw).',
            },
            purgeEntities: {
              title: 'Purger les entités',
              description:
                'À chaque enregistrement, un « nettoyage » est effectué sur chaque élément de l’éditeur pour retirer les éléments indésirables et alléger le projet. Si activé, les enregistrements seront plus lents.',
            },
            trackEntities: {
              title: 'Suivre les entités',
              description:
                'Chaque création et modification d’entité sera enregistrée, ce qui permet de consulter sa date de création, de modification, entre autres. Augmente légèrement la taille du projet.',
            },
          },
          background: {
            title: 'Arrière-plan',
            cover: 'Couvrir',
            image: 'Image',
            imageBlur: 'Flou',
            imageGrayscale: 'Gris',
            imageSaturate: 'Saturation',
            imageSepia: 'Sépia',
          },
          title: 'Éditeur',
          heading: 'En-tête de l’éditeur',
          header: 'Barre supérieure',
          graph: 'Barre latérale',
          text: 'Texte de l’éditeur',
          layout: 'Mise en page',
          editorWidth: 'Largeur de l’éditeur',
          editorWidths: {
            narrow: 'Étroite',
            medium: 'Moyenne',
            wide: 'Large',
            full: 'Pleine largeur',
          },
          fontFamily: 'Police par défaut',
          fontWeight: 'Graisse de la police',
          fontSize: 'Taille de la police',
          lineHeight: 'Hauteur de ligne',
          letterSpacing: 'Espacement des lettres',
        },
      },
      styles: {
        title: 'Apparence',
      },
      keyboard: {
        title: 'Clavier',
      },
      commands: {
        '1': 'Paragraphe',
        '2': 'Titre secondaire',
        '3': 'Titre tertiaire',
        '4': 'Saut de page',
        '5': 'Saut de ligne',
        '6': 'Case à cocher',
        '7': 'Liste',
        '8': 'Image',
        '9': 'Dessin',
      },
      shortcuts: {
        title: 'Raccourcis clavier',
        editor: {
          italic: 'Ajouter l’italique',
          bold: 'Ajouter le gras',
          underline: 'Ajouter le soulignement',
          delete: 'Supprimer',
          undo: 'Annuler le texte',
          undoEvent: 'Annuler l’action',
          swap: 'Changer de position',
          to: 'Aller à la position suivante',
        },
        inserts: {
          title: 'Raccourcis d’insertion',
          description:
            'Définissez des valeurs à insérer à partir de la position actuelle du texte.',
          key: 'Raccourci',
          value: 'Valeur',
          duplicate: 'Le raccourci Alt + {key} existe déjà.',
          add: 'Ajouter',
          remove: 'Supprimer',
        },
      },
    },
    entity: {
      paragraph: 'Paragraphe',
      'heading-one': 'Titre 1',
      'heading-two': 'Titre 2',
      'heading-three': 'Titre 3',
      'page-break': 'Saut de page',
      'line-break': 'Saut de ligne',
      image: 'Image',
      generator: {
        template: 'Par défaut',
      },
    },
    bar: {
      supabase: {
        load: 'Charger depuis le cloud',
        save: 'Enregistrer dans le cloud',
      },
      export: {
        bionicReading: 'Bionic Reading',
      },
      pdf: {
        preview: 'Aperçu (.PDF)',
        generate: 'Générer (.PDF)',
        configuration: 'Configurer (.PDF)',
      },
      epub: {
        generate: 'Générer (.EPUB)',
        table: 'Table des matières',
      },
      txt: {
        generate: 'Générer (.TXT)',
      },
      html: {
        generate: 'Générer (.HTML)',
      },
      docx: {
        configuration: 'Configurer (.DOCX)',
        generate: 'Générer (.DOCX)',
      },
      project: {
        new: 'Nouveau projet',
        blank: 'Nouveau projet simple',
        configuration: 'Configurer',
        statistics: 'Statistiques',
        preferences: 'Préférences',
        corrector: 'Correcteur',
        load: 'Charger',
        save: 'Enregistrer',
        language: 'Langue',
        theme: 'Thème',
        import: 'Importer',
        export: 'Exporter',
        exportAs: 'Exporter en tant que...',
        encryptBW: 'Chiffrer le .bw',
        saved: 'Projets enregistrés',
        deleteSaved: 'Supprimer le projet enregistré',
      },
      chapter: {
        drafts: 'Brouillons',
        new: 'Nouveau',
        delete: 'Supprimer',
        up: 'Haut',
        down: 'Bas',
      },
      drive: {
        save: 'Enregistrer sur Google Drive',
        load: 'Charger depuis Google Drive',
      },
      assistants: {
        speechRecognition: 'Saisie vocale',
        actions: 'Actions',
        finder: 'Rechercher du texte',
        swapper: 'Remplacer du texte',
      },
      help: {
        doubts: 'Questions',
        support: 'Assistance',
        terms: 'Conditions d’utilisation',
        privacy: 'Politique de confidentialité',
      },
      generator: {
        substitutions: 'Substitutions',
      },
    },
    gamification: {
      level: 'Niveau {level}',
      levelUp: 'Vous avez atteint le niveau {level} !',
      xp: '{current} / {needed} XP',
      progress: 'Progression vers le niveau suivant',
      sources: {
        word: 'Écrire un mot',
        save: 'Enregistrer le projet (toutes les 5 min)',
        annotation: 'Créer une note',
        chapter: 'Créer un chapitre',
      },
    },
    achievements: {
      title: 'Succès',
      all: 'Tout voir',
      summary: '{current} / {total}',
      unlocked: 'Succès débloqué : {name} !',
      unlockedMany: '{amount} succès débloqués !',
      completed: 'Terminé',
      locked: 'Verrouillé',
      progress: '{current} / {goal}',
      reward: '+{xp} XP',
      items: {
        projects: {
          name: 'Collectionneur',
          description: 'Avoir {goal} projets enregistrés',
        },
        words: {
          name: 'Plume infatigable',
          description: 'Écrire {goal} mots',
        },
        paragraphs: {
          name: 'Tisseur de paragraphes',
          description: 'Créer {goal} paragraphes',
        },
        chapters: {
          name: 'Conteur',
          description: 'Créer {goal} chapitres',
        },
        images: {
          name: 'Illustrateur',
          description: 'Insérer {goal} images ou dessins',
        },
        annotations: {
          name: 'Tête bien pleine',
          description: 'Créer {goal} notes',
        },
        days: {
          name: 'Habitude d’écriture',
          description: 'Écrire pendant {goal} jours différents',
        },
        exports: {
          name: 'Prêt pour le monde',
          description: 'Générer {goal} document | Générer {goal} documents',
        },
      },
    },
    consent: {
      title: 'Conditions d’utilisation et publicités',
      intro:
        'Avant de commencer, lisez et acceptez les conditions. Better Write est gratuit et financé par des publicités affichées à côté de l’éditeur.',
      close: 'Fermer',
      accept: 'Accepter et continuer',
      save: 'Enregistrer le choix',
      mustAccept: 'Acceptez les Conditions d’utilisation pour continuer.',
      terms: {
        title: 'Conditions d’utilisation et confidentialité',
        description:
          'Vos projets sont enregistrés uniquement dans ce navigateur (ou dans le stockage cloud que vous connectez). Les conditions expliquent le fonctionnement du service et le traitement de vos données.',
        termsLink: 'Lire les Conditions d’utilisation',
        privacyLink: 'Lire la Politique de confidentialité',
        accept:
          'J’ai lu et j’accepte les Conditions d’utilisation et la Politique de confidentialité.',
      },
      ads: {
        title: 'Publicités',
        description:
          'Les publicités sont fournies par Google AdSense et n’apparaissent que dans les espaces vides à côté de l’éditeur, jamais sur votre texte. Choisissez comment elles peuvent être affichées :',
        'non-personalized': {
          title: 'Publicités non personnalisées (recommandé)',
          description:
            'Basées uniquement sur le contexte de la page, sans utiliser votre historique pour la personnalisation. Google peut tout de même utiliser des cookies pour limiter la fréquence et prévenir la fraude.',
        },
        personalized: {
          title: 'Publicités personnalisées',
          description:
            'Google peut utiliser des cookies et des identifiants publicitaires pour vous montrer des publicités plus pertinentes.',
        },
        change:
          'Vous pouvez modifier ce choix à tout moment dans Préférences → Paramètres.',
      },
      preferences: {
        title: 'Confidentialité et publicités',
        description:
          'Revoyez les conditions acceptées et choisissez entre publicités personnalisées ou non personnalisées.',
        button: 'Revoir',
      },
    },
    ads: {
      label: 'Publicité',
    },
    tools: {
      search: {
        find: 'Rechercher…',
        replace: 'Remplacer par…',
        position: '{position} sur {total}',
        none: 'Aucun résultat',
        previous: 'Précédent (Maj+Entrée / ↑)',
        next: 'Suivant (Entrée / ↓)',
        caseSensitive: 'Respecter la casse',
        wholeWord: 'Mots entiers uniquement',
        replaceOne: 'Remplacer',
        replaceOneHint:
          'Remplace l’occurrence sélectionnée (Entrée dans le champ)',
        replaceAll: 'Tout remplacer',
        replaceAllHint: 'Remplace dans tous les chapitres (Ctrl+Entrée)',
        undo: 'Annuler',
        close: 'Fermer (Échap)',
        replaced: '{count} remplacement(s) dans {chapters} chapitre(s)',
        undone: 'Remplacement annulé',
      },
      speechRecognition: {
        defaultMic: 'Microphone par défaut',
        unknownMic: 'Microphone inconnu',
        status: {
          idle: 'Cliquez sur le microphone pour dicter',
          starting: 'Démarrage…',
          listening: 'Écoute… parlez maintenant',
          heard: 'Entendu :',
          stopped: 'Dictée terminée',
        },
        errors: {
          permission: 'Autorisation du microphone refusée dans le navigateur.',
          microphone: 'Impossible d’utiliser le microphone sélectionné.',
          network:
            'Le service de reconnaissance vocale du navigateur n’a pas répondu (connexion). Réessayez.',
          noSpeech:
            'Aucune parole détectée. Vérifiez que le microphone sélectionné capte bien le son.',
          language: 'Langue non prise en charge par la reconnaissance vocale.',
          deviceUnsupported:
            'Ce navigateur ne permet pas de choisir le microphone : le microphone par défaut du système sera utilisé.',
          noTarget:
            'Cliquez sur un paragraphe ou sur un fichier de l’Espace de travail pour dicter.',
        },
      },
    },
    window: {
      confirmConfiguration:
        'Voulez-vous quitter en enregistrant les paramètres ?',
      saveLocal: 'Voulez-vous vraiment enregistrer ce fichier ?',
      deleteSavedProject:
        'Supprimer le projet enregistré « {name} » ? Cette action est irréversible.',
      deleteChapterPage: 'Voulez-vous vraiment supprimer le chapitre actuel ?',
    },
    text: {
      placeholder: {
        base: `Appuyez longuement ou faites un clic droit pour afficher le menu d’options.`,
        paragraph: 'Paragraphe',
        headingone: 'H1',
        headingtwo: 'H2',
        headingthree: 'H3',
        shortcuts: {
          switcherEntry: 'Rechercher…',
          switcherOutput: 'Remplacer par…',
          finderEntry: 'Rechercher…',
        },
      },
    },
    pdf: {
      gen: {
        chapters: 'Chapitres',
        color: 'Palette de couleurs',
        dpi: 'DPI',
      },
      note: {
        title: 'Remarques',
        description: 'Texte',
        bw: 'Document produit par',
      },
      externals: {
        generate: {
          title: 'Générer',
          button: 'Créer',
        },
        preview: {
          title: 'Aperçu',
          button: 'Créer',
          warning:
            '* Le mode Aperçu ne prend pas en charge toutes les fonctionnalités de Better Write. S’il ne s’affiche pas, choisissez Générer le PDF.',
        },
      },
      inserts: {
        nowOnline:
          'Impossible de charger les polices Google. Le PDF utilisera la police par défaut (Roboto).',
        fontsFallback:
          'Certaines polices n’ont pas pu être téléchargées. Le PDF a été généré avec la police par défaut (Roboto).',
      },
      theme: {
        title: 'Utiliser le thème',
        tooltip:
          'Cette option utilise le thème actuel du projet et ignore les autres options du PDF qui appliquent des couleurs.',
      },
      project: {
        title: 'Document',
        encryption: {
          title: 'Chiffrement',
          user: 'Mot de passe utilisateur',
          owner: 'Mot de passe propriétaire',
        },
        permissions: {
          title: 'Autorisations',
          printing: 'Impression',
          modifying: 'Modifier',
          copying: 'Copier',
          annotating: 'Annoter',
          fillingForms: 'Signer / Remplir',
          contentAccessibility: 'Accessibilité du contenu',
          documentAssembly: 'Assemblage',
        },
        tooltip: {
          title:
            'Les options suivantes contrôlent l’accès de l’utilisateur au PDF. Ne modifiez la configuration par défaut que si nécessaire.',
          permissions: {
            printing: 'Impression',
            modifying: 'Modifier',
            copying: 'Copier',
            annotating: 'Annoter',
            fillingForms: 'Signer / Remplir',
            contentAccessibility: 'Accessibilité du contenu',
            documentAssembly: 'Assemblage',
          },
        },
      },
      cover: {
        tooltip:
          'Pour le moment, la couverture avec image pose problème avec les marges supérieures définies dans la section Page. Nous recommandons de laisser la marge supérieure à 0 si vous utilisez une couverture avec image.',
        type: 'Activer',
        image: 'Utiliser une image',
      },
      base: {
        backgroundColor: {
          title: 'Couleur de fond',
          tooltip:
            'La couleur de fond ne sera appliquée que si l’option « Utiliser le thème » est désactivée.',
        },
        tooltip:
          'Les fonctionnalités de la page peuvent changer radicalement jusqu’à la version v1.x de BetterWrite.',
        title: 'Page',
        pageSize: 'Taille',
        pageOrientation: 'Orientation',
        pageMargins: {
          title: 'Marges',
          left: 'Gauche',
          top: 'Haut',
          right: 'Droite',
          bottom: 'Bas',
        },
        footer: {
          title: 'Pied de page',
          exists: 'Activer',
          start: 'Début',
          alignment: 'Alignement',
          size: 'Taille',
          type: 'Style',
          fontFamily: 'Police',
        },
        header: {
          title: 'En-tête',
          content: 'Contenu',
          exists: 'Activer',
          start: 'Début',
          alignment: 'Alignement',
          size: 'Taille',
          type: 'Style',
          fontFamily: 'Police',
        },
        summary: {
          title: 'Sommaire',
          type: 'Style',
          fontSize: 'Taille',
          fontFamily: 'Police',
        },
      },
      lineBreak: {
        spacing: 'Espacement',
        active: 'Utiliser une image',
        size: 'Taille',
      },
      custom: {
        image: {
          height: 'Hauteur',
          width: 'Largeur',
          alignment: 'Alignement',
        },
        title: {
          cover: 'Couverture',
          paragraph: 'Paragraphe',
          headingOne: 'Titre principal',
          headingTwo: 'Titre secondaire',
          headingThree: 'Titre tertiaire',
        },
        generics: {
          font: 'Police',
          fontSize: 'Taille de la police',
          lineHeight: 'Hauteur de ligne',
          indent: 'Retrait',
          bold: 'Gras',
          italics: 'Italique',
          alignment: 'Alignement',
          characterSpacing: 'Espacement des caractères',
          color: 'Couleur du texte',
          background: 'Couleur de fond',
          markerColor: 'Couleur du surlignage',
          decoration: 'Décoration',
          decorationStyle: 'Style de la décoration',
          decorationColor: 'Couleur de la décoration',
          breakPage: 'Saut de page',
          lineBreak: 'Saut de ligne',
        },
        save: 'Enregistrer',
      },
      configuration: {
        header: {
          content: 'Contenu ici',
        },
        footer: {
          style: {
            simple: 'Simple',
            counter: 'Compteur',
          },
        },
        summary: {
          style: {
            default: 'Par défaut',
          },
        },
        alignment: {
          default: 'Par défaut',
          justify: 'Justifié',
          left: 'Gauche',
          center: 'Centre',
          right: 'Droite',
        },
        orientation: {
          portrait: 'Portrait',
          landscape: 'Paysage',
        },
      },
    },
    aside: {
      resume: 'Résumé',
      drive: {
        save: 'Enregistrer sur Google Drive',
        load: 'Charger depuis Google Drive',
      },
      graph: {
        title: 'Liste d’affichage',
        chapters: 'Chapitres',
        actuallyPage: 'Page actuelle',
        projectPages: 'Projet',
        timeline: 'Chronologie',
        schemas: 'Espace de travail',
      },
      configuration: {
        title: 'Configuration',
        dark: 'Mode sombre',
        lang: 'Langue',
        draggable: 'Déplaçable',
        bars: 'Barres latérales',
        transition: 'Transitions',
        autosave: 'Enregistrement automatique local',
        blocked: 'Tutoriel initial',
        bottomBar: 'Barre inférieure',
        topBar: 'Barre supérieure',
        advanced: 'Avancé',
        language: 'Langue',
        discordPresence: {
          title: 'Discord Presence avec PreMiD',
          description:
            'Affiche le chapitre (ou document) que vous écrivez sur votre profil Discord. Nécessite l’extension PreMiD dans le navigateur.',
        },
        watermark: {
          title: 'Filigrane',
          description:
            'Ajoute le logo de Better Write et le texte betterwrite.io sur la dernière page des exportations PDF et DOCX.',
        },
        entity: {
          title: 'Éditeur',
          insertEntityInParagraphBreakLine:
            'Insérer un paragraphe aux sauts de ligne',
          spellcheck: 'Vérification orthographique',
        },
      },
      entity: {
        delete: 'Supprimer',
        up: 'Haut',
        down: 'Bas',
        switch: 'Changer',
        add: 'Ajouter',
        image: 'Image',
        comments: 'Commentaires',
        paragraph: 'Paragraphe',
        customize: 'Texte',
        optionsOn: 'Activer',
      },
      project: {
        title: 'Projet',
        addons: {
          textSwitcher: {
            title: 'Remplacer du texte',
          },
          textFinder: {
            title: 'Rechercher du texte',
          },
        },
        save: {
          title: 'Enregistrement simple',
        },
        load: {
          title: 'Chargement simple',
        },
        blocked: 'Créez ou chargez un projet.',
        page: {
          new: {
            title: 'Nouveau chapitre',
          },
          delete: {
            title: 'Supprimer le chapitre',
          },
        },
        new: {
          title: 'Nouveau projet',
          name: 'Nom',
          creator: 'Créateur',
          subject: 'À propos',
          version: 'Version',
          confirm: 'Créer',
          type: 'Style',
          create: 'Créez',
          types: {
            blank: {
              title: 'Vierge',
              description:
                'Créez un projet sans fonctionnalité supplémentaire. Recommandé pour les notes et les projets simples.',
            },
            creative: {
              title: 'Créatif',
              description:
                'Créez un projet avec toute la structure nécessaire à l’écriture de livres.',
            },
            schemas: {
              title: 'Notes',
              description:
                'Créez un projet uniquement avec les fonctionnalités de prise de notes. Recommandé pour les tâches du quotidien.',
            },
          },
          content: {
            name: 'Nouveau projet',
            nameNew: 'Sans titre',
            creator: 'Lorem Ipsum',
            subject:
              'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur condimentum molestie metus. Etiam in metus arcu. Ut at augue neque. Donec ac felis vel arcu gravida volutpat.',
            version: '0.1.0',
          },
        },
      },
      pdf: {
        title: 'Générer',
        preview: 'Aperçu',
        configuration: 'Configurer',
      },
      commands: {
        title: 'Commandes',
        prefix: 'Préfixe',
        contents: [
          {
            title: 'Paragraphe',
            tag: 'P',
            content:
              'Insère un paragraphe simple. Par défaut, tous les blocs commencent comme paragraphe.',
          },
          {
            title: 'Titre secondaire',
            tag: 'H2',
            content: 'Titre secondaire.',
          },
          {
            title: 'Titre tertiaire',
            tag: 'H3',
            content: 'Titre tertiaire.',
          },
          {
            title: 'Saut de page',
            tag: 'BP',
            content:
              'Saut de page. Les générateurs passeront automatiquement à la page suivante à cet endroit.',
          },
          {
            title: 'Saut de ligne',
            tag: 'LB',
            content:
              'Saut de ligne. Les générateurs insèreront automatiquement un saut de ligne à cet endroit.',
          },
          {
            title: 'Image',
            tag: 'IM',
            content: 'Image. Ajoutez une image de votre appareil à l’éditeur.',
          },
          {
            title: 'Dialogue',
            tag: 'D',
            content:
              'Dialogue. L’éditeur insèrera le marqueur de dialogue défini. Consultez les Préférences pour voir les options de cette fonctionnalité.',
          },
          {
            title: 'Case à cocher',
            tag: 'CH',
            content:
              'Case à cocher. Les générateurs afficheront automatiquement l’état de la case à cocher.',
          },
          {
            title: 'Liste',
            tag: 'LI',
            content:
              'Liste. Les générateurs numéroteront automatiquement les listes consécutives.',
          },
          {
            title: 'Dessin',
            tag: 'T',
            content:
              'Créez des idées à partir de vos dessins. Les générateurs convertiront le dessin en image.',
          },
        ],
      },
    },
    pwa: {
      prompt: {
        offlineReady: 'Application prête à fonctionner hors ligne !',
        newContent: `Nouveau contenu disponible, cliquez sur le bouton « Mettre à jour » pour charger la nouvelle version.`,
        reload: 'Mettre à jour',
        close: 'Fermer',
      },
    },
    drafts: {
      active: 'Actif',
      others: 'Autres',
      chapters: 'Chapitres',
      add: 'Enregistrer le chapitre actuel comme brouillon',
      empty: 'Aucun brouillon pour ce chapitre pour le moment.',
      unchanged: 'Le chapitre n’a pas changé depuis le dernier brouillon.',
      confirmDelete:
        'Supprimer le brouillon « {name} » ? Cette action est irréversible.',
      confirmReset:
        'Recommencer le brouillon « {name} » ? Tout son contenu sera effacé, seul le titre sera conservé.',
      preview: 'Aperçu du brouillon',
      backToChapter: 'Revenir au chapitre actuel',
      apply: 'Appliquer ce brouillon au chapitre',
      reset: 'Recommencer le brouillon',
      rename: 'Renommer',
      delete: 'Supprimer le brouillon',
      statistics: {
        characters: 'Caractères',
        sentences: 'Phrases',
        letters: 'Lettres',
        paragraph: 'Paragraphes',
        heading: 'Titres',
        fixed: 'Éléments fixes',
        longest: 'Contenu le plus long',
      },
    },
    addons: {
      substitutions: {
        description:
          'Remplace des mots et des phrases entières sans avoir à les modifier un par un. Il n’est pas recommandé de modifier ou de supprimer les éléments par défaut. Le générateur remplace d’abord les mots, puis applique le gras/l’italique.',
        from: 'Remplacer',
        to: 'Par',
        italic: 'Italique',
        bold: 'Gras',
      },
      corrector: {
        convert: 'Convertir',
        undo: 'Annuler',
        undoDescription:
          'Restaure le texte d’avant la dernière correction. Les éléments modifiés depuis sont conservés.',
        removeStartWhitespace: {
          title: 'Supprimer les espaces au début',
          description:
            'Tous les espaces au début du paragraphe seront supprimés.',
        },
        removeEndWhitespace: {
          title: 'Supprimer les espaces à la fin',
          description:
            'Tous les espaces à la fin du paragraphe seront supprimés.',
        },
        insertParagraphEndStop: {
          title: 'Ajouter un point final',
          description:
            'Un point final sera ajouté à chaque paragraphe si nécessaire.',
        },
        removeExtraWhitespace: {
          title: 'Supprimer les espaces multiples',
          description: 'Tous les espaces inutiles seront supprimés.',
        },
        insertDialogEndStop: {
          title: 'Ajouter un point final au dialogue',
          description:
            'Un point final sera ajouté à chaque paragraphe après la deuxième occurrence de dialogue.',
        },
        resetEntityRaw: {
          title: 'Supprimer la mise en forme',
          description:
            'Supprime le gras, l’italique, le soulignement et les autres styles de tous les paragraphes, en gardant le texte.',
        },
      },
      statistics: {
        global: 'Global',
        characters: 'Caractères',
        impact: 'Temps de lecture estimé',
        letters: 'Lettres',
        sentences: 'Phrases',
        words: 'Mots',
        repeated: 'Mots répétés',
        min: 'Nombre minimal de caractères',
        paragraph: 'Paragraphes',
        heading: 'Titres',
        fixed: 'Éléments fixes',
        longest: 'Contenu le plus long',
      },
    },
    schemas: {
      icon: {
        import: 'Importez une image',
        or: 'ou...',
      },
      types: {
        default: {
          target: 'Par défaut',
          description: 'Écrivez vos notes comme vous le souhaitez.',
        },
        characters: {
          target: 'Personnages',
          description:
            'Créez un fichier pour chaque personnage de votre histoire et voyez en surbrillance les paragraphes où il apparaît dans chaque chapitre.',
        },
      },
      create: {
        title: 'Espace de travail',
        description:
          'Des fonctionnalités supplémentaires qui ne participent pas à la génération des documents, servant d’appui à votre processus de production tout au long de l’écriture !',
        name: 'Nom de l’élément',
        nameItem: 'Notes',
        prefix: 'Préfixe',
        prefixDescription:
          'Choisissez un préfixe qui vous permettra de référencer des fichiers à tout moment.',
        type: 'Style de schéma',
        typeDescription:
          'Choisissez le style qui correspond le mieux à ce que vous recherchez.',
        button: 'Créer',
        templates: {
          title: 'Un instant...',
          description:
            'Vous pouvez éventuellement choisir un modèle supplémentaire pour bien démarrer votre projet !',
          button: 'Choisir',
          simple: {
            title: 'Simple',
            description:
              'Commencez avec des notes génériques et construisez votre espace de travail comme vous le souhaitez !',
          },
          enthusiast: {
            title: 'Homme de lettres',
            description:
              'Commencez votre projet avec plusieurs fichiers préparés pour tirer le meilleur de votre créativité !',
          },
        },
      },
      defines: {
        annotations: 'Notes',
        lore: 'Univers',
        characters: 'Personnages',
        timeline: 'Chronologie',
      },
      items: {
        file: 'Nouveau fichier',
        folder: 'Nouveau dossier',
      },
      drawing: {
        insert: 'Insérer un dessin',
        edit: 'Modifier le dessin',
        done: 'Terminer',
        pen: 'Stylo',
        line: 'Ligne',
        rectangle: 'Rectangle',
        ellipse: 'Ellipse',
        eraser: 'Gomme',
        undo: 'Annuler',
        redo: 'Rétablir',
        clear: 'Effacer',
        size: 'Épaisseur',
        height: 'Hauteur',
        empty: 'Double-cliquez pour dessiner',
        heights: { small: 'P', medium: 'M', large: 'G' },
      },
      theme: {
        placeholder: 'Tapez / pour ouvrir les commandes...',
        tags: {
          h1: 'Titre principal',
          h2: 'Titre secondaire',
          h3: 'Titre tertiaire',
          bulletList: 'Liste à puces',
          orderedList: 'Liste numérotée',
          taskList: 'Liste de tâches',
          image: 'Image',
          quote: 'Citation',
          table: 'Tableau',
          code: 'Code',
          divider: 'Séparateur',
        },
      },
    },
    characters: {
      title: 'Personnages',
      description:
        'Gardez le contrôle de mots spécifiques tout au long de l’écriture.',
      item: {
        addCharacter: 'Ajouter un personnage',
        name: 'Nom',
        nameCase: 'Type de nom',
        nameCaseStrict: 'Strict',
        nameCaseDefault: 'Par défaut',
        nameCaseAll: 'Libre',
        nameCaseDescription: {
          strict: 'Uniquement le nom exact, en respectant la casse.',
          default: 'Le nom entier, en majuscules ou en minuscules.',
          all: 'Le nom n’importe où, même dans d’autres mots.',
        },
        color: 'Couleur',
        colorAlpha: 'Opacité',
        important: 'Remplacer',
        disabled: 'Désactiver',
      },
      data: {
        occurrences: 'Occurrences',
        averageOccurrences: 'Moyenne des occurrences',
      },
    },
    tutorial: {
      buttons: {
        prev: 'Précédent',
        next: 'Suivant',
      },
      pages: {
        1: {
          title: 'Créativité.',
          description1:
            'Bienvenue dans le traitement de texte pensé pour les passionnés d’écriture.',
          description2:
            'Découvrez maintenant une visite exclusive pour apprendre à utiliser les nombreux outils de betterwrite.io !',
          alert: 'Ne plus afficher le tutoriel.',
        },
        2: {
          title: 'Modèle d’entités',
          description1:
            'L’éditeur principal a été conçu pour permettre une interaction individuelle avec chaque élément : chaque élément inséré n’affecte pas les autres éléments du même éditeur.',
          description2:
            'Le grand avantage de cette approche est l’apparition de fonctionnalités uniques et entièrement personnalisables.',
          description3:
            'Pour interagir avec chaque élément (entité), appuyez longuement ou faites un clic droit sur l’élément concerné, ou utilisez le raccourci clavier CTRL + (1-9).',
        },
        3: {
          title: 'Graphe latéral',
          description1:
            'Visualisez en temps réel tout ce qui se passe dans le projet.',
          high2: 'Chapitres : ',
          high3: 'Notes : ',
          description2:
            'Divisez vos manuscrits en chapitres sans vous soucier de les modifier plus tard.',
          description3:
            'Gardez vos notes au même endroit, sans interférer avec l’exportation du projet.',
        },
        4: {
          title: 'Barre supérieure',
          description1:
            'Accédez facilement à n’importe quel outil sans étapes inutiles.',
          high2: 'Fichier : ',
          high3: 'Exporter : ',
          high4: 'Outils : ',
          high5: 'Vide : ',
          high6: 'Aide : ',
          description2:
            'Les principales façons de manipuler le projet : créer, enregistrer, modifier, charger et consulter.',
          description3:
            'Les générateurs de fichiers et leurs réglages. Chaque extension fonctionne avec des paramètres distincts.',
          description4:
            'Des fonctionnalités supplémentaires qui ne font qu’enrichir votre expérience.',
          description5: 'Stockez vos projets dans un endroit facile d’accès.',
          description6: 'Documentation à consulter.',
        },
        5: {
          title: 'Outils',
          description1: 'Découvrez de nouvelles façons de gérer votre projet.',
          high2: 'Brouillons : ',
          high3: 'Correcteur : ',
          high4: 'Raccourcis d’insertion : ',
          high5: 'Personnages : ',
          high6: '',
          description2:
            'Écrivez plusieurs versions de votre texte sans aucune inquiétude',
          description3: 'Traitez des cas spécifiques sur tous les éléments.',
          description4:
            'Créez des raccourcis pour insérer des mots ou des phrases récurrents.',
          description5:
            'Découvrez facilement combien de fois un personnage apparaît dans le texte ou son impact sur le contexte.',
          description6: '',
        },
        final: {
          title: 'Explorez.',
          description1:
            'Profitez-en maintenant comme vous le préférez et configurez tout comme vous le souhaitez.',
        },
      },
    },
    presence: {
      beta: 'Cet outil est encore en développement et des résultats inattendus peuvent se produire. Pensez à enregistrer le projet avant de créer ou de rejoindre une salle.',
      off: 'Cette salle n’est pas disponible !',
      key: {
        code: 'Code :',
        link: 'Lien d’accès :',
        qrcode: 'QR Code :',
      },
      alert: {
        logoutAccount:
          'Voulez-vous vraiment vous déconnecter de votre compte ? Les données locales seront perdues !',
        deleteAccount:
          'Voulez-vous vraiment supprimer votre compte et toutes les données locales et dans le cloud ? Cette action est irréversible !',
      },
      type: {
        owner: 'Propriétaire',
        visit: 'Visiteur',
        collaborator: 'Collaborateur',
        description: {
          visit:
            'Visiteur : tous les utilisateurs qui rejoignent la salle peuvent uniquement consulter le projet.',
          collaborator:
            'Collaborateur : tous les utilisateurs qui rejoignent la salle peuvent modifier les données du projet en temps réel et en garder une copie.',
        },
      },
      bar: {
        liveshare: 'Partage en cours...',
      },
      create: {
        title: 'Partage',
        description:
          'Partagez votre projet avec d’autres personnes, en temps réel, pour construire une expérience ensemble !',
        button: 'Créer une salle',
        key: 'Code généré :',
        or: 'Ou',
        new: 'Créez une salle :',
        enterInput: 'Rejoignez une salle :',
        enterPlaceholder: 'vCAQe6FD3D...',
      },
      info: {
        enter: 'Rejoindre',
        create: 'Créer',
        title: 'Salle partagée',
        leave: 'Quitter la salle',
      },
    },
  },
  generator: {
    flow: {
      title: 'Flux',
      tooltip: 'Contrôlez la chaîne de production de votre document.',
      item: {
        annotation: 'Notes',
        content: 'Contenu',
        'break-page': 'Saut de page',
        bw: `Filigrane`,
        tooltip: {
          annotation: 'Texte supplémentaire',
          content:
            'Le contenu original de votre livre/note rapide. Ne peut pas être supprimé.',
          'break-page': 'Saut de page',
          bw: `Ne peut pas être supprimé.`,
        },
      },
    },
    block: {
      paragraph: 'Paragraphe',
      headingOne: 'Titre principal',
      headingTwo: 'Titre secondaire',
      headingThree: 'Titre tertiaire',
      fontSize: 'Taille du texte',
      fontColor: 'Couleur du texte',
      bold: 'Gras',
      italics: 'Italique',
      alignment: {
        title: 'Alignement',
        both: 'Justifié',
        left: 'Gauche',
        center: 'Centre',
        right: 'Droite',
      },
      indent: 'Retrait',
      margin: {
        title: 'Marge',
        top: 'Haut',
        bottom: 'Bas',
      },
    },
    generics: {
      settings: 'Réglages',
    },
  },
  toast: {
    generics: {
      load: 'Un instant...',
      error: 'Une erreur inattendue est survenue :(',
      brokenImages:
        'Certaines images n’ont pas pu être lues et ont été laissées hors du document.',
      supported:
        'Votre navigateur ne prend pas en charge cette fonctionnalité :(',
      cancel: 'L’action a été annulée !',
      copy: 'Copié avec succès !',
      limit: 'La limite a été atteinte !',
      configurationFail: 'La configuration importée n’est pas valide !',
      invalidName: 'Le nom est vide ou existe déjà !',
      successAdded: 'Ajouté avec succès !',
      successUpdated: 'Mis à jour avec succès !',
      successCreated: 'Créé avec succès !',
      successSet: 'Défini avec succès !',
      successChanged: 'Modifié avec succès !',
      successRestarted: 'Réinitialisé avec succès !',
      successRemoved: 'Supprimé avec succès !',
      loginError: 'Une erreur est survenue lors de la connexion au compte !',
      registerError:
        'Une erreur est survenue lors de la création d’un nouveau compte !',
      onlyOnline:
        'Vous n’avez pas d’accès à Internet pour utiliser cette fonctionnalité !',
      fileDelete: 'Voulez-vous vraiment supprimer le fichier ?',
    },
    storage: {
      limitError:
        'ATTENTION ! L’application prend en charge jusqu’à 10 Mo par projet stocké localement. Nous vous recommandons d’enregistrer ce projet en externe (.bw) ou dans le cloud !',
    },
    epub: {
      disabled: 'Le générateur .EPUB est temporairement désactivé :(',
    },
    pdf: {
      error: 'Impossible de générer le PDF.',
      configuration: {
        save: 'Paramètres enregistrés avec succès !',
      },
      create: 'PDF téléchargé avec succès !',
      preview: 'Aperçu du PDF généré avec succès !',
      generate: {
        empty: 'Sélectionnez au moins un chapitre !',
      },
      previewProblems:
        'Certaines fonctionnalités n’apparaîtront pas dans l’aperçu pour éviter des problèmes de performance.',
    },
    project: {
      createAlert:
        'Voulez-vous vraiment créer un nouveau projet ? Vous perdrez toutes les données non enregistrées dans le cloud.',
      deleteAlert:
        'Voulez-vous vraiment supprimer le projet ? Cette action est irréversible !',
      deleteProject:
        'Voulez-vous vraiment charger un nouveau projet ? Toutes les données locales seront perdues.',
      import: 'Voulez-vous charger le projet {name} ?',
      create: 'Projet créé avec succès !',
      load: 'Projet chargé avec succès !',
      save: 'Projet enregistré avec succès !',
      error: 'Impossible de charger ou d’enregistrer le projet :(',
      export: 'Projet exporté vers l’extension (.bw) avec succès !',
      unsupportedExtension:
        'Cette extension n’est pas prise en charge par Better Write !',
      delete: 'Projet supprimé avec succès !',
      bw: {
        passwordSet: 'Définissez un mot de passe pour chiffrer le fichier :',
        passwordConfirm: 'Confirmez le mot de passe :',
        passwordMismatch:
          'Les mots de passe ne correspondent pas. Exportation annulée.',
        passwordGet: 'Ce fichier est chiffré. Saisissez le mot de passe :',
        passwordWrong:
          'Mot de passe incorrect. Impossible d’ouvrir le fichier.',
        invalid: 'Ce fichier .bw est endommagé ou n’est pas un projet.',
      },
      docx: {
        generate: 'DOCX téléchargé avec succès !',
        invalid:
          'Impossible de lire ce document. S’il s’agit d’un ancien .doc, enregistrez-le en .docx dans Word et réessayez.',
      },
      txt: {
        generate: 'TXT téléchargé avec succès !',
      },
      epub: {
        generate: 'EPUB téléchargé avec succès !',
      },
      html: {
        generate: 'HTML téléchargé avec succès !',
      },
      md: {
        generate: 'Markdown téléchargé avec succès !',
      },
      schemas: {
        fileDelete: 'Voulez-vous vraiment supprimer le fichier ?',
        folderDelete: 'Voulez-vous vraiment supprimer le dossier ?',
        schemaDelete: 'Voulez-vous vraiment supprimer cette section ?',
      },
    },
    entity: {
      paragraph: {
        generator: {
          empty: 'Saisissez un nom pour enregistrer le style !',
          exists: 'Ce nom de style existe déjà !',
        },
      },
      image: {
        errorLoad:
          'betterwrite.io n’a pas eu l’autorisation de charger cette image.',
      },
    },
    speech: {
      microphone: 'Aucun microphone n’a été reconnu par le système !',
    },
    store: {
      contextWarning:
        'L’identifiant du chapitre est introuvable ! Vérifiez que le fichier chargé est valide !',
    },
    corrector: {
      apply:
        'Correcteur appliqué à {count} élément ! | Correcteur appliqué à {count} éléments !',
      empty: 'Sélectionnez au moins une correction.',
      none: 'Rien à corriger : le texte respecte déjà les corrections sélectionnées.',
      undone:
        'Correction annulée pour {count} élément ! | Correction annulée pour {count} éléments !',
      undoNone:
        'Rien à annuler : les éléments corrigés ont été modifiés après la correction.',
    },
    material: {
      number: {
        positive: 'Les nombres supérieurs à {number} ne sont pas autorisés !',
        negative: 'Les nombres inférieurs à {number} ne sont pas autorisés !',
      },
    },
    image: {
      warningLimitFileSize:
        'Il n’est pas recommandé d’utiliser des images de plus de {limit} Mo !',
      limitFileSize:
        'La taille maximale du fichier ({limit} Mo) a été dépassée !',
    },
  },
  landing: {
    loading: 'Un instant...',
    auth: {
      email: 'Saisissez un e-mail valide !',
      emailPlaceholder: 'E-mail...',
      password: 'Le mot de passe doit contenir au moins 6 caractères !',
      passwordPlaceholder: 'Mot de passe...',
      termsError: 'Acceptez les Conditions d’utilisation !',
      verification: 'Code d’accès envoyé à votre e-mail !',
      integration: 'ou connectez-vous avec votre compte...',
      enter: 'Se connecter',
      register: 'S’inscrire',
      createAccount: 'Créer un compte',
      privacy: {
        and: ' et j’accepte la ',
        text: 'Politique de confidentialité',
      },
      terms: {
        text: 'J’accepte les ',
        link: 'Conditions d’utilisation',
      },
    },
    first: {
      title: 'L’éditeur des écrivains créatifs.',
      typical: {
        1: 'Créez comme vous voulez, pour ce que vous voulez.',
        2: 'Tous les outils au même endr',
        3: 'Tous les outils au même endroit.',
        4: 'Utilisez votre créativité au mieux.',
      },
      editor: {
        website: 'Entrer',
        about: 'En savoir plus !',
      },
      support: 'Suivez le projet de près !',
      paragraphs: [
        `      — Entre la rosée et le désespoir, j’ai survécu.`,
        `      On aperçoit une maison modeste au
  bout de la route, qui bloque le passage à
  tous les moyens de locomotion.`,
        `      — Non ! Non ! NON !`,
        `      — Pardonnez mon arrogance, je saurai vous
  le rendre convenablement en d’autres circonstances.`,
        `      Ce qui nous reste finira par briser l’avenir prometteur.`,
        `      L’imbroglio ne peut être résolu. La
  complaisance des participants à la discussion a été dissoute
  par la pure haine individualiste.`,
        `J’ai commencé à babiller,
  Étouffant le démuni,
  J’ai appris à échouer,
  Comprenant l’imprévu,
  J’ai tenu à sauver,
  Défaillant sous l’auspice.`,
        `      Mieux écrire ou écrire mieux ?`,
        `      La créativité est le salut contre l’ostracisme du quotidien.`,
        `      — Une musique à mes oreilles ! L’unisson de la victoire !`,
        `      — Le passage est juste là ! Allons-y !`,
        `      Kino apparut dans l’entrebâillement, un bref instant, plus qu’assez
  pour que Linea accepte la perte.`,
        `Dans un dernier effort,
  J’ai perçu l’insolence,
  Insistant sur l’amour douloureux,
  J’ai accepté la torpeur.`,
        `      Climat tendu. Courant contre tout, la vertu n’eut aucun doute
  sur qui était vraiment du bon côté.`,
        `      — Apparemment, c’est vide. Où est... tout ?`,
        `      La clé fut insérée.
        Rien ne se passe.
        Pullio remarque que la clé est à l’envers.
        La porte s’ouvre.`,
        `      — Tromperie... qui étrangle qui ?`,
        `      — Toujours positif.`,
        `      — Questionner est la meilleure façon de niveler et
  de révéler la pensée.`,
        `      Plusieurs solutions furent envisagées pour
  résoudre le problème. Lui ne les vit pas.`,
        `      La vision est un mépris pour la lutte. Le duel est
  un univers à part.`,
        `      Dévoilant la partie couverte du palais, le
  silence continua de régner sur les lieux.`,
      ],
    },
  },
  about: {
    initial: {
      title: 'Élargissez vos horizons.',
      description:
        'betterwrite.io a été conçu pour tirer le meilleur de la créativité des écrivains et des passionnés d’écriture.',
      list: {
        1: 'Personnalisation : adaptez l’éditeur à votre style, sans que cela n’affecte vos documents.',
        2: 'Outils : explorez un éventail de possibilités qui contribueront directement à votre projet.',
        3: 'Le Vide : enregistrez vos projets dans le cloud et gérez-les facilement.',
        4: 'Portabilité : emportez votre éditeur préféré partout.',
      },
    },
    entity: {
      title: 'Contrôlez absolument tout.',
      description:
        'Insérez séparément des titres, paragraphes, sauts de ligne, sauts de page, listes, cases à cocher, images et dessins.',
      bw: 'Better Write',
      canvas: 'Autres',
    },
    powered: {
      title: 'Construit avec...',
    },
    portability: {
      title: 'Créez comme vous voulez, pour ce que vous voulez.',
      description:
        'Convertissez vos projets venant d’autres outils et transformez-les comme vous le souhaitez.',
    },
    finish: {
      title1: 'Explorez.',
      title2: 'Découvrez.',
      title3: 'Transformez.',
    },
  },
  seo: {
    landing: {
      title: 'Better Write',
      description:
        'Better Write est un traitement de texte pour les écrivains créatifs. Créez comme vous voulez, pour ce que vous voulez.',
      alt: 'Logo de l’application betterwrite.io',
    },
    editor: {
      title: 'Better Write - Éditeur',
      description:
        'Better Write est un traitement de texte pour les écrivains créatifs. Créez comme vous voulez, pour ce que vous voulez.',
      alt: 'Logo de l’application betterwrite.io',
    },
    '404': {
      title: 'Better Write - 404 :(',
      description:
        'Better Write est un traitement de texte pour les écrivains créatifs. Créez comme vous voulez, pour ce que vous voulez.',
      alt: 'Logo de l’application betterwrite.io',
    },
  },
  plans: {
    title: 'Propulsez vos projets.',
    description: 'Passez au niveau supérieur et découvrez votre créativité.',
    month: 'Mois',
    new: 'Voir plus',
    beginner: {
      name: 'Débutant',
      price: '0 €',
      description: 'Tout ce qu’il vous faut pour commencer le voyage.',
      features: [
        {
          status: 'yes',
          description: 'Projets illimités',
        },
        {
          status: 'meh',
          description: '2 Mo de stockage',
        },
        {
          status: 'yes',
          description: 'Outils',
        },
        {
          status: 'meh',
          description: 'Générateur (PDF / DOCX / TXT)',
        },
        {
          status: 'meh',
          description: 'Dropbox et Google Drive',
        },
        {
          status: 'no',
          description: 'Assistance',
        },
      ],
    },
    intermediate: {
      name: 'Passionné',
      price: '5 €',
      description: 'Parfait pour explorer la liberté.',
      features: [
        {
          status: 'yes',
          description: 'Projets illimités',
        },
        {
          status: 'meh',
          description: '50 Mo de stockage',
        },
        {
          status: 'yes',
          description: 'Outils',
        },
        {
          status: 'yes',
          description: 'Générateur (PDF / DOCX / TXT)',
        },
        {
          status: 'yes',
          description: 'Dropbox et Google Drive',
        },
        {
          status: 'no',
          description: 'Assistance',
        },
      ],
    },
    advanced: {
      name: 'Homme de lettres',
      price: '12 €',
      description: 'Élevez vos livres à un nouveau niveau.',
      features: [
        {
          status: 'yes',
          description: 'Projets illimités',
        },
        {
          status: 'meh',
          description: '200 Mo de stockage',
        },
        {
          status: 'yes',
          description: 'Outils',
        },
        {
          status: 'yes',
          description: 'Générateur (PDF / DOCX / TXT)',
        },
        {
          status: 'yes',
          description: 'Dropbox et Google Drive',
        },
        {
          status: 'yes',
          description: 'Assistance',
        },
      ],
    },
  },
  questions: {
    default: {
      description:
        'Voici plusieurs réponses aux questions fréquentes sur betterwrite.io :',
    },
    navigatorSupport: {
      title: 'Quels navigateurs sont pris en charge ?',
      description:
        'betterwrite.io dépend de certaines fonctionnalités qui ne sont pas prises en charge par tous les navigateurs. Voici les navigateurs recommandés :',
    },
    generatorSupport: {
      title:
        'Pourquoi les générateurs n’ont-ils pas la même prise en charge que le (.PDF) ?',
      description:
        'betterwrite.io a été conçu exclusivement pour exporter en .pdf, mais de nouvelles fonctionnalités sont apparues au cours du développement. Par conséquent, les autres extensions ne peuvent pas prendre en charge certaines fonctionnalités, soit à cause des limites de l’extension, soit faute de l’adaptation nécessaire. Voici le tableau des fonctionnalités prises en charge par chaque extension.',
      items: {
        paragraph: 'Paragraphe',
        customParagraph: 'Paragraphe personnalisé',
        italicAndBold: 'Italique et gras',
        headings: 'Titres',
        breakLine: 'Saut de ligne',
        breakPage: 'Saut de page',
        image: 'Image',
        list: 'Liste',
        checkbox: 'Case à cocher',
        header: 'En-tête',
        summary: 'Sommaire',
        footer: 'Pied de page',
      },
    },
    generatorRecommendations: {
      title: 'Avec quelle configuration dois-je exporter mes documents ?',
      description:
        'Par défaut, l’application exporte avec les paramètres de format recommandés pour toutes les extensions disponibles. Par exemple, l’extension PDF exporte les documents en CMJN / 300 dpi, c’est-à-dire prêts pour l’impression. Nous vous recommandons de vous renseigner sur l’extension concernée si vous souhaitez modifier l’une des options par défaut.',
    },
    futureFeatures: {
      title:
        'Où puis-je trouver ou suggérer de futures fonctionnalités et modifications ?',
      description:
        'betterwrite.io est un projet open source, où les suggestions, critiques et signalements de problèmes peuvent être trouvés ',
      clickHere: 'en cliquant ici.',
    },
    releasePlanning: {
      title: 'Quand l’application sera-t-elle officiellement lancée ?',
      description:
        'betterwrite.io prévoit d’officialiser la version 1.0 au premier semestre 2023.',
    },
    importProjects: {
      title: 'Quels projets puis-je importer ici ?',
      description:
        'L’application prend en charge l’importation de projets avec les extensions .bw, .doc, .docx et .txt. Pour le moment, aucune prise en charge directe de l’importation depuis Google Docs, Microsoft Word, Overleaf ou tout autre outil similaire n’est prévue.',
    },
  },
  plugin: {
    logger: {
      console: {
        start:
          'Bonjour ! Eh bien, si vous savez manier ceci, je pense pouvoir vous demander votre aide sur',
      },
      on: {
        entity: {
          inputFirst: '<{arguments}> INSÉRÉ À LA POSITION <{index}>.',
          createEmpty: 'NOUVELLE LIGNE AJOUTÉE À <{index}> !',
          create: '<{data}> A ÉTÉ INSÉRÉ À LA POSITION <{index}>.',
          edit: 'POSITION <{index}> MISE À JOUR EN <{arguments}>.',
          delete: 'LA POSITION <{index}> A ÉTÉ SUPPRIMÉE !',
          swap: 'POSITION <{index}> ÉCHANGÉE AVEC LA POSITION <{target}>.',
          break: '<{data}> ENVOYÉ À LA POSITION <{index}>.',
          alter: 'LA POSITION <{index}> A CHANGÉ DE STYLE EN <{data}>',
          paste:
            '<{quantity}> ÉLÉMENT(S) AJOUTÉ(S) À PARTIR DE LA POSITION <{index}>',
        },
        project: {
          new: 'PAGE NUMÉRO <{index}> CRÉÉE !',
          delete: 'LA PAGE <{index}> A ÉTÉ SUPPRIMÉE',
          swap: 'LA PAGE <{index}> A ÉTÉ ÉCHANGÉE AVEC CELLE DE LA POSITION <{target}>.',
          autosave: 'PROJET ENREGISTRÉ AUTOMATIQUEMENT AVEC SUCCÈS !',
        },
        creative: {
          drafts: {
            set: 'LA PAGE <{name}> A ÉTÉ ACTIVÉE !',
            create: 'PAGE <{name}> AJOUTÉE COMME BROUILLON !',
            delete: 'LA PAGE <{name}> A ÉTÉ SUPPRIMÉE !',
            update: 'LA PAGE <{name}> A ÉTÉ MISE À JOUR !',
            reset: 'LA PAGE <{name}> A ÉTÉ VIDÉE !',
          },
        },
      },
      normalize: {
        image: 'IMAGE',
        pageBreak: 'SAUT DE PAGE',
        lineBreak: 'SAUT DE LIGNE',
      },
    },
    sentry: {
      errorWidget: {
        title: 'Il semble que nous ayons un problème.',
        subtitle: 'Notre équipe a été prévenue.',
        subtitle2:
          'Si vous souhaitez nous aider, racontez-nous ce qui s’est passé ci-dessous.',
        labelName: 'Nom',
        labelEmail: 'E-mail',
        labelComments: 'Que s’est-il passé ?',
        labelClose: 'Fermer',
        labelSubmit: 'Envoyer',
        errorGeneric:
          'Une erreur inconnue est survenue lors de l’envoi de votre rapport. Veuillez réessayer.',
        errorFormEntry:
          'Certains champs n’étaient pas valides. Corrigez les erreurs et réessayez.',
        successMessage: 'Votre avis a été envoyé. Merci !',
      },
    },
  },
  generics: {
    input: {
      image: 'Insérer une image',
    },
  },
}
