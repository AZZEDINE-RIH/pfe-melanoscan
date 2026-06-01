# MelanoScan V12

Plateforme clinique de détection multimodale de lésions cutanées (ConvNeXt + métadonnées patient), avec Grad-CAM, historique MySQL, assistant Gemini et documentation scientifique.

**Projet de Fin d'Études (PFE) — 2026**

---

## Démarrage rapide

### Prérequis

- Python 3.10+
- Node.js 18+
- MySQL (base `melanoscan`)
- Fichier de poids : `backend/best_melanoscan_v12.pth` (ou v11 en fallback)

### Backend

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env   # puis éditez GEMINI_API_KEY, DATABASE_URL, SECRET_KEY
python run.py
# ou : uvicorn main:app --reload
```

API : http://localhost:8000 — Docs : http://localhost:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App : http://localhost:5173

---

## Structure du projet

```
pfe-melanoma-detection/
├── backend/                 # FastAPI + PyTorch + MySQL
│   ├── config.py            # Constantes IA, DB, JWT, Gemini
│   ├── run.py               # Point d'entrée
│   ├── app/
│   │   ├── factory.py       # App FastAPI + chargement modèle
│   │   ├── routes/          # auth, diagnostics, chat, articles
│   │   ├── services/        # tabular, gradcam, report, chat
│   │   └── models/          # ORM + MelanoScan PyTorch
│   └── uploads/             # Images, Grad-CAM, PDF (runtime, gitignored)
├── frontend/                # React + Vite + Tailwind
│   └── src/
│       ├── pages/           # Dashboard
│       ├── views/           # Login, History, Chat, Articles
│       └── services/api.js  # Client Axios + JWT
├── notebooks/               # Entraînement & exploration
├── src/                     # Scripts ML réutilisables (legacy training)
└── reports/                 # Figures & rapport PFE
```

---

## Endpoints API principaux

| Route | Auth | Description |
|-------|------|-------------|
| `GET /api/health` | Non | Statut serveur + modèle |
| `POST /api/register` | Non | Création compte |
| `POST /api/login` | Non | JWT token |
| `POST /api/diagnostics` | JWT | Inférence + sauvegarde MySQL + PDF + Grad-CAM |
| `GET /api/diagnostics` | JWT | Historique des analyses |
| `POST /api/chat` | Optionnel | Assistant Gemini (contexte `analysis_id`) |
| `GET /api/articles` | Non | Documentation des 7 classes |
| `POST /api/predict` | Non | Legacy — inférence sans DB |

### Chat (Gemini)

```json
POST /api/chat
{ "message": "Que faire ?", "analysis_id": 4 }
→ { "reply": "...", "analysis_id": 4, "context_loaded": true }
```

Variables dans `backend/.env` :

```env
GEMINI_API_KEY=your_key
GEMINI_MODEL=gemini-2.5-flash
DATABASE_URL=mysql+pymysql://root:@localhost:3306/melanoscan
SECRET_KEY=change_me
```

---

## Constantes IA (ne pas modifier)

| Paramètre | Valeur |
|-----------|--------|
| Seuil OOD | `0.60` (60 %) |
| Classes | `nv, mel, bkl, bcc, akiec, vasc, df` (ordre d'entraînement) |
| Features tabulaires | 19 = `[age_scaled] + [female, male, unknown] + [15 localisations A→Z]` |
| Normalisation âge | `(age - 51.8) / 16.9` |

---

## Fonctionnalités

- **Analyse multimodale** : image dermoscopique + âge, sexe, localisation
- **Grad-CAM** : heatmap explicative par analyse
- **Historique** : analyses persistées par utilisateur (MySQL)
- **Rapport PDF** : export automatique après diagnostic
- **Assistant clinique** : Gemini avec injection du contexte patient
- **Articles scientifiques** : fiches éducatives sur les 7 pathologies

---

## Fichiers à ne pas versionner

Les poids `.pth`, les uploads runtime, `.env` et les copies locales sont exclus via `.gitignore`.  
Placez manuellement `best_melanoscan_v12.pth` dans `backend/` sur chaque machine de déploiement.

---

## Avertissement médical

MelanoScan est un outil académique de démonstration. Les résultats de l'IA ne remplacent pas le diagnostic d'un dermatologue qualifié.
