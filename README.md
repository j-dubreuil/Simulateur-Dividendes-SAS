# Simulateur IS et dividendes de SAS

**[Ouvrir le simulateur en ligne](https://j-dubreuil.github.io/Simulateur-Dividendes-SAS/)**

Entrez le bénéfice imposable de votre SAS ou SASU : le simulateur calcule l'impôt sur les sociétés, les dividendes qu'il reste à partager, puis l'impôt et les prélèvements sociaux dus sur chaque dividende selon votre tranche d'imposition, avec la flat tax ou avec l'option pour le barème.

L'application tient dans un seul fichier, `index.html`, en HTML, CSS et JavaScript natifs. Elle n'a aucune dépendance, et le calcul se fait entièrement dans le navigateur.

## Utilisation

Le plus simple est d'utiliser la [version en ligne](https://j-dubreuil.github.io/Simulateur-Dividendes-SAS/). Pour une copie locale :

```bash
git clone https://github.com/j-dubreuil/Simulateur-Dividendes-SAS.git
cd Simulateur-Dividendes-SAS
```

Ouvrez ensuite `index.html` dans un navigateur. Il n'y a rien à installer ni à compiler.

## Paramètres

| Champ | Choix proposés | Par défaut |
| --- | --- | --- |
| Bénéfice imposable | Montant annuel | 8 000 € |
| Part du bénéfice distribuée | 100 %, 90 %, 75 %, 50 %, 25 %, 0 % | 50 % |
| Nombre d'associés | Parts égales | 1 |
| Taux réduit de 15 % | Interrupteur : avec ou sans | Avec |
| Tranche marginale d'imposition | 0 %, 11 %, 30 %, 41 %, 45 % | 30 % |

Le taux réduit est réservé aux sociétés dont le chiffre d'affaires HT ne dépasse pas 10 M€ et dont le capital, entièrement libéré, est détenu à 75 % au moins par des personnes physiques.

## Calcul

### Impôt sur les sociétés

```text
IS          = 15 % × min(bénéfice, 42 500 €) + 25 % × le reste
Dividendes  = (bénéfice − IS) × part distribuée
Par associé = dividendes / nombre d'associés
```

Sans taux réduit, tout le bénéfice est imposé à 25 %. Le plafond de 42 500 € vaut pour un exercice de 12 mois.

### Impôt sur le dividende

| | Flat tax (PFU) | Option pour le barème |
| --- | --- | --- |
| Impôt sur le revenu | 12,8 % du dividende brut | taux marginal × 60 % du dividende (abattement de 40 %) |
| Prélèvements sociaux | 18,6 % | 18,6 % |
| CSG déductible | aucune | 6,8 % du dividende, déduits du revenu de l'année suivante |
| Total | 31,4 % | 18,6 % + taux marginal × 53,2 % |

L'économie due à la CSG déductible est comptée dans le total du barème, au même taux marginal. Le simulateur affiche l'option la moins chère pour la tranche choisie, et un tableau compare les deux options dans toutes les tranches. Le barème est plus avantageux dans les tranches à 0 % et 11 %, la flat tax à partir de 30 %.

### Exemple avec les valeurs par défaut

| | Par an |
| --- | ---: |
| Bénéfice imposable | 8 000 € |
| IS (15 %) | 1 200 € |
| Bénéfice après IS | 6 800 € |
| Mis en réserve (50 %) | 3 400 € |
| **Dividendes à partager (50 %)** | **3 400 €** |
| Flat tax (31,4 %) | 1 068 € |
| **Dividende net perçu** | **2 332 €** |

Avec l'option pour le barème dans la tranche à 30 %, l'impôt serait de 1 175 €.

## Limites

Le simulateur ne prend pas en compte :

- le passage d'une tranche à l'autre : le taux marginal choisi s'applique à tout le dividende ;
- les autres revenus du capital du foyer, alors que l'option pour le barème les concerne tous ;
- la contribution exceptionnelle et la contribution différentielle sur les hauts revenus ;
- la dotation à la réserve légale (5 % du bénéfice tant qu'elle n'atteint pas 10 % du capital) et le report des déficits ;
- la rémunération du dirigeant, déjà déduite du bénéfice imposable ;
- la fraction des dividendes soumise à cotisations sociales dans une SARL, sans objet en SAS.

Les résultats sont une estimation et ne remplacent ni la liasse fiscale ni l'avis d'un expert-comptable.

## Mettre à jour les taux

Tous les taux sont des constantes du script, dans le bloc `DÉBUT DES CALCULS` de `index.html` : `IS`, `PFU_IR`, `PRELEVEMENTS_SOCIAUX`, `ABATTEMENT_DIVIDENDES`, `CSG_DEDUCTIBLE` et `TRANCHES`. Si vous changez les tranches, mettez à jour la liste `<select id="tmi">`. Pensez aussi à relire la note affichée sous les résultats. Les taux sont ceux de 2026 ; la loi de finances pour 2027 peut modifier le plafond du taux réduit d'IS.

Sources : [taux réduit d'IS](https://www.impots.gouv.fr/actualite/taux-reduit-dimpot-sur-les-societes-le-critere-du-chiffre-daffaires-revu-pour-les), [flat tax à 31,4 %](https://entreprendre.service-public.gouv.fr/actualites/A18796), [nouveautés de l'impôt 2026 (CSG déductible)](https://www.impots.gouv.fr/www2/fichiers/documentation/brochure/ir_2026/pdf_som/nouveautes.pdf).

## Tests

Les formules sont testées avec Node.js 20 ou plus récent, sans dépendance à installer :

```bash
node --test tests/calcul.test.mjs
```

## Licence

Projet distribué sous [licence MIT](LICENSE).
