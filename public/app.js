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
    "share.whatsapp": "WhatsApp",
    "share.qr": "QR code",
    "share.hideQr": "Hide QR code",
    "share.qrHint": "Let people scan this with their phone camera.",
    "share.invite": "You're invited to our Secret Santa \"{name}\"! Open the link, pick your name and see who you're buying for: {url}",
    "admin.remindHeading": "Send a reminder",
    "admin.remindHint": "A ready-made message naming everyone who hasn't looked yet.",
    "admin.remindText": "Reminder for our Secret Santa \"{name}\": {names}, please open the link and pick your name: {url}",
    "admin.remindAllDone": "Everyone has seen their match.",
    "admin.copyReminder": "Copy message",
    "admin.edit": "Edit details and people",
    "admin.copyHeading": "Same again next year",
    "admin.copyHint": "Makes a copy with the same people and rules, a year later. Nobody gets the same person as this year, if the rules allow it.",
    "admin.copy": "Copy for next year",
    "admin.avoidsLastYear": "This draw avoids last year's pairs.",
    "edit.heading": "Edit {name}",
    "edit.save": "Save changes",
    "edit.saving": "Saving…",
    "edit.redrawTitle": "This needs a new draw",
    "edit.redrawAdded": "Adding: {names}.",
    "edit.redrawRemoved": "Removing: {names}. Their hints and messages will be deleted.",
    "edit.redrawRules": "The rules have changed.",
    "edit.redrawHint": "Everyone gets a new match, and anyone who has already looked will need to look again.",
    "edit.confirm": "Save and redraw",
    "edit.saved": "Changes saved.",
    "edit.savedRedrawn": "Changes saved and names redrawn. Tell everyone to look again.",
    "event.bought": "I've got the present",
    "event.calendar": "Add to calendar",
    "msg.askHeading": "Ask {name} anonymously",
    "msg.askHint": "{name} sees your questions as coming from \"your Secret Santa\", never your name.",
    "msg.santaHeading": "Messages from your Secret Santa",
    "msg.santaEmpty": "Your Secret Santa can ask you questions here. You can answer without finding out who they are.",
    "msg.you": "You",
    "msg.yourSanta": "Your Secret Santa",
    "msg.placeholderAsk": "e.g. What's your favourite colour?",
    "msg.placeholderReply": "Write a reply…",
    "msg.send": "Send",
    "dash.bought": "Present bought",
    "dash.past": "Past years",
    "field.ideasHeading": "Gift ideas",
    "field.ideas": "Let the elves suggest presents",
    "field.ideasHint": "Gives every Santa a button that sends the elves round the shops for real presents that match the gift hint and budget. The elves are AI (Anthropic's Claude), and all they're told is the hint, budget and country. Never anyone's name. Off unless you tick it.",
    "field.country": "Shops in",
    "ideas.heading": "Stuck on what to get {name}?",
    "ideas.hint": "The elves can pop round the shops in {country} and come back with a few presents that fit {name}'s hint and your budget. They only take the hint and budget with them, never anyone's name.",
    "ideas.find": "Send the elves shopping",
    "ideas.searching": "The elves are out shopping… back in under a minute.",
    "ideas.note": "Found by the elves (well, an AI) on {date}. Prices change, so check before you buy.",
    "ideas.noHint": "Once {name} has written a gift hint, the elves can go shopping for you.",
    "error.ideas_off": "The elves aren't helping with this Secret Santa.",
    "error.ideas_unavailable": "The elves aren't set up on this site.",
    "error.no_hint": "There's no gift hint for the elves to go on yet.",
    "error.ideas_limit": "The elves have been shopping three times for you today. They'll go again tomorrow.",
    "error.ideas_busy": "The elves are on a tea break. Try again a bit later.",
    "error.ideas_timeout": "The elves got lost in the shops. Give it another go.",
    "error.ideas_failed": "Something went wrong on the shopping trip. Give it another go.",
    "error.ideas_none": "The elves came back empty-handed. Try again later, or ask for a more detailed hint.",
    "error.invalid_country": "Please choose a country from the list.",
    "privacy.ideasHeading": "Gift ideas",
    "privacy.ideas": "Only if the organiser switches them on: when a Santa presses \"Find gift ideas\", the gift hint, budget, currency and country are sent to Anthropic's Claude, which searches the web for products. No names or email addresses are sent. The ideas are saved with the Secret Santa so asking again doesn't search again.",
    "dash.gaveTo": "You bought for {name}",
    "dash.gotFrom": "Your Santa was {name}",
    "dash.open": "Open",
    "reveal.heading": "The big reveal",
    "reveal.hint": "The organiser has revealed who had whom.",
    "reveal.show": "Show who had whom",
    "reveal.hide": "Hide it",
    "reveal.yourSanta": "Your Secret Santa was",
    "thanks.heading": "Say thank you to your Secret Santa",
    "thanks.headingNamed": "Say thank you to {name}",
    "thanks.hint": "Your note goes to whoever bought your present. You still won't find out who that is.",
    "thanks.hintNamed": "Your note goes to {name}.",
    "thanks.placeholder": "Thank you so much for…",
    "thanks.save": "Send thank-you",
    "thanks.saved": "Sent. You can change it any time.",
    "thanks.from": "A thank-you from {name}",
    "offline.banner": "You're offline. This is the copy saved on this device.",
    "admin.hints": "{done} of {total} have left a gift hint",
    "admin.hintsRemindHeading": "Ask for gift hints",
    "admin.hintsRemindHint": "A ready-made message for everyone who has joined but hasn't left a hint yet.",
    "admin.hintsRemindText": "Reminder for our Secret Santa \"{name}\": {names}, please add a gift hint so your Secret Santa knows what to get you: {url}",
    "admin.bigRevealHeading": "The big reveal",
    "admin.bigRevealHint": "Show everyone who had whom on the Secret Santa page. Good for once the presents are open. You can hide it again.",
    "admin.bigRevealOn": "Reveal who had whom",
    "admin.bigRevealConfirm": "Yes, show everyone",
    "admin.bigRevealOff": "Hide it again",
    "admin.bigRevealIsOn": "Everyone can see who had whom.",
    "error.too_early": "Thank-yous open once the exchange date has passed.",
    "privacy.offlineHeading": "On your device",
    "privacy.offline": "If you're signed in, the page you see after opening your present is also saved on your device, so it works without signal. Signing out removes it.",
    "account.deleteHeading": "Delete my account",
    "account.deleteHint":
      "Deletes your account; your names, hints and messages in every Secret Santa; and the Secret Santas you organise, for everyone. This can't be undone.",
    "account.delete": "Delete my account",
    "account.confirmDelete": "Yes, delete everything",
    "siteAdmin.backupHeading": "Backup",
    "siteAdmin.backupHint":
      "Download everything (Secret Santas, accounts, hints, messages) as one file. Keep it somewhere private: it contains everyone's data.",
    "siteAdmin.download": "Download backup",
    "siteAdmin.restore": "Restore from a backup…",
    "siteAdmin.restoreHint": "Writes every record in the file back. Newer records that aren't in the file are kept.",
    "siteAdmin.restored": "Restored {n} records.",
    "footer.privacy": "Privacy",
    "privacy.title": "Privacy",
    "privacy.lede": "A small, private Secret Santa site for family and friends. Here's what it keeps and why.",
    "privacy.storeHeading": "What's stored",
    "privacy.store":
      "If you make an account: your name and email. The email is only used to sign you in; the site never sends emails. Passwords, PINs and recovery codes are only stored as secure hashes. Also the Secret Santas you set up or join, the draw, gift hints and anonymous messages.",
    "privacy.seeHeading": "Who sees what",
    "privacy.see":
      "You only see who you're buying for. Organisers see who has looked, but never the draw. The site's admin can see everything, to help when something goes wrong.",
    "privacy.cookieHeading": "Cookies",
    "privacy.cookie":
      "One cookie keeps you signed in, and your browser remembers your language. No tracking, no ads, no analytics. Fonts come from this site, not from Google.",
    "privacy.deleteHeading": "Deleting your data",
    "privacy.delete":
      "You can delete your account and everything tied to it from your account page at any time. Organisers can delete a Secret Santa for everyone.",
    "privacy.hostHeading": "Hosting",
    "privacy.host": "The site runs on Netlify, which stores the data and keeps standard server logs.",
    "error.invalid_message": "Please write a message first.",
    "error.message_too_long": "Messages can be up to {max} characters.",
    "error.too_many_requests": "That's a lot in a short time. Please wait a little and try again.",
    "error.redraw_required": "This change needs a new draw.",
    "error.invalid_backup": "That file isn't a Secret Santa backup.",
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
  // Züritüütsch (Zurich Swiss German), written the way people text it. No "ß", ever.
  de: {
    appTitle: "Wichtle",
    tagline: "Näme zieh fürs Gschänkli-Tuusche, ohni dass öpper cha spicke.",
    loading: "Am Lade…",
    copy: "Kopiere",
    copied: "Kopiert!",
    share: "Teile",
    cancel: "Abbräche",
    home: "Neus Wichtle starte",

    "create.heading": "Wichtle iirichte",
    "field.name": "Name vom Aalass",
    "field.namePlaceholder": "Familiewiehnacht 2026",
    "field.budget": "Gschänk-Budget",
    "field.currency": "Währig",
    "field.date": "Datum vom Gschänkli-Tuusch",
    "field.message": "Nachricht a alli (freiwillig)",
    "field.messagePlaceholder": "z. B. Mir tuusched d Gschänk am Heiligabig nach em Ässe!",
    "people.heading": "Wer macht mit?",
    "people.hint": "Alli iiträge, au dich sälber. Es bruucht mindestens 3 Lüüt.",
    "people.placeholder": "Name",
    "people.add": "+ Person dezuefüege",
    "people.remove": "Entferne",
    "rules.heading": "Wer söll sich nöd gägesiitig zieh?",
    "rules.hint": "Zum Biispiel Pärli oder Lüüt, wo zäme wohned. Freiwillig.",
    "rules.add": "+ Regle dezuefüege",
    "rules.and": "und",
    "rules.choose": "Uuswähle…",
    submit: "Näme zieh",
    drawing: "Am Zieh…",

    "created.heading": "Näme zoge",
    "created.share": "De Link mit allne teile, wo mitmached",
    "created.shareHint":
      "Per WhatsApp oder Mail schicke. Alli wähled ihre Name, legged e PIN fescht und gsehnd, wem sie öppis schänked.",
    "created.openAdmin": "Organisationssiite uufmache",

    "event.whoAreYou": "Wer bisch du?",
    "event.pinSet": "PIN gsetzt",
    "event.choosePin": "Hoi {name}! Wähl e PIN",
    "event.choosePinHint":
      "4 bis 8 Ziffere. Du bruuchsch sie, zum spöter nomal luege. Nimm also eini, wo du dir chasch merke.",
    "event.pin": "PIN",
    "event.pinConfirm": "PIN widerhole",
    "event.setPin": "PIN speichere und ufdecke",
    "event.enterPin": "Willkomme zrugg, {name}",
    "event.enterPinHint": "Gib dini PIN ii, zum nomal luege.",
    "event.reveal": "Zeig, wem ich öppis schänke",
    "event.notYou": "← Nöd {name}?",
    "event.forgot": "PIN vergässe? Wer s Wichtle organisiert, cha sie zruggsetze.",
    "event.tapToOpen": "Tippe zum Uufmache",
    "event.youAreSanta": "{name}, du beschänksch",
    "event.budget": "Budget: {amount}",
    "event.date": "Gschänkli-Tuusch: {date}",
    "event.keepSecret": "Pssst, nüt verrate.",
    "event.hide": "Verstecke und zuemache",

    "wish.theirsHeading": "Gschänk-Tipp vo {name}",
    "wish.theirsEmpty": "{name} hät no kein Tipp hinterlah. Lueg spöter nomal ine, er chunnt dänn da ane.",
    "wish.mineHeading": "Din Gschänk-Tipp",
    "wish.mineHint":
      "Din Wichtel gseht das, aber du erfahrsch nöd, wer's isch. Idee, Grössene, Hobbys oder was du lieber nöd wetsch. Du chasch es jederziit ändere.",
    "wish.placeholder": "z. B. Ich ha gern Brättspiil und dunkli Schoggi. Schuegrössi 42. Bitte kei Tasse meh!",
    "wish.save": "Tipp speichere",
    "wish.saved": "Gspeicheret! Din Wichtel gseht en jetzt.",

    "admin.heading": "Organisationssiite",
    "admin.privacy": "Die Siite zeigt nie, wer wen zoge hät. Du chasch also sälber mitmache.",
    "admin.shareLink": "Link zum Teile",
    "admin.progress": "{done} vo {total} händ scho glueget",
    "admin.waiting": "No nöd uufgmacht",
    "admin.opened": "Uufgmacht am {date}",
    "admin.stale": "Hät di alt Ziehig gseh. Muess nomal luege",
    "admin.locked": "Gsperrt (z vill falschi PINs)",
    "admin.hasWish": "Gschänk-Tipp hinterlah",
    "admin.reset": "PIN zruggsetze",
    "admin.confirmReset": "Sicher? Zruggsetze",
    "admin.resetDone": "{name} zruggsetzt. De Name cha jetzt neu gwählt werde.",
    "admin.redrawHeading": "Neu zieh",
    "admin.redrawHint":
      "Zieht für alli neui Näme. Wer scho glueget hät, muess nomal luege. Nur bruuche, wänn öppis schiefgloffe isch.",
    "admin.redraw": "Neu zieh",
    "admin.confirmRedraw": "Ja, für alli neu zieh",
    "admin.redrawDone": "Neui Näme zoge. Säg allne, sie söled nomal luege.",

    "nav.signIn": "Aamälde",
    "chip.date": "Tuusch",
    "chip.budget": "Budget",
    "nav.dashboard": "← Mini Wichtel-Runde",

    "home.eyebrow": "Wiehnacht {year}",
    "countdown.many": "No {n} Mal schlafe bis Wiehnacht",
    "countdown.one": "Nur no eimal schlafe bis Wiehnacht",
    "countdown.today": "Schöni Wiehnachte!",
    "chip.countdown": "Countdown",
    "chip.sleeps": "No {n} Mal schlafe",
    "chip.sleep": "No eimal schlafe",
    "chip.today": "Hüt!",
    "home.title": "Wichtle mit Familie und Fründe",
    "home.create": "Konto erstelle",
    "home.signIn": "Aamälde",
    "home.gotLink": "Häsch en Link übercho? Eifach uufmache. Zum Mitmache bruuchsch kei Konto.",
    "home.why1": "So vill Runde, wie du wotsch: eini für d Familie, eini für d Fründe.",
    "home.why2": "Alli gsehnd nur, wem sie öppis schänked. Nöd emal wer organisiert, cha spicke.",
    "home.why3": "Hinterlah dim Wichtel en Gschänk-Tipp.",
    "dash.hello": "Hoi {name}",
    "dash.lede": "Dini Wichtel-Runde",
    "dash.new": "+ Neui Wichtel-Runde starte",
    "dash.empty":
      "No nüt da. Start e Wichtel-Runde oder mach en Link uuf, wo du übercho häsch, und mach mit dim Konto mit. Sie chunnt dänn da ane.",
    "dash.organiser": "Du organisiersch",
    "dash.youAre": "Du bisch {name}",
    "dash.notJoined": "Du häsch din Name no nöd gwählt",
    "dash.seeMatch": "Zeig, wem ich öppis schänke",
    "dash.pickName": "Min Name wähle",
    "dash.manage": "Organisationssiite",

    "auth.signInTitle": "Aamälde",
    "auth.signUpTitle": "Konto erstelle",
    "auth.recoverTitle": "Passwort zruggsetze",
    "auth.email": "E-Mail",
    "auth.password": "Passwort",
    "auth.newPassword": "Neus Passwort",
    "auth.passwordHint": "Mindestens 8 Zeiche.",
    "auth.displayName": "Din Name",
    "auth.displayNameHint": "Nur für d Begrüessig. I jedere Wichtel-Runde wählsch din Name separat.",
    "auth.signInBtn": "Aamälde",
    "auth.signUpBtn": "Konto erstelle",
    "auth.recoverBtn": "Passwort zruggsetze",
    "auth.toSignUp": "Neu da? Konto erstelle",
    "auth.toSignIn": "Scho es Konto? Aamälde",
    "auth.forgot": "Passwort vergässe?",
    "auth.recoveryCode": "Wiederherstelligscode",
    "auth.recoverHint": "Gib de Wiederherstelligscode ii, wo du bim Erstelle vom Konto gspeicheret häsch.",
    "auth.privacy": "Dini E-Mail-Adrässe bruuched mir nur zum Aamälde. Mir schicked dir nie öppis.",
    "auth.codeTitle": "Speicher din Wiederherstelligscode",
    "auth.codeHint":
      "Wänn du dis Passwort vergisch, chunnsch nur mit dem Code wider i dis Konto. Schriib en uuf oder speicher en i dine Notize. Er wird nöd nomal aazeigt.",
    "auth.codeSaved": "Gspeicheret, wiiter",

    "account.title": "Dis Konto",
    "account.signedInAs": "Aagmäldet als {email}",
    "account.changePassword": "Passwort ändere",
    "account.currentPassword": "Aktuells Passwort",
    "account.save": "Neus Passwort speichere",
    "account.passwordChanged": "Passwort gänderet.",
    "account.recoveryHeading": "Wiederherstelligscode",
    "account.recoveryHint": "Code verlore? Mach en neue. De alt gaht dänn nüme.",
    "account.newCode": "Neue Code mache",
    "account.signOut": "Abmälde",

    "created.next": "Machsch sälber mit?",
    "created.nextHint": "Mach de Link uuf und wähl din Name. Die Runde und ihri Organisationssiite findsch jederziit i dinere Übersicht.",
    "created.join": "Min Name wähle",

    "event.signedInAs": "Aagmäldet als {name}",
    "event.signInPrompt": "Häsch es Konto? Meld dich aa, dänn häsch alli Wichtel-Runde a eim Ort.",
    "event.joined": "Debii",
    "event.joinTitle": "Hoi {name}!",
    "event.joinHint":
      "Mach mit dim Konto ({email}) mit. Wem du öppis schänksch und d Gschänk-Tipps findsch dänn i dinere Übersicht, uf jedem Grät.",
    "event.joinBtn": "Als {name} mitmache",
    "event.usePin": "Für öpper anders? Stattdesse e PIN bruuche",
    "event.orSignIn": "Oder meld dich aa, zum es i dim Konto speichere",
    "event.accountTitle": "{name} macht mit eme Konto mit",
    "event.accountHint":
      "Meld dich als {name} aa, zum luege. Wänn das nöd du gsi bisch: Wer s Wichtle organisiert, cha de Name zruggsetze.",
    "event.accountWrong": "Du bisch als {email} aagmäldet. Das isch nöd s Konto vo {name}.",
    "event.linkHeading": "I dim Konto speichere",
    "event.linkHint": "Aagmäldet als {email}. Verknüpf {name} mit dim Konto, dänn bruuchsch kei PIN meh.",
    "event.linkBtn": "I mim Konto speichere",
    "event.linked": "Gspeicheret! Du findsch es jetzt i dinere Übersicht.",
    "event.manage": "Organisationssiite",

    "admin.signIn": "Meld dich mit em Konto aa, wo die Wichtel-Runde erstellt hät.",
    "admin.viaAccount": "Mit Konto debii",
    "admin.unlink": "Konto löse",
    "admin.deleteHeading": "Wichtel-Runde lösche",
    "admin.deleteHint": "Entfernt sie für alli, inklusiv Ziehig und Gschänk-Tipps. Das cha mer nöd rückgängig mache.",
    "admin.delete": "Lösche",
    "admin.confirmDelete": "Ja, für alli lösche",

    "error.sign_in_required": "Bitte zerscht aamälde.",
    "error.bad_credentials": "E-Mail oder Passwort falsch.",
    "error.too_many_attempts": "Z vill falschi Versüech. Bitte i 15 Minute nomal probiere.",
    "error.email_taken": "Mit dere E-Mail gits scho es Konto. Probier dich aazmälde.",
    "error.invalid_email": "Bitte e gültigi E-Mail-Adrässe iigeh.",
    "error.invalid_display_name": "Bitte din Name iigeh (höchstens 40 Zeiche).",
    "error.weak_password": "S Passwort bruucht mindestens {min} Zeiche.",
    "error.bad_recovery": "E-Mail und Wiederherstelligscode passed nöd zäme.",
    "error.bad_password": "S aktuelle Passwort isch falsch.",
    "error.already_joined": "Dis Konto hät i dere Wichtel-Runde scho en Name.",
    "error.account_claim": "De Name isch mit eme Konto verknüpft. Meld dich mit dem Konto aa.",
    "siteAdmin.link": "Websiite-Verwaltig",
    "siteAdmin.title": "Websiite-Verwaltig",
    "siteAdmin.lede": "Alli Wichtel-Runde und Konte uf dere Websiite.",
    "siteAdmin.search": "Nach Name oder E-Mail sueche",
    "siteAdmin.events": "Wichtel-Runde ({n})",
    "siteAdmin.users": "Konte ({n})",
    "siteAdmin.by": "Vo {name} ({email})",
    "siteAdmin.noOwner": "S Konto vo de Organisation gits nüme",
    "siteAdmin.joined": "{joined} vo {people} händ ihre Name gwählt",
    "siteAdmin.open": "Uufmache",
    "siteAdmin.since": "Debii sit {date}",
    "siteAdmin.organising": "Organisiert {n}",
    "siteAdmin.none": "Nüt gfunde.",
    "admin.organisedBy": "Organisiert vo {name} ({email})",
    "admin.drawHeading": "Alli Zueteilige",
    "admin.drawHint":
      "Nur für d Websiite-Verwaltig sichtbar. Wänn du sälber mitmachsch, verdirbsch dir demit d Überraschig.",
    "admin.showDraw": "Alli Zueteilige zeige",
    "admin.hideDraw": "Zueteilige verstecke",
    "admin.noHint": "{name} hät kein Tipp hinterlah",
    "share.whatsapp": "WhatsApp",
    "share.qr": "QR-Code",
    "share.hideQr": "QR-Code verstecke",
    "share.qrHint": "Mit de Handy-Kamera scanne.",
    "share.invite": "Du bisch iiglade zum Wichtle „{name}“! Mach de Link uuf, wähl din Name und lueg, wem du öppis schänksch: {url}",
    "admin.remindHeading": "Erinnerig schicke",
    "admin.remindHint": "E fertigi Nachricht mit allne, wo no nöd glueget händ.",
    "admin.remindText": "Erinnerig fürs Wichtle „{name}“: {names}, bitte mached de Link uuf und wähled eue Name: {url}",
    "admin.remindAllDone": "Alli händ scho glueget.",
    "admin.copyReminder": "Nachricht kopiere",
    "admin.edit": "Details und Lüüt bearbeite",
    "admin.copyHeading": "Nächscht Jahr nomal",
    "admin.copyHint": "Macht e Kopie mit de gliiche Lüüt und Regle, es Jahr spöter. Niemer überchunnt di gliich Person wie das Jahr, wänn d Regle das zuelönd.",
    "admin.copy": "Für nächscht Jahr kopiere",
    "admin.avoidsLastYear": "Die Ziehig vermeidet d Paar vom letschte Jahr.",
    "edit.heading": "{name} bearbeite",
    "edit.save": "Änderige speichere",
    "edit.saving": "Am Speichere…",
    "edit.redrawTitle": "Das bruucht e neui Ziehig",
    "edit.redrawAdded": "Neu debii: {names}.",
    "edit.redrawRemoved": "Nüme debii: {names}. Ihri Tipps und Nachrichte werded glöscht.",
    "edit.redrawRules": "D Regle händ sich gänderet.",
    "edit.redrawHint": "Alli überchömed e neui Zueteilig, und wer scho glueget hät, muess nomal luege.",
    "edit.confirm": "Speichere und neu zieh",
    "edit.saved": "Änderige gspeicheret.",
    "edit.savedRedrawn": "Gspeicheret und neu zoge. Säg allne, sie söled nomal luege.",
    "event.bought": "Ich ha s Gschänk scho",
    "event.calendar": "In Kaländer iiträge",
    "msg.askHeading": "{name} anonym öppis frage",
    "msg.askHint": "{name} gseht dini Frage vo „dim Wichtel“, nie din Name.",
    "msg.santaHeading": "Nachrichte vo dim Wichtel",
    "msg.santaEmpty": "Din Wichtel cha dir da Frage stelle. Du chasch antworte, ohni z erfahre, wer's isch.",
    "msg.you": "Du",
    "msg.yourSanta": "Din Wichtel",
    "msg.placeholderAsk": "z. B. Was isch dini Lieblingsfarb?",
    "msg.placeholderReply": "Schriib e Antwort…",
    "msg.send": "Schicke",
    "dash.bought": "Gschänk kauft",
    "dash.past": "Früecheri Jahr",
    "field.ideasHeading": "Gschänk-Idee",
    "field.ideas": "De Schmutzli Gschänk-Idee la sueche",
    "field.ideasHint": "Git jedem Wichtel en Chnopf, wo de Schmutzli i d Läde go poschte schickt: Er bringt würklichi Gschänk, wo zum Tipp und zum Budget passed. De Schmutzli isch KI (Claude vo Anthropic) und weiss nume de Tipp, s Budget und s Land. Nie en Name. Isch uus, bis du's aachrüüzlisch.",
    "field.country": "Läde i",
    "ideas.heading": "Kei Ahnig, was du {name} söllsch schänke?",
    "ideas.hint": "De Schmutzli gaht für dich i d Läde i {country} und bringt es paar Gschänk zrugg, wo zum Tipp vo {name} und zu dim Budget passed. Er nimmt nume de Tipp und s Budget mit, nie en Name.",
    "ideas.find": "De Schmutzli go poschte schicke",
    "ideas.searching": "De Schmutzli isch am Poschte… in ere Minute isch er zrugg.",
    "ideas.note": "Gfunde vom Schmutzli (also vo de KI) am {date}. Priise chönd ändere, lueg drum nomal, bevor du chaufsch.",
    "ideas.noHint": "Sobald {name} en Gschänk-Tipp gschribe hät, cha de Schmutzli für dich go poschte.",
    "error.ideas_off": "De Schmutzli hilft bi dere Wichtel-Runde nöd mit.",
    "error.ideas_unavailable": "De Schmutzli isch uf dere Siite nöd iigrichtet.",
    "error.no_hint": "Es git no kein Gschänk-Tipp, wo de Schmutzli chönnt mitnäh.",
    "error.ideas_limit": "De Schmutzli isch hüt scho drü Mal für dich go poschte. Morn gaht er wider.",
    "error.ideas_busy": "De Schmutzli macht grad Znüni-Pause. Probier's spöter wider.",
    "error.ideas_timeout": "De Schmutzli hät sich i de Läde verloffe. Probier's nomal.",
    "error.ideas_failed": "Bim Poschte isch öppis schiefgange. Probier's nomal.",
    "error.ideas_none": "De Schmutzli isch mit lääre Händ zruggcho. Probier's spöter nomal, oder frög nach emene gnaueren Tipp.",
    "error.invalid_country": "Bitte wähl es Land us de Lischte.",
    "privacy.ideasHeading": "Gschänk-Idee",
    "privacy.ideas": "Nume wänn d Organisatorin oder de Organisator sie iischaltet: Wänn en Wichtel uf „Gschänk-Idee sueche“ drückt, gönd de Gschänk-Tipp, s Budget, d Währig und s Land a Claude vo Anthropic, wo im Internet nach Produkt suecht. Kei Näme und kei E-Mail-Adrässe. D Idee wärded bi de Wichtel-Runde gspeicheret, so suecht's bim zweite Mal nöd nomal.",
    "dash.gaveTo": "Du häsch {name} beschänkt",
    "dash.gotFrom": "Din Wichtel isch {name} gsi",
    "dash.open": "Aaluege",
    "reveal.heading": "Di grossi Uflösig",
    "reveal.hint": "Jetzt isch es uus: wer hät wer gha.",
    "reveal.show": "Zeig, wer wer gha hät",
    "reveal.hide": "Wider versteckle",
    "reveal.yourSanta": "Din Wichtel isch gsi",
    "thanks.heading": "Säg dim Wichtel Merci",
    "thanks.headingNamed": "Säg {name} Merci",
    "thanks.hint": "Dis Merci gaht a die Person, wo dis Gschänk poschtet hät. Wer das isch, erfahrsch trotzdem nöd.",
    "thanks.hintNamed": "Dis Merci gaht a {name}.",
    "thanks.placeholder": "Merci vielmal für…",
    "thanks.save": "Merci schicke",
    "thanks.saved": "Gschickt. Du chasch es jederziit ändere.",
    "thanks.from": "Es Merci vo {name}",
    "offline.banner": "Du bisch offline. Das isch d Kopie, wo uf dim Grät gspeicheret isch.",
    "admin.hints": "{done} vo {total} händ en Gschänk-Tipp hinterlah",
    "admin.hintsRemindHeading": "Nach Gschänk-Tipps frage",
    "admin.hintsRemindHint": "E fertigi Nachricht für alli, wo debi sind, aber no kein Tipp hinterlah händ.",
    "admin.hintsRemindText": "Erinnerig für üsers Wichtle \"{name}\": {names}, schriibed bitte en Gschänk-Tipp, dass eue Wichtel weiss, was er öich söll poschte: {url}",
    "admin.bigRevealHeading": "Di grossi Uflösig",
    "admin.bigRevealHint": "Zeig allne uf de Wichtel-Siite, wer wer gha hät. Passt guet, wänn d Gschänk uuspackt sind. Du chasch es wider versteckle.",
    "admin.bigRevealOn": "Uflöse, wer wer gha hät",
    "admin.bigRevealConfirm": "Ja, allne zeige",
    "admin.bigRevealOff": "Wider versteckle",
    "admin.bigRevealIsOn": "Alli gsehnd, wer wer gha hät.",
    "error.too_early": "Es Merci chasch schicke, wänn s Datum vom Tuusch verbii isch.",
    "privacy.offlineHeading": "Uf dim Grät",
    "privacy.offline": "Wänn du aagmäldet bisch, wird d Siite, wo du nach em Gschänk-Uufmache gsehsch, au uf dim Grät gspeicheret. So gaht sie au ohni Empfang. Abmälde löscht sie.",
    "account.deleteHeading": "Mis Konto lösche",
    "account.deleteHint":
      "Löscht dis Konto; dini Näme, Tipps und Nachrichte i allne Wichtel-Runde; und d Runde, wo du organisiersch, für alli. Das cha mer nöd rückgängig mache.",
    "account.delete": "Mis Konto lösche",
    "account.confirmDelete": "Ja, alles lösche",
    "siteAdmin.backupHeading": "Backup",
    "siteAdmin.backupHint":
      "Alles (Wichtel-Runde, Konte, Tipps, Nachrichte) als eini Datei abelade. Bewahr si privat uf: Es sind d Date vo allne drin.",
    "siteAdmin.download": "Backup abelade",
    "siteAdmin.restore": "Us emne Backup widerherstelle…",
    "siteAdmin.restoreHint": "Schriibt alli Iiträg us de Datei zrugg. Neueri Iiträg, wo nöd i de Datei sind, bliibed.",
    "siteAdmin.restored": "{n} Iiträg widerhergstellt.",
    "footer.privacy": "Dateschutz",
    "privacy.title": "Dateschutz",
    "privacy.lede": "E chliini, privati Wichtel-Siite für Familie und Fründe. Da staht, was sie speicheret und werum.",
    "privacy.storeHeading": "Was gspeicheret wird",
    "privacy.store":
      "Wänn du es Konto machsch: din Name und dini E-Mail. D E-Mail bruuched mir nur zum Aamälde; d Siite schickt nie Mails. Passwörter, PINs und Wiederherstelligscodes sind nur als sicheri Hashes gspeicheret. Dezue d Wichtel-Runde, wo du iirichtisch oder mitmachsch, d Ziehig, Gschänk-Tipps und anonymi Nachrichte.",
    "privacy.seeHeading": "Wer gseht was",
    "privacy.see":
      "Du gsehsch nur, wem du öppis schänksch. Wer organisiert, gseht, wer scho glueget hät, aber nie d Ziehig. D Websiite-Verwaltig cha alles gseh, zum hälfe, wänn öppis schiefgaht.",
    "privacy.cookieHeading": "Cookies",
    "privacy.cookie":
      "Eis Cookie, damit du aagmäldet bliibsch, und din Browser merkt sich d Sprach. Kei Tracking, kei Wärbig, kei Analyse. D Schrifte chömed vo dere Siite, nöd vo Google.",
    "privacy.deleteHeading": "Dini Date lösche",
    "privacy.delete":
      "Du chasch dis Konto und alles, wo dezueghört, jederziit uf dinere Konto-Siite lösche. Wer organisiert, cha e Wichtel-Runde für alli lösche.",
    "privacy.hostHeading": "Hosting",
    "privacy.host": "D Siite lauft uf Netlify. Netlify speicheret d Date und füehrt normali Server-Logs.",
    "error.invalid_message": "Bitte zerscht e Nachricht schriibe.",
    "error.message_too_long": "Nachrichte dörfed höchstens {max} Zeiche ha.",
    "error.too_many_requests": "Das isch grad chli vill. Bitte wart chli und probier's nomal.",
    "error.redraw_required": "Die Änderig bruucht e neui Ziehig.",
    "error.invalid_backup": "Die Datei isch kei Wichtle-Backup.",
    "error.invalid_name": "Bitte gib em Aalass en Name.",
    "error.too_few": "Es bruucht mindestens 3 Lüüt.",
    "error.too_many": "Maximal 50 Lüüt sind möglich.",
    "error.duplicate_name": "Jede Name darf nur eimal vorcho: {name}",
    "error.invalid_participant": "Näme dörfed höchstens 40 Zeiche lang si.",
    "error.invalid_budget": "S Budget muess e Zahl zwüsche 0 und 10'000 si.",
    "error.invalid_date": "Bitte es gültigs Datum iigeh.",
    "error.invalid_exclusion": "Bitte di unvollständig Regle ergänze oder lösche.",
    "error.impossible_draw": "Mit dene Regle gaht kei Ziehig. Lösch e Regle.",
    "error.network": "Server nöd erreichbar. Bitte Verbindig prüefe und nomal probiere.",
    "error.not_found": "De Aalass gits nöd. Bitte de Link prüefe.",
    "error.unknown_participant": "De Name ghört nüme zum Aalass. Bitte d Siite neu lade.",
    "error.wrong_pin": "Falschi PIN. No {attemptsLeft} Versüech.",
    "error.locked": "Z vill falschi Versüech. Wer s Wichtle organisiert, cha dini PIN zruggsetze.",
    "error.already_claimed":
      "Für de Name isch scho e PIN gsetzt worde. Wänn das nöd du gsi bisch, cha mer sie zruggsetze. Frag eifach, wer s Wichtle organisiert.",
    "error.not_claimed": "Für de Name gits no kei PIN.",
    "error.invalid_pin": "D PIN muess 4 bis 8 Ziffere ha.",
    "error.pin_mismatch": "D PINs stimmed nöd überii.",
    "error.unauthorized": "Nur wer s Wichtle organisiert, cha die Siite uufmache.",
    "error.invalid_wish": "Bitte de Tipp als Text iigeh.",
    "error.wish_too_long": "De Tipp darf höchstens {max} Zeiche lang si.",
    "error.invalid_currency": "Bitte e Währig us de Lischte wähle.",
    "error.generic": "Öppis isch schiefgloffe. Bitte nomal probiere.",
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
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch {}
  },
};

// Offline copies of reveal pages (signed-in accounts only), so "who did I get?" works without signal.
const SAVED_PREFIX = "ss:saved:";
export const savedReveal = {
  get: (eventId) => local.get(SAVED_PREFIX + eventId),
  set: (eventId, value) => local.set(SAVED_PREFIX + eventId, value),
  clearAll() {
    try {
      for (const k of Object.keys(localStorage)) if (k.startsWith(SAVED_PREFIX)) localStorage.removeItem(k);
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

/** @param {string} selector @returns {HTMLInputElement[]} */
const all = (selector) => [...document.querySelectorAll(selector)].map((el) => /** @type {HTMLInputElement} */ (el));

function applyLang() {
  document.documentElement.lang = lang === "de" ? "gsw-CH" : "en";
  all("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  all("[data-i18n-placeholder]").forEach((el) => (el.placeholder = t(el.dataset.i18nPlaceholder)));
  all("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  const title = /** @type {HTMLElement | null} */ (document.querySelector("[data-title]"));
  document.title = title ? `${t(title.dataset.title)} · ${t("appTitle")}` : t("appTitle");
}

export function initPage() {
  // Keeps the pages and scripts on the device so they open without signal.
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  all("[data-lang]").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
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

// Züritüütsch weekday and month names (Intl only knows Standard German).
const ZH_DAYS = ["Sunntig", "Mäntig", "Ziischtig", "Mittwuch", "Dunschtig", "Fritig", "Samschtig"];
const ZH_MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "Auguscht", "Septämber", "Oktober", "Novämber", "Dezämber"];
const ZH_MONTHS_SHORT = ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sept.", "Okt.", "Nov.", "Dez."];

export function formatDate(iso, withTime = false) {
  if (!iso) return "";
  if (lang === "de") {
    const d = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Date(`${iso}T12:00:00`) : new Date(iso);
    if (withTime) {
      const time = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
      return `${d.getDate()}. ${ZH_MONTHS_SHORT[d.getMonth()]}, ${time}`;
    }
    return `${ZH_DAYS[d.getDay()]}, ${d.getDate()}. ${ZH_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  }
  // Plain dates ("2026-12-24") are calendar days; parse them as local, not UTC.
  const d = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? new Date(`${iso}T12:00:00`) : new Date(iso);
  /** @type {Intl.DateTimeFormatOptions} */
  const opts = withTime
    ? { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }
    : { weekday: "long", day: "numeric", month: "long", year: "numeric" };
  return d.toLocaleString(lang === "de" ? "de-CH" : "en-GB", opts);
}

// Keep in sync with CURRENCIES in lib/api.mjs.
// Countries for local shops in gift ideas (the same list as lib/ideas.mjs).
export const COUNTRIES = ["CH", "DE", "AT", "FR", "IT", "NL", "BE", "ES", "IE", "GB", "US", "CA", "AU", "NZ", "SE", "NO", "DK", "PL", "CZ", "JP", "IN", "ZA"];
const COUNTRY_BY_CURRENCY = { CHF: "CH", EUR: "DE", GBP: "GB", USD: "US", CAD: "CA", AUD: "AU", NZD: "NZ", SEK: "SE", NOK: "NO", DKK: "DK", PLN: "PL", CZK: "CZ", JPY: "JP", INR: "IN", ZAR: "ZA" };
export const countryForCurrency = (currency) => COUNTRY_BY_CURRENCY[currency] ?? "CH";

// How a country reads in a sentence ("shops in the UK", "i Läde i de Schwiiz").
const COUNTRY_IN_SENTENCE = {
  en: { GB: "the UK", US: "the US", NL: "the Netherlands", CZ: "Czechia" },
  de: { CH: "de Schwiiz", DE: "Dütschland", AT: "Öschtriich", FR: "Frankriich", IT: "Italie", NL: "Holland", BE: "Belgie",
    ES: "Spanie", IE: "Irland", GB: "England", US: "de USA", CA: "Kanada", AU: "Auschtralie", NZ: "Neuseeland", SE: "Schwede",
    NO: "Norwege", DK: "Dänemark", PL: "Pole", CZ: "Tschechie", JP: "Japan", IN: "Indie", ZA: "Südafrika" },
};
/** @param {string} code */
export const countryInSentence = (code) => COUNTRY_IN_SENTENCE[lang]?.[code] ?? countryName(code);

/** @param {string} code */
export function countryName(code) {
  try {
    return new Intl.DisplayNames([lang === "de" ? "de-CH" : "en-GB"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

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

export function copyField(text, label = t("admin.shareLink")) {
  const input = h("input", { type: "text", readonly: true, value: text, "aria-label": label, onfocus: (e) => e.target.select() });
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

// ---------- links, sharing, calendar ----------

// Turns http(s) links in plain text into clickable links; everything else stays text.
export function linkify(text) {
  const out = [];
  let last = 0;
  for (const m of text.matchAll(/https?:\/\/[^\s<>"]+/g)) {
    let raw = m[0].replace(/[.,!?;:)\]]+$/, "");
    let url;
    try {
      url = new URL(raw);
    } catch {
      continue;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") continue;
    out.push(text.slice(last, m.index));
    const label = (url.hostname.replace(/^www\./, "") + url.pathname.replace(/\/$/, "")).slice(0, 42);
    out.push(h("a", { href: url.href, target: "_blank", rel: "noopener noreferrer nofollow ugc" }, label.length >= 42 ? `${label}…` : label));
    last = m.index + raw.length;
  }
  out.push(text.slice(last));
  return out.filter((x) => x !== "");
}

let qrLoading = null;
function loadQr() {
  qrLoading ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "/vendor/qrcode.js";
    s.onload = () => resolve(/** @type {any} */ (window).qrcode);
    s.onerror = reject;
    document.head.append(s);
  });
  return qrLoading;
}

// Link box with Copy, native Share, WhatsApp (with a ready-made message) and a QR code toggle.
export function shareBox(url, message) {
  const qrBox = h("div", { class: "qr", hidden: true });
  const qrBtn = h("button", {
    type: "button",
    class: "btn secondary",
    onclick: async () => {
      if (!qrBox.hidden) {
        qrBox.hidden = true;
        qrBtn.textContent = t("share.qr");
        return;
      }
      const qrcode = await loadQr();
      const qr = qrcode(0, "M");
      qr.addData(url);
      qr.make();
      qrBox.innerHTML = qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
      qrBox.append(h("p", { class: "hint center" }, t("share.qrHint")));
      qrBox.hidden = false;
      qrBtn.textContent = t("share.hideQr");
    },
  }, t("share.qr"));
  const whatsapp = h("a", {
    class: "btn secondary",
    href: `https://wa.me/?text=${encodeURIComponent(message)}`,
    target: "_blank",
    rel: "noopener",
  }, t("share.whatsapp"));
  const field = copyField(url);
  field.append(whatsapp, qrBtn);
  return h("div", {}, field, qrBox);
}

export async function copyText(text, button) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = h("textarea", { value: text, style: "position:fixed;opacity:0" });
    document.body.append(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  if (button) {
    const label = button.textContent;
    button.textContent = t("copied");
    setTimeout(() => (button.textContent = label), 1800);
  }
}

// Downloads an all-day calendar entry (.ics) for the exchange date.
export function downloadCalendar({ id, name, date, url }) {
  const esc = (v) => String(v).replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
  const day = date.replace(/-/g, "");
  const next = new Date(`${date}T12:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Secret Santa//EN", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${id}@secret-santa`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${day}`,
    `DTEND;VALUE=DATE:${next.toISOString().slice(0, 10).replace(/-/g, "")}`,
    `SUMMARY:${esc(name)}`,
    `DESCRIPTION:${esc(url)}`,
    `URL:${url}`,
    "END:VEVENT", "END:VCALENDAR", "",
  ].join("\r\n");
  const a = h("a", {
    href: URL.createObjectURL(new Blob([ics], { type: "text/calendar" })),
    download: `${name.replace(/[^\p{L}\p{N} -]/gu, "").trim() || "secret-santa"}.ics`,
  });
  document.body.append(a);
  a.click();
  a.remove();
}

// ---------- API ----------

export class ApiError extends Error {
  constructor(code, data = {}) {
    super(code);
    this.code = code;
    this.data = data;
  }
}

/**
 * Calls the API. Throws an ApiError with the server's error code (or "network" when offline).
 * @param {string} path
 * @param {{ method?: string, body?: object }} [options]
 */
export async function api(path, { method = "GET", body } = {}) {
  /** @type {Record<string, string>} */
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
