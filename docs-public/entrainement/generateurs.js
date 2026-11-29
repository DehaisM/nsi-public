// Questions de calcul a valeurs tirees au hasard : a chaque essai, de nouvelles valeurs,
// et une explication refaite sur ces valeurs-la.
//
// Chaque generateur recoit une fonction de hasard (Math.random par defaut) et renvoie :
// enonce, indication, reponses (la premiere est affichee), explication, resume (les valeurs
// en bref, pour les messages du controle) et donnees (les valeurs, pour outils/controler_generateurs.py).
const Generateurs = (function () {
  "use strict";

  const PUISSANCES = [128, 64, 32, 16, 8, 4, 2, 1];
  const EXPOSANTS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
  const ORDINAUX = ["premier", "deuxième", "troisième", "quatrième"];
  const TABLEAU = "le tableau des puissances de 2 (128, 64, 32, 16, 8, 4, 2, 1)";

  function entier(hasard, min, max) {
    return min + Math.floor(hasard() * (max - min + 1));
  }

  function binaire(n) {
    return n.toString(2).padStart(8, "0");
  }

  function puissance(k) {
    return "2" + String(k).split("").map((c) => EXPOSANTS[c]).join("");
  }

  // "a", "a et b", "a, b et c"
  function liste(mots) {
    return mots.length <= 1 ? mots.join("") : mots.slice(0, -1).join(", ") + " et " + mots[mots.length - 1];
  }

  function poids(n) {
    return PUISSANCES.filter((p) => n & p);
  }

  function adresse(hasard) {
    return [entier(hasard, 1, 223), entier(hasard, 0, 255), entier(hasard, 0, 255), entier(hasard, 0, 255)];
  }

  // De /8 a /30, et 3 fois sur 4 un masque qui tombe au milieu d'un octet, comme /26.
  function masque(hasard) {
    if (hasard() < 0.25) return [8, 16, 24][entier(hasard, 0, 2)];
    let m;
    do {
      m = entier(hasard, 9, 30);
    } while (m % 8 === 0);
    return m;
  }

  function adresseReseau(ip, m) {
    return ip.map((octet, i) => {
      const garde = Math.max(0, Math.min(8, m - 8 * i));
      return octet & ((0xff << (8 - garde)) & 0xff);
    });
  }

  const GENERATEURS = {
    "octet-vers-binaire"(hasard) {
      const n = entier(hasard, 1, 254);
      const p = poids(n);
      return {
        resume: String(n),
        donnees: { n },
        enonce: "Convertir le nombre " + n + " en binaire, sur 8 bits.",
        indication: "8 chiffres, 0 ou 1",
        reponses: [binaire(n)],
        explication: (p.length === 1
          ? n + " est une puissance de 2 : on place un seul 1, sous " + n + ", dans " + TABLEAU
          : n + " = " + p.join(" + ") + ". On place un 1 sous " + liste(p.map(String)) + " dans " + TABLEAU)
          + ", et un 0 ailleurs : on obtient `" + binaire(n) + "`.",
      };
    },

    "octet-vers-decimal"(hasard) {
      const n = entier(hasard, 1, 254);
      const p = poids(n);
      return {
        resume: binaire(n),
        donnees: { octet: binaire(n) },
        enonce: "Convertir l'octet `" + binaire(n) + "` en décimal.",
        indication: "Un nombre",
        reponses: [String(n)],
        explication: p.length === 1
          ? "Dans " + TABLEAU + ", le seul bit à 1 est sous " + n + " : l'octet vaut " + n + "."
          : "Dans " + TABLEAU + ", les bits à 1 sont sous " + liste(p.map(String)) + " : " + p.join(" + ") + " = " + n + ".",
      };
    },

    "adresse-vers-decimal"(hasard) {
      const ip = adresse(hasard);
      const enBinaire = ip.map(binaire).join(".");
      return {
        resume: enBinaire,
        donnees: { binaire: enBinaire },
        enonce: "Convertir en décimal pointé l'adresse IP suivante, donnée en binaire :\n\n`" + enBinaire + "`",
        indication: "Quatre nombres séparés par des points",
        reponses: [ip.join(".")],
        explication: "On convertit chaque octet séparément : " + liste(ip.map((o) => "`" + binaire(o) + "` vaut " + o))
          + ". L'adresse est donc " + ip.join(".") + ".",
      };
    },

    "adresse-vers-binaire"(hasard) {
      const ip = adresse(hasard);
      const enBinaire = ip.map(binaire).join(".");
      return {
        resume: ip.join("."),
        donnees: { adresse: ip.join(".") },
        enonce: "Convertir en binaire l'adresse IP `" + ip.join(".") + "`, octet par octet, en séparant les octets par des points.",
        indication: "Quatre groupes de 8 bits séparés par des points",
        reponses: [enBinaire],
        explication: "Chaque nombre s'écrit sur 8 bits : " + liste(ip.map((o) => o + " donne `" + binaire(o) + "`"))
          + ". L'adresse s'écrit donc `" + enBinaire + "`.",
      };
    },

    "bits-machine"(hasard) {
      const m = entier(hasard, 8, 30);
      return {
        resume: "/" + m,
        donnees: { masque: m },
        enonce: "Avec un masque `/" + m + "`, combien de bits reste-t-il pour la partie machine ?",
        indication: "Un nombre",
        reponses: [String(32 - m)],
        explication: "Une adresse IPv4 compte 32 bits. Le masque `/" + m + "` en réserve " + m
          + " au réseau : il en reste 32 - " + m + " = " + (32 - m) + " pour la machine.",
      };
    },

    // Une fois sur deux, le nombre de machines : on retire les deux adresses reservees.
    "nombre-adresses"(hasard) {
      const m = entier(hasard, 16, 30);
      const machines = hasard() < 0.5;
      const k = 32 - m;
      const total = Math.pow(2, k);
      const debut = "Il reste 32 - " + m + " = " + k + " bits pour la machine, donc " + puissance(k) + " = " + total + " adresses";
      if (!machines) {
        return {
          resume: "/" + m + " adresses",
          donnees: { masque: m, machines },
          enonce: "Combien d'adresses sont possibles dans un réseau `/" + m + "` ?",
          indication: "Un nombre",
          reponses: [String(total), "2^" + k],
          explication: debut + " possibles.",
        };
      }
      return {
        resume: "/" + m + " machines",
        donnees: { masque: m, machines },
        enonce: "Combien de machines peut-on connecter dans un réseau `/" + m + "` ?",
        indication: "Un nombre",
        reponses: [String(total - 2), "2^" + k + "-2"],
        explication: debut + ". On retire l'adresse réseau et l'adresse de diffusion, qui ne sont jamais données à une machine : "
          + total + " - 2 = " + (total - 2) + " machines.",
      };
    },

    "adresse-reseau"(hasard) {
      let ip;
      let m;
      let reseau;
      // On veut une partie machine non nulle : sinon, l'adresse est deja sa propre adresse reseau.
      do {
        ip = adresse(hasard);
        m = masque(hasard);
        reseau = adresseReseau(ip, m);
      } while (reseau.join(".") === ip.join("."));
      const k = Math.floor(m / 8);
      const r = m % 8;
      let explication;
      if (r === 0) {
        explication = "Avec `/" + m + "`, " + (k === 1 ? "le premier octet forme la partie réseau et reste identique" : "les " + k + " premiers octets forment la partie réseau et restent identiques")
          + ". Les autres octets appartiennent à la machine : tous leurs bits passent à 0.";
      } else {
        const avant = k === 0 ? "" : (k === 1 ? "Le premier octet reste identique. " : "Les " + k + " premiers octets restent identiques. ");
        const remplacement = 8 - r === 1 ? "on remplace le dernier par un 0" : "on remplace les " + (8 - r) + " autres par des 0";
        explication = avant + "Le `/" + m + "` tombe dans le " + ORDINAUX[k] + " octet : " + ip[k] + " s'écrit `" + binaire(ip[k]) + "`. "
          + "On garde " + (r === 1 ? "son premier bit" : "ses " + r + " premiers bits") + " (`" + binaire(ip[k]).slice(0, r) + "`) et " + remplacement
          + " : `" + binaire(reseau[k]) + "`, soit " + reseau[k] + "."
          + (k < 3 ? " Les octets suivants passent à 0." : "");
      }
      return {
        resume: ip.join(".") + "/" + m,
        donnees: { adresse: ip.join("."), masque: m },
        enonce: "Quelle est l'adresse réseau de `" + ip.join(".") + "/" + m + "` ?",
        indication: "Quatre nombres séparés par des points",
        reponses: [reseau.join(".")],
        explication: explication + " L'adresse réseau est donc " + reseau.join(".") + ".",
      };
    },

    // --- Programmation (Seconde) : la valeur d'une variable a la fin d'un petit programme ---

    "tableau-etat"(hasard) {
      for (;;) {
        const [p, q] = [["x", "y"], ["a", "b"], ["n", "m"]][entier(hasard, 0, 2)];
        const prog = programme();
        prog.affecter(p, entier(hasard, 2, 9));
        const op2 = choisir(hasard, ["+", "-", "*"]);
        prog.affecter(q, p, op2, entier(hasard, 2, op2 === "-" ? 2 : 5));
        const formes = [[p, p, q], [p, q, "n"], [q, q, p], [q, p, "n"]];
        const lignesEnPlus = entier(hasard, 1, 2);
        for (let i = 0; i < lignesEnPlus; i++) {
          const [cible, gauche, droite] = choisir(hasard, formes);
          prog.affecter(cible, gauche, choisir(hasard, ["+", "-", "*"]), droite === "n" ? entier(hasard, 2, 6) : droite);
        }
        const question = choisir(hasard, [p, q]);
        if (prog.valide()) return prog.question(question);
      }
    },

    "etat-calculs"(hasard) {
      for (;;) {
        const prog = programme();
        const k = entier(hasard, 2, 9);
        prog.affecter("a", entier(hasard, 20, 99));
        prog.affecter("b", "a", "//", k);
        prog.affecter("c", "a", "%", k);
        const suite = entier(hasard, 0, 2);
        if (suite === 1) prog.affecter("d", "b", "*", k);
        if (suite === 2) prog.affecter("d", "c", "**", 2);
        const question = choisir(hasard, suite ? ["b", "c", "d"] : ["b", "c"]);
        if (prog.valide()) return prog.question(question);
      }
    },

    "operation"(hasard) {
      const op = choisir(hasard, ["/", "//", "%", "**"]);
      let a;
      let b;
      if (op === "/") {
        b = choisir(hasard, [2, 4, 5, 10]);
        a = entier(hasard, 5, 60);
      } else if (op === "**") {
        a = entier(hasard, 2, 6);
        b = entier(hasard, 2, 4);
      } else {
        a = entier(hasard, 10, 99);
        b = entier(hasard, 2, 9);
      }
      const v = OPERATIONS[op](a, b);
      const texte = enPython(v, op === "/");
      let explication;
      if (op === "/") {
        explication = "`/` est la division habituelle, et elle donne toujours un nombre décimal (float) : `" + a + " / " + b + "` vaut " + texte + ".";
      } else if (op === "**") {
        explication = "`**` est la puissance : `" + a + " ** " + b + "` vaut " + Array(b).fill(a).join(" × ") + " = " + texte + ".";
      } else {
        const q = Math.floor(a / b);
        const r = a % b;
        explication = a + " = " + b + " × " + q + " + " + r + ", avec " + r + " plus petit que " + b + " : `" + a + " " + op + " " + b + "` "
          + (op === "//" ? "est le quotient, " : "est le reste, ") + texte + ".";
      }
      return {
        resume: a + " " + op + " " + b,
        donnees: { a, op, b },
        enonce: "Que vaut `" + a + " " + op + " " + b + "` ?",
        indication: op === "/" ? "Un nombre, avec un point s'il est décimal" : "Un nombre",
        reponses: [texte],
        explication,
      };
    },

    // --- Entiers naturels (Premiere, thematique 2, chapitre 1) ---------------------

    "bin-vers-dec"(hasard) {
      let n;
      do n = entier(hasard, 5, 1023); while (bits1(n).length < 2);
      const b = n.toString(2);
      const p = bits1(n);
      return {
        resume: b,
        donnees: { binaire: b },
        enonce: "Convertir `" + b + "` (base 2) en base 10.",
        indication: "Un nombre",
        reponses: [String(n)],
        explication: "Un bit à 1 garde la valeur de son poids, un bit à 0 donne 0. Les bits à 1 ont pour poids "
          + liste(p.map(String)) + " : " + p.join(" + ") + " = " + n + ".",
      };
    },

    "dec-vers-bin"(hasard) {
      const n = entier(hasard, 20, 300);
      const b = n.toString(2);
      const reponses = [b];
      if (b.length < 8) reponses.push(b.padStart(8, "0"));
      return {
        resume: String(n),
        donnees: { n },
        enonce: "Écrire " + n + " en base 2.",
        indication: "Des 0 et des 1",
        reponses,
        explication: divisions(n, 2) + " On lit les restes de bas en haut : `" + b + "`.",
      };
    },

    "hex-vers-dec"(hasard) {
      const n = entier(hasard, 26, 4095);
      const h = enBase(n, 16);
      return {
        resume: h,
        donnees: { hexa: h },
        enonce: "Convertir `" + h + "` (base 16) en base 10.",
        indication: "Un nombre",
        reponses: [String(n)],
        explication: "On multiplie chaque chiffre par son poids (" + poidsDe(16, h.length) + "), puis on additionne : "
          + sommeDetaillee(h, 16) + ".",
      };
    },

    "dec-vers-hex"(hasard) {
      const n = entier(hasard, 100, 4000);
      const h = enBase(n, 16);
      return {
        resume: String(n),
        donnees: { n },
        enonce: "Écrire " + n + " en base 16.",
        indication: "Des chiffres de 0 à 9 et des lettres de A à F",
        reponses: [h],
        explication: divisions(n, 16) + " On lit les restes de bas en haut : `" + h + "`.",
      };
    },

    "bin-vers-hex"(hasard) {
      const n = entier(hasard, 70, 4095);
      const b = n.toString(2);
      const paquets = enPaquets(b);
      const h = enBase(n, 16);
      return {
        resume: b,
        donnees: { binaire: b },
        enonce: "Convertir `" + b + "` (base 2) en base 16.",
        indication: "Des chiffres de 0 à 9 et des lettres de A à F",
        reponses: [h],
        explication: "On découpe en paquets de 4 bits en partant de la droite"
          + (b.length % 4 ? " (on complète avec des 0 à gauche)" : "") + " : `" + paquets.join(" | ") + "`. Chaque paquet donne un chiffre : "
          + liste(paquets.map((q) => "`" + q + "` donne " + enBase(parseInt(q, 2), 16))) + ". Le résultat est `" + h + "`.",
      };
    },

    "hex-vers-bin"(hasard) {
      const n = entier(hasard, 26, 4095);
      const h = enBase(n, 16);
      const paquets = h.split("").map((c) => parseInt(c, 16).toString(2).padStart(4, "0"));
      const b = n.toString(2);
      return {
        resume: h,
        donnees: { hexa: h },
        enonce: "Convertir `" + h + "` (base 16) en base 2.",
        indication: "Des 0 et des 1",
        reponses: [b, paquets.join("")],
        explication: "Chaque chiffre hexadécimal donne 4 bits : " + liste(h.split("").map((c, i) => "`" + c + "` donne `" + paquets[i] + "`"))
          + ". On obtient `" + paquets.join(" ") + "`, soit `" + b + "`" + (paquets.join("") !== b ? " sans les 0 de tête." : "."),
      };
    },

    "addition-binaire"(hasard) {
      const a = entier(hasard, 9, 63);
      const c = entier(hasard, 9, 63);
      const s = a + c;
      return {
        resume: a.toString(2) + " + " + c.toString(2),
        donnees: { a: a.toString(2), b: c.toString(2) },
        enonce: "Calculer `" + a.toString(2) + " + " + c.toString(2) + "` en binaire (les deux nombres sont écrits en base 2).",
        indication: "Des 0 et des 1",
        reponses: [s.toString(2)],
        explication: "On pose l'addition de droite à gauche, avec des retenues : 1 + 1 = `10` (j'écris 0, je retiens 1) et 1 + 1 + 1 = `11` (j'écris 1, je retiens 1). "
          + "On trouve `" + s.toString(2) + "`. Vérification en base 10 : " + a + " + " + c + " = " + s + ".",
      };
    },

    "addition-hex"(hasard) {
      const a = entier(hasard, 40, 2000);
      const c = entier(hasard, 20, 255);
      const s = a + c;
      const ha = enBase(a, 16);
      const hc = enBase(c, 16);
      const hs = enBase(s, 16);
      return {
        resume: ha + " + " + hc,
        donnees: { a: ha, b: hc },
        enonce: "Calculer `" + ha + " + " + hc + "` en hexadécimal (les deux nombres sont écrits en base 16).",
        indication: "Des chiffres de 0 à 9 et des lettres de A à F",
        reponses: [hs],
        explication: colonnesHexa(ha, hc) + " Le résultat est `" + hs + "`. Vérification en base 10 : " + a + " + " + c + " = " + s + ".",
      };
    },

    "fois-deux-binaire"(hasard) {
      const n = entier(hasard, 5, 127);
      const b = n.toString(2);
      return {
        resume: b,
        donnees: { binaire: b },
        enonce: "Écrire en binaire le double de `" + b + "` (base 2).",
        indication: "Des 0 et des 1",
        reponses: [b + "0"],
        explication: "Multiplier par 2 décale tous les bits d'un rang vers la gauche : chaque poids double. On ajoute donc un 0 à droite : `"
          + b + "0`. Vérification en base 10 : " + n + " × 2 = " + 2 * n + ".",
      };
    },

    "nombre-de-bits"(hasard) {
      // Une fois sur quatre, une puissance de 2 pile : le piege de 256, qui demande 9 bits.
      const n = hasard() < 0.25 ? Math.pow(2, entier(hasard, 3, 12)) : entier(hasard, 3, 5000);
      const k = n.toString(2).length;
      return {
        resume: String(n),
        donnees: { n },
        enonce: "Combien de bits faut-il pour écrire " + n + " en binaire ?",
        indication: "Un nombre",
        reponses: [String(k)],
        explication: "On cherche la première puissance de 2 strictement plus grande que " + n + " : "
          + puissance(k - 1) + " = " + Math.pow(2, k - 1) + " ≤ " + n + " < " + puissance(k) + " = " + Math.pow(2, k)
          + ". Il faut donc " + k + " bits.",
      };
    },

    "base-b-vers-dec"(hasard) {
      const b = entier(hasard, 3, 9);
      const chiffres = [entier(hasard, 1, b - 1), entier(hasard, 0, b - 1), entier(hasard, 0, b - 1)];
      const ecrit = chiffres.join("");
      const n = parseInt(ecrit, b);
      return {
        resume: ecrit + " base " + b,
        donnees: { chiffres: ecrit, base: b },
        enonce: "Convertir `" + ecrit + "` (base " + b + ") en base 10.",
        indication: "Un nombre",
        reponses: [String(n)],
        explication: "En base " + b + ", les poids sont 1, " + b + ", " + b * b + "... On multiplie chaque chiffre par son poids : "
          + sommeDetaillee(ecrit, b) + ".",
      };
    },

    "dec-vers-base-b"(hasard) {
      const b = entier(hasard, 3, 9);
      const n = entier(hasard, 10, 200);
      const ecrit = enBase(n, b);
      return {
        resume: n + " base " + b,
        donnees: { n, base: b },
        enonce: "Écrire " + n + " en base " + b + ".",
        indication: "Des chiffres de 0 à " + (b - 1),
        reponses: [ecrit],
        explication: divisions(n, b) + " On lit les restes de bas en haut : `" + ecrit + "`.",
      };
    },
  };

  // --- Outils des questions sur les bases -----------------------------------------

  // Les poids des bits a 1, du plus grand au plus petit : 77 donne [64, 8, 4, 1].
  function bits1(n) {
    const p = [];
    for (let poidsCourant = 1; poidsCourant <= n; poidsCourant *= 2) if (n & poidsCourant) p.unshift(poidsCourant);
    return p;
  }

  // L'ecriture de n en base b, chiffres en majuscules.
  function enBase(n, b) {
    return n.toString(b).toUpperCase();
  }

  // Les divisions successives de n par b, une par ligne d'explication.
  function divisions(n, b) {
    const etapes = [];
    let q = n;
    do {
      const r = q % b;
      const suivant = Math.floor(q / b);
      etapes.push(q + " = " + suivant + " × " + b + " + " + r + (r > 9 ? " (" + enBase(r, b) + ")" : ""));
      q = suivant;
    } while (q > 0);
    return "Divisions successives par " + b + " : " + etapes.join(" ; ") + ".";
  }

  // "256, 16, 1" pour 3 chiffres en base 16.
  function poidsDe(b, longueur) {
    const p = [];
    for (let i = longueur - 1; i >= 0; i--) p.push(Math.pow(b, i));
    return p.join(", ");
  }

  // "2 × 256 + 10 × 16 + 3 = 675" pour 2A3 en base 16.
  function sommeDetaillee(ecrit, b) {
    const k = ecrit.length;
    const termes = ecrit.split("").map((c, i) => parseInt(c, b) + " × " + Math.pow(b, k - 1 - i));
    return termes.join(" + ") + " = " + parseInt(ecrit, b);
  }

  // L'addition hexadecimale posee, colonne par colonne, de droite a gauche.
  function colonnesHexa(ha, hb) {
    const a = ha.split("").reverse();
    const b = hb.split("").reverse();
    const phrases = [];
    let retenue = 0;
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      const x = i < a.length ? parseInt(a[i], 16) : 0;
      const y = i < b.length ? parseInt(b[i], 16) : 0;
      const somme = x + y + retenue;
      // Un chiffre au-dela de 9 est montre avec sa valeur : "A (10)".
      const montrer = (v) => (v > 9 ? enBase(v, 16) + " (" + v + ")" : String(v));
      const termes = [montrer(x), montrer(y)].concat(retenue ? ["1"] : []).join(" + ");
      const chiffre = enBase(somme % 16, 16);
      phrases.push(somme >= 16
        ? termes + " = " + somme + " = 16 + " + (somme - 16) + " : j'écris " + chiffre + ", je retiens 1"
        : termes + " = " + somme + " : j'écris " + chiffre);
      retenue = somme >= 16 ? 1 : 0;
    }
    if (retenue) phrases.push("la dernière retenue s'écrit à gauche : 1");
    return "On pose l'addition de droite à gauche, comme en base 10, mais on retient dès 16 : " + phrases.join(" ; ") + ".";
  }

  // Les paquets de 4 bits, en partant de la droite, le premier complete par des 0.
  function enPaquets(b) {
    const complet = b.padStart(Math.ceil(b.length / 4) * 4, "0");
    return complet.match(/.{4}/g);
  }

  // --- Outils des questions de programmation ----------------------------------

  const OPERATIONS = {
    "+": (a, b) => a + b,
    "-": (a, b) => a - b,
    "*": (a, b) => a * b,
    "/": (a, b) => a / b,
    "//": (a, b) => Math.floor(a / b),
    "%": (a, b) => a % b,
    "**": (a, b) => a ** b,
  };
  const SIGNES = { "+": "+", "-": "-", "*": "×", "/": "/", "//": "//", "%": "%", "**": "**" };

  function choisir(hasard, liste) {
    return liste[entier(hasard, 0, liste.length - 1)];
  }

  // Comme Python : un nombre decimal garde son ".0" (12 / 4 donne 3.0).
  function enPython(valeur, decimal) {
    return decimal && Number.isInteger(valeur) ? valeur + ".0" : String(valeur);
  }

  // Un petit programme d'affectations, execute au fur et a mesure pour l'explication.
  function programme() {
    const valeurs = {};
    const lignes = [];
    const etapes = [];
    let raisonnable = true;
    const lire = (t) => (typeof t === "number" ? t : valeurs[t]);
    return {
      affecter(nom, gauche, op, droite) {
        const n = lignes.length + 1;
        if (op === undefined) {
          valeurs[nom] = lire(gauche);
          lignes.push(nom + " = " + gauche);
          etapes.push("Ligne " + n + " : `" + nom + "` vaut " + valeurs[nom] + ".");
          return;
        }
        const resultat = OPERATIONS[op](lire(gauche), lire(droite));
        lignes.push(nom + " = " + gauche + " " + op + " " + droite);
        etapes.push("Ligne " + n + " : `" + nom + " = " + gauche + " " + op + " " + droite + "`, soit "
          + lire(gauche) + " " + SIGNES[op] + " " + lire(droite) + " = " + resultat + ".");
        valeurs[nom] = resultat;
        // Des valeurs raisonnables pour un calcul de tete, a chaque ligne : entieres, entre 0 et 500.
        raisonnable = raisonnable && Number.isInteger(resultat) && resultat >= 0 && resultat <= 500;
      },
      valide() {
        return raisonnable;
      },
      question(nom) {
        const code = lignes.join("\n");
        return {
          resume: code.replace(/\n/g, " ; ") + " -> " + nom,
          donnees: { code, variable: nom },
          enonce: "Que vaut `" + nom + "` à la fin de ce programme ?\n\n```\n" + code + "\n```",
          indication: "Un nombre",
          reponses: [String(valeurs[nom])],
          explication: etapes.join(" ") + " À la fin, `" + nom + "` vaut " + valeurs[nom] + ".",
        };
      },
    };
  }

  function tirer(nom, hasard) {
    if (!GENERATEURS[nom]) throw new Error("Générateur inconnu : " + nom);
    return GENERATEURS[nom](hasard || Math.random);
  }

  return { tirer, noms: Object.keys(GENERATEURS) };
})();

if (typeof module !== "undefined") module.exports = Generateurs;
