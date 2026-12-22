/*
 * Waffenscheine für Personen und Fraktionen in vier Klassen (L, LW, S, EX).
 * Ansehen darf sie jeder mit Datenbank-Zugriff, ausstellen und entziehen nur mit dem Recht „waffenschein“.
 *
 * Was die Datenbank selbst prüfen kann, sperrt das Ausstellen (siehe sperren()).
 * Alle anderen Voraussetzungen bestätigt der Beamte beim Ausstellen.
 */

export const KLASSEN = [
  { key: 'L', name: 'Leicht',
    zweck: 'Erlaubt das verdeckte Führen von leichten Selbstverteidigungs- und Kurzwaffen im zivilen RP.',
    waffen: 'Schlagring, Baseballschläger, Messer, Glock 17 / leichte Pistolen',
    voraussetzungen: ['Keine offenen Haftbefehle', 'Bestandener einfacher RP-Check (Zuverlässigkeit)', 'Mindestspielzeit / Bürgerstatus'],
    auflagen: 'Darf nur zur Selbstverteidigung eingesetzt werden; offenes Tragen in der Öffentlichkeit ist untersagt.' },
  { key: 'LW', name: 'Langwaffe',
    zweck: 'Erlaubt Besitz und Transport von halbautomatischen oder jagdähnlichen Langwaffen (z. B. für Sicherheitsdienste, Jäger-RP oder genehmigte Schutzaufgaben).',
    waffen: 'Schrotflinte (Shotgun), Jagdgewehr / Repetiergewehr, MP5 (je nach Server-Einstufung)',
    voraussetzungen: ['Waffenschein „Leicht“', 'Sauberes Führungszeugnis (keine schweren Straftaten in den letzten RP-Tagen)', 'Absolvierte Waffensachkundeprüfung beim Ordnungsamt / der Polizei'],
    auflagen: 'Transport außerhalb von Einsätzen nur im Kofferraum; Führen in Safezones oder Innenstädten verboten.' },
  { key: 'S', name: 'Schwer',
    zweck: 'Sonderlizenz für vollautomatische oder weitreichende Feuerwaffen (für zertifizierte Sicherheitsfirmen, Personenschutz oder spezielle RP-Fraktionen).',
    waffen: 'G36, AK-47 / Sturmgewehre, Scharfschützengewehr (Sniper)',
    voraussetzungen: ['Nachweis eines konkreten Schutzbedürfnisses', 'Bestandene praktische Schieß- und Taktikprüfung', 'Hohe Kaution / Lizenzgebühr', 'Genehmigung durch die Polizeileitung oder Server-Administration'],
    auflagen: 'Strenge Meldepflicht bei Einsätzen; sofortiger Entzug bei Missbrauch oder illegalen Überfällen.' },
  { key: 'EX', name: 'Explosiv',
    zweck: 'Höchste Sicherheitsstufe für Spreng- und Brandmittel (z. B. für Kampfmittelräumdienst, genehmigte Abriss-/Baustellen-RPs oder Event-Fraktionen).',
    waffen: 'Granaten, Haftbomben / C4, Molotowcocktails / Sprengsätze',
    voraussetzungen: ['Ausdrückliche Sondergenehmigung der Projektleitung / RP-Regierung', 'Nachgewiesene Fachausbildung', 'Absolut straffreie RP-Akte'],
    auflagen: 'Nutzung nur nach vorheriger Anmeldung im RP-Funk/Ticket; Einsatz gegen Zivilisten oder in Innenstädten führt zum sofortigen Lizenzentzug und Server-Sanktionen.' }
];
const titel = (key) => { const k = KLASSEN.find((x) => x.key === key); return 'Klasse ' + key + (k ? ' (' + k.name + ')' : ''); };

// Inhaber ist entweder eine Person (person_num) oder eine Fraktion (fraktion = Name)
export const WAFFENSCHEIN_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS waffenscheine (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     person_num INTEGER REFERENCES people(num),
     fraktion TEXT COLLATE NOCASE,
     klasse TEXT NOT NULL,
     notiz TEXT,
     status TEXT NOT NULL DEFAULT 'gueltig',
     ausgestellt_von TEXT,
     created_at INTEGER NOT NULL,
     entzogen_von TEXT,
     entzogen_at INTEGER,
     entzogen_grund TEXT
   )`,
  // Je Inhaber höchstens ein gültiger Schein pro Klasse
  `CREATE UNIQUE INDEX IF NOT EXISTS ws_person ON waffenscheine(person_num, klasse) WHERE status = 'gueltig' AND person_num IS NOT NULL`,
  `CREATE UNIQUE INDEX IF NOT EXISTS ws_fraktion ON waffenscheine(fraktion, klasse) WHERE status = 'gueltig' AND fraktion IS NOT NULL`
];

function out(r) {
  return { id: r.id, klasse: r.klasse, notiz: r.notiz || '', status: r.status, ausgestelltVon: r.ausgestellt_von || '',
    createdAt: r.created_at, entzogenVon: r.entzogen_von || '', entzogenAt: r.entzogen_at, entzogenGrund: r.entzogen_grund || '' };
}

// Inhaber aus dem Pfad: people/P-1001/waffenscheine oder gruppen/<Name>/waffenscheine
async function findeInhaber(c) {
  const { parts, db, clean } = c;
  if (parts[0] === 'people') {
    const m = /^P-(\d+)$/.exec(parts[1] || '');
    const p = m && await db.prepare('SELECT num, gruppe FROM people WHERE num = ?').bind(Number(m[1]) - 1000).first();
    return p ? { spalte: 'person_num', wert: p.num, num: p.num, gruppe: p.gruppe || '' } : null;
  }
  const name = clean(parts[1], 60);
  const g = await db.prepare('SELECT name FROM gruppen WHERE name = ?').bind(name).first()
    || await db.prepare('SELECT gruppe AS name FROM people WHERE gruppe = ? COLLATE NOCASE LIMIT 1').bind(name).first();
  return g ? { spalte: 'fraktion', wert: g.name, num: null, fraktion: g.name } : null;
}

const liste = async (db, spalte, wert) =>
  (await db.prepare(`SELECT * FROM waffenscheine WHERE ${spalte} = ? ORDER BY id DESC`).bind(wert).all()).results.map(out);

// Klasse -> Grund, warum sie gerade nicht ausgestellt werden kann
async function sperren(db, inhaber, scheine) {
  const s = {};
  if (!scheine.some((x) => x.klasse === 'L' && x.status === 'gueltig')) s.LW = 'Zuerst wird der Waffenschein Klasse L (Leicht) gebraucht.';
  if (inhaber.num != null) {
    const strafe = await db.prepare('SELECT id FROM akte WHERE person_num = ? LIMIT 1').bind(inhaber.num).first();
    if (strafe) s.EX = 'Die Akte ist nicht straffrei.';
    const hb = await db.prepare("SELECT id FROM haftbefehle WHERE person_num = ? AND status = 'offen' LIMIT 1").bind(inhaber.num).first();
    if (hb) KLASSEN.forEach((k) => { s[k.key] = 'Es gibt einen offenen Haftbefehl.'; });
  }
  return s;
}

export async function handleWaffenschein(c) {
  const { request, method, parts, db, can, beamter, json, fail, readBody, logIt, clean } = c;
  const verboten = () => fail(403, 'Dafür fehlt dir das Recht „Waffenschein bearbeiten“.');

  if (parts[0] !== 'waffenscheine') {
    const inhaber = await findeInhaber(c);
    if (!inhaber) return fail(404, parts[0] === 'people' ? 'Person nicht gefunden.' : 'Fraktion nicht gefunden.');
    const scheine = await liste(db, inhaber.spalte, inhaber.wert);

    // GET – Scheine des Inhabers; bei Personen zusätzlich die gültigen Klassen ihrer Fraktion
    if (method === 'GET') {
      const vonFraktion = inhaber.gruppe ? await liste(db, 'fraktion', inhaber.gruppe) : [];
      return json({ klassen: KLASSEN, waffenscheine: scheine, sperren: await sperren(db, inhaber, scheine),
        fraktion: inhaber.gruppe || '',
        fraktionKlassen: KLASSEN.map((k) => k.key).filter((k) => vonFraktion.some((x) => x.klasse === k && x.status === 'gueltig')) });
    }

    // POST { klasse, notiz, geprueft: true } – ausstellen
    if (method === 'POST') {
      if (!can('waffenschein')) return verboten();
      const b = await readBody(request);
      const klasse = KLASSEN.find((k) => k.key === b.klasse);
      if (!klasse) return fail(400, 'Unbekannte Waffenschein-Klasse.');
      if (scheine.some((x) => x.klasse === klasse.key && x.status === 'gueltig')) return fail(409, titel(klasse.key) + ' ist schon ausgestellt.');
      const sperre = (await sperren(db, inhaber, scheine))[klasse.key];
      if (sperre) return fail(409, sperre);
      if (b.geprueft !== true) return fail(400, 'Bitte bestätigen, dass alle Voraussetzungen geprüft sind.');
      const stmts = [
        db.prepare(`INSERT INTO waffenscheine (${inhaber.spalte}, klasse, notiz, ausgestellt_von, created_at) VALUES (?, ?, ?, ?, ?)`)
          .bind(inhaber.wert, klasse.key, clean(b.notiz, 300) || null, beamter, Date.now()),
        logIt('Waffenschein ausgestellt', inhaber.num, (inhaber.fraktion ? 'Fraktion ' + inhaber.fraktion + ': ' : '') + titel(klasse.key))
      ];
      // Fraktion fest anlegen, damit sie auch ohne Mitglieder in der Liste bleibt
      if (inhaber.fraktion) stmts.push(db.prepare('INSERT OR IGNORE INTO gruppen (name) VALUES (?)').bind(inhaber.fraktion));
      await db.batch(stmts);
      return json({ ok: true }, 201);
    }
    return fail(405, 'Nicht möglich.');
  }

  const id = Number(parts[1]);
  const row = parts.length === 2 && Number.isInteger(id) ? await db.prepare('SELECT * FROM waffenscheine WHERE id = ?').bind(id).first() : null;
  if (!row) return fail(404, 'Waffenschein nicht gefunden.');
  const wer = (row.fraktion ? 'Fraktion ' + row.fraktion + ': ' : '') + titel(row.klasse);

  // PATCH /api/waffenscheine/:id  { grund } – entziehen
  if (method === 'PATCH') {
    if (!can('waffenschein')) return verboten();
    const grund = clean((await readBody(request)).grund, 200);
    if (!grund) return fail(400, 'Bitte einen Grund für den Entzug angeben.');
    if (row.status !== 'gueltig') return fail(409, 'Dieser Waffenschein ist schon entzogen.');
    await db.batch([
      db.prepare("UPDATE waffenscheine SET status = 'entzogen', entzogen_von = ?, entzogen_at = ?, entzogen_grund = ? WHERE id = ?")
        .bind(beamter, Date.now(), grund, id),
      logIt('Waffenschein entzogen', row.person_num, wer + ', ' + grund)
    ]);
    return json({ ok: true });
  }

  // DELETE /api/waffenscheine/:id  (Admin) – Eintrag endgültig löschen
  if (method === 'DELETE') {
    if (!can('admin')) return fail(403, 'Dafür fehlt dir das Recht „Admin“.');
    await db.batch([
      db.prepare('DELETE FROM waffenscheine WHERE id = ?').bind(id),
      logIt('Waffenschein gelöscht (Admin)', row.person_num, wer)
    ]);
    return json({ ok: true });
  }
  return fail(405, 'Nicht möglich.');
}
