// Teste les formules directement dans index.html, sans les recopier ici.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

const bloc = html.match(/DÉBUT DES CALCULS.*\n([\s\S]*?)\n.*FIN DES CALCULS/);
assert.ok(bloc, 'bloc de calcul introuvable dans index.html');
const { calculerSociete, imposerDividende } = new Function(
  `${bloc[1]}\nreturn { calculerSociete, imposerDividende };`,
)();

const proche = (reel, attendu) =>
  assert.ok(Math.abs(reel - attendu) < 1e-6, `${reel} au lieu de ${attendu}`);

test('IS avec les valeurs par défaut (taux réduit)', () => {
  const s = calculerSociete({ benefice: 60000 });
  proche(s.impot, 42500 * 0.15 + 17500 * 0.25); // 10 750
  proche(s.apresIS, 49250);
  proche(s.dividendes, 49250);
  proche(s.reserve, 0);
});

// Exemple publié par Legalstart : 50 000 € de bénéfice donnent 8 250 € d'IS.
test('IS conforme à un exemple publié', () => {
  proche(calculerSociete({ benefice: 50000 }).impot, 8250);
});

test('IS sans taux réduit', () => {
  proche(calculerSociete({ benefice: 60000, tauxReduit: false }).impot, 15000);
});

test('bénéfice sous le plafond du taux réduit', () => {
  proche(calculerSociete({ benefice: 30000 }).impot, 4500);
});

test('bénéfice nul ou négatif', () => {
  for (const benefice of [0, -5000]) {
    const s = calculerSociete({ benefice });
    proche(s.impot, 0);
    proche(s.dividendes, 0);
  }
});

test('distribution partielle et partage entre associés', () => {
  const s = calculerSociete({ benefice: 60000, distribution: 0.5, associes: 2 });
  proche(s.dividendes, 24625);
  proche(s.reserve, 24625);
  proche(s.parAssocie, 12312.5);
});

test('flat tax à 31,4 % quelle que soit la tranche', () => {
  for (const tmi of [0, 0.11, 0.3, 0.41, 0.45]) {
    const { pfu } = imposerDividende(10000, tmi);
    proche(pfu.ir, 1280);
    proche(pfu.ps, 1860);
    proche(pfu.total, 3140);
    proche(pfu.net, 6860);
  }
});

test('barème : abattement de 40 % et CSG déductible', () => {
  const { bareme } = imposerDividende(10000, 0.3);
  proche(bareme.ir, 1800);
  proche(bareme.economieCSG, 204);
  proche(bareme.total, 1800 + 1860 - 204);
});

test('option la plus avantageuse selon la tranche', () => {
  const attendu = { 0: 'bareme', 0.11: 'bareme', 0.3: 'pfu', 0.41: 'pfu', 0.45: 'pfu' };
  for (const [tmi, meilleur] of Object.entries(attendu)) {
    assert.equal(imposerDividende(10000, Number(tmi)).meilleur, meilleur, `tranche ${tmi}`);
  }
});

test('non imposable : seuls les prélèvements sociaux restent au barème', () => {
  const { bareme } = imposerDividende(10000, 0);
  proche(bareme.total, 1860);
});

test('chaque euro du bénéfice est réparti', () => {
  for (let benefice = 0; benefice <= 300000; benefice += 7919) {
    for (const associes of [1, 3]) {
      const s = calculerSociete({ benefice, distribution: 0.75, associes });
      const r = imposerDividende(s.parAssocie, 0.41);
      proche(s.impot + s.reserve + (r.pfu.total + r.pfu.net) * associes, benefice);
    }
  }
});
