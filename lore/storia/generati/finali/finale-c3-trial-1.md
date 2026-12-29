---
# generato da scripts/lore.mjs, non modificare a mano
tipo: "finale"
nome: "c3.trial: "
dove: "end.js#c3.trial"
condizione: "(flag trial.won o flag trial.lost)"
si_guadagna:
  - { serve: "flag trial.won", dove: "end.js#c3.hearing" }
  - { serve: "flag trial.lost", dove: "end.js#c3.hearing" }
---

Una variante del finale in `c3.trial` (end.js).

- se (flag trial.won o flag trial.lost): 
- altrimenti: (un'altra variante, vedi sotto)

Si legge all'indietro: ogni voce di `si_guadagna` dice dove la condizione si conquista.
