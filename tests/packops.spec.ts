/**
 * Erstellt von: Teodor Glisic
 */

import { test, expect } from '@playwright/test';

test.describe('PackOps E2E Test Suite', () => {

  // UC 1: Durchgängiger Benutzerfluss und Sprachsteuerung (Login, Produktwahl, Prozessstart, Sprachwechsel und Logout)
  test('UC 1: Durchgängiger Benutzerfluss und Sprachsteuerung', async ({ page }) => {
    // 1. Zur Loginseite navigieren
    await page.goto('http://localhost:5173/');
    await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible();

    // 2. Anmelden als Admin
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.getByRole('button', { name: 'Sign In' }).click();

    // 3. Sprache wechselt nach Login automatisch auf Deutsch (Admin-Präferenz)
    await expect(page.getByRole('button', { name: 'Home' })).toBeVisible();

    // Produkt wählen
    await page.getByRole('button', { name: 'Produkte' }).click();
    await expect(page.getByRole('heading', { name: 'Produktkatalog' })).toBeVisible();
    await page.getByRole('button', { name: 'Auswählen' }).first().click();

    // Zurück zum Home-Tab und Prozess starten
    await page.getByRole('button', { name: 'Home' }).click();
    const startProcessBtn = page.getByRole('button', { name: 'Produktion Starten' });
    await expect(startProcessBtn).toBeVisible();
    await startProcessBtn.click();
    await expect(page.getByRole('button', { name: 'Maschine Stoppen' })).toBeVisible();

    // 4. Benutzersprache für viewer auf Französisch ändern
    await page.getByRole('button', { name: 'Benutzer' }).click();
    await expect(page.getByRole('heading', { name: 'Benutzerverwaltung' })).toBeVisible();

    const viewerRow = page.locator('tr').filter({ hasText: 'viewer' });
    await expect(viewerRow).toBeVisible();
    await viewerRow.locator('button[title="Bearbeiten"]').click();

    await expect(page.getByRole('heading', { name: 'Benutzer bearbeiten' })).toBeVisible();
    await page.locator('label').filter({ hasText: 'Français' }).click();
    await page.locator('button[type="submit"]').filter({ hasText: 'Speichern' }).click();
    await expect(page.getByRole('heading', { name: 'Benutzer bearbeiten' })).toBeHidden();

    // 5. Abmelden
    await page.getByRole('button', { name: 'Account' }).click();
    await page.getByRole('button', { name: 'Abmelden' }).click();
    await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible();
  });

  // UC 2: Rollenbasierte Berechtigungsprüfung (Viewer vs. Admin) mit vorherigem Zurücksetzen auf Englisch
  test('UC 2: Rollenbasierte Berechtigungsprüfung (Viewer auf Englisch)', async ({ page }) => {
    // A. Zuerst als Admin anmelden (DE-Schnittstelle)
    await page.goto('http://localhost:5173/');
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.getByRole('button', { name: 'Sign In' }).click();
    
    // In die Benutzerverwaltung wechseln
    await page.getByRole('button', { name: 'Benutzer' }).click();

    // Den Benutzer "viewer" editieren und Sprache auf English umstellen
    const adminViewerRow = page.locator('tr').filter({ hasText: 'viewer' });
    await adminViewerRow.locator('button[title="Bearbeiten"]').click();
    await page.locator('label').filter({ hasText: 'English' }).click();
    await page.locator('button[type="submit"]').filter({ hasText: 'Speichern' }).click();
    await expect(page.getByRole('heading', { name: 'Benutzer bearbeiten' })).toBeHidden();

    // Als Admin abmelden
    await page.getByRole('button', { name: 'Account' }).click();
    await page.getByRole('button', { name: 'Abmelden' }).click();

    // B. Jetzt als Viewer anmelden (Schnittstelle ist nun auf Englisch)
    await page.locator('#username').fill('viewer');
    await page.locator('#password').fill('viewer123');
    await page.getByRole('button', { name: 'Sign In' }).click();

    // Warten, bis das Dashboard geladen ist
    await expect(page.getByRole('button', { name: 'Home' })).toBeVisible();

    // Verifizieren, dass administrative Bereiche (Products, Users) ausgeblendet sind (Englisch)
    await expect(page.getByRole('button', { name: 'Products' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Users' })).toBeHidden();

    // Verifizieren, dass der Start-Button deaktiviert ist (Englisch)
    const startBtn = page.getByRole('button', { name: 'Start Production' });
    await expect(startBtn).toBeDisabled();

    // Verifizieren, dass der Hinweistext für fehlende Berechtigung angezeigt wird (Englisch)
    await expect(page.locator('text=No permission to start.')).toBeVisible();

    // Als Viewer abmelden (Englisch)
    await page.getByRole('button', { name: 'Account' }).click();
    await page.getByRole('button', { name: 'Log out' }).click();
  });

  // UC 3: Formular-Validierungen bei der Benutzererstellung
  test('UC 3: Validierung bei der Benutzererstellung (E-Mail und Passwort)', async ({ page }) => {
    // 1. Als Admin anmelden
    await page.goto('http://localhost:5173/');
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.getByRole('button', { name: 'Sign In' }).click();

    // 2. Zur Benutzerverwaltung navigieren
    await page.getByRole('button', { name: 'Benutzer' }).click();
    await expect(page.getByRole('heading', { name: 'Benutzerverwaltung' })).toBeVisible();

    // 3. Modal für neuen Benutzer öffnen
    await page.getByRole('button', { name: 'Neuer Benutzer' }).click();
    await expect(page.getByRole('heading', { name: 'Neuer Benutzer' })).toBeVisible();

    // 4. Fall 1: Ungültige E-Mail-Adresse testen
    await page.locator('input[placeholder="Max Müller"]').fill('Test User');
    await page.locator('input[placeholder="max.mueller@example.com"]').fill('invalid@email');
    await page.locator('input[placeholder="••••••••"]').fill('securePass123');
    await page.locator('button[type="submit"]').filter({ hasText: 'Erstellen' }).click();

    // Fehlermeldung für die E-Mail erwarten
    await expect(page.locator('text=Bitte geben Sie eine gültige E-Mail-Adresse ein')).toBeVisible();

    // 5. Fall 2: Zu kurzes Passwort testen (E-Mail korrigieren, Passwort kürzen)
    await page.locator('input[placeholder="max.mueller@example.com"]').fill('valid.email@example.com');
    await page.locator('input[placeholder="••••••••"]').fill('123'); // < 6 Zeichen
    await page.locator('button[type="submit"]').filter({ hasText: 'Erstellen' }).click();

    // Fehlermeldung für zu kurzes Passwort erwarten
    await expect(page.locator('text=Neues Passwort muss mindestens 6 Zeichen lang sein')).toBeVisible();

    // Modal schließen
    await page.getByRole('button', { name: 'Abbrechen' }).click();
  });

  // UC 4: Soft-Delete- und Sichtbarkeits-Workflow für Produkte
  test('UC 4: Soft-Delete- und Sichtbarkeits-Workflow (Produkte)', async ({ page }) => {
    const uniqueProductName = `Zitronen-${Date.now()}`;

    // 1. Als Admin anmelden
    await page.goto('http://localhost:5173/');
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.getByRole('button', { name: 'Sign In' }).click();

    // 2. Produktkatalog aufrufen
    await page.getByRole('button', { name: 'Produkte' }).click();
    await expect(page.getByRole('heading', { name: 'Produktkatalog' })).toBeVisible();

    // 3. Neues Produkt anlegen (alle 3 Sprachen müssen ausgefüllt sein!)
    await page.getByRole('button', { name: 'Neues Produkt' }).click();
    
    // Deutsch ausfüllen
    await page.locator('input[placeholder="Name auf DE"]').fill(uniqueProductName);
    await page.locator('textarea[placeholder="Beschreibung auf DE"]').fill('Sehr frische und saure Zitronen.');
    
    // Französisch ausfüllen
    await page.getByRole('button', { name: 'FR 🇫🇷' }).click();
    await page.locator('input[placeholder="Name auf FR"]').fill(`${uniqueProductName} (FR)`);
    await page.locator('textarea[placeholder="Beschreibung auf FR"]').fill('Citrons très frais et acides.');
    
    // Englisch ausfüllen
    await page.getByRole('button', { name: 'EN 🇬🇧' }).click();
    await page.locator('input[placeholder="Name auf EN"]').fill(`${uniqueProductName} (EN)`);
    await page.locator('textarea[placeholder="Beschreibung auf EN"]').fill('Very fresh and sour lemons.');

    // Allgemeine Felder befüllen
    await page.locator('select').first().selectOption({ index: 1 }); // Wählt die erste verfügbare Kategorie aus
    await page.locator('input[type="number"]').first().fill('150'); // Zielgewicht
    await page.locator('input[type="number"]').nth(1).fill('5'); // Toleranz
    await page.locator('input[value="📦"]').fill('🍋'); // Icon
    await page.locator('button[type="submit"]').filter({ hasText: 'Erstellen' }).click();

    // Prüfen, ob das Produkt im Katalog aufgeführt ist
    const newProductCard = page.locator('.bg-white').filter({ hasText: uniqueProductName });
    await expect(newProductCard).toBeVisible();

    // 4. Produkt deaktivieren (Soft-Delete)
    const deleteBtn = newProductCard.locator('button[title="Löschen"]');
    await expect(deleteBtn).toBeVisible();
    await deleteBtn.click();
    
    // Deaktivierung bestätigen (Klick auf das Häkchen)
    await newProductCard.getByRole('button', { name: '✓' }).click();

    // Verifizieren, dass das Produkt als DEAKTIVIERT markiert ist
    await expect(newProductCard.getByText('DEAKTIVIERT').first()).toBeVisible();

    // 5. Abmelden und als Operator anmelden
    await page.getByRole('button', { name: 'Account' }).click();
    await page.getByRole('button', { name: 'Abmelden' }).click();

    await page.locator('#username').fill('operator');
    await page.locator('#password').fill('operator123');
    await page.getByRole('button', { name: 'Sign In' }).click();

    // 6. Als Operator prüfen, ob das deaktivierte Produkt unsichtbar ist
    await page.getByRole('button', { name: 'Produkte' }).click();
    const hiddenProductCard = page.locator('.bg-white').filter({ hasText: uniqueProductName });
    await expect(hiddenProductCard).toBeHidden();

    // 7. Abmelden und wieder als Admin anmelden, um das Produkt zu reaktivieren
    await page.getByRole('button', { name: 'Account' }).click();
    await page.getByRole('button', { name: 'Abmelden' }).click();

    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.getByRole('button', { name: 'Sign In' }).click();

    // Zum Katalog wechseln
    await page.getByRole('button', { name: 'Produkte' }).click();
    const adminProductCard = page.locator('.bg-white').filter({ hasText: uniqueProductName });
    await expect(adminProductCard).toBeVisible();

    // Klick auf Wiederherstellen und Bestätigung
    const restoreBtn = adminProductCard.locator('button[title="Wiederherstellen"]');
    await expect(restoreBtn).toBeVisible();
    await restoreBtn.click();
    await adminProductCard.getByRole('button', { name: '✓' }).click();

    // Verifizieren, dass der DEAKTIVIERT-Badge verschwunden ist
    await expect(adminProductCard.getByText('DEAKTIVIERT').first()).toBeHidden();
  });

  // UC 5: Manuelle Konfiguration und Parameter-Validierung (UC02)
  test('UC 5: Manuelle Konfiguration und Parameter-Validierung', async ({ page }) => {
    // 1. Als Admin anmelden
    await page.goto('http://localhost:5173/');
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page.getByRole('button', { name: 'Home' })).toBeVisible();

    // 2. Produkt abwählen, falls eines aktiv ist
    const deselectBtn = page.locator('button[title="Produkt abwählen"]');
    if (await deselectBtn.isVisible()) {
      await deselectBtn.click();
    }

    // Verifizieren, dass wir im manuellen Modus sind
    await expect(page.getByText('Manuell konfiguriert')).toBeVisible();

    // 3. Ungültigen Parameter eintragen (Zielgewicht = 10g, erlaubt ist 50g-500g)
    const weightInput = page.locator('input[type="number"]').nth(0);
    await weightInput.fill('10');
    
    // Starten versuchen
    await page.getByRole('button', { name: 'Produktion Starten' }).click();

    // Fehlermeldung erwarten (z.B. "TargetWeight must be between 50 and 500")
    await expect(page.locator('text=TargetWeight must be between 50 and 500')).toBeVisible();

    // 4. Gültige Parameter eintragen und erfolgreich starten
    await weightInput.fill('150');
    
    const toleranceInput = page.locator('input[type="number"]').nth(1);
    await toleranceInput.fill('10');

    await page.getByRole('button', { name: 'Produktion Starten' }).click();

    // Verifizieren, dass die Maschine läuft (Stoppen-Button sichtbar)
    await expect(page.getByRole('button', { name: 'Maschine Stoppen' })).toBeVisible();

    // Maschine stoppen
    await page.getByRole('button', { name: 'Maschine Stoppen' }).click();
    await expect(page.getByRole('button', { name: 'Produktion Starten' })).toBeVisible();
  });

  // UC 6: Statistiken und OEE-Visualisierung (UC03)
  test('UC 6: Statistiken und OEE-Visualisierung', async ({ page }) => {
    // 1. Als Admin anmelden
    await page.goto('http://localhost:5173/');
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page.getByRole('button', { name: 'Home' })).toBeVisible();

    // 2. Einen kurzen Produktionslauf starten, um Daten zu generieren
    await page.getByRole('button', { name: 'Produktion Starten' }).click();
    await page.waitForTimeout(2000); // 2 Sekunden laufen lassen
    await page.getByRole('button', { name: 'Maschine Stoppen' }).click();

    // 3. Zu Statistiken wechseln
    await page.getByRole('button', { name: 'Statistiken' }).click();
    await expect(page.getByRole('heading', { name: 'Produktions-Statistiken' })).toBeVisible();

    // 4. Verifizieren, dass KPI-Karten sichtbar sind
    await expect(page.getByText('Produzierte Einheiten')).toBeVisible();
    await expect(page.getByText('Produkt Giveaway')).toBeVisible();
    await expect(page.getByText('Durchschnittsgewicht')).toBeVisible();

    // 5. Filtermöglichkeiten prüfen
    const productFilter = page.locator('select').first();
    await expect(productFilter).toBeVisible();
    await productFilter.selectOption({ index: 0 }); // "Alle Produkte"

    const processFilter = page.locator('select').nth(1);
    await expect(processFilter).toBeVisible();
    await processFilter.selectOption({ index: 0 }); // "Alle Prozesse"
  });

  // UC 7: Benutzer Deaktivierungs- und Aktivierungs-Workflow (UC06)
  test('UC 7: Benutzer Deaktivierungs- und Aktivierungs-Workflow', async ({ page }) => {
    const uniqueUsername = `testuser-${Date.now()}`;
    const uniqueEmail = `${uniqueUsername}@example.com`;

    // 1. Als Admin anmelden
    await page.goto('http://localhost:5173/');
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.getByRole('button', { name: 'Sign In' }).click();

    // 2. Zur Benutzerverwaltung navigieren
    await page.getByRole('button', { name: 'Benutzer' }).click();
    await expect(page.getByRole('heading', { name: 'Benutzerverwaltung' })).toBeVisible();

    // 3. Neuen Benutzer erstellen
    await page.getByRole('button', { name: 'Neuer Benutzer' }).click();
    await page.locator('input[placeholder="Max Müller"]').fill(uniqueUsername);
    await page.locator('input[placeholder="max.mueller@example.com"]').fill(uniqueEmail);
    await page.locator('input[placeholder="••••••••"]').fill('password123');
    await page.locator('button[type="submit"]').filter({ hasText: 'Erstellen' }).click();

    // 4. Prüfen, ob der Benutzer erstellt und in der Liste ist
    const userRow = page.locator('tr').filter({ hasText: uniqueUsername });

    await expect(userRow).toBeVisible();

    // 5. Benutzer deaktiveren (Soft-Delete)
    const deactivateBtn = userRow.locator('button[title="Deaktivieren"]');
    await expect(deactivateBtn).toBeVisible();
    await deactivateBtn.click();

    // Bestätigungsknöpfe sollten erscheinen
    const confirmBtn = userRow.getByRole('button', { name: 'Bestätigen' });
    await expect(confirmBtn).toBeVisible();
    await confirmBtn.click();

    // Der Benutzer sollte nun deaktiviert sein (Aktivieren-Button sichtbar)
    const activateBtn = userRow.locator('button[title="Aktivieren"]');
    await expect(activateBtn).toBeVisible();

    // 6. Benutzer wieder aktivieren
    await activateBtn.click();
    await expect(deactivateBtn).toBeVisible();
  });

  // UC 8: Prozess-Synchronisation zwischen zwei Benutzern
  test('UC 8: Prozess-Synchronisation zwischen zwei Benutzern', async ({ browser }) => {
    // 1. Erstelle Kontext A (Admin)
    const contextA = await browser.newContext();
    const pageA = await contextA.newPage();

    // 2. Erstelle Kontext B (Operator)
    const contextB = await browser.newContext();
    const pageB = await contextB.newPage();

    // 3. Admin in Kontext A meldet sich an
    await pageA.goto('http://localhost:5173/');
    await pageA.locator('#username').fill('admin');
    await pageA.locator('#password').fill('admin123');
    await pageA.getByRole('button', { name: 'Sign In' }).click();
    await expect(pageA.getByRole('button', { name: 'Home' })).toBeVisible();

    // Produkt wählen
    await pageA.getByRole('button', { name: 'Produkte' }).click();
    await expect(pageA.getByRole('heading', { name: 'Produktkatalog' })).toBeVisible();
    
    // Warten, bis mindestens ein Produkt geladen und gerendert ist
    await expect(pageA.locator('.bg-white h3').first()).toBeVisible();
    
    const firstProductCard = pageA.locator('.bg-white').filter({ has: pageA.locator('h3') }).first();
    const productName = await firstProductCard.locator('h3').innerText();
    const targetWeightText = await firstProductCard.locator('.font-mono').first().innerText();

    // Produkt auswählen
    await firstProductCard.getByRole('button', { name: 'Auswählen' }).click();

    // Zurück zum Home-Tab und Prozess starten
    await pageA.getByRole('button', { name: 'Home' }).click();
    const startProcessBtn = pageA.getByRole('button', { name: 'Produktion Starten' });
    await expect(startProcessBtn).toBeVisible();
    await startProcessBtn.click();
    await expect(pageA.getByRole('button', { name: 'Maschine Stoppen' })).toBeVisible();

    // 4. Operator in Kontext B meldet sich an
    await pageB.goto('http://localhost:5173/');
    await pageB.locator('#username').fill('operator');
    await pageB.locator('#password').fill('operator123');
    await pageB.getByRole('button', { name: 'Sign In' }).click();
    await expect(pageB.getByRole('button', { name: 'Home' })).toBeVisible();

    // 5. Verifizieren, dass der Operator den aktiven Prozess sieht (Stoppen-Button sichtbar, da Prozess aktiv)
    await expect(pageB.getByRole('button', { name: 'Maschine Stoppen' })).toBeVisible();

    // Verifizieren, dass der Produktname und das Gewicht auf dem Operator-Dashboard übereinstimmen!
    const operatorCurrentProgram = pageB.locator('.text-4xl.font-mono.font-bold').first();
    await expect(operatorCurrentProgram).toHaveText(targetWeightText);

    const operatorProductName = pageB.locator('text=' + productName).first();
    await expect(operatorProductName).toBeVisible();

    // 6. Admin in Kontext A stoppt den Prozess
    await pageA.getByRole('button', { name: 'Maschine Stoppen' }).click();
    await expect(pageA.getByRole('button', { name: 'Produktion Starten' })).toBeVisible();

    // 7. Verifizieren, dass der Prozess auch beim Operator in Kontext B stoppt
    await expect(pageB.getByRole('button', { name: 'Produktion Starten' })).toBeVisible();

    // Aufräumen
    await contextA.close();
    await contextB.close();
  });

  // UC 9: Passwort-Änderungsflow (Erfolgreich und Fehlgeschlagen)
  test('UC 9: Passwort-Änderungsflow (Erfolgreich und Fehlgeschlagen)', async ({ page }) => {
    const uniqueUsername = `pwuser-${Date.now()}`;
    const uniqueEmail = `${uniqueUsername}@example.com`;

    // 1. Als Admin anmelden
    await page.goto('http://localhost:5173/');
    await page.locator('#username').fill('admin');
    await page.locator('#password').fill('admin123');
    await page.getByRole('button', { name: 'Sign In' }).click();

    // 2. Zur Benutzerverwaltung navigieren
    await page.getByRole('button', { name: 'Benutzer' }).click();
    await expect(page.getByRole('heading', { name: 'Benutzerverwaltung' })).toBeVisible();

    // 3. Neuen Benutzer erstellen
    await page.getByRole('button', { name: 'Neuer Benutzer' }).click();
    await page.locator('input[placeholder="Max Müller"]').fill(uniqueUsername);
    await page.locator('input[placeholder="max.mueller@example.com"]').fill(uniqueEmail);
    await page.locator('input[placeholder="••••••••"]').fill('password123');
    await page.locator('button[type="submit"]').filter({ hasText: 'Erstellen' }).click();

    // 4. Als Admin abmelden
    await page.getByRole('button', { name: 'Account' }).click();
    await page.getByRole('button', { name: 'Abmelden' }).click();

    // 5. Mit dem neuen Benutzer anmelden
    await page.locator('#username').fill(uniqueUsername);
    await page.locator('#password').fill('password123');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page.getByRole('button', { name: 'Home' })).toBeVisible();

    // 6. Zum Account-Tab wechseln
    await page.getByRole('button', { name: 'Account' }).click();

    // 7. Fehlgeschlagener Passwort-Wechsel: Falsches altes Passwort
    await page.locator('input[type="password"]').nth(0).fill('wrongPassword123');
    await page.locator('input[type="password"]').nth(1).fill('newPassword123');
    await page.locator('input[type="password"]').nth(2).fill('newPassword123');
    await page.getByRole('button', { name: 'Passwort speichern' }).click();

    // Fehlermeldung erwarten
    await expect(page.locator('text=Das aktuelle Passwort ist falsch')).toBeVisible();

    // 8. Erfolgreicher Passwort-Wechsel: Korrektes altes Passwort
    await page.locator('input[type="password"]').nth(0).fill('password123');
    await page.locator('input[type="password"]').nth(1).fill('newPassword123');
    await page.locator('input[type="password"]').nth(2).fill('newPassword123');
    await page.getByRole('button', { name: 'Passwort speichern' }).click();

    // Erfolgsmeldung erwarten
    await expect(page.locator('text=Passwort erfolgreich aktualisiert!')).toBeVisible();

    // 9. Abmelden
    await page.getByRole('button', { name: 'Abmelden' }).click();

    // 10. Anmeldung mit neuem Passwort testen
    await page.locator('#username').fill(uniqueUsername);
    await page.locator('#password').fill('newPassword123');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page.getByRole('button', { name: 'Home' })).toBeVisible();

    // Zum Abschluss abmelden
    await page.getByRole('button', { name: 'Account' }).click();
    await page.getByRole('button', { name: 'Abmelden' }).click();
  });

});

