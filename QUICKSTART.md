# ⚡ Quick Start - 5 Minutes

> Pour ceux qui veulent juste commencer rapidement

---

## 📋 Qu'est-ce qui a été fait?

**6 étapes implémentées complètement:**

1. ✅ **Base de connaissances créée** (`backend/app/chatbot.py`)
   - 7 classes avec descriptions patient-friendly
2. ✅ **Schéma mis à jour** (`schemas.py`)
   - Paramètre `mode` ajouté
3. ✅ **Backend modifié** (`routes/chat.py`)
   - Fonction `_build_explanation_system_instruction()`
   - Endpoint `/api/chat` supporte `mode="explanation"`
4. ✅ **Frontend API mise à jour** (`services/api.js`)
   - `sendChatMessage()` accepte `mode` parameter
5. ✅ **Frontend auto-trigger** (`ChatPanel.jsx`)
   - `useEffect 2` déclenche explication auto
6. ✅ **Code complet et commenté**
   - 5 fichiers modifiés/créés
   - 0 erreurs de syntaxe

---

## 🚀 Démarrer Maintenant (5 min)

### Backend ✅

```bash
cd backend
python run.py  # ou: uvicorn app.main:app --reload
```

### Frontend ✅

```bash
cd frontend
npm run dev
```

### Tester ✅

1. Ouvrir `http://localhost:5173`
2. Upload image + métadonnées
3. Observer l'explication auto-générée dans ChatPanel

---

## 📄 Lire Dans Cet Ordre

1. **`README_CHATBOT.md`** (5 min) ← Start here
2. **`IMPLEMENTATION_SUMMARY.md`** (10 min)
3. **`EXAMPLE_RESPONSES.md`** (10 min)
4. **`TESTING_GUIDE.md`** (30 min)

---

## 🔥 Points Clés

| Quoi                   | Où                           | Pourquoi                            |
| ---------------------- | ---------------------------- | ----------------------------------- |
| **Base connaissances** | `backend/app/chatbot.py`     | Données cliniques pour 7 classes    |
| **Mode explication**   | `routes/chat.py`             | Déclenche prompt structuré          |
| **Auto-trigger**       | `ChatPanel.jsx` useEffect 2  | Explication sans action utilisateur |
| **4-sections**         | `build_explanation_prompt()` | Format structuré patient-friendly   |

---

## ✅ Vérifications Rapides

- [ ] Pas d'erreurs JS (Console F12)
- [ ] Pas d'erreurs Python (Backend logs)
- [ ] Mode="explanation" envoie dans `/api/chat`
- [ ] Réponse contient 4 sections
- [ ] Explication apparaît automatiquement

---

## 🎯 Cas de Test Rapide

### Test 1: Mélanome (Malin)

- Confidence: 87%
- Attendu: "URGENT 1-2 semaines"
- ✅ Résultat?

### Test 2: Naevus (Bénin)

- Confidence: 93%
- Attendu: "Rassuring, pas urgent"
- ✅ Résultat?

### Test 3: Confiance Basse

- Confidence: 41%
- Attendu: "Biopsie requise"
- ✅ Résultat?

---

## 📊 Summary

| Métrique         | Valeur                 |
| ---------------- | ---------------------- |
| Files Touched    | 5                      |
| Lines Added      | ~200                   |
| New Dependencies | 0                      |
| Status           | ✅ READY               |
| Tests Required   | 3 (voir TESTING_GUIDE) |
| Time to Deploy   | ~30 min                |

---

## 🚀 Next Steps

1. Test local (5 min)
2. Read full docs (30 min)
3. Deploy staging (10 min)
4. Test complet (30 min)
5. Deploy production (5 min)

**Total: ~1.5 heures**

---

C'est tout! 🎉

Pour plus de détails → Ouvrir `README_CHATBOT.md`
