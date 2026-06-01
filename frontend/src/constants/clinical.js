export const CLASS_FULLNAMES = {
  nv: "Melanocytic Nevus (Benign)",
  mel: "Melanoma (Malignant)",
  bkl: "Benign Keratosis-like Lesion",
  bcc: "Basal Cell Carcinoma (Malignant)",
  akiec: "Actinic Keratosis / Intraepithelial Carcinoma",
  vasc: "Vascular Lesion",
  df: "Dermatofibroma (Benign)",
};

export const CLASS_DESCRIPTIONS = {
  nv: "Lésion pigmentaire bénigne (grain de beauté). Surveillance périodique recommandée.",
  mel: "Cancer cutané malin hautement agressif. Exérèse large et stadification oncologique urgentes.",
  bkl: "Prolifération cutanée bénigne non cancéreuse. Aucun traitement requis.",
  bcc: "Forme la plus fréquente de cancer cutané. Invasion locale sans métastase. Chirurgie de Mohs.",
  akiec: "Lésion pré-cancéreuse par exposition UV chronique. Cryothérapie ou agents topiques.",
  vasc: "Prolifération vasculaire bénigne. Traitement si symptomatique ou cosmétique.",
  df: "Nodule fibreux bénin. Non traité sauf si douloureux ou inesthétique.",
};

export const LOCALIZATIONS = [
  "abdomen", "acral", "back", "chest", "ear", "face", "foot",
  "genital", "hand", "lower extremity", "neck", "scalp",
  "trunk", "unknown", "upper extremity",
];

export const URGENCY_COLORS = {
  URGENT: { bg: '#FEF2F2', color: '#991B1B', border: '#FED7D7' },
  PRIORITAIRE: { bg: '#FFF7ED', color: '#9A3412', border: '#FED7AA' },
  SURVEILLER: { bg: '#FFFBEB', color: '#92400E', border: '#FDE68A' },
  ROUTINE: { bg: '#F0FDF4', color: '#14532D', border: '#BBF7D0' },
};
