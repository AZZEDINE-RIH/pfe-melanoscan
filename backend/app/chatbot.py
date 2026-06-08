"""
Base de connaissances cliniques pour le chatbot explicatif de MelanoScan.

Ce module centralise les informations cliniques sur les 7 classes de lésions cutanées
pour générer des explications personnalisées et éducatives aux patients.

Chaque classe contient:
- fullname: nom complet médical en français
- danger_level: bénin, à_surveiller (précancéreux), ou malin
- clinical_desc: description clinique non-jargonnée pour patients
- urgency: délai recommandé avant consultation dermatologique
- patient_info: conseils spécifiques patient-friendly
"""

CLASS_KNOWLEDGE_BASE = {
    "nv": {
        # Nævus: grain de beauté bénin (naevus commun)
        "fullname": "Naevus commun (grain de beauté bénin)",
        "danger_level": "bénin",
        "clinical_desc": (
            "Un grain de beauté tout à fait normal et sans danger. Il s'agit d'une "
            "accumulation de cellules pigmentaires bénignes qui ne risquent pas d'évoluer "
            "en cancer. Beaucoup de personnes ont plusieurs grains de beauté parfaitement "
            "inoffensifs tout au long de leur vie."
        ),
        "urgency": "Pas de consultation urgente nécessaire",
        "patient_info": (
            "Vous n'avez rien à craindre. Continuez simplement votre suivi dermatologique "
            "régulier annuel. Protégez-vous du soleil (SPF 50+) comme le font tous les "
            "patients avec lésions de la peau."
        ),
    },
    "mel": {
        # Melanoma: tumeur maligne la plus grave
        "fullname": "Mélanome malin",
        "danger_level": "malin",
        "clinical_desc": (
            "Le mélanome est une tumeur maligne (cancer) des cellules pigmentaires. "
            "Bien que grave, un diagnostic et traitement précoces offrent excellent pronostic. "
            "Il ne faut pas dramatiser, mais c'est une situation qui exige une prise en charge "
            "dermatologique immédiate et un suivi rigoureux."
        ),
        "urgency": "Consultation dermatologique URGENTE (dans les 1-2 semaines)",
        "patient_info": (
            "Ce diagnostic nécessite une consultation rapide chez un dermatologue spécialisé. "
            "Vous aurez probablement besoin d'une biopsie pour confirmer et d'imagerie pour "
            "vérifier l'étendue. La détection précoce améliore significativement les résultats. "
            "Évitez l'exposition au soleil et signalez tout changement supplémentaire."
        ),
    },
    "bkl": {
        # Keratosis: grain de beauté bénin épaissi (kérato-acanthome bénin)
        "fullname": "Kératose séborrhéique (grain de beauté épaissi bénin)",
        "danger_level": "bénin",
        "clinical_desc": (
            "Une lésion bénigne très courante qui apparaît avec l'âge. C'est une "
            "accumulation superficielle de cellules épidermiques qui ne deviendra jamais "
            "cancéreuse. Elle est souvent rugueuse ou écaillée en surface, mais tout à fait "
            "inoffensive."
        ),
        "urgency": "Pas de consultation urgente ; suivi annuel suffisant",
        "patient_info": (
            "Cette lésion est tout à fait bénigne. Si elle vous gêne (irritation, apparence), "
            "vous pouvez la faire retirer pour des raisons cosmétiques. Sinon, continuez votre "
            "suivi régulier. Protégez-vous du soleil pour prévenir d'autres lésions."
        ),
    },
    "bcc": {
        # Basal Cell Carcinoma: cancer non-mélanomique le plus courant
        "fullname": "Carcinome basocellulaire (cancer de la peau non-mélanomique)",
        "danger_level": "malin",
        "clinical_desc": (
            "Le carcinome basocellulaire est un cancer non-mélanomique. Bien que malin, "
            "c'est le type de cancer cutané le plus courant et le pronostic est excellent "
            "avec un traitement précoce. Il ne provoque généralement pas de métastases "
            "systémiques s'il est traité rapidement."
        ),
        "urgency": "Consultation dermatologique à court terme (dans 2-4 semaines)",
        "patient_info": (
            "Vous devez consulter un dermatologue pour confirmer le diagnostic et planifier "
            "le traitement (souvent une simple excision chirurgicale ambulatoire). Les taux "
            "de guérison sont élevés. Le traitement précoce prévient les complications. "
            "Protégez-vous du soleil et surveillez d'autres zones exposées au soleil."
        ),
    },
    "akiec": {
        # Actinic Keratosis: lésion précancéreuse (en voie de transformation)
        "fullname": "Kératose actinique (lésion précancéreuse)",
        "danger_level": "à_surveiller",
        "clinical_desc": (
            "Une lésion causée par une exposition solaire chronique. C'est une zone "
            "de peau anormale qui a un potentiel de transformation en cancer cutané "
            "(généralement carcinome épidermoïde) si elle n'est pas traitée. Il n'est pas "
            "à proprement parler un cancer, mais un stade précancéreux important."
        ),
        "urgency": "Consultation dermatologique à moyen terme (dans 3-8 semaines)",
        "patient_info": (
            "Il faut consulter un dermatologue pour vérifier s'il y en a d'autres et "
            "planifier un traitement (cryothérapie, topique, ou laser). Ce diagnostic "
            "signifie que votre peau a reçu trop de soleil ; une protection solaire "
            "agressive devient maintenant essentielle pour prévenir d'autres lésions."
        ),
    },
    "vasc": {
        # Vascular lesion: lésion vasculaire bénigne (angiome, hémangiome)
        "fullname": "Lésion vasculaire bénigne (angiome, hémangiome)",
        "danger_level": "bénin",
        "clinical_desc": (
            "Une lésion bénigne composée de vaisseaux sanguins dilatés. C'est une malformation "
            "vasculaire superficielle qui ne cancérise jamais. Souvent rougeâtre ou violacée, "
            "elle peut saigner facilement si elle est trauma­tisée, mais n'est pas dangereuse."
        ),
        "urgency": "Pas de consultation urgente ; peut être observée ou retirée pour raisons cosmétiques",
        "patient_info": (
            "Cette lésion est bénigne. Si elle saigne, arrêtez le saignement avec pression légère. "
            "Évitez de la traumatiser. Si elle vous gêne cosmétiquement, un dermatologue peut la "
            "retirer au laser ou par électrocautérisation. Aucun risque de transformation maligne."
        ),
    },
    "df": {
        # Dermatofibroma: fibromatose bénigne des dermes
        "fullname": "Dermatofibrome (cicatrice fibreuse bénigne)",
        "danger_level": "bénin",
        "clinical_desc": (
            "Un nodule fibreux bénin souvent dû à une cicatrice ou irritation antérieure. "
            "C'est une prolifération bénigne de tissu fibreux dans le derme qui ne se maligniise "
            "jamais. Elle est généralement ferme, brunâtre ou rougeâtre, et stable dans le temps."
        ),
        "urgency": "Pas de consultation urgente ; observation simple",
        "patient_info": (
            "Votre lésion est tout à fait bénigne. Elle restera probablement stable. Si elle "
            "vous gêne cosmétiquement ou si elle saigne facilement, vous pouvez la faire retirer "
            "chirurgicalement. Continuez votre suivi dermatologique annuel habituel."
        ),
    },
}


def get_class_knowledge(predicted_class: str) -> dict:
    """
    Récupère les informations de base de connaissances pour une classe prédite.
    
    Args:
        predicted_class: code de classe court (ex: 'mel', 'nv', etc.)
    
    Returns:
        Dictionnaire contenant fullname, danger_level, clinical_desc, urgency, patient_info.
        Si la classe est inconnue, retourne un template générique.
    """
    class_key = (predicted_class or "").strip().lower()
    return CLASS_KNOWLEDGE_BASE.get(
        class_key,
        {
            "fullname": "Lésion cutanée indéterminée",
            "danger_level": "indéterminé",
            "clinical_desc": "Analyse inadéquate ou classe non reconnue.",
            "urgency": "Consultation dermatologique pour clarification",
            "patient_info": "Veuillez consulter un dermatologue pour diagnostic définitif.",
        },
    )


def build_explanation_prompt(analysis_obj) -> str:
    """
    Construit le message d'invite personnalisé pour générer une explication clinique
    basée sur l'analyse du patient.
    
    Cette fonction est utilisée par le backend pour injecter automatiquement
    une demande d'explication dans le contexte de l'assistant Gemini.
    
    Args:
        analysis_obj: Objet Analysis (ORM) contenant les données de diagnostic
    
    Returns:
        Prompt structuré en 4 sections pour guider Gemini
    """
    predicted_class = (analysis_obj.predicted_class or "").strip().lower()
    confidence_pct = float(analysis_obj.confidence or 0.0)
    if confidence_pct <= 1.0:
        confidence_pct = round(confidence_pct * 100, 2)
    else:
        confidence_pct = round(confidence_pct, 2)
    
    knowledge = get_class_knowledge(predicted_class)
    
    # Construire un prompt structuré qui guide Gemini à generer une explication
    # en 4 sections claires
    prompt = f"""
Veuillez générer une explication clinique personnalisée pour ce patient basée sur cette analyse.

**CONTEXTE CLINIQUE:**
- Classe prédite: {predicted_class.upper()} ({knowledge['fullname']})
- Confiance: {confidence_pct}%
- Âge patient: {analysis_obj.patient_age} ans
- Sexe: {analysis_obj.patient_sex}
- Localisation lésion: {analysis_obj.lesion_localization}

**STRUCTUREZ VOTRE RÉPONSE EXACTEMENT EN CES 4 SECTIONS:**

**1. Ce qu'est cette lésion** (Définition simple, patient-friendly)
Expliquez en langage accessible ce que signifie "{knowledge['fullname']}" sans jargon excessif.
Rassurez ou informez selon le cas de base.

**2. Niveau de risque** (Catégorie: Bénin / À surveiller / Urgent)
- Catégorie: {knowledge['danger_level'].upper()}
- Justification: Expliquez brièvement pourquoi c'est cette catégorie.
{f"- ATTENTION: La confiance est {confidence_pct}% (< 60%). Insistez sur le besoin de biopsie/confirmation dermatologique." if confidence_pct < 60 else ""}

**3. Analyse personnalisée pour ce patient** (Contexte âge/sexe/localisation)
Utilisez les informations du patient pour personnaliser:
- Impact de l'âge {analysis_obj.patient_age} ans
- Considérations de sexe ({analysis_obj.patient_sex})
- Implications spéciales de la localisation ({analysis_obj.lesion_localization})

**4. Prochaines étapes recommandées** (Actions concrètes)
Conseillez:
- Délai avant consultation: {knowledge['urgency']}
- Type de specialist recommandé
- Tests/examens probables
- Conseils de protection solaire

**INSTRUCTIONS SUPPLÉMENTAIRES:**
- Restez professionnel mais empathique.
- Mentionnez clairement que c'est un diagnostic IA-assisté; une biopsie/consultation dermatologique est nécessaire.
- Évitez de dramatiser les lésions bénignes.
- Soyez informatif mais sérieux pour les malignités.
- Utilisez le français simple, sans jargon excessif.
""".strip()
    
    return prompt
