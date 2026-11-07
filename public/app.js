// Shared helpers: translations, DOM building, API calls.

const dict = {
  en: {
    appTitle: "Secret Santa",
    tagline: "Draw names for your gift exchange, and nobody can peek.",
    loading: "Loading…",
    copy: "Copy",
    copied: "Copied!",
    share: "Share",
    cancel: "Cancel",
    home: "Start a new Secret Santa",

    "create.heading": "Set up your gift exchange",
    "field.name": "Event name",
    "field.namePlaceholder": "Family Christmas 2026",
    "field.budget": "Gift budget",
    "field.currency": "Currency",
    "field.date": "Exchange date",
    "field.message": "Message for everyone (optional)",
    "field.messagePlaceholder": "e.g. We'll swap gifts after dinner on Christmas Eve!",
    "people.heading": "Who's taking part?",
    "people.hint": "Add everyone, including yourself. You need at least 3 people.",
    "people.placeholder": "Name",
    "people.add": "+ Add person",
    "people.remove": "Remove",
    "rules.heading": "Who shouldn't draw each other?",
    "rules.hint": "For example couples, or people who live together. Optional.",
    "rules.add": "+ Add rule",
    "rules.and": "and",
    "rules.choose": "Choose…",
    submit: "Draw names",
    drawing: "Drawing…",

    "created.heading": "Names drawn",
    "created.share": "Share this link with everyone taking part",
    "created.shareHint":
      "Send it on WhatsApp or by email. Everyone picks their name, chooses a PIN and sees who they're buying for.",
    "created.openAdmin": "Open organiser page",

    "event.whoAreYou": "Who are you?",
    "event.pinSet": "PIN set",
    "event.choosePin": "Hi {name}! Choose a PIN",
    "event.choosePinHint":
      "4 to 8 digits. You'll need it to see your match again, so pick one you'll remember.",
    "event.pin": "PIN",
    "event.pinConfirm": "Repeat PIN",
    "event.setPin": "Save PIN and reveal",
    "event.enterPin": "Welcome back, {name}",
    "event.enterPinHint": "Enter your PIN to see your match again.",
    "event.reveal": "Show my match",
    "event.notYou": "← Not {name}?",
    "event.forgot": "Forgot your PIN? Ask the organiser to reset it.",
    "event.tapToOpen": "Tap to open",
    "event.youAreSanta": "{name}, you're the Secret Santa for",
    "event.budget": "Budget: {amount}",
    "event.date": "Gift exchange: {date}",
    "event.keepSecret": "Shh, keep it secret.",
    "event.hide": "Hide and close",

    "wish.theirsHeading": "{name}'s gift hint",
    "wish.theirsEmpty": "{name} hasn't added a hint yet. Check back later. It'll show up here.",
    "wish.mineHeading": "Your gift hint",
    "wish.mineHint":
      "Your Secret Santa will see this, but you won't find out who they are. Ideas, sizes, hobbies, or things you'd rather not get. You can change it any time.",
    "wish.placeholder": "e.g. I love board games and dark chocolate. Shoe size 42. No more mugs please!",
    "wish.save": "Save my hint",
    "wish.saved": "Saved! Your Secret Santa can see it now.",

    "admin.heading": "Organiser page",
    "admin.privacy": "This page never shows who drew whom, so you can take part too.",
    "admin.shareLink": "Link to share",
    "admin.progress": "{done} of {total} have seen their match",
    "admin.waiting": "Not opened yet",
    "admin.opened": "Opened {date}",
    "admin.stale": "Saw the old draw. Needs to look again",
    "admin.locked": "Locked (too many wrong PINs)",
    "admin.hasWish": "Gift hint added",
    "admin.reset": "Reset PIN",
    "admin.confirmReset": "Sure? Reset",
    "admin.resetDone": "Reset {name}. They can pick their name again.",
    "admin.redrawHeading": "Redraw names",
    "admin.redrawHint":
      "Draws new matches for everyone. Anyone who already saw their match will need to look again. Only use this if something went wrong.",
    "admin.redraw": "Redraw names",
    "admin.confirmRedraw": "Yes, redraw for everyone",
    "admin.redrawDone": "New names drawn. Tell everyone to check their match again.",

    "nav.signIn": "Sign in",
    "chip.date": "Exchange",
    "chip.budget": "Budget",
    "nav.dashboard": "← My Secret Santas",

    "home.eyebrow": "Christmas {year}",
    "countdown.many": "{n} sleeps until Christmas",
    "countdown.one": "One more sleep until Christmas",
    "countdown.today": "Merry Christmas!",
    "chip.countdown": "Countdown",
    "chip.sleeps": "{n} sleeps",
    "chip.sleep": "1 sleep",
    "chip.today": "Today!",
    "home.title": "Secret Santa for family and friends",
    "home.create": "Create an account",
    "home.signIn": "Sign in",
    "home.gotLink": "Got a link from someone? Just open it. You don't need an account to take part.",
    "home.why1": "Run as many as you like: one for the family, one for friends.",
    "home.why2": "Everyone only sees who they're buying for. Not even the organiser can peek.",
    "home.why3": "Leave a gift hint for whoever draws you.",
    "dash.hello": "Hi {name}",
    "dash.lede": "Your Secret Santas",
    "dash.new": "+ Start a new Secret Santa",
    "dash.empty":
      "Nothing here yet. Start a Secret Santa, or open a link someone sent you and join with your account. It'll show up here.",
    "dash.organiser": "You're organising",
    "dash.youAre": "You're {name}",
    "dash.notJoined": "You haven't picked your name yet",
    "dash.seeMatch": "See who I'm buying for",
    "dash.pickName": "Pick my name",
    "dash.manage": "Organiser page",

    "auth.signInTitle": "Sign in",
    "auth.signUpTitle": "Create your account",
    "auth.recoverTitle": "Reset your password",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.newPassword": "New password",
    "auth.passwordHint": "At least 8 characters.",
    "auth.displayName": "Your name",
    "auth.displayNameHint": "Just for greeting you. You pick your name in each Secret Santa separately.",
    "auth.signInBtn": "Sign in",
    "auth.signUpBtn": "Create account",
    "auth.recoverBtn": "Reset password",
    "auth.toSignUp": "New here? Create an account",
    "auth.toSignIn": "Already have an account? Sign in",
    "auth.forgot": "Forgot your password?",
    "auth.recoveryCode": "Recovery code",
    "auth.recoverHint": "Enter the recovery code you saved when you created your account.",
    "auth.privacy": "Your email is only used to sign you in. We never send you anything.",
    "auth.codeTitle": "Save your recovery code",
    "auth.codeHint":
      "If you forget your password, this code is the only way back into your account. Write it down or save it in your notes. It won't be shown again.",
    "auth.codeSaved": "I've saved it, continue",

    "account.title": "Your account",
    "account.signedInAs": "Signed in as {email}",
    "account.changePassword": "Change password",
    "account.currentPassword": "Current password",
    "account.save": "Save new password",
    "account.passwordChanged": "Password changed.",
    "account.recoveryHeading": "Recovery code",
    "account.recoveryHint": "Lost your recovery code? Make a new one. The old one stops working.",
    "account.newCode": "Make a new recovery code",
    "account.signOut": "Sign out",

    "created.next": "Taking part yourself?",
    "created.nextHint": "Open the link and pick your name. You'll find this Secret Santa and its organiser page on your dashboard any time.",
    "created.join": "Pick my name",

    "event.signedInAs": "Signed in as {name}",
    "event.signInPrompt": "Have an account? Sign in to keep all your Secret Santas in one place.",
    "event.joined": "Joined",
    "event.joinTitle": "Hi {name}!",
    "event.joinHint":
      "Join with your account ({email}). You'll find your match and gift hints on your dashboard, on any device.",
    "event.joinBtn": "Join as {name}",
    "event.usePin": "Setting this up for someone else? Use a PIN instead",
    "event.orSignIn": "Or sign in to save this to your account",
    "event.accountTitle": "{name} has joined with an account",
    "event.accountHint": "Sign in as {name} to see the match. If that wasn't you, ask the organiser to reset this name.",
    "event.accountWrong": "You're signed in as {email}, which isn't {name}'s account.",
    "event.linkHeading": "Save to your account",
    "event.linkHint": "Signed in as {email}. Link {name} to your account so you won't need the PIN any more.",
    "event.linkBtn": "Save to my account",
    "event.linked": "Saved! You'll find this on your dashboard.",
    "event.manage": "Organiser page",

    "admin.signIn": "Sign in with the account that created this Secret Santa.",
    "admin.viaAccount": "Joined with an account",
    "admin.unlink": "Unlink account",
    "admin.deleteHeading": "Delete this Secret Santa",
    "admin.deleteHint": "Removes it for everyone, including the draw and all gift hints. This can't be undone.",
    "admin.delete": "Delete",
    "admin.confirmDelete": "Yes, delete it for everyone",

    "error.sign_in_required": "Please sign in first.",
    "error.bad_credentials": "Wrong email or password.",
    "error.too_many_attempts": "Too many wrong attempts. Try again in 15 minutes.",
    "error.email_taken": "There's already an account with this email. Try signing in.",
    "error.invalid_email": "Please enter a valid email address.",
    "error.invalid_display_name": "Please enter your name (up to 40 characters).",
    "error.weak_password": "The password needs at least {min} characters.",
    "error.bad_recovery": "That email and recovery code don't match.",
    "error.bad_password": "Your current password is wrong.",
    "error.already_joined": "Your account already has a name in this Secret Santa.",
    "error.account_claim": "This name is linked to an account. Sign in with that account to see it.",
    "siteAdmin.link": "Site admin",
    "siteAdmin.title": "Site admin",
    "siteAdmin.lede": "Every Secret Santa and account on this site.",
    "siteAdmin.search": "Search by name or email",
    "siteAdmin.events": "Secret Santas ({n})",
    "siteAdmin.users": "Accounts ({n})",
    "siteAdmin.by": "By {name} ({email})",
    "siteAdmin.noOwner": "Organiser's account no longer exists",
    "siteAdmin.joined": "{joined} of {people} have picked their name",
    "siteAdmin.open": "Open",
    "siteAdmin.since": "Joined {date}",
    "siteAdmin.organising": "Organising {n}",
    "siteAdmin.none": "Nothing found.",
    "admin.organisedBy": "Organised by {name} ({email})",
    "admin.drawHeading": "All matches",
    "admin.drawHint":
      "Only site admins can see this. If you're taking part, opening it spoils your own surprise.",
    "admin.showDraw": "Show all matches",
    "admin.hideDraw": "Hide matches",
    "admin.noHint": "{name} hasn't added a hint",
    "error.invalid_name": "Please give the event a name.",
    "error.too_few": "You need at least 3 people.",
    "error.too_many": "The maximum is 50 people.",
    "error.duplicate_name": "Each name can only appear once: {name}",
    "error.invalid_participant": "Names can be up to 40 characters.",
    "error.invalid_budget": "The budget must be a number between 0 and 10,000.",
    "error.invalid_date": "Please enter a valid date.",
    "error.invalid_exclusion": "Please complete or remove the unfinished rule.",
    "error.impossible_draw": "No draw is possible with these rules. Try removing one.",
    "error.network": "Couldn't reach the server. Check your connection and try again.",
    "error.not_found": "This event doesn't exist. Please check the link.",
    "error.unknown_participant": "This name isn't part of the event any more. Reload the page.",
    "error.wrong_pin": "Wrong PIN. {attemptsLeft} attempts left.",
    "error.locked": "Too many wrong attempts. Ask the organiser to reset your PIN.",
    "error.already_claimed":
      "Someone has already set a PIN for this name. If that wasn't you, ask the organiser to reset it.",
    "error.not_claimed": "No PIN has been set for this name yet.",
    "error.invalid_pin": "The PIN must be 4 to 8 digits.",
    "error.pin_mismatch": "The PINs don't match.",
    "error.unauthorized": "Only the organiser can open this page.",
    "error.invalid_wish": "Please enter your hint as text.",
    "error.wish_too_long": "The hint can be up to {max} characters.",
    "error.invalid_currency": "Please choose a currency from the list.",
    "error.generic": "Something went wrong. Please try again.",
  },
  // Swiss Standard German: "ss" instead of "ß".
  de: {
    appTitle: "Wichteln",
    tagline: "Namen für euren Geschenkaustausch ziehen, ohne dass jemand spicken kann.",
    loading: "Wird geladen…",
    copy: "Kopieren",
    copied: "Kopiert!",
    share: "Teilen",
    cancel: "Abbrechen",
    home: "Neues Wichteln starten",

    "create.heading": "Wichteln einrichten",
    "field.name": "Name des Anlasses",
    "field.namePlaceholder": "Familienweihnacht 2026",
    "field.budget": "Geschenkbudget",
    "field.currency": "Währung",
    "field.date": "Datum des Geschenkaustauschs",
    "field.message": "Nachricht an alle (optional)",
    "field.messagePlaceholder": "z. B. Wir tauschen die Geschenke an Heiligabend nach dem Essen aus!",
    "people.heading": "Wer macht mit?",
    "people.hint": "Alle eintragen, auch dich selbst. Es braucht mindestens 3 Personen.",
    "people.placeholder": "Name",
    "people.add": "+ Person hinzufügen",
    "people.remove": "Entfernen",
    "rules.heading": "Wer soll sich nicht gegenseitig ziehen?",
    "rules.hint": "Zum Beispiel Paare oder Personen, die zusammen wohnen. Optional.",
    "rules.add": "+ Regel hinzufügen",
    "rules.and": "und",
    "rules.choose": "Auswählen…",
    submit: "Namen ziehen",
    drawing: "Wird gezogen…",

    "created.heading": "Namen gezogen",
    "created.share": "Diesen Link mit allen teilen, die mitmachen",
    "created.shareHint":
      "Per WhatsApp oder E-Mail verschicken. Alle wählen ihren Namen, legen eine PIN fest und sehen, wen sie beschenken.",
    "created.openAdmin": "Organisationsseite öffnen",

    "event.whoAreYou": "Wer bist du?",
    "event.pinSet": "PIN festgelegt",
    "event.choosePin": "Hallo {name}! Wähle eine PIN",
    "event.choosePinHint":
      "4 bis 8 Ziffern. Du brauchst sie, um später nochmals nachzuschauen. Wähle also eine, die du dir merken kannst.",
    "event.pin": "PIN",
    "event.pinConfirm": "PIN wiederholen",
    "event.setPin": "PIN speichern und aufdecken",
    "event.enterPin": "Willkommen zurück, {name}",
    "event.enterPinHint": "Gib deine PIN ein, um nochmals nachzuschauen.",
    "event.reveal": "Zeigen, wen ich beschenke",
    "event.notYou": "← Nicht {name}?",
    "event.forgot": "PIN vergessen? Wer das Wichteln organisiert, kann sie zurücksetzen.",
    "event.tapToOpen": "Zum Öffnen tippen",
    "event.youAreSanta": "{name}, du beschenkst",
    "event.budget": "Budget: {amount}",
    "event.date": "Geschenkaustausch: {date}",
    "event.keepSecret": "Pssst, nichts verraten.",
    "event.hide": "Verbergen und schliessen",

    "wish.theirsHeading": "Geschenktipp von {name}",
    "wish.theirsEmpty": "{name} hat noch keinen Tipp hinterlassen. Schau später nochmals vorbei, er erscheint dann hier.",
    "wish.mineHeading": "Dein Geschenktipp",
    "wish.mineHint":
      "Dein Wichtel sieht das, aber du erfährst nicht, wer es ist. Ideen, Grössen, Hobbys oder was du lieber nicht möchtest. Du kannst es jederzeit ändern.",
    "wish.placeholder": "z. B. Ich mag Brettspiele und dunkle Schokolade. Schuhgrösse 42. Bitte keine Tassen mehr!",
    "wish.save": "Tipp speichern",
    "wish.saved": "Gespeichert! Dein Wichtel sieht ihn jetzt.",

    "admin.heading": "Organisationsseite",
    "admin.privacy": "Diese Seite zeigt nie an, wer wen gezogen hat. Du kannst also selbst mitmachen.",
    "admin.shareLink": "Link zum Teilen",
    "admin.progress": "{done} von {total} haben schon nachgeschaut",
    "admin.waiting": "Noch nicht geöffnet",
    "admin.opened": "Geöffnet am {date}",
    "admin.stale": "Hat die alte Ziehung gesehen. Muss nochmals nachschauen",
    "admin.locked": "Gesperrt (zu viele falsche PINs)",
    "admin.hasWish": "Geschenktipp hinterlassen",
    "admin.reset": "PIN zurücksetzen",
    "admin.confirmReset": "Sicher? Zurücksetzen",
    "admin.resetDone": "{name} zurückgesetzt. Der Name kann jetzt neu gewählt werden.",
    "admin.redrawHeading": "Neu ziehen",
    "admin.redrawHint":
      "Zieht für alle neue Namen. Wer schon nachgeschaut hat, muss nochmals nachschauen. Nur verwenden, wenn etwas schiefgelaufen ist.",
    "admin.redraw": "Neu ziehen",
    "admin.confirmRedraw": "Ja, für alle neu ziehen",
    "admin.redrawDone": "Neue Namen gezogen. Sag allen, dass sie nochmals nachschauen sollen.",

    "nav.signIn": "Anmelden",
    "chip.date": "Austausch",
    "chip.budget": "Budget",
    "nav.dashboard": "← Meine Wichtel-Runden",

    "home.eyebrow": "Weihnachten {year}",
    "countdown.many": "Noch {n} Mal schlafen bis Weihnachten",
    "countdown.one": "Nur noch einmal schlafen bis Weihnachten",
    "countdown.today": "Frohe Weihnachten!",
    "chip.countdown": "Countdown",
    "chip.sleeps": "Noch {n} Mal schlafen",
    "chip.sleep": "Noch einmal schlafen",
    "chip.today": "Heute!",
    "home.title": "Wichteln mit Familie und Freunden",
    "home.create": "Konto erstellen",
    "home.signIn": "Anmelden",
    "home.gotLink": "Hast du einen Link bekommen? Einfach öffnen. Zum Mitmachen brauchst du kein Konto.",
    "home.why1": "So viele Runden, wie du willst: eine für die Familie, eine für Freunde.",
    "home.why2": "Alle sehen nur, wen sie beschenken. Nicht einmal wer organisiert, kann spicken.",
    "home.why3": "Hinterlasse deinem Wichtel einen Geschenktipp.",
    "dash.hello": "Hallo {name}",
    "dash.lede": "Deine Wichtel-Runden",
    "dash.new": "+ Neue Wichtel-Runde starten",
    "dash.empty":
      "Noch nichts da. Starte eine Wichtel-Runde oder öffne einen Link, den du bekommen hast, und mach mit deinem Konto mit. Sie erscheint dann hier.",
    "dash.organiser": "Du organisierst",
    "dash.youAre": "Du bist {name}",
    "dash.notJoined": "Du hast deinen Namen noch nicht gewählt",
    "dash.seeMatch": "Zeigen, wen ich beschenke",
    "dash.pickName": "Meinen Namen wählen",
    "dash.manage": "Organisationsseite",

    "auth.signInTitle": "Anmelden",
    "auth.signUpTitle": "Konto erstellen",
    "auth.recoverTitle": "Passwort zurücksetzen",
    "auth.email": "E-Mail",
    "auth.password": "Passwort",
    "auth.newPassword": "Neues Passwort",
    "auth.passwordHint": "Mindestens 8 Zeichen.",
    "auth.displayName": "Dein Name",
    "auth.displayNameHint": "Nur für die Begrüssung. In jeder Wichtel-Runde wählst du deinen Namen separat.",
    "auth.signInBtn": "Anmelden",
    "auth.signUpBtn": "Konto erstellen",
    "auth.recoverBtn": "Passwort zurücksetzen",
    "auth.toSignUp": "Neu hier? Konto erstellen",
    "auth.toSignIn": "Schon ein Konto? Anmelden",
    "auth.forgot": "Passwort vergessen?",
    "auth.recoveryCode": "Wiederherstellungscode",
    "auth.recoverHint": "Gib den Wiederherstellungscode ein, den du beim Erstellen des Kontos gespeichert hast.",
    "auth.privacy": "Deine E-Mail-Adresse dient nur zum Anmelden. Wir schicken dir nie etwas.",
    "auth.codeTitle": "Speichere deinen Wiederherstellungscode",
    "auth.codeHint":
      "Falls du dein Passwort vergisst, kommst du nur mit diesem Code wieder in dein Konto. Schreib ihn auf oder speichere ihn in deinen Notizen. Er wird nicht nochmals angezeigt.",
    "auth.codeSaved": "Gespeichert, weiter",

    "account.title": "Dein Konto",
    "account.signedInAs": "Angemeldet als {email}",
    "account.changePassword": "Passwort ändern",
    "account.currentPassword": "Aktuelles Passwort",
    "account.save": "Neues Passwort speichern",
    "account.passwordChanged": "Passwort geändert.",
    "account.recoveryHeading": "Wiederherstellungscode",
    "account.recoveryHint": "Code verloren? Erstelle einen neuen. Der alte funktioniert dann nicht mehr.",
    "account.newCode": "Neuen Code erstellen",
    "account.signOut": "Abmelden",

    "created.next": "Machst du selbst mit?",
    "created.nextHint": "Öffne den Link und wähle deinen Namen. Diese Runde und ihre Organisationsseite findest du jederzeit in deiner Übersicht.",
    "created.join": "Meinen Namen wählen",

    "event.signedInAs": "Angemeldet als {name}",
    "event.signInPrompt": "Hast du ein Konto? Melde dich an, dann hast du alle Wichtel-Runden an einem Ort.",
    "event.joined": "Dabei",
    "event.joinTitle": "Hallo {name}!",
    "event.joinHint":
      "Mach mit deinem Konto ({email}) mit. Wen du beschenkst und die Geschenktipps findest du dann in deiner Übersicht, auf jedem Gerät.",
    "event.joinBtn": "Als {name} mitmachen",
    "event.usePin": "Für jemand anderen? Stattdessen eine PIN verwenden",
    "event.orSignIn": "Oder melde dich an, um es in deinem Konto zu speichern",
    "event.accountTitle": "{name} macht mit einem Konto mit",
    "event.accountHint":
      "Melde dich als {name} an, um nachzuschauen. Falls das nicht du warst: Wer das Wichteln organisiert, kann den Namen zurücksetzen.",
    "event.accountWrong": "Du bist als {email} angemeldet. Das ist nicht das Konto von {name}.",
    "event.linkHeading": "In deinem Konto speichern",
    "event.linkHint": "Angemeldet als {email}. Verknüpfe {name} mit deinem Konto, dann brauchst du die PIN nicht mehr.",
    "event.linkBtn": "In meinem Konto speichern",
    "event.linked": "Gespeichert! Du findest es jetzt in deiner Übersicht.",
    "event.manage": "Organisationsseite",

    "admin.signIn": "Melde dich mit dem Konto an, das diese Wichtel-Runde erstellt hat.",
    "admin.viaAccount": "Mit Konto dabei",
    "admin.unlink": "Konto lösen",
    "admin.deleteHeading": "Wichtel-Runde löschen",
    "admin.deleteHint": "Entfernt sie für alle, inklusive Ziehung und Geschenktipps. Das lässt sich nicht rückgängig machen.",
    "admin.delete": "Löschen",
    "admin.confirmDelete": "Ja, für alle löschen",

    "error.sign_in_required": "Bitte zuerst anmelden.",
    "error.bad_credentials": "E-Mail oder Passwort falsch.",
    "error.too_many_attempts": "Zu viele falsche Versuche. Bitte in 15 Minuten nochmals versuchen.",
    "error.email_taken": "Mit dieser E-Mail gibt es schon ein Konto. Versuch dich anzumelden.",
    "error.invalid_email": "Bitte eine gültige E-Mail-Adresse eingeben.",
    "error.invalid_display_name": "Bitte deinen Namen eingeben (höchstens 40 Zeichen).",
    "error.weak_password": "Das Passwort braucht mindestens {min} Zeichen.",
    "error.bad_recovery": "E-Mail und Wiederherstellungscode passen nicht zusammen.",
    "error.bad_password": "Das aktuelle Passwort ist falsch.",
    "error.already_joined": "Dein Konto hat in dieser Wichtel-Runde schon einen Namen.",
    "error.account_claim": "Dieser Name ist mit einem Konto verknüpft. Melde dich mit diesem Konto an.",
    "siteAdmin.link": "Website-Verwaltung",
    "siteAdmin.title": "Website-Verwaltung",
    "siteAdmin.lede": "Alle Wichtel-Runden und Konten auf dieser Website.",
    "siteAdmin.search": "Nach Name oder E-Mail suchen",
    "siteAdmin.events": "Wichtel-Runden ({n})",
    "siteAdmin.users": "Konten ({n})",
    "siteAdmin.by": "Von {name} ({email})",
    "siteAdmin.noOwner": "Das Konto der Organisation gibt es nicht mehr",
    "siteAdmin.joined": "{joined} von {people} haben ihren Namen gewählt",
    "siteAdmin.open": "Öffnen",
    "siteAdmin.since": "Dabei seit {date}",
    "siteAdmin.organising": "Organisiert {n}",
    "siteAdmin.none": "Nichts gefunden.",
    "admin.organisedBy": "Organisiert von {name} ({email})",
    "admin.drawHeading": "Alle Zuteilungen",
    "admin.drawHint":
      "Nur für die Website-Verwaltung sichtbar. Wenn du selbst mitmachst, verdirbst du dir damit die Überraschung.",
    "admin.showDraw": "Alle Zuteilungen zeigen",
    "admin.hideDraw": "Zuteilungen verbergen",
    "admin.noHint": "{name} hat keinen Tipp hinterlassen",
    "error.invalid_name": "Bitte gib dem Anlass einen Namen.",
    "error.too_few": "Es braucht mindestens 3 Personen.",
    "error.too_many": "Maximal 50 Personen sind möglich.",
    "error.duplicate_name": "Jeder Name darf nur einmal vorkommen: {name}",
    "error.invalid_participant": "Namen dürfen höchstens 40 Zeichen lang sein.",
    "error.invalid_budget": "Das Budget muss eine Zahl zwischen 0 und 10'000 sein.",
    "error.invalid_date": "Bitte ein gültiges Datum eingeben.",
    "error.invalid_exclusion": "Bitte die unvollständige Regel ergänzen oder entfernen.",
    "error.impossible_draw": "Mit diesen Regeln ist keine Ziehung möglich. Entferne eine Regel.",
    "error.network": "Server nicht erreichbar. Bitte Verbindung prüfen und nochmals versuchen.",
    "error.not_found": "Diesen Anlass gibt es nicht. Bitte den Link prüfen.",
    "error.unknown_participant": "Dieser Name gehört nicht mehr zum Anlass. Bitte Seite neu laden.",
    "error.wrong_pin": "Falsche PIN. Noch {attemptsLeft} Versuche.",
    "error.locked": "Zu viele falsche Versuche. Wer das Wichteln organisiert, kann deine PIN zurücksetzen.",
    "error.already_claimed":
      "Für diesen Namen wurde schon eine PIN festgelegt. Falls das nicht du warst, kann sie zurückgesetzt werden. Frag einfach, wer das Wichteln organisiert.",
    "error.not_claimed": "Für diesen Namen gibt es noch keine PIN.",
    "error.invalid_pin": "Die PIN muss 4 bis 8 Ziffern haben.",
    "error.pin_mismatch": "Die PINs stimmen nicht überein.",
    "error.unauthorized": "Nur wer das Wichteln organisiert, kann diese Seite öffnen.",
    "error.invalid_wish": "Bitte den Tipp als Text eingeben.",
    "error.wish_too_long": "Der Tipp darf höchstens {max} Zeichen lang sein.",
    "error.invalid_currency": "Bitte eine Währung aus der Liste wählen.",
    "error.generic": "Etwas ist schiefgelaufen. Bitte nochmals versuchen.",
  },
};

// ---------- storage (best effort: private browsing can block it) ----------

export const local = {
  get(key, fallback = null) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  },
};

// ---------- i18n ----------

let lang = local.get("ss:lang") ?? (navigator.language?.toLowerCase().startsWith("de") ? "de" : "en");
const listeners = [];

export function t(key, vars = {}) {
  const s = dict[lang][key] ?? dict.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
}

export const getLang = () => lang;
export const onLangChange = (fn) => listeners.push(fn);

function setLang(next) {
  lang = next;
  local.set("ss:lang", next);
  applyLang();
  listeners.forEach((fn) => fn());
}

function applyLang() {
  document.documentElement.lang = lang === "de" ? "de-CH" : "en";
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => (el.placeholder = t(el.dataset.i18nPlaceholder)));
  document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  const title = document.querySelector("[data-title]");
  document.title = title ? `${t(title.dataset.title)} · ${t("appTitle")}` : t("appTitle");
}

export function initPage() {
  document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
  applyLang();
  renderAccountNav();
  onLangChange(renderAccountNav);
}

// ---------- account ----------

let mePromise = null;
// { user: {id, email, name} | null, events?: [...] }, fetched once per page unless refreshed.
export function getMe(refresh = false) {
  if (!mePromise || refresh) mePromise = api("me").catch(() => ({ user: null }));
  return mePromise;
}

export const loginUrl = (next = location.pathname + location.search) => `/login?next=${encodeURIComponent(next)}`;

// Only same-site paths, so ?next= can't send people to another website.
export const safeNext = (raw) => (typeof raw === "string" && /^\/(?![/\\])/.test(raw) ? raw : "/");

async function renderAccountNav() {
  const nav = document.getElementById("account-nav");
  if (!nav) return;
  const { user } = await getMe();
  if (user) {
    nav.replaceChildren(h("a", { href: "/account", class: "nav-link", title: user.email },
      h("span", { class: "avatar", "aria-hidden": "true" }, [...user.name][0].toUpperCase()),
      h("span", { class: "nav-name" }, user.name),
    ));
  }
  else if (location.pathname !== "/login") nav.replaceChildren(h("a", { href: loginUrl(), class: "nav-link" }, t("nav.signIn")));
  else nav.replaceChildren();
}

// ---------- DOM ----------

const PROPS = new Set(["value", "checked", "disabled", "selected", "textContent"]);

export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (PROPS.has(k)) el[k] = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : String(c));
  }
  return el;
}

export function formatDate(iso, withTime = false) {
  if (!iso) return "";
  // Plain dates ("2026-12-24") are calendar days; parse them as local, not UTC.
  const d = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Date(`${iso}T12:00:00`) : new Date(iso);
  const opts = withTime
    ? { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }
    : { weekday: "long", day: "numeric", month: "long", year: "numeric" };
  return d.toLocaleString(lang === "de" ? "de-CH" : "en-GB", opts);
}

// Keep in sync with CURRENCIES in lib/api.mjs.
export const CURRENCIES = ["CHF", "EUR", "GBP", "USD", "CAD", "AUD", "NZD", "SEK", "NOK", "DKK", "PLN", "CZK", "JPY", "INR", "ZAR"];

const locale = () => (lang === "de" ? "de-CH" : "en-GB");

export function currencyName(code) {
  try {
    return new Intl.DisplayNames([locale()], { type: "currency" }).of(code);
  } catch {
    return code;
  }
}

// Whole days from today (local) until a YYYY-MM-DD date; negative once it has passed.
export function daysUntil(isoDate) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const today = new Date();
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 864e5);
}

// "47 sleeps until Christmas" (counting to the next 25 December).
export function christmasCountdown() {
  const now = new Date();
  let year = now.getFullYear();
  if (now.getMonth() === 11 && now.getDate() > 25) year += 1;
  const n = daysUntil(`${year}-12-25`);
  if (n === 0) return t("countdown.today");
  return n === 1 ? t("countdown.one") : t("countdown.many", { n });
}

// A sprig of holly, for decoration.
export function holly(className = "holly") {
  const tpl = document.createElement("template");
  tpl.innerHTML = `<svg class="${className}" viewBox="0 0 64 40" aria-hidden="true">
    <path d="M32 22C26 14 18 10 6 10c3 3 1 5 3 8-3 1-4 3-3 6 3-1 5 1 6 4 3-2 6-1 8 2 4-4 8-6 12-8z" fill="#2f6b4f"/>
    <path d="M32 22c6-8 14-12 26-12-3 3-1 5-3 8 3 1 4 3 3 6-3-1-5 1-6 4-3-2-6-1-8 2-4-4-8-6-12-8z" fill="#3b7d5c"/>
    <path d="M31 21C24 16 16 13 9 12M33 21c7-5 15-8 22-9" stroke="#1f4b37" stroke-width="1" fill="none" opacity=".6"/>
    <circle cx="28.5" cy="25" r="4.2" fill="#b8322a"/><circle cx="35.5" cy="25" r="4.2" fill="#c63d31"/><circle cx="32" cy="30.5" r="4.2" fill="#a92b24"/>
    <circle cx="27.3" cy="23.6" r="1.1" fill="#fff" opacity=".7"/><circle cx="34.3" cy="23.6" r="1.1" fill="#fff" opacity=".7"/><circle cx="30.8" cy="29.1" r="1.1" fill="#fff" opacity=".7"/>
  </svg>`;
  return tpl.content.firstElementChild;
}

// The little "Exchange · Thursday 24 December" / "Budget · £30" pills under a title.
export function metaChips(ev) {
  const chip = (label, value) => h("span", { class: "chip" }, h("span", { class: "chip-label" }, label), value);
  const chips = [];
  if (ev.date) chips.push(chip(t("chip.date"), formatDate(ev.date)));
  const days = ev.date ? daysUntil(ev.date) : -1;
  if (days >= 0) {
    const label = days === 0 ? t("chip.today") : days === 1 ? t("chip.sleep") : t("chip.sleeps", { n: days });
    chips.push(chip(t("chip.countdown"), label));
  }
  if (ev.budget !== null && ev.budget !== undefined) chips.push(chip(t("chip.budget"), formatBudget(ev.budget, ev.currency)));
  return chips.length ? h("div", { class: "event-meta" }, chips) : null;
}

export function formatBudget(n, currency = "CHF") {
  try {
    return n.toLocaleString(locale(), {
      style: "currency",
      currency,
      // "£30" for whole amounts, "£12.50" otherwise.
      minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
      maximumFractionDigits: 2,
    });
  } catch {
    return `${currency} ${n}`;
  }
}

export function copyField(text) {
  const input = h("input", { type: "text", readonly: true, value: text, onfocus: (e) => e.target.select() });
  const btn = h("button", {
    type: "button",
    class: "btn secondary",
    onclick: async () => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        input.select();
        document.execCommand("copy");
      }
      btn.textContent = t("copied");
      setTimeout(() => (btn.textContent = t("copy")), 1800);
    },
  }, t("copy"));
  const buttons = [btn];
  if (navigator.share) {
    buttons.push(h("button", {
      type: "button",
      class: "btn secondary",
      onclick: () => navigator.share({ url: text }).catch(() => {}),
    }, t("share")));
  }
  return h("div", { class: "copy-field" }, input, ...buttons);
}

// ---------- API ----------

export class ApiError extends Error {
  constructor(code, data = {}) {
    super(code);
    this.code = code;
    this.data = data;
  }
}

export async function api(path, { method = "GET", body } = {}) {
  const headers = {};
  if (body) headers["content-type"] = "application/json";
  let res;
  try {
    res = await fetch(`/api/${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError("network");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error ?? "generic", data);
  return data;
}

export const errorText = (err) =>
  err instanceof ApiError ? t(`error.${err.code}`, err.data) : t("error.generic");

export const eventIdFromPath = () => location.pathname.match(/^\/e\/([A-Za-z0-9_-]+)/)?.[1] ?? null;
