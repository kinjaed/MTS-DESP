/* Moteur de calcul DESP 2014/68/UE — transcription des formules du classeur
   (onglets DESP, DATA et TABLEAUX). */
(function (root) {
  "use strict";

  var TYPES = [
    { v: 1, label: "1.a - RÉCIPIENT" },
    { v: 2, label: "1.b - ÉQUIPEMENT" },
    { v: 3, label: "1.c - TUYAUTERIES" }
  ];

  // DATA!A8:A10 — dépend du type d'équipement
  function etats(type) {
    if (type === 2) return [{ v: 1, label: "ACTION DE LA FLAMME" }];
    return [
      { v: 1, label: "LIQUIDE" },
      { v: 2, label: "GAZ" },
      { v: 3, label: "GAZ INSTABLE" }
    ];
  }

  // DATA!A13:A14 — groupe 2 masqué pour un gaz instable
  function groupes(type, etat) {
    var g = [{ v: 1, label: "GROUPE 1" }];
    if (!(type !== 2 && etat === 3)) g.push({ v: 2, label: "GROUPE 2" });
    return g;
  }

  var GROUPE_DESC = {
    1: "Substances et mélanges, au sens de l’article 2, points 7) et 8), du règlement (CE) n° 1272/2008, qui sont considérés comme dangereux selon les classes de dangers physiques ou de dangers pour la santé définies à l’annexe I, parties 2 et 3",
    2: "Substances et mélanges non mentionnés au point 1.a) - Groupe 1"
  };

  var NIVEAUX = ["Faible", "Moyenne", "Importante", "Très importante"];
  var SAQ = [{ v: 1, label: "OUI" }, { v: 2, label: "NON" }];

  // DATA!A22:F30 — un tableau par code
  var TABLEAUX = {
    121: { n: "Tableau 1", fluide: "Gaz Groupe 1", ref: "Récipients visés à l’article 4, paragraphe 1, point a) i), premier tiret",
      note: "Par exception, les récipients destinés à contenir un gaz instable et qui relèveraient des catégories I ou II, en application du tableau 1, sont classés en catégorie III.",
      f: function (PS, V) {
        if (PS <= 0.5) return "NS";
        if ((PS <= 200 && V <= 1) || (V > 1 && PS * V <= 25)) return "Art.4.3";
        if (V > 1 && PS * V <= 50) return "I";
        if (V > 1 && PS * V <= 200) return "II";
        if (PS <= 1000 && PS * V <= 1000) return "III";
        return "IV";
      } },
    122: { n: "Tableau 2", fluide: "Gaz Groupe 2", ref: "Récipients visés à l’article 4, paragraphe 1, point a) i), deuxième tiret",
      note: "Par exception, les extincteurs portables et les bouteilles pour appareils respiratoires sont classés au moins en catégorie III.",
      f: function (PS, V) {
        if (PS <= 0.5) return "NS";
        if ((PS <= 1000 && V <= 1) || (V > 1 && PS * V <= 50)) return "Art.4.3";
        if (V > 1 && PS * V <= 200) return "I";
        if (V > 1 && PS * V <= 1000) return "II";
        if ((PS <= 3000 && PS * V <= 3000) || PS <= 4) return "III";
        return "IV";
      } },
    111: { n: "Tableau 3", fluide: "Liquide Groupe 1", ref: "Récipients visés à l’article 4, paragraphe 1, point a) ii), premier tiret", note: "",
      f: function (PS, V) {
        if (PS <= 0.5) return "NS";
        if ((PS <= 500 && V <= 1) || (V > 1 && PS * V <= 200)) return "Art.4.3";
        if (PS <= 10) return "I";
        if (PS <= 500 || V <= 1) return "II";
        return "III";
      } },
    112: { n: "Tableau 4", fluide: "Liquide Groupe 2", ref: "Récipients visés à l’article 4, paragraphe 1, point a) ii), deuxième tiret",
      note: "Par exception, les ensembles prévus pour la production d’eau chaude visés à l’article 4, paragraphe 2, deuxième alinéa, font l’objet soit d’un examen UE de type (module B — type de conception) afin de contrôler leur conformité aux exigences essentielles visées à l’annexe I, points 2.10, 2.11, 3.4, 5 a) et 5 d), soit d’un système d’assurance complète de la qualité (module H).",
      f: function (PS, V) {
        if (PS <= 0.5) return "NS";
        if ((PS <= 1000 && PS * V <= 10000) || PS <= 10) return "Art.4.3";
        if (V <= 10 || PS <= 500) return "I";
        return "II";
      } },
    200: { n: "Tableau 5", fluide: "Action de la flamme", ref: "Équipements sous pression visés à l’article 4, paragraphe 1, point b)",
      note: "Par exception, les autocuiseurs font l’objet d’un contrôle de la conception suivant une procédure d’évaluation de la conformité correspondant au moins à un des modules de la catégorie III.",
      f: function (PS, V) {
        if (PS <= 0.5) return "NS";
        if (V <= 2) return "Art.4.3";
        if (PS * V <= 50) return "I";
        if (PS <= 32 && PS * V <= 200) return "II";
        if (V <= 1000 && PS * V <= 3000 && PS <= 32) return "III";
        return "IV";
      } },
    321: { n: "Tableau 6", fluide: "Gaz Groupe 1", ref: "Tuyauteries visées à l’article 4, paragraphe 1, point c) i), premier tiret",
      note: "Par exception, les tuyauteries destinées aux gaz instables et qui relèveraient des catégories I ou II, en application du tableau 6, sont classées en catégorie III.",
      f: function (PS, DN, TS, etat) {
        if (PS <= 0.5) return "NS";
        if (DN <= 25) return "Art.4.3";
        if (etat === 3) return "III";
        if (DN <= 100 && PS * DN <= 1000) return "I";
        if ((DN <= 350 && DN * PS <= 3500) || (DN <= 100 && PS > 35)) return "II";
        return "III";
      } },
    322: { n: "Tableau 7", fluide: "Gaz Groupe 2", ref: "Tuyauteries visées à l’article 4, paragraphe 1, point c) i), deuxième tiret",
      note: "Par exception, toutes les tuyauteries contenant des fluides à une température supérieure à 350 °C et qui relèveraient de la catégorie II, en application du tableau 7, sont classées dans la catégorie III.",
      f: function (PS, DN, TS) {
        if (PS <= 0.5) return "NS";
        if (DN <= 32 || PS * DN <= 1000) return "Art.4.3";
        if (DN <= 100 || PS * DN <= 3500) return "I";
        if ((DN <= 250 || DN * PS <= 5000) && TS <= 350) return "II";
        return "III";
      } },
    311: { n: "Tableau 8", fluide: "Liquide Groupe 1", ref: "Tuyauteries visées à l’article 4, paragraphe 1, point c) ii), premier tiret", note: "",
      f: function (PS, DN) {
        if (PS <= 0.5) return "NS";
        if (DN <= 25 || PS * DN <= 2000) return "Art.4.3";
        if (PS <= 10) return "I";
        if (PS <= 500) return "II";
        return "III";
      } },
    312: { n: "Tableau 9", fluide: "Liquide Groupe 2", ref: "Tuyauteries visées à l’article 4, paragraphe 1, point c) ii), deuxième tiret", note: "",
      f: function (PS, DN) {
        if (PS <= 0.5) return "NS";
        if (DN <= 200 || PS * DN <= 5000 || PS <= 10) return "Art.4.3";
        if (PS <= 500) return "I";
        return "II";
      } }
  };

  // TABLEAUX!B4:G8 — catégorie de construction (tuyauteries)
  var CONSTRUCTION = {
    "Faible":          { "NS": "C",  "Art.4.3": "C",  "I": "C",  "II": "B1", "III": "B1" },
    "Moyenne":         { "NS": "B2", "Art.4.3": "C",  "I": "B2", "II": "B1", "III": "B1" },
    "Importante":      { "NS": "B1", "Art.4.3": "B2", "I": "B2", "II": "B1", "III": "A" },
    "Très importante": { "NS": "A",  "Art.4.3": "B2", "I": "B2", "II": "A",  "III": "A" }
  };

  // TABLEAUX!B11:G16 — Tab_Modules
  var MODULES_PAR_CAT = {
    "NS": ["NS"],
    "Art.4.3": ["N/A"],
    "I": ["A"],
    "II": ["A2", "D1", "E1"],
    "III": ["B3.2+D", "B3.2+F", "B3.1+E", "B3.1+C2", "H"],
    "IV": ["B3.1+D", "B3.1+F", "G", "H1"]
  };

  // DATA!A37:C51 — modules, besoin d'un système qualité (X), description
  var MODULES = {
    "NS":   { aq: false, d: "Non Soumis - Directive 2014/68/UE non applicable" },
    "N/A":  { aq: false, d: "Conception et fabrication conformément aux règles de l'art en usage" },
    "A":    { aq: false, d: "Contrôle interne de la fabrication" },
    "A2":   { aq: false, d: "Contrôle interne de la fabrication et contrôles supervisés à intervalles aléatoires (ON)" },
    "B3.1": { aq: false, d: "Examen UE de type - Type de fabrication" },
    "B3.2": { aq: false, d: "Examen UE de type - Type de conception" },
    "C2":   { aq: false, d: "Conformité au type sur la base du contrôle interne de la fabrication et de contrôles supervisés à intervalles aléatoires" },
    "D":    { aq: true,  d: "Conformité au type sur la base de l'assurance de la qualité du procédé de fabrication" },
    "D1":   { aq: true,  d: "Assurance de la qualité du procédé de fabrication" },
    "E":    { aq: true,  d: "Conformité au type sur la base de l'assurance de la qualité de l'équipement sous pression" },
    "E1":   { aq: true,  d: "Assurance de la qualité de l'inspection des équipements sous pression finis et des essais" },
    "F":    { aq: false, d: "Conformité au type sur la base de la vérification de l'équipement sous pression" },
    "G":    { aq: false, d: "Conformité sur la base de la vérification à l'unité" },
    "H":    { aq: true,  d: "Conformité sur la base de l'assurance complète de la qualité" },
    "H1":   { aq: true,  d: "Conformité sur la base de l'assurance complète de la qualité et du contrôle de la conception" }
  };

  function parts(m) { return m.split("+"); }

  /* inputs: {type, etat, groupe, TS, PS, VDN, niveau, saq} */
  function calculer(i) {
    var type = i.type, etat = i.etat, grp = i.groupe;
    if (type !== 2 && etat === 3) grp = 1;               // gaz instable : groupe 1 uniquement
    // DATA!B16 : code du tableau
    var code = type === 2 ? 200 : Number("" + type + (etat === 3 ? 2 : etat) + grp);
    var t = TABLEAUX[code];
    var PS = i.PS, V = i.VDN, TS = i.TS;
    var cat = t.f(PS, V, TS, etat);

    // H25 : catégorie de construction (tuyauteries uniquement)
    var construction = "N/A";
    if (type === 3) {
      var row = CONSTRUCTION[i.niveau];
      construction = (row && row[cat]) || "";
    }

    // TABLEAUX!I12:N16 : filtrage des modules selon le système qualité
    var applicables = MODULES_PAR_CAT[cat].filter(function (m) {
      var aq = parts(m).some(function (p) { return MODULES[p] && MODULES[p].aq; });
      return !aq || i.saq === 1;
    });
    // Détail des modules (B38:C46), sans doublon
    var detail = [];
    applicables.forEach(function (m) {
      parts(m).forEach(function (p) {
        if (!detail.some(function (x) { return x.m === p; }))
          detail.push({ m: p, d: MODULES[p] ? MODULES[p].d : "" });
      });
    });

    return {
      code: code, tableau: t.n, fluideTableau: t.fluide, reference: t.ref, note: t.note,
      produit: PS * V, categorie: cat, construction: construction,
      modules: applicables, detail: detail, groupe: grp,
      groupeDesc: (type !== 2 && etat === 3 && grp !== 1) ? "" : GROUPE_DESC[grp]
    };
  }

  root.DESP = {
    TYPES: TYPES, etats: etats, groupes: groupes, NIVEAUX: NIVEAUX, SAQ: SAQ,
    GROUPE_DESC: GROUPE_DESC, MODULES: MODULES, calculer: calculer
  };
  if (typeof module !== "undefined") module.exports = root.DESP;
})(typeof window !== "undefined" ? window : globalThis);
