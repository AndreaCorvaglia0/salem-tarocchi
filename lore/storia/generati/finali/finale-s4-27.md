---
# generato da scripts/lore.mjs, non modificare a mano
tipo: "finale"
nome: "s4: Il tuo segno direbbe {birthCard}. Stasera la tua …"
dove: "sessions.js#s4"
condizione: "hasBirth true"
si_guadagna:
  - { serve: "hasBirth true", dove: "stato del gioco" }
---

Una variante del finale in `s4` (sessions.js).

- se hasBirth true: Il tuo segno direbbe {birthCard}. Stasera la tua carta è {yourCard}. Nessuna delle due è …

Si legge all'indietro: ogni voce di `si_guadagna` dice dove la condizione si conquista.
