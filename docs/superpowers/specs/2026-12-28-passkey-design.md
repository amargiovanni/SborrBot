# Passkey per il pannello

**Scopo.** Il pannello era protetto da una sola password. Le passkey resistono a phishing e tentativi a raffica.

**Regole.**
- Senza passkey registrate, la password apre solo la pagina di registrazione.
- Con almeno una passkey si entra solo con quella. Password + codice di recupero (10, monouso) apre solo la registrazione di una nuova.
- RP ID = host esatto del pannello; verifica dell'utente richiesta (volto, dito o PIN).
- Aggiungere o togliere passkey richiede un accesso di meno di 10 minuti; l'ultima non si toglie.

**Alternative.** Passkey come secondo fattore dopo la password: scartata, resta una password da digitare senza guadagno rilevante. Cloudflare Access davanti al Worker: scartato, sposta l'accesso fuori dall'app. Scelta: passkey al posto della password, con `@simplewebauthn` (niente crittografia scritta a mano).

**Non fatto.** Più utenti, attestazione dei dispositivi.
