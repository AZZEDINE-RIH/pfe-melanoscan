"""
Curated scientific documentation for the 7 MelanoScan lesion classes.
Served as a static mock database via GET /api/articles (public, no auth).
"""

from __future__ import annotations

from typing import Any

SCIENTIFIC_ARTICLES: list[dict[str, Any]] = [
    {
        "id": "mel",
        "class_code": "mel",
        "name_fr": "Mélanome",
        "name_en": "Melanoma",
        "severity": "Maligne",
        "severity_level": "high",
        "definition": (
            "Le mélanome est une tumeur maligne développée à partir des mélanocytes, "
            "les cellules pigmentaires de la peau. C'est la forme la plus agressive du "
            "cancer cutané, avec un risque élevé de métastases si le diagnostic est tardif."
        ),
        "symptoms": [
            "Critère A — Asymétrie : moitiés de la lésion différentes",
            "Critère B — Bords irréguliers, dentelés ou flous",
            "Critère C — Couleur hétérogène (brun, noir, rouge, blanc, bleu)",
            "Critère D — Diamètre > 6 mm ou croissance récente",
            "Critère E — Evolution : changement de taille, forme, couleur ou symptômes",
            "Saignement, démangeaison ou ulcération possibles en phase avancée",
        ],
        "prevention": [
            "Protection solaire quotidienne (FPS 50+, éviter 12h–16h)",
            "Auto-surveillance mensuelle des grains de beauté (règle ABCDE)",
            "Consultation dermatologique annuelle si antécédents ou phototype clair",
            "Ne pas utiliser de cabines UV ; surveiller les lésions atypiques",
        ],
        "keywords": ["melanoma", "maligne", "abcde", "cancer", "mélanome"],
    },
    {
        "id": "nv",
        "class_code": "nv",
        "name_fr": "Nævus mélanocytaire",
        "name_en": "Melanocytic Nevus (Moles)",
        "severity": "Bénigne",
        "severity_level": "low",
        "definition": (
            "Le nævus mélanocytaire (grain de beauté) est une prolifération bénigne et "
            "pigmentée de mélanocytes. C'est la lésion cutanée la plus fréquente ; la "
            "majorité apparaît avant 30 ans et reste stable."
        ),
        "symptoms": [
            "Macule ou papule brun uniforme, bien délimitée",
            "Forme ronde ou ovale, symétrique",
            "Surface lisse ; taille stable dans le temps",
            "Peut être congénital ou acquis",
            "Alerte si modification récente (ABCDE) ou symptômes inhabituels",
        ],
        "prevention": [
            "Photoprotection pour limiter l'apparition de nouveaux nævus",
            "Cartographie cutanée si nombreux nævus ou antécédents familiaux",
            "Ne pas gratter ni traumatiser les lésions",
            "Consulter en cas de changement d'un nævus existant",
        ],
        "keywords": ["nevus", "nævus", "grain de beauté", "bénigne", "mole"],
    },
    {
        "id": "bcc",
        "class_code": "bcc",
        "name_fr": "Carcinome basocellulaire",
        "name_en": "Basal Cell Carcinoma",
        "severity": "Maligne",
        "severity_level": "high",
        "definition": (
            "Le carcinome basocellulaire (CBC) est la tumeur cutanée maligne la plus "
            "fréquente. Il se développe à partir des kératinocytes basaux, évolue "
            "localement et métastase rarement, mais peut envahir les tissus adjacents."
        ),
        "symptoms": [
            "Nodule perlé translucide avec telangiectasies",
            "Ulcération ou croûte persistante ne cicatrisant pas",
            "Plaque érythémateuse squameuse sur peau photo-exposée",
            "Lésion en « perle en chapelet » aux bords enroulés",
            "Localisation fréquente : visage, oreilles, cuir chevelu",
        ],
        "prevention": [
            "Protection UV rigoureuse (chapeau, vêtements, écran total)",
            "Dépistage dermatologique régulier après 50 ans ou antécédents",
            "Traitement précoce des kératoses actiniques",
            "Auto-surveillance des lésions persistantes > 3 semaines",
        ],
        "keywords": ["basal cell", "cbc", "carcinome", "maligne", "basocellulaire"],
    },
    {
        "id": "akiec",
        "class_code": "akiec",
        "name_fr": "Kératose actinique",
        "name_en": "Actinic Keratosis",
        "severity": "Pré-maligne",
        "severity_level": "medium",
        "definition": (
            "La kératose actinique (KA) est une lésion pré-maligne causée par une "
            "exposition solaire chronique. Elle peut évoluer vers un carcinome "
            "épidermoïde (CCS) dans environ 10 % des cas non traités."
        ),
        "symptoms": [
            "Macule ou papule squameuse, rugueuse au toucher",
            "Couleur rosée, brune ou chair sur peau photo-exposée",
            "Localisation : visage, oreilles, cuir chevelu, dos des mains",
            "Peut devenir douloureuse, saignante ou indurée (signe d'évolution)",
            "Souvent multiple (« field cancerization »)",
        ],
        "prevention": [
            "FPS élevé et réapplication toutes les 2 heures en extérieur",
            "Traitement des KA dès le diagnostic (cryothérapie, topiques)",
            "Photoprotection dès l'enfance pour réduire le risque cumulatif",
            "Consultation si lésion persistante ou qui change",
        ],
        "keywords": ["actinic", "kératose", "pré-maligne", "uv", "solaire"],
    },
    {
        "id": "bkl",
        "class_code": "bkl",
        "name_fr": "Kératose bénigne",
        "name_en": "Benign Keratosis",
        "severity": "Bénigne",
        "severity_level": "low",
        "definition": (
            "La kératose bénigne (kératose séborrhéique, kératose lichenoïde) est une "
            "prolifération cutanée bénigne très fréquente après 40 ans. Elle n'évolue "
            "pas vers le cancer et relève le plus souvent d'une surveillance simple."
        ),
        "symptoms": [
            "Plaque verruqueuse brune ou noire, aspect « collé » sur la peau",
            "Surface grêle ou cireuse, parfois prurigineuse",
            "Localisation : tronc, visage, dos ; multiples lésions possibles",
            "Croissance lente ; arrachement possible mais récidive fréquente",
            "Différenciation dermoscopique parfois nécessaire vs mélanome",
        ],
        "prevention": [
            "Aucune mesure préventive spécifique requise",
            "Consultation si doute diagnostique ou modification rapide",
            "Éviter l'arrachement répété (risque d'inflammation)",
            "Photoprotection générale pour la santé cutanée globale",
        ],
        "keywords": ["bénigne", "séborrhéique", "keratosis", "bkl", "verrue sénile"],
    },
    {
        "id": "df",
        "class_code": "df",
        "name_fr": "Dermatofibrome",
        "name_en": "Dermatofibroma",
        "severity": "Bénigne",
        "severity_level": "low",
        "definition": (
            "Le dermatofibrome est une tumeur cutanée bénigne d'origine fibroblastique, "
            "souvent survenant après un traumatisme mineur (piqûre, morsure). "
            "Il est indolore dans la majorité des cas et ne nécessite pas de traitement."
        ),
        "symptoms": [
            "Nodule ferme, brun-rouge, de quelques millimètres",
            "Signe de la fossette : dépression centrale à la compression latérale",
            "Localisation fréquente : membres inférieurs",
            "Stable dans le temps ; parfois légèrement prurigineux",
            "Aspect dermoscopique stellaire ou réseau périphérique",
        ],
        "prevention": [
            "Aucune prévention spécifique ; lésion réactionnelle bénigne",
            "Surveillance si croissance rapide ou symptômes atypiques",
            "Exérèse uniquement si gêne esthétique ou diagnostic incertain",
            "Biopsie si doute avec mélanome ou sarcome",
        ],
        "keywords": ["dermatofibroma", "bénigne", "nodule", "fibrome", "df"],
    },
    {
        "id": "vasc",
        "class_code": "vasc",
        "name_fr": "Lésions vasculaires",
        "name_en": "Vascular Lesions",
        "severity": "Bénigne",
        "severity_level": "low",
        "definition": (
            "Les lésions vasculaires cutanées regroupent les angiomes, hémangiomes, "
            "granulomes pyogéniques et malformations vasculaires. Elles sont "
            "généralement bénignes et liées à une prolifération ou malformation vasculaire."
        ),
        "symptoms": [
            "Macule ou papule rouge, violacée ou bleuâtre",
            "Saignement possible après traumatisme (granulome pyogénique)",
            "Angiome stellaire : petites branches rouges sur le tronc",
            "Hémangiome : masse rouge élevée, parfois congénital",
            "Compression partielle peut blanchir certaines lésions",
        ],
        "prevention": [
            "Protection contre les traumatismes répétés (granulomes pyogéniques)",
            "Consultation si croissance rapide, ulcération ou saignement abondant",
            "Traitement laser ou chirurgical si symptomatique ou esthétique",
            "Suivi pédiatrique pour hémangiomes infantiles selon localisation",
        ],
        "keywords": ["vasculaire", "angiome", "hémangiome", "bénigne", "vasc"],
    },
]
