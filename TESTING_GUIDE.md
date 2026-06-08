# 🧪 Guide de Test Complet - Chatbot Explicatif MelanoScan

## 📋 Pré-requisits de Test

- [ ] Backend running: `python run.py` (ou `uvicorn app.main:app --reload`)
- [ ] Frontend running: `npm run dev`
- [ ] Backend DB connectée et vide (ou avec données de test)
- [ ] GEMINI_API_KEY configurée dans `backend/.env`
- [ ] Utilisateur authentifié (token valide) - ou test sans auth si public

---

## 🚀 Test 1: Vérifier l'Intégration Backend (Postman/cURL)

### Étape 1A: Créer une analyse (upload image)

**Endpoint**: `POST http://localhost:8000/api/diagnostics`

**Headers**:

```
Authorization: Bearer <your-token>  (si requis)
```

**Body**: `multipart/form-data`

```
file: <select-image-file>
age: 52
sex: male
lesion_localization: back
```

**Réponse attendue (Status 200)**:

```json
{
  "id": 123,
  "predicted_class": "mel",
  "confidence": 0.875,
  "probabilities": {
    "nv": 0.05,
    "mel": 0.875,
    "bkl": 0.02,
    "bcc": 0.01,
    "akiec": 0.02,
    "vasc": 0.025,
    "df": 0.025
  },
  "metadata": {
    "age": 52,
    "sex": "male",
    "localization": "back",
    "filename": "..."
  },
  "image_url": "/uploads/images/...",
  "gradcam_url": "/uploads/gradcam/..."
}
```

💾 **Notez l'`id` obtenu** (ex: 123) pour étape suivante.

---

### Étape 1B: Tester mode="explanation" (NOUVELLE FONCTIONNALITÉ)

**Endpoint**: `POST http://localhost:8000/api/chat`

**Headers**:

```
Authorization: Bearer <your-token>
Content-Type: application/json
```

**Body**:

```json
{
  "message": "",
  "analysis_id": 123,
  "detected_class": "mel",
  "history": [],
  "mode": "explanation"
}
```

**Réponse attendue (Status 200)**:

```json
{
  "reply": "**1. Ce qu'est cette lésion**\nLe mélanome est une tumeur maligne...\n\n**2. Niveau de risque**\nCatégorie: MALIN\nJustification: Le modèle a détecté une pattern...\n\n**3. Analyse personnalisée pour ce patient**\nVous avez 52 ans...\n\n**4. Prochaines étapes recommandées**\nDélai: Consultez un dermatologue dans les 1-2 semaines...",
  "analysis_id": 123,
  "context_loaded": true
}
```

✅ **Vérifications**:

- [ ] Réponse contient **4 sections claires** (Ce qu'est | Niveau de risque | Analyse personnalisée | Prochaines étapes)
- [ ] Mention du niveau de confiance (87.5%)
- [ ] Personnalisation pour âge 52, sexe male, localisation back
- [ ] Urgence appropriée pour mélanome ("1-2 semaines")
- [ ] Pas de jargon excessif

---

### Étape 1C: Tester mode="explanation" avec confiance < 60%

**Body**:

```json
{
  "message": "",
  "analysis_id": 123,
  "detected_class": "nv",
  "history": [],
  "mode": "explanation"
}
```

✅ **Vérifications supplémentaires**:

- [ ] Réponse inclut avertissement "Biopsie requise"
- [ ] Ton informatif (pas dramatisé) pour classe bénigne

---

### Étape 1D: Tester mode="chat" (conversationnel normal)

**Body**:

```json
{
  "message": "Que dois-je faire concernant cette lésion ?",
  "analysis_id": 123,
  "detected_class": "mel",
  "history": [],
  "mode": "chat"
}
```

✅ **Vérifications**:

- [ ] Réponse conversationnelle (pas nécessairement 4-sections)
- [ ] Répond à la question utilisateur
- [ ] Inclut contexte clinique de l'analyse

---

## 🖥️ Test 2: Vérifier l'Intégration Frontend (Browser)

### Étape 2A: Navigation simple

1. Ouvrir `http://localhost:5173` (ou port Vite)
2. Authentifier (Login/Register)
3. Accéder à Dashboard

✅ **Vérifications**:

- [ ] Page charges sans erreurs JS (F12 → Console)
- [ ] ChatPanel visible à droite de PredictionResults

---

### Étape 2B: Déclencher auto-explication

1. **Upload image** + métadonnées dans Dashboard

   - Âge: 52
   - Sexe: male
   - Localisation: back
   - Image: [select .jpg/.png]

2. **Cliquer "Lancer l'Analyse"**

3. **Observer ChatPanel** (panneau de droite)

   - Message initial: "Contexte chargé pour l'analyse #XYZ..."
   - Indicateur: "Génération de l'explication clinique…"
   - ⏳ Attendre 2-5 secondes (Gemini API call)
   - ✅ Explication 4-sections devrait s'afficher

4. **Vérifier la réponse**:

   ```
   **1. Ce qu'est cette lésion**
   [Définition accessible du mélanome]

   **2. Niveau de risque**
   Catégorie: MALIN
   [Justification basée sur prédiction]

   **3. Analyse personnalisée pour ce patient**
   [Contexte âge/sexe/localisation]

   **4. Prochaines étapes recommandées**
   [Actions concrètes + délai consultation]
   ```

✅ **Vérifications**:

- [ ] Explication générée automatiquement (sans clic utilisateur)
- [ ] 4 sections visibles et structurées
- [ ] Contient âge (52), sexe, localisation
- [ ] Recommande consultation urgente pour mélanome
- [ ] Pas d'erreurs JS (F12 → Console)

---

### Étape 2C: Tester conversation post-explication

1. **Dans le champ de chat**, taper une question:

   ```
   Quel est le pronostic du mélanome ?
   ```

2. **Cliquer envoyer**

3. **Observer réponse conversationnelle**

✅ **Vérifications**:

- [ ] Réponse rappelle le contexte de l'analyse
- [ ] Répond à la question posée
- [ ] Pas de regénération explication (juste conversation)

---

## 🔍 Test 3: Cas Limites

### Test 3A: Classe bénigne (nv - Naevus)

**Backend Postman**:

```json
{
  "message": "",
  "analysis_id": 456,
  "detected_class": "nv",
  "history": [],
  "mode": "explanation"
}
```

✅ **Vérifications**:

- [ ] Réponse rassurante (pas alarmiste)
- [ ] "Pas de consultation urgente"
- [ ] "Vous n'avez rien à craindre"

---

### Test 3B: Classe précancéreuse (akiec - Keratose actinique)

✅ **Vérifications**:

- [ ] Danger level: "À surveiller"
- [ ] Mentionnerait transformation potentielle en cancer
- [ ] Recommande consultation "court terme" (2-4 semaines)

---

### Test 3C: Confiance très basse (< 60%)

**Modifier le modèle ou forcer un test**:
Éditer l'analyse en DB:

```sql
UPDATE analysis
SET confidence = 0.45  -- 45% confiance
WHERE id = 789;
```

**Puis call API**:

```json
{
  "message": "",
  "analysis_id": 789,
  "detected_class": "mel",
  "history": [],
  "mode": "explanation"
}
```

✅ **Vérifications**:

- [ ] Réponse inclut avertissement sur confiance basse
- [ ] "Biopsie fortement recommandée"
- [ ] "Consultation dermatologique pour confirmation"

---

### Test 3D: Erreur API (pas d'analysis_id en mode="explanation")

**Body**:

```json
{
  "message": "",
  "analysis_id": null,
  "detected_class": "mel",
  "history": [],
  "mode": "explanation"
}
```

✅ **Réponse attendue (Status 422)**:

```json
{
  "detail": "analysis_id est requis pour le mode explication."
}
```

---

## 🐛 Debug Checklist

### Si l'explication ne s'affiche pas:

1. **Vérifier les logs backend**:

   ```bash
   # Terminal backend
   # Chercher: "Gemini fallback model used" ou erreurs Gemini
   ```

2. **Vérifier la console browser** (F12):

   ```javascript
   // Chercher erreurs 422, 500, etc.
   // Ou Network tab → Voir requête /api/chat
   ```

3. **Vérifier GEMINI_API_KEY**:

   ```bash
   # backend/.env
   GEMINI_API_KEY=sk-... (doit être présente et valide)
   ```

4. **Vérifier les logs ChatPanel**:

   - Ajouter `console.log('useEffect 2 triggered')` avant la call API
   - Ajouter `console.log('Explanation response:', data)` après

5. **Vérifier si mode="explanation" est bien envoyé**:
   - Network tab → POST /api/chat
   - Vérifier payload inclut `"mode": "explanation"`

---

## 📊 Performance Test

### Test 4A: Temps de réponse

1. Déclencher une analyse
2. Mesurer temps jusqu'à affichage explication
3. Temps attendu: **2-5 secondes** (dépend Gemini API)

✅ **Acceptable**: < 10 secondes
⚠️ **Problème**: > 15 secondes (check Gemini quota/rate limit)

---

### Test 4B: Multiple analyses (pas de doublons)

1. Upload image 1 → Explication générée
2. Upload image 2 → Nouvelle explication
3. Upload image 3 → Nouvelle explication

✅ **Vérifications**:

- [ ] Chaque analyse a UNE SEULE explication
- [ ] Pas de duplication dans ChatPanel
- [ ] Ref `lastExplainedAnalysisId` fonctionne

---

## 🎨 Test 5: Qualité de Réponse

### Critères de Qualité

Pour chaque explication générée, vérifier:

| Critère                                   | OUI | NON |
| ----------------------------------------- | --- | --- |
| **Langage simple, accessible**            | ☐   | ☐   |
| **Pas de jargon excessif**                | ☐   | ☐   |
| **4 sections clairement séparées**        | ☐   | ☐   |
| **Personnalisée (âge/sexe/localisation)** | ☐   | ☐   |
| **Recommandations concrètes (délai)**     | ☐   | ☐   |
| **Mention "diagnostic IA-assisté"**       | ☐   | ☐   |
| **Encourage consultation dermatologu**    | ☐   | ☐   |
| **Ton approprié (rassurant/sérieux)**     | ☐   | ☐   |
| **Pas d'erreurs grammaticales**           | ☐   | ☐   |

---

## 📝 Rapport de Test

Créer un fichier `TEST_RESULTS.md`:

```markdown
# Résultats de Test - Chatbot Explicatif

## Date: [DATE]

## Testeur: [NOM]

## Environnement: Backend [URL] | Frontend [URL]

### Test 1: Backend Integration

- [ ] POST /api/diagnostics ✅/❌
- [ ] POST /api/chat (mode=explanation) ✅/❌
- [ ] POST /api/chat (mode=chat) ✅/❌

### Test 2: Frontend Integration

- [ ] Chat Panel appears ✅/❌
- [ ] Auto-trigger explication ✅/❌
- [ ] 4-sections display ✅/❌

### Test 3: Edge Cases

- [ ] Benign class (nv) ✅/❌
- [ ] Malign class (mel) ✅/❌
- [ ] Low confidence (< 60%) ✅/❌
- [ ] Missing analysis_id error ✅/❌

### Test 4: Performance

- [ ] Response time < 10s ✅/❌
- [ ] No duplicate explanations ✅/❌

### Test 5: Quality

- [ ] Language simple & accessible ✅/❌
- [ ] Personalized content ✅/❌
- [ ] Professional tone ✅/❌

### Notes/Bugs:

[Liste des problèmes trouvés]

### Conclusion:

✅ READY FOR PRODUCTION
❌ NEEDS FIXES (details above)
```

---

## 🚀 Déploiement Checklist

Avant de déployer en production:

- [ ] Tous les tests passent ✅
- [ ] Pas d'erreurs JS/Python dans logs
- [ ] GEMINI_API_KEY configurée et valide
- [ ] DB migrations appliquées
- [ ] Frontend build produit (`npm run build`)
- [ ] Backend tests unitaires passent
- [ ] Code review effectuée
- [ ] Documentation mise à jour

---

## 🆘 Support

### Erreurs Courantes

#### Error: "GEMINI_API_KEY non configurée"

**Fix**: Ajouter dans `backend/.env`:

```
GEMINI_API_KEY=your-key-here
```

#### Error: "analysis_id est requis pour le mode explication"

**Fix**: S'assurer que `mode="explanation"` est accompagné d'`analysis_id` valide

#### Error: Explication ne s'affiche pas mais pas d'erreur

**Fix**: Vérifier que `useEffect 2` se déclenche (ajouter console.log)

#### Error: Réponse Gemini vide

**Fix**: Vérifier quota Gemini API, ou vérifier le modèle configuré

---

**✅ Test complet = Code prêt pour production!** 🎉
