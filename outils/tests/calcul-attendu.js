// Recalcule, a partir du seul texte de l'enonce affiche, la reponse d'une question tiree au
// hasard. Methodes volontairement differentes de generateurs.js (divisions successives,
// adresse en entier de 32 bits) pour un controle independant.
function versBinaire(n) {
  let s = "";
  for (let i = 0; i < 8; i++) {
    s = (n % 2) + s;
    n = Math.floor(n / 2);
  }
  return s;
}
function versDecimal(bits) {
  return [...bits].reduce((v, b) => v * 2 + Number(b), 0);
}
const CHIFFRES = "0123456789ABCDEF";
// Horner : chaque chiffre lu multiplie la valeur par la base, puis s'y ajoute.
function versBase10(ecrit, base) {
  return [...ecrit].reduce((v, c) => v * base + CHIFFRES.indexOf(c), 0);
}
// Divisions successives, restes lus du dernier au premier.
function depuisBase10(n, base) {
  let s = "";
  do {
    s = CHIFFRES[n % base] + s;
    n = Math.floor(n / base);
  } while (n > 0);
  return s;
}

module.exports = function attendu(generateur, enonce) {
  const ip = (enonce.match(/(\d+)\.(\d+)\.(\d+)\.(\d+)/) || []).slice(1).map(Number);
  const masque = Number((enonce.match(/\/(\d+)/) || [])[1]);
  switch (generateur) {
    case "octet-vers-binaire":
      return versBinaire(Number(enonce.match(/nombre (\d+)/)[1]));
    case "octet-vers-decimal":
      return String(versDecimal(enonce.match(/[01]{8}/)[0]));
    case "adresse-vers-decimal":
      return enonce.match(/[01]{8}(\.[01]{8}){3}/)[0].split(".").map(versDecimal).join(".");
    case "adresse-vers-binaire":
      return ip.map(versBinaire).join(".");
    case "bits-machine":
      return String(32 - masque);
    case "nombre-adresses":
      return String(2 ** (32 - masque) - (/machines/.test(enonce) ? 2 : 0));
    case "adresse-reseau": {
      const entier = ((ip[0] * 256 + ip[1]) * 256 + ip[2]) * 256 + ip[3];
      const taille = 2 ** (32 - masque);
      const reseau = entier - (entier % taille);
      return [24, 16, 8, 0].map((d) => Math.floor(reseau / 2 ** d) % 256).join(".");
    }
    case "tableau-etat":
    case "etat-calculs": {
      // On rejoue le programme affiche, ligne par ligne.
      const valeurs = {};
      const lire = (t) => (/^\d+$/.test(t) ? Number(t) : valeurs[t]);
      for (const [, nom, expression] of enonce.matchAll(/^(\w+) = (.+)$/gm)) {
        const [g, op, d] = expression.trim().split(" ");
        const a = lire(g);
        const b = op ? lire(d) : 0;
        valeurs[nom] = !op ? a
          : op === "+" ? a + b : op === "-" ? a - b : op === "*" ? a * b
            : op === "//" ? (a - (a % b)) / b : op === "%" ? a % b : Math.pow(a, b);
      }
      return String(valeurs[enonce.match(/Que vaut (\w+)/)[1]]);
    }
    case "operation": {
      const [, a, op, b] = enonce.match(/Que vaut (\d+) (\/\/|\/|%|\*\*) (\d+)/);
      const x = Number(a);
      const y = Number(b);
      if (op === "/") return Number.isInteger(x / y) ? (x / y) + ".0" : String(x / y);
      return String(op === "//" ? (x - (x % y)) / y : op === "%" ? x % y : Math.pow(x, y));
    }
    // Premiere, entiers naturels : conversions refaites a la main, chiffre par chiffre.
    case "bin-vers-dec":
      return String(versBase10(enonce.match(/Convertir ([01]+) \(base 2\)/)[1], 2));
    case "hex-vers-dec":
      return String(versBase10(enonce.match(/Convertir ([0-9A-F]+) \(base 16\)/)[1], 16));
    case "base-b-vers-dec": {
      const [, chiffres, base] = enonce.match(/Convertir (\d+) \(base (\d)\)/);
      return String(versBase10(chiffres, Number(base)));
    }
    case "dec-vers-bin":
    case "dec-vers-hex":
    case "dec-vers-base-b": {
      const [, n, base] = enonce.match(/crire (\d+) en base (\d+)/);
      return depuisBase10(Number(n), Number(base));
    }
    case "bin-vers-hex":
      return depuisBase10(versBase10(enonce.match(/Convertir ([01]+) \(base 2\)/)[1], 2), 16);
    case "hex-vers-bin":
      return depuisBase10(versBase10(enonce.match(/Convertir ([0-9A-F]+) \(base 16\)/)[1], 16), 2);
    case "addition-binaire": {
      const [, a, b] = enonce.match(/Calculer ([01]+) \+ ([01]+)/);
      return depuisBase10(versBase10(a, 2) + versBase10(b, 2), 2);
    }
    case "addition-hex": {
      const [, a, b] = enonce.match(/Calculer ([0-9A-F]+) \+ ([0-9A-F]+)/);
      return depuisBase10(versBase10(a, 16) + versBase10(b, 16), 16);
    }
    case "fois-deux-binaire":
      return depuisBase10(2 * versBase10(enonce.match(/double de ([01]+)/)[1], 2), 2);
    case "nombre-de-bits": {
      let n = Number(enonce.match(/pour écrire (\d+)/)[1]);
      let k = 0;
      while (n > 0) { n = Math.floor(n / 2); k++; }
      return String(k);
    }
    default:
      throw new Error("generateur inconnu : " + generateur);
  }
};
