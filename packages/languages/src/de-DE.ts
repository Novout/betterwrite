export default {
  editor: {
    new: {
      title: 'Neues Projekt',
      description1: '',
      description2: 'betterwrite.io ',
      description3:
        'bietet Projektstile, die du ganz nach deinen Bedürfnissen anpassen kannst.',
      name: {
        label: 'Projektname',
      },
      blank: {
        title: 'Standard',
        description:
          'Der Standardeditor. Empfohlen für einfache Projekte, die keine besonderen Funktionen benötigen.',
        button: 'Erstellen',
      },
      creative: {
        title: 'Kreativ',
        description:
          'Unterteile dein Projekt in Kapitel, Notizen und Entwürfe. Empfohlen zum Planen und Schreiben von Büchern.',
        button: 'Erstellen',
      },
      annotations: {
        title: 'Notizen',
        description:
          'Verwende nur die Notizfunktionen. Empfohlen für alltägliche Aufgaben.',
        button: 'Erstellen',
      },
    },
    material: {
      fileController: {
        import: 'Importieren',
        export: 'Exportieren',
      },
    },
    blocked: {
      title: 'Better Write.',
      introduction: {
        name: 'Einführung',
        description1: '',
      },
      commands: {
        description1:
          'Befehle sind flexible Elemente, mit denen du dein Projekt anpassen kannst: von beschreibbaren Elementen (Text, Überschrift, Listen, Kontrollkästchen) bis zu festen Elementen (Bild, Zeichnung, Zeilen-/Seitenumbruch).',
        description2:
          'Klicke mit der rechten Maustaste auf ein flexibles Element oder halte es gedrückt, um sein Optionsmenü zu öffnen.',
        description3:
          'Hier findest du die verfügbaren Befehle und ihre Tastenkürzel.',
        menu: {
          delete: 'Löschen - Löscht das ausgewählte Element.',
          up: 'Nach oben - Tauscht das aktuelle Element mit dem darüber.',
          down: 'Nach unten - Tauscht das aktuelle Element mit dem darunter.',
          comments:
            'Kommentar - Nur für Texte verfügbar. Halte kurze Informationen fest, um sie später nachzulesen.',
          swap: 'Wechseln - Ersetzt das aktuelle Element durch ein anderes.',
          add: 'Hinzufügen - Fügt unter dem aktuellen Element ein neues ein.',
          text: 'Text - Nur für Texte verfügbar. Gestalte den Text mit neuen Stilen, die beim Erzeugen der Datei angewendet werden.',
          image:
            'Bild - Nur für Bilder verfügbar. Ändere die Standardeinstellungen des Bildes.',
        },
        name: 'Befehle',
      },
    },
    header: {
      project: 'Datei',
      export: 'Exportieren',
      chapters: 'Kapitel',
      tools: 'Werkzeuge',
      help: 'Hilfe',
      login: {
        logout: 'Abmelden',
        delete: 'Löschen',
      },
    },
    cloud: {
      limitProjectSize:
        'Die maximale Projektgröße in der Cloud ({limit} MB) wurde überschritten! Speichere das Projekt lokal (.bw) oder bei einem der unterstützten Anbieter (Dropbox), um es nicht zu verlieren!',
    },
    auth: {
      login: {
        show: 'Anmelden',
        title: 'Bei Better Write anmelden',
        error: 'Bei der Anmeldung ist ein unerwarteter Fehler aufgetreten :(',
        placeholder: 'Gib hier deine E-Mail-Adresse ein.',
        success: 'Erfolgreich angemeldet!',
        google: 'Mit Google anmelden',
        github: 'Mit Github anmelden',
      },
      logout: {
        error: 'Beim Abmelden ist ein unerwarteter Fehler aufgetreten :(',
      },
      delete: {
        error:
          'Beim Löschen deiner Daten ist ein unerwarteter Fehler aufgetreten :(',
      },
    },
    project: {
      control: {
        title: 'Kapitel {suffix}',
      },
      configuration: {
        title: 'Dokument',
        creator: 'Autor',
        name: 'Name',
        subject: 'Beschreibung',
        producer: 'Herausgeber',
        keywords: 'Schlüsselwörter',
        tooltip: {
          base: 'Die Anwendung verwendet diese Felder beim Exportieren von Dokumenten und, falls nötig, beim Erzeugen von Inhalten. Fülle sie daher korrekt aus.',
          creator:
            'Name / Organisation, die das Dokument erstellt bzw. verfasst hat',
          name: 'Name des Dokuments',
          subject: 'Thema des Dokuments',
          producer: 'Hersteller / Herausgeber des Dokuments',
          keywords: 'Schlüsselwörter des Dokuments',
        },
      },
    },
    preferences: {
      header: {
        title: 'Einstellungen',
        close:
          'Einige Änderungen werden erst nach dem Neuladen der Anwendung wirksam. Möchtest du die Anwendung neu laden?',
      },
      project: {
        title: 'Projekt',
      },
      configuration: {
        title: 'Konfiguration',
        theme: {
          title: 'Design',
          define: 'Vordefiniert',
          or: 'ODER',
        },
        clientStorage: {
          title: 'Lokaler Speicher',
          description:
            'Wähle einen lokalen Speicher. IndexedDB wird empfohlen, da es deutlich größere Projekte zulässt als der Speicher über local-storage.',
          indexeddb: 'IndexedDB',
          local: 'Lokal',
        },
        editor: {
          options: {
            googleFonts: {
              title: 'Schriftarten der Google API',
              description:
                'Aktiviert externe Schriftarten im Editor. Benötigt eine Internetverbindung. Die Anfragen der Dateigeneratoren sind davon nicht betroffen.',
            },
            compressFiles: {
              title: 'Bilder komprimieren',
              description:
                'Je niedriger der Wert, desto geringer sind Bildqualität und Dateigröße (Standard ist 1.0). Empfohlen, um die Gesamtgröße des Projekts (.bw) zu verringern.',
            },
            purgeEntities: {
              title: 'Entitäten bereinigen',
              description:
                'Bei jedem Speichern wird jedes Element des Editors „durchgekämmt“, um Unerwünschtes zu entfernen und das Projekt schlanker zu machen. Wenn aktiviert, dauert das Speichern länger.',
            },
            trackEntities: {
              title: 'Entitäten verfolgen',
              description:
                'Jede Erstellung und Änderung einer Entität wird erfasst, sodass du unter anderem den Zeitpunkt der Erstellung und der Änderung einsehen kannst. Erhöht die Projektgröße geringfügig.',
            },
          },
          background: {
            title: 'Hintergrund',
            cover: 'Ausfüllen',
            image: 'Bild',
            imageBlur: 'Unschärfe',
            imageGrayscale: 'Graustufen',
            imageSaturate: 'Sättigung',
            imageSepia: 'Sepia',
          },
          title: 'Editor',
          heading: 'Kopfbereich des Editors',
          header: 'Obere Leiste',
          graph: 'Seitenleiste',
          text: 'Text des Editors',
          layout: 'Layout',
          editorWidth: 'Breite des Editors',
          editorWidths: {
            narrow: 'Schmal',
            medium: 'Mittel',
            wide: 'Breit',
            full: 'Volle Breite',
          },
          fontFamily: 'Standardschriftart',
          fontWeight: 'Schriftstärke',
          fontSize: 'Schriftgröße',
          lineHeight: 'Zeilenhöhe',
          letterSpacing: 'Buchstabenabstand',
        },
      },
      styles: {
        title: 'Darstellung',
      },
      keyboard: {
        title: 'Tastatur',
      },
      commands: {
        '1': 'Absatz',
        '2': 'Überschrift 2',
        '3': 'Überschrift 3',
        '4': 'Seitenumbruch',
        '5': 'Zeilenumbruch',
        '6': 'Kontrollkästchen',
        '7': 'Liste',
        '8': 'Bild',
        '9': 'Zeichnung',
      },
      shortcuts: {
        title: 'Tastenkürzel',
        editor: {
          italic: 'Kursiv hinzufügen',
          bold: 'Fett hinzufügen',
          underline: 'Unterstreichung hinzufügen',
          delete: 'Löschen',
          undo: 'Text rückgängig machen',
          undoEvent: 'Aktion rückgängig machen',
          swap: 'Position tauschen',
          to: 'Zur nächsten Position',
        },
        inserts: {
          title: 'Einfügekürzel',
          description:
            'Lege Werte fest, die an der aktuellen Textposition eingefügt werden.',
          key: 'Kürzel',
          value: 'Wert',
          duplicate: 'Die Tastenkombination Alt + {key} existiert bereits.',
          add: 'Hinzufügen',
          remove: 'Entfernen',
        },
      },
    },
    entity: {
      paragraph: 'Absatz',
      'heading-one': 'Überschrift 1',
      'heading-two': 'Überschrift 2',
      'heading-three': 'Überschrift 3',
      'page-break': 'Seitenumbruch',
      'line-break': 'Zeilenumbruch',
      image: 'Bild',
      generator: {
        template: 'Standard',
      },
    },
    bar: {
      supabase: {
        load: 'Aus der Cloud laden',
        save: 'In der Cloud speichern',
      },
      export: {
        bionicReading: 'Bionic Reading',
      },
      pdf: {
        preview: 'Vorschau (.PDF)',
        generate: 'Erzeugen (.PDF)',
        configuration: 'Konfigurieren (.PDF)',
      },
      epub: {
        generate: 'Erzeugen (.EPUB)',
        table: 'Inhaltsverzeichnis',
      },
      txt: {
        generate: 'Erzeugen (.TXT)',
      },
      html: {
        generate: 'Erzeugen (.HTML)',
      },
      docx: {
        configuration: 'Konfigurieren (.DOCX)',
        generate: 'Erzeugen (.DOCX)',
      },
      project: {
        new: 'Neues Projekt',
        blank: 'Neues einfaches Projekt',
        configuration: 'Konfigurieren',
        statistics: 'Statistik',
        preferences: 'Einstellungen',
        corrector: 'Korrektur',
        load: 'Laden',
        save: 'Speichern',
        language: 'Sprache',
        theme: 'Design',
        import: 'Importieren',
        export: 'Exportieren',
        exportAs: 'Exportieren als...',
        encryptBW: '.bw verschlüsseln',
        saved: 'Gespeicherte Projekte',
        deleteSaved: 'Gespeichertes Projekt löschen',
      },
      chapter: {
        drafts: 'Entwürfe',
        new: 'Neu',
        delete: 'Löschen',
        up: 'Nach oben',
        down: 'Nach unten',
      },
      drive: {
        save: 'In Google Drive speichern',
        load: 'Aus Google Drive laden',
      },
      assistants: {
        speechRecognition: 'Spracheingabe',
        actions: 'Aktionen',
        finder: 'Text suchen',
        swapper: 'Text ersetzen',
      },
      help: {
        doubts: 'Fragen',
        support: 'Support',
        terms: 'Nutzungsbedingungen',
        privacy: 'Datenschutzerklärung',
      },
      generator: {
        substitutions: 'Ersetzungen',
      },
    },
    gamification: {
      level: 'Level {level}',
      levelUp: 'Du hast Level {level} erreicht!',
      xp: '{current} / {needed} XP',
      progress: 'Fortschritt bis zum nächsten Level',
      sources: {
        word: 'Ein Wort schreiben',
        save: 'Das Projekt speichern (alle 5 Min.)',
        annotation: 'Eine Notiz erstellen',
        chapter: 'Ein Kapitel erstellen',
      },
    },
    achievements: {
      title: 'Erfolge',
      all: 'Alle anzeigen',
      summary: '{current} / {total}',
      unlocked: 'Erfolg freigeschaltet: {name}!',
      unlockedMany: '{amount} Erfolge freigeschaltet!',
      completed: 'Abgeschlossen',
      locked: 'Gesperrt',
      progress: '{current} / {goal}',
      reward: '+{xp} XP',
      items: {
        projects: {
          name: 'Sammler',
          description: 'Habe {goal} gespeicherte Projekte',
        },
        words: {
          name: 'Unermüdliche Feder',
          description: 'Schreibe {goal} Wörter',
        },
        paragraphs: {
          name: 'Absatzweber',
          description: 'Erstelle {goal} Absätze',
        },
        chapters: {
          name: 'Geschichtenerzähler',
          description: 'Erstelle {goal} Kapitel',
        },
        images: {
          name: 'Illustrator',
          description: 'Füge {goal} Bilder oder Zeichnungen ein',
        },
        annotations: {
          name: 'Voller Kopf',
          description: 'Erstelle {goal} Notizen',
        },
        days: {
          name: 'Schreibgewohnheit',
          description: 'Schreibe an {goal} verschiedenen Tagen',
        },
        exports: {
          name: 'Bereit für die Welt',
          description: 'Erzeuge {goal} Dokument | Erzeuge {goal} Dokumente',
        },
      },
    },
    consent: {
      title: 'Nutzungsbedingungen und Werbung',
      intro:
        'Bevor du loslegst, lies und akzeptiere bitte die Bedingungen. Better Write ist kostenlos und wird durch Werbung neben dem Editor finanziert.',
      close: 'Schließen',
      accept: 'Akzeptieren und fortfahren',
      save: 'Auswahl speichern',
      mustAccept: 'Akzeptiere die Nutzungsbedingungen, um fortzufahren.',
      terms: {
        title: 'Nutzungsbedingungen und Datenschutz',
        description:
          'Deine Projekte werden nur in diesem Browser gespeichert (oder in dem Cloud-Speicher, den du verbindest). Die Bedingungen erklären, wie der Dienst funktioniert und wie wir mit deinen Daten umgehen.',
        termsLink: 'Nutzungsbedingungen lesen',
        privacyLink: 'Datenschutzerklärung lesen',
        accept:
          'Ich habe die Nutzungsbedingungen und die Datenschutzerklärung gelesen und akzeptiere sie.',
      },
      ads: {
        title: 'Werbung',
        description:
          'Die Werbung wird von Google AdSense bereitgestellt und erscheint nur in den freien Bereichen neben dem Editor, niemals über deinem Text. Wähle, wie sie angezeigt werden darf:',
        'non-personalized': {
          title: 'Nicht personalisierte Werbung (empfohlen)',
          description:
            'Basiert nur auf dem Kontext der Seite, ohne deinen Verlauf zur Personalisierung zu verwenden. Google kann weiterhin Cookies einsetzen, um die Häufigkeit zu begrenzen und Betrug zu verhindern.',
        },
        personalized: {
          title: 'Personalisierte Werbung',
          description:
            'Google kann Cookies und Werbe-IDs verwenden, um dir relevantere Werbung anzuzeigen.',
        },
        change:
          'Du kannst diese Auswahl jederzeit unter Einstellungen → Konfiguration ändern.',
      },
      preferences: {
        title: 'Datenschutz und Werbung',
        description:
          'Sieh dir die akzeptierten Bedingungen an und wähle zwischen personalisierter und nicht personalisierter Werbung.',
        button: 'Überprüfen',
      },
    },
    ads: {
      label: 'Werbung',
    },
    tools: {
      search: {
        find: 'Suchen…',
        replace: 'Ersetzen durch…',
        position: '{position} von {total}',
        none: 'Keine Ergebnisse',
        previous: 'Vorheriges (Umschalt+Eingabe / ↑)',
        next: 'Nächstes (Eingabe / ↓)',
        caseSensitive: 'Groß-/Kleinschreibung beachten',
        wholeWord: 'Nur ganze Wörter',
        replaceOne: 'Ersetzen',
        replaceOneHint: 'Ersetzt den ausgewählten Treffer (Eingabe im Feld)',
        replaceAll: 'Alle ersetzen',
        replaceAllHint: 'Ersetzt in allen Kapiteln (Strg+Eingabe)',
        undo: 'Rückgängig',
        close: 'Schließen (Esc)',
        replaced: '{count} Ersetzung(en) in {chapters} Kapitel(n)',
        undone: 'Ersetzung rückgängig gemacht',
      },
      speechRecognition: {
        defaultMic: 'Standardmikrofon',
        unknownMic: 'Unbekanntes Mikrofon',
        status: {
          idle: 'Klicke zum Diktieren auf das Mikrofon',
          starting: 'Wird gestartet…',
          listening: 'Ich höre zu… sprich jetzt',
          heard: 'Verstanden:',
          stopped: 'Diktat beendet',
        },
        errors: {
          permission: 'Der Mikrofonzugriff wurde im Browser verweigert.',
          microphone: 'Das ausgewählte Mikrofon konnte nicht verwendet werden.',
          network:
            'Die Spracherkennung des Browsers hat nicht geantwortet (Verbindung). Versuche es erneut.',
          noSpeech:
            'Keine Sprache erkannt. Prüfe, ob das ausgewählte Mikrofon Ton aufnimmt.',
          language:
            'Diese Sprache wird von der Spracherkennung nicht unterstützt.',
          deviceUnsupported:
            'In diesem Browser lässt sich das Mikrofon nicht auswählen: Das Standardmikrofon des Systems wird verwendet.',
          noTarget:
            'Klicke zum Diktieren auf einen Absatz oder auf eine Datei im Arbeitsbereich.',
        },
      },
    },
    window: {
      confirmConfiguration:
        'Möchtest du die Einstellungen beim Verlassen speichern?',
      saveLocal: 'Möchtest du diese Datei wirklich speichern?',
      deleteSavedProject:
        'Das gespeicherte Projekt „{name}“ löschen? Diese Aktion kann nicht rückgängig gemacht werden.',
      deleteChapterPage: 'Möchtest du das aktuelle Kapitel wirklich löschen?',
    },
    text: {
      placeholder: {
        base: `Gedrückt halten oder mit der rechten Maustaste klicken, um das Optionsmenü anzuzeigen.`,
        paragraph: 'Absatz',
        headingone: 'H1',
        headingtwo: 'H2',
        headingthree: 'H3',
        shortcuts: {
          switcherEntry: 'Suchen…',
          switcherOutput: 'Ersetzen durch…',
          finderEntry: 'Suchen…',
        },
      },
    },
    pdf: {
      gen: {
        chapters: 'Kapitel',
        color: 'Farbschema',
        dpi: 'DPI',
      },
      note: {
        title: 'Anmerkungen',
        description: 'Text',
        bw: 'Dokument erstellt mit',
      },
      externals: {
        generate: {
          title: 'Erzeugen',
          button: 'Erstellen',
        },
        preview: {
          title: 'Vorschau',
          button: 'Erstellen',
          warning:
            '* Der Vorschaumodus unterstützt nicht alle Funktionen von Better Write. Falls nichts angezeigt wird, erzeuge stattdessen das PDF.',
        },
      },
      inserts: {
        nowOnline:
          'Die Google Fonts konnten nicht geladen werden. Das PDF verwendet die Standardschrift (Roboto).',
        fontsFallback:
          'Einige Schriftarten konnten nicht heruntergeladen werden. Das PDF wurde mit der Standardschrift (Roboto) erstellt.',
      },
      theme: {
        title: 'Design verwenden',
        tooltip:
          'Verwendet das aktuelle Design des Projekts und ignoriert die anderen Farboptionen des PDFs.',
      },
      project: {
        title: 'Dokument',
        encryption: {
          title: 'Verschlüsselung',
          user: 'Benutzerpasswort',
          owner: 'Besitzerpasswort',
        },
        permissions: {
          title: 'Berechtigungen',
          printing: 'Drucken',
          modifying: 'Ändern',
          copying: 'Kopieren',
          annotating: 'Kommentieren',
          fillingForms: 'Unterschreiben / Ausfüllen',
          contentAccessibility: 'Barrierefreiheit des Inhalts',
          documentAssembly: 'Zusammenstellung',
        },
        tooltip: {
          title:
            'Die folgenden Optionen steuern den Zugriff der Benutzer auf das PDF. Ändere die Standardeinstellungen nur, wenn es nötig ist.',
          permissions: {
            printing: 'Drucken',
            modifying: 'Ändern',
            copying: 'Kopieren',
            annotating: 'Kommentieren',
            fillingForms: 'Unterschreiben / Ausfüllen',
            contentAccessibility: 'Barrierefreiheit des Inhalts',
            documentAssembly: 'Zusammenstellung',
          },
        },
      },
      cover: {
        tooltip:
          'Derzeit gibt es bei Umschlägen mit Bild Probleme mit dem oberen Rand, der im Abschnitt „Seite“ festgelegt wird. Wir empfehlen, den oberen Rand auf 0 zu setzen, wenn du einen Umschlag mit Bild verwenden möchtest.',
        type: 'Aktivieren',
        image: 'Bild verwenden',
      },
      base: {
        backgroundColor: {
          title: 'Hintergrundfarbe',
          tooltip:
            'Die Hintergrundfarbe wird nur angewendet, wenn die Option „Design verwenden“ deaktiviert ist.',
        },
        tooltip:
          'Die Seitenfunktionen können sich bis zur Version v1.x von BetterWrite stark ändern.',
        title: 'Seite',
        pageSize: 'Größe',
        pageOrientation: 'Ausrichtung',
        pageMargins: {
          title: 'Ränder',
          left: 'Links',
          top: 'Oben',
          right: 'Rechts',
          bottom: 'Unten',
        },
        footer: {
          title: 'Fußzeile',
          exists: 'Aktivieren',
          start: 'Beginn',
          alignment: 'Ausrichtung',
          size: 'Größe',
          type: 'Stil',
          fontFamily: 'Schriftart',
        },
        header: {
          title: 'Kopfzeile',
          content: 'Inhalt',
          exists: 'Aktivieren',
          start: 'Beginn',
          alignment: 'Ausrichtung',
          size: 'Größe',
          type: 'Stil',
          fontFamily: 'Schriftart',
        },
        summary: {
          title: 'Inhaltsverzeichnis',
          type: 'Stil',
          fontSize: 'Größe',
          fontFamily: 'Schriftart',
        },
      },
      lineBreak: {
        spacing: 'Abstand',
        active: 'Bild verwenden',
        size: 'Größe',
      },
      custom: {
        image: {
          height: 'Höhe',
          width: 'Breite',
          alignment: 'Ausrichtung',
        },
        title: {
          cover: 'Umschlag',
          paragraph: 'Absatz',
          headingOne: 'Überschrift 1',
          headingTwo: 'Überschrift 2',
          headingThree: 'Überschrift 3',
        },
        generics: {
          font: 'Schriftart',
          fontSize: 'Schriftgröße',
          lineHeight: 'Zeilenhöhe',
          indent: 'Einzug',
          bold: 'Fett',
          italics: 'Kursiv',
          alignment: 'Ausrichtung',
          characterSpacing: 'Zeichenabstand',
          color: 'Textfarbe',
          background: 'Hintergrundfarbe',
          markerColor: 'Markierungsfarbe',
          decoration: 'Dekoration',
          decorationStyle: 'Dekorationsstil',
          decorationColor: 'Dekorationsfarbe',
          breakPage: 'Seitenumbruch',
          lineBreak: 'Zeilenumbruch',
        },
        save: 'Speichern',
      },
      configuration: {
        header: {
          content: 'Inhalt hier',
        },
        footer: {
          style: {
            simple: 'Einfach',
            counter: 'Zähler',
          },
        },
        summary: {
          style: {
            default: 'Standard',
          },
        },
        alignment: {
          default: 'Standard',
          justify: 'Blocksatz',
          left: 'Links',
          center: 'Zentriert',
          right: 'Rechts',
        },
        orientation: {
          portrait: 'Hochformat',
          landscape: 'Querformat',
        },
      },
    },
    aside: {
      resume: 'Übersicht',
      drive: {
        save: 'In Google Drive speichern',
        load: 'Aus Google Drive laden',
      },
      graph: {
        title: 'Anzeigeliste',
        chapters: 'Kapitel',
        actuallyPage: 'Aktuelle Seite',
        projectPages: 'Projekt',
        timeline: 'Zeitleiste',
        schemas: 'Arbeitsbereich',
      },
      configuration: {
        title: 'Konfiguration',
        dark: 'Dunkler Modus',
        lang: 'Sprache',
        draggable: 'Verschiebbar',
        bars: 'Seitenleisten',
        transition: 'Übergänge',
        autosave: 'Lokales automatisches Speichern',
        blocked: 'Einführungstutorial',
        bottomBar: 'Untere Leiste',
        topBar: 'Obere Leiste',
        advanced: 'Erweitert',
        language: 'Sprache',
        discordPresence: {
          title: 'Discord Presence mit PreMiD',
          description:
            'Zeigt in deinem Discord-Profil das Kapitel (oder Dokument) an, an dem du gerade schreibst. Benötigt die Browsererweiterung PreMiD.',
        },
        watermark: {
          title: 'Wasserzeichen',
          description:
            'Fügt auf der letzten Seite der PDF- und DOCX-Exporte das Logo von Better Write und den Text betterwrite.io hinzu.',
        },
        entity: {
          title: 'Editor',
          insertEntityInParagraphBreakLine:
            'Bei Zeilenumbrüchen einen Absatz einfügen',
          spellcheck: 'Rechtschreibprüfung',
        },
      },
      entity: {
        delete: 'Löschen',
        up: 'Nach oben',
        down: 'Nach unten',
        switch: 'Wechseln',
        add: 'Hinzufügen',
        image: 'Bild',
        comments: 'Kommentare',
        paragraph: 'Absatz',
        customize: 'Text',
        optionsOn: 'Aktivieren',
      },
      project: {
        title: 'Projekt',
        addons: {
          textSwitcher: {
            title: 'Text ersetzen',
          },
          textFinder: {
            title: 'Text suchen',
          },
        },
        save: {
          title: 'Einfaches Speichern',
        },
        load: {
          title: 'Einfaches Laden',
        },
        blocked: 'Erstelle oder lade ein Projekt.',
        page: {
          new: {
            title: 'Neues Kapitel',
          },
          delete: {
            title: 'Kapitel löschen',
          },
        },
        new: {
          title: 'Neues Projekt',
          name: 'Name',
          creator: 'Ersteller',
          subject: 'Über',
          version: 'Version',
          confirm: 'Erstellen',
          type: 'Stil',
          create: 'Erstelle',
          types: {
            blank: {
              title: 'Leer',
              description:
                'Erstelle ein Projekt ohne zusätzliche Funktionen. Empfohlen für Notizen und einfache Projekte.',
            },
            creative: {
              title: 'Kreativ',
              description:
                'Erstelle ein Projekt mit der gesamten Struktur, die zum Schreiben von Büchern nötig ist.',
            },
            schemas: {
              title: 'Notizen',
              description:
                'Erstelle ein Projekt nur mit Notizfunktionen. Empfohlen für alltägliche Aufgaben.',
            },
          },
          content: {
            name: 'Neues Projekt',
            nameNew: 'Ohne Titel',
            creator: 'Lorem Ipsum',
            subject:
              'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur condimentum molestie metus. Etiam in metus arcu. Ut at augue neque. Donec ac felis vel arcu gravida volutpat.',
            version: '0.1.0',
          },
        },
      },
      pdf: {
        title: 'Erzeugen',
        preview: 'Vorschau',
        configuration: 'Konfigurieren',
      },
      commands: {
        title: 'Befehle',
        prefix: 'Präfix',
        contents: [
          {
            title: 'Absatz',
            tag: 'P',
            content:
              'Fügt einen einfachen Absatz ein. Standardmäßig beginnen alle Blöcke als Absatz.',
          },
          {
            title: 'Überschrift 2',
            tag: 'H2',
            content: 'Überschrift der zweiten Ebene.',
          },
          {
            title: 'Überschrift 3',
            tag: 'H3',
            content: 'Überschrift der dritten Ebene.',
          },
          {
            title: 'Seitenumbruch',
            tag: 'BP',
            content:
              'Seitenumbruch. Die Generatoren beginnen an dieser Stelle automatisch eine neue Seite.',
          },
          {
            title: 'Zeilenumbruch',
            tag: 'LB',
            content:
              'Zeilenumbruch. Die Generatoren beginnen an dieser Stelle automatisch eine neue Zeile.',
          },
          {
            title: 'Bild',
            tag: 'IM',
            content: 'Bild. Füge dem Editor ein Bild von deinem Gerät hinzu.',
          },
          {
            title: 'Dialog',
            tag: 'D',
            content:
              'Dialog. Der Editor fügt das festgelegte Dialogzeichen ein. Die verfügbaren Optionen findest du in den Einstellungen.',
          },
          {
            title: 'Kontrollkästchen',
            tag: 'CH',
            content:
              'Kontrollkästchen. Die Generatoren stellen den Zustand des Kontrollkästchens automatisch dar.',
          },
          {
            title: 'Liste',
            tag: 'LI',
            content:
              'Liste. Die Generatoren zählen aufeinanderfolgende Listen automatisch.',
          },
          {
            title: 'Zeichnung',
            tag: 'T',
            content:
              'Entwickle Ideen aus deinen Zeichnungen. Die Generatoren wandeln die Zeichnung in ein Bild um.',
          },
        ],
      },
    },
    pwa: {
      prompt: {
        offlineReady: 'Die App ist bereit für die Offline-Nutzung!',
        newContent: `Neue Inhalte verfügbar. Klicke auf „Aktualisieren“, um die neue Version zu laden.`,
        reload: 'Aktualisieren',
        close: 'Schließen',
      },
    },
    drafts: {
      active: 'Aktiv',
      others: 'Andere',
      chapters: 'Kapitel',
      add: 'Aktuelles Kapitel als Entwurf speichern',
      empty: 'Für dieses Kapitel gibt es noch keine Entwürfe.',
      unchanged:
        'Das Kapitel hat sich seit dem letzten Entwurf nicht geändert.',
      confirmDelete:
        'Den Entwurf „{name}“ löschen? Diese Aktion kann nicht rückgängig gemacht werden.',
      confirmReset:
        'Den Entwurf „{name}“ neu beginnen? Sein gesamter Inhalt wird gelöscht, nur der Titel bleibt erhalten.',
      preview: 'Vorschau des Entwurfs',
      backToChapter: 'Zurück zum aktuellen Kapitel',
      apply: 'Diesen Entwurf auf das Kapitel anwenden',
      reset: 'Entwurf neu beginnen',
      rename: 'Umbenennen',
      delete: 'Entwurf löschen',
      statistics: {
        characters: 'Zeichen',
        sentences: 'Sätze',
        letters: 'Buchstaben',
        paragraph: 'Absätze',
        heading: 'Überschriften',
        fixed: 'Feste Elemente',
        longest: 'Längster Inhalt',
      },
    },
    addons: {
      substitutions: {
        description:
          'Ersetzt ganze Wörter und Sätze, ohne dass du sie einzeln ändern musst. Es wird nicht empfohlen, die Standardeinträge zu bearbeiten oder zu entfernen. Der Generator ersetzt zuerst die Wörter und wendet danach Fett/Kursiv an.',
        from: 'Ersetzen',
        to: 'Durch',
        italic: 'Kursiv',
        bold: 'Fett',
      },
      corrector: {
        convert: 'Umwandeln',
        undo: 'Rückgängig',
        undoDescription:
          'Stellt den Text vor der letzten Korrektur wieder her. Danach bearbeitete Elemente bleiben erhalten.',
        removeStartWhitespace: {
          title: 'Leerzeichen am Anfang entfernen',
          description:
            'Alle Leerzeichen am Anfang des Absatzes werden entfernt.',
        },
        removeEndWhitespace: {
          title: 'Leerzeichen am Ende entfernen',
          description: 'Alle Leerzeichen am Ende des Absatzes werden entfernt.',
        },
        insertParagraphEndStop: {
          title: 'Schlusspunkt einfügen',
          description:
            'Allen Absätzen wird bei Bedarf ein Schlusspunkt hinzugefügt.',
        },
        removeExtraWhitespace: {
          title: 'Mehrfache Leerzeichen entfernen',
          description: 'Alle unnötigen Leerzeichen werden entfernt.',
        },
        insertDialogEndStop: {
          title: 'Schlusspunkt im Dialog einfügen',
          description:
            'Allen Absätzen wird am Ende des zweiten Dialogvorkommens ein Schlusspunkt hinzugefügt.',
        },
        resetEntityRaw: {
          title: 'Formatierung entfernen',
          description:
            'Entfernt Fett, Kursiv, Unterstreichung und andere Stile aus allen Absätzen, der Text bleibt erhalten.',
        },
      },
      statistics: {
        global: 'Global',
        characters: 'Zeichen',
        impact: 'Geschätzte Lesezeit',
        letters: 'Buchstaben',
        sentences: 'Sätze',
        words: 'Wörter',
        repeated: 'Wiederholte Wörter',
        min: 'Mindestanzahl an Zeichen',
        paragraph: 'Absätze',
        heading: 'Überschriften',
        fixed: 'Feste Elemente',
        longest: 'Längster Inhalt',
      },
    },
    schemas: {
      icon: {
        import: 'Importiere ein Bild',
        or: 'oder...',
      },
      types: {
        default: {
          target: 'Standard',
          description: 'Schreibe deine Notizen so, wie du möchtest.',
        },
        characters: {
          target: 'Figuren',
          description:
            'Erstelle für jede Figur deiner Geschichte eine Datei und sieh in jedem Kapitel die Absätze hervorgehoben, in denen sie vorkommt.',
        },
      },
      create: {
        title: 'Arbeitsbereich',
        description:
          'Zusätzliche Funktionen, die nicht in die erzeugten Dokumente einfließen, deinen Arbeitsablauf aber unterstützen und dich beim gesamten Schreiben begleiten!',
        name: 'Name des Elements',
        nameItem: 'Notizen',
        prefix: 'Präfix',
        prefixDescription:
          'Wähle ein Präfix, mit dem du jederzeit auf Dateien verweisen kannst.',
        type: 'Schemastil',
        typeDescription:
          'Wähle den Stil, der am besten zu deinem Vorhaben passt.',
        button: 'Erstellen',
        templates: {
          title: 'Einen Moment...',
          description:
            'Optional kannst du eine zusätzliche Vorlage wählen, damit dein Projekt gut startet!',
          button: 'Auswählen',
          simple: {
            title: 'Einfach',
            description:
              'Beginne mit allgemeinen Notizen und gestalte deinen Arbeitsbereich so, wie du möchtest!',
          },
          enthusiast: {
            title: 'Literat',
            description:
              'Beginne dein Projekt mit mehreren vorbereiteten Dateien, um deine Kreativität voll auszuschöpfen!',
          },
        },
      },
      defines: {
        annotations: 'Notizen',
        lore: 'Geschichte',
        characters: 'Figuren',
        timeline: 'Zeitleiste',
      },
      items: {
        file: 'Neue Datei',
        folder: 'Neuer Ordner',
      },
      drawing: {
        insert: 'Zeichnung einfügen',
        edit: 'Zeichnung bearbeiten',
        done: 'Fertig',
        pen: 'Stift',
        line: 'Linie',
        rectangle: 'Rechteck',
        ellipse: 'Ellipse',
        eraser: 'Radiergummi',
        undo: 'Rückgängig',
        redo: 'Wiederholen',
        clear: 'Leeren',
        size: 'Strichstärke',
        height: 'Höhe',
        empty: 'Zum Zeichnen doppelklicken',
        heights: { small: 'K', medium: 'M', large: 'G' },
      },
      theme: {
        placeholder: 'Tippe / ein, um die Befehle zu öffnen...',
        tags: {
          h1: 'Überschrift 1',
          h2: 'Überschrift 2',
          h3: 'Überschrift 3',
          bulletList: 'Aufzählung',
          orderedList: 'Nummerierte Liste',
          taskList: 'Aufgabenliste',
          image: 'Bild',
          quote: 'Zitat',
          table: 'Tabelle',
          code: 'Code',
          divider: 'Trennlinie',
        },
      },
    },
    characters: {
      title: 'Figuren',
      description:
        'Behalte beim Schreiben die Kontrolle über bestimmte Wörter.',
      item: {
        addCharacter: 'Figur hinzufügen',
        name: 'Name',
        nameCase: 'Namenstyp',
        nameCaseStrict: 'Streng',
        nameCaseDefault: 'Standard',
        nameCaseAll: 'Frei',
        nameCaseDescription: {
          strict:
            'Nur der genaue Name, mit gleicher Groß- und Kleinschreibung.',
          default:
            'Der ganze Name, unabhängig von der Groß- und Kleinschreibung.',
          all: 'Der Name an jeder Stelle, auch innerhalb anderer Wörter.',
        },
        color: 'Farbe',
        colorAlpha: 'Deckkraft',
        important: 'Überschreiben',
        disabled: 'Deaktivieren',
      },
      data: {
        occurrences: 'Vorkommen',
        averageOccurrences: 'Durchschnittliche Vorkommen',
      },
    },
    tutorial: {
      buttons: {
        prev: 'Zurück',
        next: 'Weiter',
      },
      pages: {
        1: {
          title: 'Kreativität.',
          description1:
            'Willkommen bei der Textverarbeitung für alle, die gerne schreiben.',
          description2:
            'Entdecke jetzt in einer exklusiven Tour die vielfältigen Werkzeuge von betterwrite.io!',
          alert: 'Tutorial nicht mehr anzeigen.',
        },
        2: {
          title: 'Entitätsmodell',
          description1:
            'Im Haupteditor kannst du mit jedem Element einzeln interagieren: Ein eingefügtes Element wirkt sich nicht auf die anderen Elemente desselben Editors aus.',
          description2:
            'Der große Vorteil dieses Ansatzes sind einzigartige und vollständig anpassbare Funktionen.',
          description3:
            'Um mit einem Element (einer Entität) zu interagieren, halte es gedrückt, klicke es mit der rechten Maustaste an oder verwende das Tastenkürzel STRG + (1-9).',
        },
        3: {
          title: 'Seitengraph',
          description1:
            'Verfolge jederzeit in Echtzeit, was in deinem Projekt passiert.',
          high2: 'Kapitel: ',
          high3: 'Notizen: ',
          description2:
            'Unterteile deine Manuskripte in Kapitel, ohne dir über spätere Änderungen Sorgen zu machen.',
          description3:
            'Bewahre deine Notizen an einem Ort auf, ohne den Export des Projekts zu beeinflussen.',
        },
        4: {
          title: 'Obere Leiste',
          description1:
            'Erreiche jedes gewünschte Werkzeug ganz einfach und ohne unnötige Schritte.',
          high2: 'Datei: ',
          high3: 'Exportieren: ',
          high4: 'Werkzeuge: ',
          high5: 'Leere: ',
          high6: 'Hilfe: ',
          description2:
            'Die wichtigsten Möglichkeiten, mit dem Projekt zu arbeiten: erstellen, speichern, ändern, laden und einsehen.',
          description3:
            'Dateigeneratoren und ihre Einstellungen. Jedes Format hat seine eigene Konfiguration.',
          description4: 'Zusätzliche Funktionen, die dein Erlebnis bereichern.',
          description5:
            'Speichere deine Projekte an einem leicht zugänglichen Ort.',
          description6: 'Dokumentation zum Nachschlagen.',
        },
        5: {
          title: 'Werkzeuge',
          description1: 'Entdecke neue Wege, mit deinem Projekt umzugehen.',
          high2: 'Entwürfe: ',
          high3: 'Korrektur: ',
          high4: 'Einfügekürzel: ',
          high5: 'Figuren: ',
          high6: '',
          description2:
            'Schreibe ganz unbesorgt mehrere Versionen deines Textes',
          description3: 'Behandle bestimmte Fälle in allen Elementen.',
          description4:
            'Erstelle Kürzel, um wiederkehrende Wörter oder Sätze einzufügen.',
          description5:
            'Finde ganz einfach heraus, wie oft eine Figur im Text vorkommt oder welchen Einfluss sie auf den Kontext hat.',
          description6: '',
        },
        final: {
          title: 'Entdecke.',
          description1:
            'Leg jetzt los und richte alles so ein, wie es dir gefällt.',
        },
      },
    },
    presence: {
      beta: 'Dieses Werkzeug befindet sich noch in der Entwicklung, daher kann es zu unerwarteten Ergebnissen kommen. Speichere das Projekt, bevor du einen Raum erstellst oder betrittst.',
      off: 'Dieser Raum ist nicht verfügbar!',
      key: {
        code: 'Code:',
        link: 'Zugangslink:',
        qrcode: 'QR-Code:',
      },
      alert: {
        logoutAccount:
          'Möchtest du dich wirklich von deinem Konto abmelden? Die lokalen Daten gehen verloren!',
        deleteAccount:
          'Möchtest du dein Konto und alle Daten, lokal und in der Cloud, wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden!',
      },
      type: {
        owner: 'Besitzer',
        visit: 'Besucher',
        collaborator: 'Mitwirkender',
        description: {
          visit:
            'Besucher: Alle, die den Raum betreten, können das Projekt nur ansehen.',
          collaborator:
            'Mitwirkender: Alle, die den Raum betreten, können die Projektdaten in Echtzeit ändern und eine Kopie des Projekts behalten.',
        },
      },
      bar: {
        liveshare: 'Wird geteilt...',
      },
      create: {
        title: 'Teilen',
        description:
          'Teile dein Projekt in Echtzeit mit anderen und gestaltet gemeinsam ein Erlebnis!',
        button: 'Raum erstellen',
        key: 'Erzeugter Code:',
        or: 'Oder',
        new: 'Erstelle einen Raum:',
        enterInput: 'Betritt einen Raum:',
        enterPlaceholder: 'vCAQe6FD3D...',
      },
      info: {
        enter: 'Beitreten',
        create: 'Erstellen',
        title: 'Geteilter Raum',
        leave: 'Raum verlassen',
      },
    },
  },
  generator: {
    flow: {
      title: 'Ablauf',
      tooltip: 'Steuere, wie dein Dokument aufgebaut wird.',
      item: {
        annotation: 'Notizen',
        content: 'Inhalt',
        'break-page': 'Seitenumbruch',
        bw: `Wasserzeichen`,
        tooltip: {
          annotation: 'Zusätzlicher Text',
          content:
            'Der Originalinhalt deines Buches bzw. deiner Notiz. Kann nicht entfernt werden.',
          'break-page': 'Seitenumbruch',
          bw: `Kann nicht entfernt werden.`,
        },
      },
    },
    block: {
      paragraph: 'Absatz',
      headingOne: 'Überschrift 1',
      headingTwo: 'Überschrift 2',
      headingThree: 'Überschrift 3',
      fontSize: 'Textgröße',
      fontColor: 'Textfarbe',
      bold: 'Fett',
      italics: 'Kursiv',
      alignment: {
        title: 'Ausrichtung',
        both: 'Blocksatz',
        left: 'Links',
        center: 'Zentriert',
        right: 'Rechts',
      },
      indent: 'Einzug',
      margin: {
        title: 'Rand',
        top: 'Oben',
        bottom: 'Unten',
      },
    },
    generics: {
      settings: 'Einstellungen',
    },
  },
  toast: {
    generics: {
      load: 'Einen Moment bitte...',
      error: 'Ein unerwarteter Fehler ist aufgetreten :(',
      brokenImages:
        'Einige Bilder konnten nicht gelesen werden und fehlen im Dokument.',
      supported: 'Dein Browser unterstützt diese Funktion nicht :(',
      cancel: 'Die Aktion wurde abgebrochen!',
      copy: 'Erfolgreich kopiert!',
      limit: 'Das Limit wurde erreicht!',
      configurationFail: 'Die importierte Konfiguration ist ungültig!',
      invalidName: 'Der Name ist leer oder existiert bereits!',
      successAdded: 'Erfolgreich hinzugefügt!',
      successUpdated: 'Erfolgreich aktualisiert!',
      successCreated: 'Erfolgreich erstellt!',
      successSet: 'Erfolgreich festgelegt!',
      successChanged: 'Erfolgreich geändert!',
      successRestarted: 'Erfolgreich zurückgesetzt!',
      successRemoved: 'Erfolgreich entfernt!',
      loginError: 'Beim Anmelden ist ein Fehler aufgetreten!',
      registerError:
        'Beim Erstellen eines neuen Kontos ist ein Fehler aufgetreten!',
      onlyOnline:
        'Du bist offline und kannst diese Funktion daher nicht nutzen!',
      fileDelete: 'Möchtest du die Datei wirklich löschen?',
    },
    storage: {
      limitError:
        'ACHTUNG! Die App unterstützt bis zu 10 MB pro lokal gespeichertem Projekt. Wir empfehlen, dieses Projekt extern (.bw) oder in der Cloud zu speichern!',
    },
    epub: {
      disabled: 'Der .EPUB-Generator ist vorübergehend deaktiviert :(',
    },
    pdf: {
      error: 'Das PDF konnte nicht erzeugt werden.',
      configuration: {
        save: 'Konfiguration erfolgreich gespeichert!',
      },
      create: 'PDF erfolgreich heruntergeladen!',
      preview: 'PDF-Vorschau erfolgreich erstellt!',
      generate: {
        empty: 'Wähle mindestens ein Kapitel aus!',
      },
      previewProblems:
        'Bestimmte Funktionen werden in der Vorschau nicht angezeigt, um Leistungsprobleme zu vermeiden.',
    },
    project: {
      createAlert:
        'Möchtest du wirklich ein neues Projekt erstellen? Alle nicht in der Cloud gespeicherten Daten gehen verloren.',
      deleteAlert:
        'Möchtest du das Projekt wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden!',
      deleteProject:
        'Möchtest du wirklich ein neues Projekt laden? Alle lokalen Daten gehen verloren.',
      import: 'Möchtest du das Projekt {name} laden?',
      create: 'Projekt erfolgreich erstellt!',
      load: 'Projekt erfolgreich geladen!',
      save: 'Projekt erfolgreich gespeichert!',
      error: 'Das Projekt konnte nicht geladen oder gespeichert werden :(',
      export: 'Projekt erfolgreich als (.bw) exportiert!',
      unsupportedExtension:
        'Dieses Dateiformat wird von Better Write nicht unterstützt!',
      delete: 'Projekt erfolgreich gelöscht!',
      bw: {
        passwordSet: 'Lege ein Passwort fest, um die Datei zu verschlüsseln:',
        passwordConfirm: 'Bestätige das Passwort:',
        passwordMismatch:
          'Die Passwörter stimmen nicht überein. Export abgebrochen.',
        passwordGet: 'Diese Datei ist verschlüsselt. Gib das Passwort ein:',
        passwordWrong:
          'Falsches Passwort. Die Datei konnte nicht geöffnet werden.',
        invalid: 'Diese .bw-Datei ist beschädigt oder kein Projekt.',
      },
      docx: {
        generate: 'DOCX erfolgreich heruntergeladen!',
        invalid:
          'Dieses Dokument konnte nicht gelesen werden. Falls es eine alte .doc-Datei ist, speichere sie in Word als .docx und versuche es erneut.',
      },
      txt: {
        generate: 'TXT erfolgreich heruntergeladen!',
      },
      epub: {
        generate: 'EPUB erfolgreich heruntergeladen!',
      },
      html: {
        generate: 'HTML erfolgreich heruntergeladen!',
      },
      md: {
        generate: 'Markdown erfolgreich heruntergeladen!',
      },
      schemas: {
        fileDelete: 'Möchtest du die Datei wirklich löschen?',
        folderDelete: 'Möchtest du den Ordner wirklich löschen?',
        schemaDelete: 'Möchtest du diesen Abschnitt wirklich löschen?',
      },
    },
    entity: {
      paragraph: {
        generator: {
          empty: 'Gib einen Namen ein, um den Stil zu speichern!',
          exists: 'Der Name des Stils existiert bereits!',
        },
      },
      image: {
        errorLoad: 'betterwrite.io durfte dieses Bild nicht laden.',
      },
    },
    speech: {
      microphone: 'Das System hat kein Mikrofon erkannt!',
    },
    store: {
      contextWarning:
        'Die Kennung des Kapitels wurde nicht gefunden! Prüfe, ob die geladene Datei gültig ist!',
    },
    corrector: {
      apply:
        'Korrektur auf {count} Element angewendet! | Korrektur auf {count} Elemente angewendet!',
      empty: 'Wähle mindestens eine Korrektur aus.',
      none: 'Nichts zu korrigieren: Der Text entspricht bereits den ausgewählten Korrekturen.',
      undone:
        'Korrektur in {count} Element rückgängig gemacht! | Korrektur in {count} Elementen rückgängig gemacht!',
      undoNone:
        'Nichts rückgängig zu machen: Die korrigierten Elemente wurden nach der Korrektur bearbeitet.',
    },
    material: {
      number: {
        positive: 'Zahlen größer als {number} sind nicht erlaubt!',
        negative: 'Zahlen kleiner als {number} sind nicht erlaubt!',
      },
    },
    image: {
      warningLimitFileSize:
        'Bilder mit mehr als {limit} MB werden nicht empfohlen!',
      limitFileSize:
        'Die maximale Dateigröße ({limit} MB) wurde überschritten!',
    },
  },
  landing: {
    loading: 'Einen Moment bitte...',
    auth: {
      email: 'Gib eine gültige E-Mail-Adresse ein!',
      emailPlaceholder: 'E-Mail...',
      password: 'Das Passwort muss mindestens 6 Zeichen lang sein!',
      passwordPlaceholder: 'Passwort...',
      termsError: 'Akzeptiere die Nutzungsbedingungen!',
      verification: 'Der Zugangscode wurde an deine E-Mail-Adresse gesendet!',
      integration: 'oder melde dich an mit...',
      enter: 'Anmelden',
      register: 'Registrieren',
      createAccount: 'Konto erstellen',
      privacy: {
        and: ' und die ',
        text: 'Datenschutzerklärung',
      },
      terms: {
        text: 'Ich akzeptiere die ',
        link: 'Nutzungsbedingungen',
      },
    },
    first: {
      title: 'Der Editor für kreative Schreibende.',
      typical: {
        1: 'Erschaffe, wie du willst und wofür du willst.',
        2: 'Alle Werkzeuge an eimen',
        3: 'Alle Werkzeuge an einem Ort.',
        4: 'Nutze deine Kreativität auf die beste Weise.',
      },
      editor: {
        website: 'Starten',
        about: 'Mehr erfahren!',
      },
      support: 'Begleite das Projekt aus der Nähe!',
      paragraphs: [
        `      — Zwischen Nachttau und Verzweiflung habe ich überlebt.`,
        `      Am Ende der Straße ist ein bescheidenes
  Haus zu sehen, das jeder Art von Fortbewegung
  den Weg versperrt.`,
        `      — Nein! Nein! NEIN!`,
        `      — Verzeihen Sie meine Arroganz, ich werde mich
  unter anderen Umständen gebührend revanchieren.`,
        `      Was uns bleibt, wird die verheißungsvolle Zukunft zerbrechen.`,
        `      Die Verwicklung lässt sich nicht lösen. Die
  Nachsicht der Streitenden wurde vom puren
  Hass der Eigensinnigen aufgelöst.`,
        `Ich begann zu plappern,
  Erstickte den Mittellosen,
  Ich lernte zu scheitern,
  Begriff das Unvorhergesehene,
  Ich hielt durch, um zu retten,
  Und verging unter dem Vorzeichen.`,
        `      Besser schreiben oder lieber schreiben?`,
        `      Kreativität ist die Rettung vor der Verbannung in den Alltag.`,
        `      — Musik in meinen Ohren! Der Einklang des Sieges!`,
        `      — Der Durchgang ist gleich da vorn! Los!`,
        `      Kino erschien flüchtig im Türspalt, mehr als genug,
  damit Linea den Verlust annahm.`,
        `In der letzten Anstrengung
  Erkannte ich den Hochmut,
  Beharrte auf der schmerzhaften Liebe
  Und nahm die Taubheit an.`,
        `      Angespannte Stimmung. Gegen alles anrennend, zweifelte die Tugend
  nicht daran, wer wirklich auf der richtigen Seite steht.`,
        `      — Anscheinend ist es leer. Wo ist... alles?`,
        `      Der Schlüssel wurde hineingesteckt.
        Nichts geschieht.
        Pullio merkt, dass der Schlüssel verkehrt herum ist.
        Die Tür öffnet sich.`,
        `      — Täuschung... wer würgt hier wen?`,
        `      — Immer positiv bleiben.`,
        `      — Fragen ist der beste Weg, das Denken
  zu ordnen und sichtbar zu machen.`,
        `      Verschiedene Möglichkeiten zur Lösung des
  Problems wurden bemerkt. Er bemerkte sie nicht.`,
        `      — Das Sehen ist eine Missachtung des Kampfes. Ein Duell ist
  ein Universum für sich.`,
        `      Als der verdeckte Teil des Palastes enthüllt wurde,
  herrschte weiterhin Stille.`,
      ],
    },
  },
  about: {
    initial: {
      title: 'Erweitere deinen Horizont.',
      description:
        'betterwrite.io wurde entwickelt, um das Beste aus der Kreativität von Autorinnen, Autoren und Schreibbegeisterten herauszuholen.',
      list: {
        1: 'Anpassung: Gestalte den Editor nach deinem Geschmack, ohne dass es deine Dokumente beeinflusst.',
        2: 'Werkzeuge: Entdecke eine Vielzahl von Möglichkeiten, die deinem Projekt direkt zugutekommen.',
        3: 'Die Leere: Speichere deine Projekte in der Cloud und verwalte sie ganz einfach.',
        4: 'Portabilität: Nimm deinen Lieblingseditor überallhin mit.',
      },
    },
    entity: {
      title: 'Kontrolliere wirklich alles.',
      description:
        'Füge Überschriften, Absätze, Zeilenumbrüche, Seitenumbrüche, Listen, Kontrollkästchen, Bilder und Zeichnungen einzeln ein.',
      bw: 'Better Write',
      canvas: 'Andere',
    },
    powered: {
      title: 'Erstellt mit...',
    },
    portability: {
      title: 'Erschaffe, wie du willst und wofür du willst.',
      description:
        'Übernimm deine Projekte aus anderen Werkzeugen und verwandle sie, wie es dir gefällt.',
    },
    finish: {
      title1: 'Erkunde.',
      title2: 'Entdecke.',
      title3: 'Verwandle.',
    },
  },
  seo: {
    landing: {
      title: 'Better Write',
      description:
        'Better Write ist eine Textverarbeitung für kreative Schreibende. Erschaffe, wie du willst und wofür du willst.',
      alt: 'Logo der Anwendung betterwrite.io',
    },
    editor: {
      title: 'Better Write - Editor',
      description:
        'Better Write ist eine Textverarbeitung für kreative Schreibende. Erschaffe, wie du willst und wofür du willst.',
      alt: 'Logo der Anwendung betterwrite.io',
    },
    '404': {
      title: 'Better Write - 404 :(',
      description:
        'Better Write ist eine Textverarbeitung für kreative Schreibende. Erschaffe, wie du willst und wofür du willst.',
      alt: 'Logo der Anwendung betterwrite.io',
    },
  },
  plans: {
    title: 'Bring deine Projekte voran.',
    description: 'Erreiche das nächste Level und entdecke deine Kreativität.',
    month: 'Monat',
    new: 'Mehr anzeigen',
    beginner: {
      name: 'Einsteiger',
      price: '0 €',
      description: 'Alles, was du für den Anfang deiner Reise brauchst.',
      features: [
        {
          status: 'yes',
          description: 'Unbegrenzte Projekte',
        },
        {
          status: 'meh',
          description: '2 MB Speicherplatz',
        },
        {
          status: 'yes',
          description: 'Werkzeuge',
        },
        {
          status: 'meh',
          description: 'Generator (PDF / DOCX / TXT)',
        },
        {
          status: 'meh',
          description: 'Dropbox und Google Drive',
        },
        {
          status: 'no',
          description: 'Support',
        },
      ],
    },
    intermediate: {
      name: 'Enthusiast',
      price: '5 €',
      description: 'Perfekt, um die Freiheit zu erkunden.',
      features: [
        {
          status: 'yes',
          description: 'Unbegrenzte Projekte',
        },
        {
          status: 'meh',
          description: '50 MB Speicherplatz',
        },
        {
          status: 'yes',
          description: 'Werkzeuge',
        },
        {
          status: 'yes',
          description: 'Generator (PDF / DOCX / TXT)',
        },
        {
          status: 'yes',
          description: 'Dropbox und Google Drive',
        },
        {
          status: 'no',
          description: 'Support',
        },
      ],
    },
    advanced: {
      name: 'Literat',
      price: '12 €',
      description: 'Hebe deine Bücher auf ein neues Niveau.',
      features: [
        {
          status: 'yes',
          description: 'Unbegrenzte Projekte',
        },
        {
          status: 'meh',
          description: '200 MB Speicherplatz',
        },
        {
          status: 'yes',
          description: 'Werkzeuge',
        },
        {
          status: 'yes',
          description: 'Generator (PDF / DOCX / TXT)',
        },
        {
          status: 'yes',
          description: 'Dropbox und Google Drive',
        },
        {
          status: 'yes',
          description: 'Support',
        },
      ],
    },
  },
  questions: {
    default: {
      description:
        'Hier findest du Antworten auf häufige Fragen zu betterwrite.io:',
    },
    navigatorSupport: {
      title: 'Welche Browser werden unterstützt?',
      description:
        'betterwrite.io benötigt bestimmte Funktionen, die nicht von allen Browsern unterstützt werden. Diese Browser werden empfohlen:',
    },
    generatorSupport: {
      title:
        'Warum bieten die anderen Generatoren nicht denselben Umfang wie (.PDF)?',
      description:
        'betterwrite.io war ursprünglich nur für den Export als .pdf gedacht, im Laufe der Entwicklung kamen jedoch neue Funktionen hinzu. Andere Formate können daher bestimmte Funktionen nicht unterstützen, sei es wegen der Grenzen des Formats oder weil die nötige Anpassung fehlt. Die folgende Tabelle zeigt, welche Funktionen jedes Format unterstützt.',
      items: {
        paragraph: 'Absatz',
        customParagraph: 'Angepasster Absatz',
        italicAndBold: 'Kursiv und Fett',
        headings: 'Überschriften',
        breakLine: 'Zeilenumbruch',
        breakPage: 'Seitenumbruch',
        image: 'Bild',
        list: 'Liste',
        checkbox: 'Kontrollkästchen',
        header: 'Kopfzeile',
        summary: 'Inhaltsverzeichnis',
        footer: 'Fußzeile',
      },
    },
    generatorRecommendations: {
      title: 'Mit welcher Konfiguration soll ich meine Dokumente exportieren?',
      description:
        'Standardmäßig exportiert die App in allen verfügbaren Formaten mit den empfohlenen Einstellungen. PDF-Dokumente werden zum Beispiel in CMYK / 300 dpi exportiert, sind also bereits druckfertig. Wenn du eine der Standardoptionen ändern möchtest, empfehlen wir, dich vorher über das jeweilige Format zu informieren.',
    },
    futureFeatures: {
      title:
        'Wo finde ich künftige Funktionen und Änderungen oder kann welche vorschlagen?',
      description:
        'betterwrite.io ist ein Open-Source-Projekt. Vorschläge, Kritik und Problemmeldungen findest du, ',
      clickHere: 'wenn du hier klickst.',
    },
    releasePlanning: {
      title: 'Wann erscheint die App offiziell?',
      description:
        'betterwrite.io plant, die Version 1.0 im ersten Halbjahr 2023 offiziell zu veröffentlichen.',
    },
    importProjects: {
      title: 'Welche Projekte kann ich hier importieren?',
      description:
        'Die App unterstützt den Import von Projekten mit den Dateiendungen .bw, .doc, .docx und .txt. Ein direkter Import aus Google Docs, Microsoft Word, Overleaf oder ähnlichen Werkzeugen ist derzeit nicht geplant.',
    },
  },
  plugin: {
    logger: {
      console: {
        start:
          'Hallo! Wenn du dich hiermit auskennst, darf ich dich bestimmt um deine Hilfe bitten bei',
      },
      on: {
        entity: {
          inputFirst: '<{arguments}> AN POSITION <{index}> EINGEFÜGT.',
          createEmpty: 'NEUE ZEILE BEI <{index}> HINZUGEFÜGT!',
          create: '<{data}> WURDE AN POSITION <{index}> EINGEFÜGT.',
          edit: 'POSITION <{index}> AUF <{arguments}> AKTUALISIERT.',
          delete: 'POSITION <{index}> WURDE GELÖSCHT!',
          swap: 'POSITION <{index}> MIT POSITION <{target}> GETAUSCHT.',
          break: '<{data}> AN POSITION <{index}> GESENDET.',
          alter: 'POSITION <{index}> HAT DEN STIL ZU <{data}> GEÄNDERT',
          paste:
            'AB POSITION <{index}> WURDEN <{quantity}> ELEMENT(E) EINGEFÜGT',
        },
        project: {
          new: 'SEITE NUMMER <{index}> ERSTELLT!',
          delete: 'SEITE <{index}> WURDE GELÖSCHT',
          swap: 'SEITE <{index}> WURDE MIT DER AN POSITION <{target}> GETAUSCHT.',
          autosave: 'PROJEKT ERFOLGREICH AUTOMATISCH GESPEICHERT!',
        },
        creative: {
          drafts: {
            set: 'SEITE <{name}> WURDE AKTIVIERT!',
            create: 'SEITE <{name}> ALS ENTWURF HINZUGEFÜGT!',
            delete: 'SEITE <{name}> WURDE GELÖSCHT!',
            update: 'SEITE <{name}> WURDE AKTUALISIERT!',
            reset: 'SEITE <{name}> WURDE GELEERT!',
          },
        },
      },
      normalize: {
        image: 'BILD',
        pageBreak: 'SEITENUMBRUCH',
        lineBreak: 'ZEILENUMBRUCH',
      },
    },
    sentry: {
      errorWidget: {
        title: 'Anscheinend gibt es ein Problem.',
        subtitle: 'Unser Team wurde benachrichtigt.',
        subtitle2:
          'Wenn du helfen möchtest, beschreibe unten, was passiert ist.',
        labelName: 'Name',
        labelEmail: 'E-Mail',
        labelComments: 'Was ist passiert?',
        labelClose: 'Schließen',
        labelSubmit: 'Senden',
        errorGeneric:
          'Beim Senden deines Berichts ist ein unbekannter Fehler aufgetreten. Bitte versuche es erneut.',
        errorFormEntry:
          'Einige Felder waren ungültig. Korrigiere die Fehler und versuche es erneut.',
        successMessage: 'Dein Feedback wurde gesendet. Vielen Dank!',
      },
    },
  },
  generics: {
    input: {
      image: 'Bild einfügen',
    },
  },
}
