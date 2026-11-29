# Conventions du site

## Principe : une année = un contenu

- L'**année en cours** vit dans `docs-public/SNT/`, `docs-public/1NSI/`, `docs-public/TNSI/`.
  En début d'année ces dossiers ne contiennent qu'un `index.md` quasi vide ; on les
  remplit au fil de l'année.
- Les **années écoulées** sont figées dans `docs-public/archives/AAAA-BBBB/` et
  accessibles par l'onglet « Années précédentes ».

```
docs-public/
  index.md
  assets/                     # logo, images globales
  styles/site.css
  SNT/  1NSI/  TNSI/          # ANNÉE EN COURS (sigles en MAJUSCULES, URLs stables)
    index.md                  # sommaire du niveau ; sous-dossiers créés au besoin
  archives/
    index.md                  # page « Années précédentes »
    2025-2026/                # une année figée : arborescence telle qu'elle était
      index.md
      SNT/  1NSI/  TNSI/
  echecs/                     # hors nav (règle not_in_nav)
```

## Quand on ajoute du contenu à un niveau

Structure recommandée sous `SNT/`, `1NSI/`, `TNSI/` :

```
<niveau>/
  index.md
  <theme>/                    # nom court, minuscules, sans accents (python, donnees, algo...)
    index.md                  # voir modele/theme-index.md
    cours/                    # PDF de cours (+ corrigés)
    tp/                       # TP / activités
    exercices/                # fiches d'exercices (si besoin)
    evaluations/              # interros, DS (si besoin)
  tp/  projet/  pratique/     # rubriques transverses (si besoin)
```

## Documents PDF

Les cours restent des PDF (générés depuis LaTeX pour l'impression). Deux façons
de les proposer — modèle prêt à copier : `modele/bloc-cours-pdf.md`.

**Par défaut : liens « Voir / télécharger ».** Simple, léger, mobile-friendly,
idéal quand une page regroupe plusieurs documents.

```markdown
## Titre du document

_Courte description._

[Voir le document](cours/01-titre.pdf){ .md-button .md-button--primary target=_blank }
[télécharger](cours/01-titre.pdf){ download }
```

**Optionnel : visionneuse intégrée** (bloc `<details>` + `<object>`), pour UN
document mis en avant qu'on veut lire sans quitter la page. Style dans
`.pdf-embed` / `.pdf-actions` / `details.pdf-chapter` (`docs-public/styles/site.css`).
C'est du HTML brut : le laisser en colonne 0 (pas indenté sous une admonition).

Dans les deux cas :

- PDF dans le sous-dossier `cours/` (ou à côté de l'`index.md` de la page).
- Chemins **relatifs à l'`index.md` qui contient le bloc** — l'`index.md` est servi
  à la racine de son dossier, donc `cours/NN-titre.pdf` ou `fichier.pdf` résout bien.

## Nommage

- **Dossiers sous un niveau** : minuscules, sans accents, courts (`cours`, `tp`, `donnees`).
- **Niveaux** : `SNT`, `1NSI`, `TNSI` (majuscules — ne pas changer, les URLs sont partagées).
- **Fichiers PDF** : `NN-titre-court.pdf`, corrigé = `NN-titre-court-corrige.pdf`
  (ex. `01-decouverte-du-web.pdf`, `01-decouverte-du-web-corrige.pdf`).

## Codes Capytale

Un code Capytale ouvre une activité via l'URL de partage
`https://capytale2.ac-paris.fr/web/c/<code>` (l'élève choisit ensuite sa
connexion). On écrit donc les codes en **liens cliquables**, le texte du lien
restant le code (l'élève peut cliquer *ou* le recopier dans Capytale).

Toujours dans un bloc admonition, format unique :

```markdown
## Activités Capytale

!!! note "Activités Capytale"
    - **TP 1** Variables et affectation : [b871-8540542](https://capytale2.ac-paris.fr/web/c/b871-8540542)
    - **TP 5** Fonctions : [e052-7137642](https://capytale2.ac-paris.fr/web/c/e052-7137642) · corrigé [3084-7638265](https://capytale2.ac-paris.fr/web/c/3084-7638265)
```

Modèle prêt à copier : `modele/bloc-capytale.md`.

## Navigation

- La nav est déclarée à la main dans `mkdocs.yml` : Accueil, Seconde GT, Première NSI,
  Terminale NSI, Entraînement, Années précédentes.
- Les pages sous `archives/**` et `echecs/**` ne sont pas dans la nav (règle `not_in_nav`) ;
  on y accède par les liens des pages d'index (ou l'URL directe pour le club d'échecs).
- Quand on ajoute des pages à un niveau, les déclarer dans `nav:` sous le niveau concerné.
- `mkdocs build --strict` doit passer sans warning (c'est ce que vérifie la CI).

## Style du site

Tout le style est dans `docs-public/styles/site.css` : vert sapin, police Overpass, jaune
réservé aux signaux (onglet actif, bouton principal de l'Entraînement). Pour changer une
couleur, modifier les variables en haut du fichier (une série pour le mode clair, une pour
le mode sombre).

**Les sommaires se dessinent tout seuls.** Un titre `##` ou `###` qui ne contient qu'un lien
devient une station sur une ligne, et le paragraphe juste en dessous sa description :

```markdown
### [Thématique 1 : Internet](internet/index.md)
Fonctionnement d'Internet
```

Un titre normal, ou un lien placé au milieu d'un texte, reste affiché normalement.

## Page Entraînement

Exercices de Python à faire en autonomie, dans `docs-public/entrainement/`. Python tourne dans
le navigateur de l'élève : il n'y a ni compte ni serveur, et la progression reste dans son
navigateur. Un code de sauvegarde permet de la reprendre sur un autre appareil.

**Compteur anonyme.** Avec un code GoatCounter dans `COMPTEUR` (en haut de `entrainement.js`),
la page compte les exercices ouverts et réussis (une réussite par appareil) et les réponses des
automatismes : seulement "tel exercice réussi", jamais de nom, d'identifiant ni de cookie. Rien
n'est envoyé depuis le serveur local, pendant les tests, ni si le navigateur demande à ne pas
être suivi. La note en bas de l'accueil le dit aux élèves dès que `COMPTEUR` n'est pas vide.
`COMPTEUR` vide : rien n'est compté.

Comme tout s'exécute chez l'élève, les solutions sont lisibles par un élève curieux : cette
page sert à s'entraîner, pas à noter.

Pour ajouter un exercice :

1. L'ajouter dans le fichier de sa notion, `docs-public/entrainement/exercices/<notion>.yml`.
   Le format est expliqué en haut de `exercices/notions.yml`, qui liste les notions. Ajouter une
   notion à cette liste, avec son fichier, crée une nouvelle ligne. Une étiquette facultative,
   par exemple `tags: [maths]`, prépare de futurs filtres.
2. Lui donner le prochain `numero` libre. **Ne jamais changer ni réutiliser le numéro d'un
   exercice existant** : les codes de sauvegarde des élèves s'appuient dessus.
3. Lancer `python outils/verifier_exercices.py`, qui contrôle les champs, que la solution
   réussit les tests, que le code de départ ne les réussit pas, et que la solution n'utilise que
   ce que les élèves ont vu. Il affiche le prochain numéro libre. La CI le lance aussi : une
   erreur dans la banque bloque le déploiement.
4. Après un lot d'exercices, lancer `python outils/controler_tests.py`, qui abîme les solutions
   et liste les erreurs que les tests laissent passer. Certains codes de la liste restent justes :
   c'est une liste à relire, pas à vider.

**Quand une nouvelle notion est traitée en classe**, la déclarer en haut de
`outils/verifier_exercices.py` : l'ajouter à `NOTIONS_VUES`, ainsi que ses nouvelles fonctions
et méthodes. Par exemple, ajouter `"dictionnaires"` lève l'interdiction des dictionnaires. Si la
nouvelle notion doit interdire des formes pas encore vues (une boucle, une liste...), lui donner
une entrée dans `AVANT_LA_NOTION`.

**Après une modification de la page ou de la banque**, lancer les tests dans le navigateur :
`node outils/tests/lancer.js` (le mode d'emploi est dans `outils/tests/README.md`).

Pour envoyer un élève directement sur un exercice, utiliser le lien
`https://nsi.mdehais.fr/entrainement/#/exo/<id>`.

### Les questions de cours en Première

Les thématiques sans Python (à partir de la Thématique 2, "Représentation des données") ont
leurs notions dans l'onglet Exercices, avec seulement des QCM, des réponses courtes et des
calculs tirés au hasard (`generateur`) : un outil pour s'entraîner et réviser le cours, sans
exos Python (choix du prof). Exemple : la notion `entiers-naturels` (chapitre 1 : bases 2, 10
et 16, addition, nombre de bits). Ces questions entrent dans la série de 10 questions.

### Les automatismes (Première)

Des questions de quelques secondes, tirées au hasard à l'infini, une compétence à la fois
(`range`, division entière, indices...), pour que les bases deviennent des réflexes. Une
compétence est acquise après 5 bonnes réponses d'affilée ; une erreur remet la série à zéro.

- La liste des compétences est dans `exercices/automatismes.yml`. Chacune a un `numero` pris dans
  la même suite que les exercices : une compétence acquise passe dans le code de sauvegarde.
- Les questions sont fabriquées par `docs-public/entrainement/automatismes.py`, une fonction par
  compétence. Python exécute le code montré à l'élève pour trouver la bonne réponse : seules les
  explications sont rédigées à la main. La réponse de l'élève est lue comme une valeur Python
  (`[3, 7]`, `"abc"`, `True`, ou `erreur`), et un `range` est accepté sous toutes ses écritures.
- Après une modification, lancer `python outils/controler_automatismes.py` : il tire des milliers
  de questions par compétence et vérifie réponses, explications et notions vues. La CI le lance
  aussi.
- Lien direct vers une compétence : `https://nsi.mdehais.fr/entrainement/#/auto/<id>` ; vers
  l'onglet des automatismes : `https://nsi.mdehais.fr/entrainement/#/automatismes`.
- En Première, la page a deux onglets, Exercices et Automatismes. Les tuiles sont rangées par
  `theme`, dans l'ordre de `exercices/automatismes.yml`.
- Pour retirer une compétence : la supprimer de la liste et ajouter son numéro à `retires`. Le
  numéro ne doit jamais resservir, car des codes de sauvegarde le contiennent.

### Les questions de révision de Seconde

La même page sert aussi aux Seconde : l'élève choisit son niveau en haut de la page, et ce choix
est gardé. Les liens `https://nsi.mdehais.fr/entrainement/#/seconde` et `#/premiere` ouvrent
directement un niveau. La progression et le code de sauvegarde couvrent les deux niveaux.

- Une notion de Seconde porte `niveau: seconde` dans `exercices/notions.yml` : une notion par
  chapitre de cours, par exemple `internet-3` pour le chapitre 3 d'Internet quand il aura été vu.
- Deux types de questions : `qcm` (la bonne réponse est le premier choix, la page mélange) et
  `reponse` (une réponse courte à taper, avec la liste des réponses acceptées). Le format est
  expliqué en haut de `exercices/notions.yml`.
- Chaque question a un champ `cours`, le passage du cours à relire, affiché avec l'explication.
- Pour un calcul, le champ `calcul` refait le calcul en Python : le vérificateur contrôle qu'il
  donne bien une des réponses acceptées.
- Les images vont dans `docs-public/entrainement/images/`, avec une description dans `image_alt`.
- Le type `generateur` donne une question de calcul à valeurs tirées au hasard (adresse réseau,
  conversions...) : chaque essai a de nouvelles valeurs et une explication refaite sur ces
  valeurs. Les générateurs sont écrits dans `docs-public/entrainement/generateurs.js`. Après une
  modification, lancer `python outils/controler_generateurs.py` (il faut Node.js) : il fait des
  milliers de tirages et refait chaque calcul en Python. La CI le lance aussi.
- Le bouton "Série de 10 questions" tire 10 questions parmi les chapitres choisis, une seule
  réponse par question, puis affiche le score et les questions ratées avec leur explication.
- Pour la programmation (`programmation-1`, `programmation-2`...), la Seconde a aussi des
  questions "Qu'affiche ce programme ?" (type `prediction`, avec `ERREUR` en premier choix quand
  le code plante ; elles entrent dans la série) et de petits exos Python (type `code`). Ce qu'un
  chapitre a le droit d'utiliser est déclaré dans `outils/verifier_exercices.py` :
  `AVANT_LA_NOTION` (pas de `if`, de boucle, de `/ // % **` au chapitre 1...) et
  `FONCTIONS_DE_LA_NOTION` (`print` seul au chapitre 1). À compléter à chaque nouveau chapitre.
  Pas de `input` dans un exo Python : la vérification ne peut pas taper de réponse ; les
  questions sur `input` sont des QCM qui montrent le code.

## Fichiers tiers et versions

Le site ne charge rien depuis un autre service : les polices sont dans `docs-public/assets/fonts/`
(déclarées dans `styles/fonts.css`), les bibliothèques de la page Entraînement dans
`docs-public/entrainement/vendor/`. Leurs licences sont dans `docs-public/assets/licences-tiers.txt`.

`requirements-pages.txt` et les actions de `.github/workflows/deploy.yml` sont figés sur des versions
précises. Les mettre à jour volontairement, puis vérifier le build et la page Entraînement.

## Passage à une nouvelle année scolaire

La page Entraînement n'est pas concernée : elle reste en place d'une année sur l'autre.

`outils/nouvelle-annee.ps1 -AnneeEcoulee 2026-2027` (Windows) ou
`outils/nouvelle-annee.sh 2026-2027`. Le script :

1. déplace `SNT/ 1NSI/ TNSI/` vers `docs-public/archives/<année écoulée>/` ;
2. recrée les 3 `index.md` de niveau quasi vides depuis `modele/niveau-index.md`.

Étapes manuelles ensuite :

- ajouter l'entrée de l'année dans la section `Années précédentes` de `mkdocs.yml` ;
- créer `docs-public/archives/<année>/index.md` (copier une année existante) ;
- ajouter la ligne correspondante dans `docs-public/archives/index.md` ;
- ajouter dans `redirect_maps` (`mkdocs.yml`) chaque page déplacée qui n'existe plus à son ancienne
  adresse, sinon elle renvoie une erreur 404 et les moteurs de recherche finissent par la retirer.
  Retirer la redirection d'une adresse quand une nouvelle page la réutilise ;
- `mkdocs build --strict` puis commit.
