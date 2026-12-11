const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
(async()=>{const server=http.createServer((req,res)=>{try{const f=path.join(process.cwd(),'dist',req.url==='/'?'index.html':req.url);res.setHeader('Content-Type',(f.endsWith('.js')||f.endsWith('.mjs'))?'application/javascript':f.endsWith('.css')?'text/css':f.endsWith('.webp')?'image/webp':f.endsWith('.pdf')?'application/pdf':'text/html');res.end(fs.readFileSync(f))}catch{res.statusCode=404;res.end()}});await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;try{browser=await chromium.launch({executablePath:process.env.MORDRIM_SMOKE_CHROMIUM,args:['--no-sandbox']});const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:'+server.address().port);await p.locator('.hero').waitFor();await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement?.textContent),'Aller au contenu');await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>document.activeElement?.id),'main-content');fs.mkdirSync('screenshots',{recursive:true});assert.equal(await p.locator('iframe').count(),0);assert.equal(await p.locator('.hp').count(),1);await p.locator('.bottom').getByRole('button',{name:'Combat'}).click();await verifyViewContext(p);await verifyHealthControl(p);await verifyCombatShortcuts(p);await p.getByRole('button',{name:'Dégâts',exact:true}).click();assert.match(await p.locator('.hp').textContent(),/29 \/ 34/);await verifyRuneStrike(p);await verifyHealing(p);await p.getByRole('button',{name:'Nouveau tour'}).click();assert.match(await p.locator('.sectiontop').textContent(),/ROUND 2/);await p.getByRole('button',{name:'Se reposer',exact:true}).click();await p.getByRole('button',{name:'Repos long',exact:true}).click();await p.getByRole('button',{name:'Confirmer',exact:true}).click();assert.match(await p.locator('.hp').textContent(),/34 \/ 34/);await p.locator('.bottom').getByRole('button',{name:'Grimoire'}).click();await p.locator('.book-leaf').first().waitFor();const before=await p.locator('.book-leaf h3').first().textContent();await p.getByRole('button',{name:'Page suivante'}).click();assert.notEqual(await p.locator('.book-leaf h3').first().textContent(),before);await p.getByRole('button',{name:'Page précédente'}).click();assert.equal(await p.locator('.book-leaf h3').first().textContent(),before);await p.getByRole('textbox',{name:'Rechercher un sort'}).fill('Bless');await p.locator('.book-leaf h3').filter({hasText:'Bless'}).first().waitFor();await p.getByRole('textbox',{name:'Rechercher un sort'}).fill('');await verifyWarcraftCatalog(p);for(const width of [320,390,768,1024,1440,1920]){await p.setViewportSize({width,height:900});const mobile=width<1000;if(width===1440)await verifyRail(p);for(const name of ['Personnage','Combat','Grimoire','Repos','Lore','Inventaire','Campagne','Paramètres','Bibliothèque']){if(mobile&&['Lore','Repos','Paramètres','Bibliothèque'].includes(name)){await p.locator('.bottom').getByRole('button',{name:'Plus'}).click();await p.locator('.more').getByRole('button',{name}).click()}else await p.locator(mobile?'.bottom':'.sidebar').getByRole('button',{name}).click();assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Overflow '+name+' '+width);if(name==='Lore'){if(width===390){assert.match(await p.locator('.chapter').getAttribute('src'),/uther\.webp$/);for(const chapter of await p.locator('.codex nav button').all()){await chapter.click();await p.locator('.chapter').evaluate(img=>img.decode());}await p.locator('.codex nav button').first().click();for(const thumbnail of await p.locator('.codex nav button img').all())await thumbnail.evaluate(img=>img.decode());}await p.locator('.chapter').evaluate(img=>img.decode());assert.ok(await p.locator('.chapter').evaluate(img=>img.naturalWidth>0));assert.equal(await p.locator('.biography-facts>div').count(),8);await p.getByRole('button',{name:'Lire la chronique originale intégrale'}).click();assert.equal(await p.locator('#full-biography article.original-chapter').count(),11);assert.match(await p.locator('#full-biography').textContent(),/Tant que je me tiendrai debout/);assert.match(await p.locator('#full-biography').textContent(),/Zereth Mortis/);assert.match(await p.locator('#full-biography').textContent(),/niveau 17/);await p.getByRole('button',{name:'Fermer la chronique originale intégrale'}).click();await p.locator('.codex nav button').nth(6).click();assert.match(await p.locator('.codex .original-chronicle').textContent(),/saronite/);await p.locator('.codex nav button').first().click()}if(name==='Personnage'&&width===1440)await verifyForge(p);if(name==='Bibliothèque'&&(width===390||width===1440))await verifyLibrary(p);if(width===390||width===1440){await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await p.screenshot({path:'screenshots/'+name+'-'+width+'.png'});}}}await verifyRestore(p);await verifyProfiles(p);await verifyTraining(p);await verifyCampaign(p);await verifyEncryptedBackup(p);await verifyCharacterPdf(p);await verifySpellcasting(p);await verifyTargetedSpell(p);await verifyAreaSpell(p);await verifyDice(p);await verifyRecoveryHistory(p);await verifyEquipment(p);await verifyRestLayout(p);await verifyAppVersion(p);await verifyTabletTouch(browser,p.url());if(process.env.MORDRIM_PRIVATE_RULEBOOK)await verifyPrivateRulebook(p,process.env.MORDRIM_PRIVATE_RULEBOOK);assert.deepEqual(errors,[]);console.log('V9 single interface, combat, rest and responsive navigation passed')}finally{await browser?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
async function verifyLibrary(page) {
  const srd = page.getByRole('button', {name:'D&D 2024 — Règles fondamentales', exact:true});
  const paladin = page.getByRole('button', {name:'Paladin — D&D 2024', exact:true});
  const wow = page.getByRole('button', {name:'World of Warcraft — Dungeons & Dragons', exact:true});
  await srd.click();
  await paladin.click();
  await wow.click();
  await paladin.click();
  await page.waitForFunction(() => {
    const canvas = document.querySelector('.library canvas');
    if (!canvas || canvas.width <= 300) return false;
    return canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data.some(value => value > 0);
  });
  const control = page.getByRole('spinbutton',{name:'Page PDF'});
  const pages = Number(await control.getAttribute('max'));
  assert.ok(pages > 1 && pages < 20, 'The embedded Paladin annex is selected');
  await control.fill('2');
  await page.locator('.library canvas[aria-label^="Page 2"]').waitFor();
  await page.getByRole('button',{name:'Zoomer',exact:true}).click();
  await page.locator('.library input[type=file]').setInputFiles({
    name:'invalide.pdf', mimeType:'application/pdf', buffer:Buffer.from('PDF invalide')
  });
  await page.locator('.library [role=status]').filter({hasText:'ouvrage précédent est conservé'}).waitFor();
  assert.equal(Number(await control.getAttribute('max')),pages);
  await wow.click();
  await paladin.click();
  await page.locator('.library canvas').waitFor();
}

async function verifyRail(page) {
  const app = page.locator('.app');
  await page.getByRole('button',{name:/tracter le menu/}).click();
  assert.equal(await app.getAttribute('data-rail'),'compact');
  await page.reload();
  await app.waitFor();
  assert.equal(await app.getAttribute('data-rail'),'compact');
  await page.screenshot({path:'screenshots/Menu-compact-1440.png'});
  await page.getByRole('button',{name:/ployer le menu/}).click();
}

async function verifyForge(page) {
  const forge = page.locator('.forge');
  for(const name of ['Sang','Givre','Impie']){
    await forge.getByRole('button',{name,exact:true}).click();
    for(const [level,hp] of [[3,34],[6,64],[10,104]]){
      await forge.getByLabel('Niveau du preset').selectOption(String(level));
      assert.match(await forge.innerText(),new RegExp(hp+' PV max'));
    }
  }
  await forge.getByRole('button',{name:'Givre',exact:true}).click();
  assert.equal(await forge.getByLabel('Niveau du preset').locator('option').count(),18);
  await forge.getByLabel('Niveau du preset').selectOption('17');
  assert.match(await forge.getByText(/Sorts sugg/).textContent(),/Banishing Smite/);
  await forge.getByLabel('Niveau du preset').selectOption('20');
  assert.match(await forge.getByText(/Sorts sugg/).textContent(),/Destructive Wave/);
  await forge.getByRole('button',{name:'Comparer le preset'}).click();
  const cap=page.getByRole('dialog',{name:'Comparer la configuration',exact:true});
  assert.match(await cap.innerText(),/4 \/ 3 \/ 3 \/ 3 \/ 2/);
  assert.equal(await page.evaluate(()=>document.activeElement?.textContent),'Annuler');
  await page.keyboard.press('Escape');
  await cap.waitFor({state:'hidden'});
  assert.equal(await page.evaluate(()=>document.activeElement?.textContent),'Comparer le preset');
  await forge.getByLabel('Niveau du preset').selectOption('10');
  await forge.getByRole('button',{name:'Comparer le preset'}).click();
  const dialog = page.getByRole('dialog',{name:'Comparer la configuration',exact:true});
  assert.match(await dialog.innerText(),/104/);
  const original = await page.evaluate(()=>localStorage.getItem('ebon-runeforged-v9'));
  await dialog.getByRole('button',{name:'Annuler',exact:true}).click();
  assert.equal(await page.evaluate(()=>localStorage.getItem('ebon-runeforged-v9')),original);
  await forge.getByRole('button',{name:'Comparer le preset'}).click();
  await page.screenshot({path:'screenshots/Forge-1440.png'});
  await dialog.getByRole('button',{name:'Appliquer',exact:true}).click();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('ebon-runeforged-v9')).level===10);
  const state = await page.evaluate(()=>JSON.parse(localStorage.getItem('ebon-runeforged-v9')));
  assert.equal(state.spec,'Frost');
  assert.deepEqual(state.slots,JSON.parse(original).slots);
  assert.equal(state.hp,JSON.parse(original).hp);
  assert.match(await forge.innerText(),/Avant modification/);
}

async function verifyRestore(page) {
  const key='ebon-runeforged-v9';
  const character=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  await page.evaluate(key=>localStorage.setItem(key,'{broken'),key);
  await page.reload();
  await page.getByRole('alert').filter({hasText:'sauvegarde locale est illisible'}).waitFor();
  await page.locator('.sidebar').getByRole('button',{name:/Param/}).click();
  const input=page.getByLabel('Importer une fiche JSON');
  await input.setInputFiles({name:'invalide.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await page.locator('main [role=status]').filter({hasText:'Import refus'}).waitFor();
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),key),'{broken');

  await input.setInputFiles({
    name:'mordrim-v11.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(character))
  });
  const dialog=page.getByRole('dialog');
  await dialog.getByRole('button',{name:'Annuler',exact:true}).click();
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),key),'{broken');
  await input.setInputFiles({
    name:'mordrim-v11.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(character))
  });
  await dialog.getByRole('button',{name:'Confirmer',exact:true}).click();
  const result=await page.evaluate(key=>({
    character:JSON.parse(localStorage.getItem(key)),
    backups:Object.keys(localStorage).filter(name=>name.startsWith(key+'-backup-')).map(name=>localStorage.getItem(name)),
  }),key);
  assert.deepEqual(result.character,character);
  assert.deepEqual(result.backups,['{broken']);
}

async function verifyWarcraftCatalog(page) {
  assert.match(await page.locator('.book-heading').innerText(),/71 entr/);
  const search=page.getByRole('textbox',{name:'Rechercher un sort'});
  await search.fill('Vampiric Blood');
  const current=page.locator('.book-leaf').first();
  await current.getByRole('heading',{name:'Vampiric Blood',exact:true}).waitFor();
  await current.getByText('Toujours préparé',{exact:true}).waitFor();
  await search.fill('Chains of Ice');
  await current.getByRole('heading',{name:'Chains of Ice',exact:true}).waitFor();
  await current.getByText('Non préparé',{exact:true}).waitFor();
  assert.ok(await current.getByRole('button',{name:'Résoudre sur la cible'}).isDisabled());
  await current.getByRole('button',{name:'Livre Warcraft, p. 14',exact:true}).click();
  await page.getByRole('heading',{name:/Azeroth/}).waitFor();
}

async function verifyPrivateRulebook(page,filename) {
  await page.locator('.sidebar').getByRole('button',{name:/Biblioth/}).click();
  await page.locator('.library input[type=file]').setInputFiles(filename);
  await page.locator('.library canvas').waitFor();
  const control=page.getByRole('spinbutton',{name:'Page PDF'});
  assert.equal(await control.getAttribute('max'),'256');
  await page.reload();
  await page.locator('.sidebar').getByRole('button',{name:'Grimoire',exact:true}).click();
  await page.getByRole('textbox',{name:'Rechercher un sort'}).fill('Rune Strike');
  await page.locator('.book-leaf').first().getByRole('button',{name:'Livre Warcraft, p. 15',exact:true}).click();
  await page.locator('.library canvas[aria-label^="Page 14"]').waitFor();
  assert.equal(await control.inputValue(),'14');
}

async function verifyRuneStrike(page) {
  await page.getByText('Rune Strike',{exact:true}).click();
  const cast=page.getByRole('button',{name:'Lancer Rune Strike',exact:true});
  assert.ok(await cast.isDisabled());
  await page.getByRole('checkbox',{name:'Confirmer la touche',exact:true}).check();
  await cast.click();
  await page.locator('.log').filter({hasText:'Rune Strike'}).waitFor();
  assert.ok(await cast.isDisabled());
}

async function verifyHealing(page){
  const button=page.getByRole('button',{name:'Appliquer le soin',exact:true});
  assert.ok(await button.isDisabled());
  await page.getByLabel('Source du soin').selectOption('group');
  await button.click();
  const dialog=page.getByRole('dialog');
  assert.match(await dialog.innerText(),/MJ/);
  await dialog.getByRole('button',{name:'Annuler',exact:true}).click();
  assert.match(await page.locator('.hp').textContent(),/29 \/ 34/);
}

async function verifyProfiles(page) {
  await page.locator('.sidebar').getByRole('button',{name:'Personnage',exact:true}).click();
  const profiles=page.locator('section').filter({has:page.getByRole('heading',{name:'Profils de personnage',exact:true})});
  await profiles.getByLabel('Nom du profil',{exact:true}).fill('Entraînement');
  await profiles.getByRole('button',{name:'Nouveau profil',exact:true}).click();
  const select=profiles.getByLabel('Profil actif',{exact:true});
  await select.selectOption({label:'Entraînement'});
  await page.locator('.hero').getByRole('heading',{name:'Entraînement',exact:true}).waitFor();
  await profiles.getByRole('checkbox',{name:/Verrouiller/}).check();
  await page.reload();
  await page.locator('.hero').getByRole('heading',{name:'Entraînement',exact:true}).waitFor();
  const edit = page.getByText('Modifier la fiche',{exact:true});
  const name = page.locator('fieldset.fields').getByLabel('Nom',{exact:true});
  assert.equal(await name.isVisible(),false);
  await edit.click();
  assert.equal(await name.isVisible(),true);
  assert.ok(await page.locator('fieldset.fields').getByRole('textbox',{name:'Nom',exact:true}).isDisabled());
  await page.locator('.forge').getByRole('button',{name:'Comparer le preset'}).click();
  assert.ok(await page.getByRole('button',{name:'Appliquer',exact:true}).isDisabled());
  await page.getByRole('button',{name:'Annuler',exact:true}).click();
  await select.selectOption({label:'Mordrim'});
  await page.locator('.hero').getByRole('heading',{name:'Mordrim',exact:true}).waitFor();
  const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('ebon-runeforged-v9')));
  assert.equal(state.level,10);
}

async function verifyTraining(page) {
  const snapshot=await page.evaluate(()=>localStorage.getItem('ebon-runeforged-v9'));
  const sidebar=page.locator('.sidebar');
  await sidebar.getByRole('button',{name:/Param/}).click();
  await page.getByRole('button',{name:/arr.*entra/}).click();
  await page.getByRole('button',{name:/D.g.ts/,exact:true}).click();
  await page.getByRole('button',{name:'Nouveau tour'}).click();
  assert.equal(await page.evaluate(()=>localStorage.getItem('ebon-runeforged-v9')),snapshot);
  await page.getByRole('button',{name:/Quitter l.entra/}).click();
  assert.equal(await page.evaluate(()=>localStorage.getItem('ebon-runeforged-v9')),snapshot);
  await page.reload();
  assert.equal(await page.evaluate(()=>localStorage.getItem('ebon-runeforged-v9')),snapshot);
}

async function verifyCampaign(page) {
  await page.locator('.sidebar').getByRole('button',{name:'Campagne',exact:true}).click();
  const location=page.locator('section').filter({has:page.getByRole('heading',{name:'Lieux et cartes',exact:true})});
  await location.getByRole('textbox',{name:'Nom',exact:true}).fill('Porte');
  await location.locator('input[type=file]').setInputFiles('public/lore/chapter-01.webp');
  await location.locator('form img').waitFor();
  await location.getByRole('button',{name:'Ajouter',exact:true}).click();
  await location.getByRole('img',{name:'Porte',exact:true}).evaluate(image=>image.decode());
  const journal=page.locator('section').filter({has:page.getByRole('heading',{name:'Journal de Sigil',exact:true})});
  assert.ok(await journal.getByRole('button',{name:'Exporter le journal pour le MJ',exact:true}).isEnabled());
  await journal.getByLabel('Titre',{exact:true}).fill('Porte de Sigil');
  await journal.getByLabel('Notes',{exact:true}).fill('Un rendez-vous avec le MJ.');
  await journal.getByRole('button',{name:'Enregistrer',exact:true}).click();
  await journal.getByRole('button',{name:'Modifier',exact:true}).click();
  await journal.getByLabel('Titre',{exact:true}).fill('Fragments de Sigil');
  await journal.getByRole('button',{name:'Enregistrer les modifications',exact:true}).click();
  const search=journal.getByRole('searchbox');
  await search.fill('Porte de Sigil');
  assert.equal(await journal.getByRole('heading',{name:'Fragments de Sigil',exact:true}).count(),0);
  await search.fill('Fragments');
  await journal.getByRole('heading',{name:'Fragments de Sigil',exact:true}).waitFor();
  const campaignSearch=page.getByRole('searchbox',{name:'Rechercher dans toute la campagne'});
  await campaignSearch.fill('pôrte');
  await page.getByRole('link',{name:'Porte · Lieux et cartes',exact:true}).click();
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'campaign-places-entry-0');
  await campaignSearch.fill('fragments');
  await page.getByRole('link',{name:'Fragments de Sigil · Journal',exact:true}).waitFor();
  const download=page.waitForEvent('download');
  await journal.getByRole('button',{name:'Exporter le journal pour le MJ',exact:true}).click();
  const exported=await download;
  assert.equal(exported.suggestedFilename(),'mordrim-journal.md');
  const markdown=fs.readFileSync(await exported.path(),'utf8');
  assert.match(markdown,/Fragments de Sigil/);
  assert.match(markdown,/Porte \(Visites : 0\)/);
  await page.context().grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(page.url()).origin});
  try{
    await journal.getByRole('button',{name:'Copier pour Discord',exact:true}).click();
    await journal.getByRole('status').filter({hasText:/Discord/}).waitFor();
    assert.equal((await page.evaluate(()=>navigator.clipboard.readText())).replace(/\r\n/g,'\n'),markdown);
  }finally{await page.context().clearPermissions()}
  await journal.getByRole('button',{name:'Supprimer',exact:true}).click();
  await page.getByRole('button',{name:'Confirmer',exact:true}).click();
  assert.equal(await journal.getByRole('heading',{name:'Fragments de Sigil',exact:true}).count(),0);
}

async function verifyEncryptedBackup(page) {
  const sidebar=page.locator('.sidebar');
  await sidebar.getByRole('button',{name:/Param/}).click();
  const section=page.locator('section').filter({has:page.getByRole('heading',{name:'Sauvegarde portable',exact:true})});
  const phrase=section.getByLabel(/Phrase secr/);
  const input=section.getByLabel('Restaurer une sauvegarde portable');
  const secret='phrase de test pour Mordrim';
  await section.getByRole('combobox',{name:/Format/}).selectOption('plain');
  await input.setInputFiles({name:'fiche.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await section.getByRole('status').filter({hasText:/pas une sauvegarde portable/}).waitFor();
  await section.getByRole('combobox',{name:/Format/}).selectOption('encrypted');
  await phrase.fill(secret);
  const pending=page.waitForEvent('download');
  await section.getByRole('button',{name:'Exporter la sauvegarde portable',exact:true}).click();
  const download=await pending;
  assert.equal(download.suggestedFilename(),'mordrim-sauvegarde.mordrim');
  const payload=fs.readFileSync(await download.path());
  assert.equal(payload.includes(Buffer.from('Mordrim')),false);

  await phrase.fill('phrase invalide de test');
  const file={name:'mordrim-sauvegarde.mordrim',mimeType:'application/json',buffer:payload};
  await input.setInputFiles(file);
  await section.getByRole('status').filter({hasText:/incorrecte/}).waitFor();
  await phrase.fill(secret);
  await input.setInputFiles(file);
  await page.getByRole('heading',{name:'Restaurer la sauvegarde portable',exact:true}).waitFor();
  const before=page.waitForEvent('download');
  await page.getByRole('button',{name:'Confirmer',exact:true}).click();
  assert.equal((await before).suggestedFilename(),'mordrim-avant-restauration.mordrim');
  await page.locator('.hero').waitFor();
}

async function verifyCharacterPdf(page) {
  await page.locator('.sidebar').getByRole('button',{name:/Param/}).click();
  const file=page.waitForEvent('download');
  await page.getByRole('button',{name:'Exporter la fiche PDF',exact:true}).click();
  const pdf=await file;
  assert.equal(pdf.suggestedFilename(),'mordrim-fiche.pdf');
  const bytes=fs.readFileSync(await pdf.path());
  assert.equal(bytes.subarray(0,5).toString(),'%PDF-');
  assert.ok(bytes.length>1000);
  if(process.env.MORDRIM_SMOKE_SHEET)await pdf.saveAs(process.env.MORDRIM_SMOKE_SHEET);
}

async function verifySpellcasting(page){
  const sidebar=page.locator('.sidebar');
  await sidebar.getByRole('button',{name:'Repos',exact:true}).click();
  await page.getByRole('button',{name:'Repos long',exact:true}).click();
  await page.getByRole('button',{name:'Confirmer',exact:true}).click();
  await sidebar.getByRole('button',{name:'Grimoire',exact:true}).click();
  await page.getByRole('textbox',{name:'Rechercher un sort'}).fill('Bless');
  const spell=page.locator('.book-leaf').filter({has:page.getByRole('heading',{name:'Bless',exact:true})});
  await spell.getByRole('button',{name:'Favori : Bless',exact:true}).click();
  await page.getByRole('button',{name:'Favoris',exact:true}).click();
  await spell.getByLabel(/Emplacement/).selectOption('2');
  const before=await page.evaluate(()=>JSON.parse(localStorage.getItem('ebon-runeforged-v9')).slots);
  await spell.getByRole('button',{name:'Invoquer le sort',exact:true}).click();
  const dialog=page.getByRole('dialog');
  assert.match(await dialog.innerText(),/niveau 2/);
  await dialog.getByRole('button',{name:'Confirmer',exact:true}).click();
  await page.waitForFunction(count=>JSON.parse(localStorage.getItem('ebon-runeforged-v9')).slots[1]===count-1,before[1]);
  const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('ebon-runeforged-v9')));
  assert.equal(after.concentration,'Bless');
  assert.ok(after.favoriteSpells.includes('Bless'));
}

async function verifyDice(page) {
  await page.locator('.sidebar').getByRole('button',{name:'Combat',exact:true}).click();
  const dice=page.locator('section').filter({has:page.getByRole('heading',{name:/D.s runiques/})});
  const sides=[4,6,8,10,12,20,100];
  const materials=['Auréombre','Blood','Frost','Unholy','Main d’argent','Obsidienne'];
  for(const [index,count] of sides.entries()){
    await dice.getByLabel(/Mat.riau/).selectOption(materials[index%materials.length]);
    await dice.getByRole('button',{name:'d'+count,exact:true}).click();
    await dice.getByRole('button',{name:'Lancer 1d'+count,exact:true}).click();
    const label=await dice.locator('canvas').getAttribute('aria-label');
    assert.match(label,new RegExp(count+' faces'));
    const total=Number(await dice.locator('.dice-total').textContent());
    assert.ok(total>=1&&total<=count);
  }
  await dice.screenshot({path:'screenshots/Des-1440.png'});
}

async function verifyRecoveryHistory(page){
  const nav=page.locator('.sidebar');
  await page.reload();
  await nav.getByRole('button',{name:/Param/}).click();
  const recovery=page.locator('section').filter({has:page.getByRole('heading',{name:'Copies automatiques',exact:true})});
  await page.evaluate(async()=>{
    const active=JSON.parse(localStorage.getItem('ebon-runeforged-v9'));
    const db=await new Promise((resolve,reject)=>{
      const request=indexedDB.open('mordrim-recovery',1);
      request.onsuccess=()=>resolve(request.result);
      request.onerror=()=>reject(request.error);
    });
    try{
      await new Promise((resolve,reject)=>{
        const tx=db.transaction('snapshots','readwrite');
        const date='2000-01-01T00:00:00.000Z';
        const values={'ebon-runeforged-v9':JSON.stringify({...active,name:'Mordrim - ancienne copie'})};
        tx.objectStore('snapshots').put({id:date,date,valid:true,data:JSON.stringify({format:'mordrim-portable-v1',date,values})});
        tx.oncomplete=resolve;
        tx.onerror=()=>reject(tx.error);
      });
    }finally{db.close()}
  });
  await recovery.getByRole('button',{name:'Actualiser',exact:true}).click();
  await recovery.getByRole('combobox',{name:/Copie/}).selectOption('2000-01-01T00:00:00.000Z');
  await recovery.getByRole('button',{name:'Restaurer la copie choisie',exact:true}).click();
  const dialog=page.getByRole('dialog',{name:'Restaurer une copie automatique'});
  await dialog.getByRole('button',{name:'Confirmer',exact:true}).click();
  await page.locator('.hero').getByRole('heading',{name:'Mordrim - ancienne copie',exact:true}).waitFor();
}

async function verifyTargetedSpell(page) {
  const sidebar=page.locator('.sidebar');
  await sidebar.getByRole('button',{name:'Combat',exact:true}).click();
  await page.getByRole('button',{name:'Nouveau tour'}).click();
  await sidebar.getByRole('button',{name:'Grimoire',exact:true}).click();
  await page.getByRole('button',{name:'Tous les sorts',exact:true}).click();
  await page.getByRole('textbox',{name:'Rechercher un sort'}).fill('Death Grip');
  const spell=page.locator('.book-leaf').filter({has:page.getByRole('heading',{name:'Death Grip',exact:true})});
  await spell.getByLabel('Cible',{exact:true}).fill('Sentinelle');
  await spell.getByLabel(/Jet de sauvegarde/).selectOption('false');
  await spell.getByRole('button',{name:/soudre sur la cible/}).click();
  await page.getByRole('button',{name:'Confirmer',exact:true}).click();
  await sidebar.getByRole('button',{name:'Combat',exact:true}).click();
  await page.getByText(/Death Grip - Sentinelle/).waitFor();
}

async function verifyEquipment(page){
  const nav=page.locator('.sidebar');
  await nav.getByRole('button',{name:'Inventaire',exact:true}).click();
  const inventory=page.locator('main');
  const armorRule=inventory.locator('.rule-hint');
  await armorRule.getByText('Comment la CA est calculée',{exact:true}).click();
  await armorRule.getByText(/SRD fran.ais 5.2.1, p. 98/).waitFor();
  await armorRule.getByText('Comment la CA est calculée',{exact:true}).click();
  const defense=page.locator('.hudstat').first();
  const startingDefense=Number(await defense.locator('b').textContent());
  await inventory.getByText('Ajouter depuis le catalogue D&D',{exact:true}).click();
  const armorFilter=inventory.getByRole('combobox',{name:/Type d.objet/});
  await armorFilter.selectOption({label:'Armures lourdes'});
  await inventory.getByRole('button',{name:'Ajouter et équiper Clibanion',exact:true}).waitFor();
  assert.equal(await inventory.getByRole('button',{name:'Ajouter et équiper Bouclier',exact:true}).count(),0);
  await armorFilter.selectOption('');
  await inventory.getByRole('searchbox',{name:'Rechercher un objet'}).fill('bouclier');
  await inventory.getByText('CA '+startingDefense+' → '+(startingDefense+2),{exact:false}).waitFor();
  await inventory.getByRole('button',{name:'Ajouter et équiper Bouclier',exact:true}).click();
  await inventory.getByText('Détail des bonus d’équipement',{exact:true}).click();
  await inventory.getByRole('listitem').filter({hasText:/Bouclier.*CA \+2/}).waitFor();
  assert.equal(Number(await defense.locator('b').textContent()),startingDefense+2);
  await nav.getByRole('button',{name:'Personnage',exact:true}).click();
  const sheetDefense=page.locator('main .stats div').filter({has:page.getByText('CA',{exact:true})}).first();
  assert.equal(Number(await sheetDefense.locator('b').textContent()),startingDefense+2);
  await page.reload();
  await nav.getByRole('button',{name:'Inventaire',exact:true}).click();
  assert.equal(Number(await defense.locator('b').textContent()),startingDefense+2);
  for(const image of await page.locator('.equipment-layout img,.sidefoot img').all())await image.evaluate(element=>element.decode());
  await inventory.getByRole('button',{name:'Déséquiper Secondaire'}).click();
  assert.equal(Number(await defense.locator('b').textContent()),startingDefense);
  const shield=inventory.locator('.bag-item').filter({hasText:'Bouclier'});
  await shield.locator(':scope > summary').click();
  assert.equal(await shield.locator('textarea').isVisible(),false);
  await shield.getByText('CA '+startingDefense+' → '+(startingDefense+2),{exact:true}).waitFor();
  await shield.getByRole('button',{name:'Équiper',exact:true}).click();
  assert.equal(Number(await defense.locator('b').textContent()),startingDefense+2);
  await shield.getByText('Modifier l’objet',{exact:true}).click();
  await shield.locator('textarea').waitFor();
  await inventory.getByRole('button',{name:'Déséquiper Secondaire'}).click();
  await nav.getByRole('button',{name:'Grimoire',exact:true}).click();
  await page.getByText('Ajuster les emplacements de sorts',{exact:true}).click();
  const spend=page.getByRole('button',{name:'Dépenser emplacement 1',exact:true});
  const restore=page.getByRole('button',{name:'Restaurer emplacement 1',exact:true});
  const counter=spend.locator('..').locator('b');
  const before=await counter.textContent();
  if(await spend.isEnabled()){
    await spend.click();
    assert.notEqual(await counter.textContent(),before);
    await restore.click();
    assert.equal(await counter.textContent(),before);
  }else{
    await restore.click();
    await spend.click();
    assert.equal(await counter.textContent(),before);
  }
}

async function verifyRestLayout(page){
  await page.getByRole('button',{name:'Préparer au Repos',exact:true}).click();
  assert.equal(await page.locator('.spellbook-shell').count(),0);
  await page.getByText('Règle du repos court',{exact:true}).click();
  await page.getByText(/SRD fran.ais 5.2.1, p. 198/).waitFor();
  await page.getByRole('heading',{name:'Ressources à récupérer'}).waitFor();
  await page.getByLabel('Rechercher un sort à préparer').fill('Shield of Faith');
  const spell=page.getByRole('checkbox',{name:'Shield of Faith',exact:true});
  await spell.check();
  await page.getByRole('button',{name:'Ouvrir le Grimoire',exact:true}).click();
  await page.getByRole('button',{name:'Tous les sorts',exact:true}).click();
  await page.getByRole('textbox',{name:'Rechercher un sort'}).fill('Shield of Faith');
  const leaf=page.locator('.book-leaf').filter({has:page.getByRole('heading',{name:'Shield of Faith',exact:true})});
  await leaf.getByText('Préparé',{exact:true}).waitFor();
  assert.equal(await leaf.getByRole('checkbox').count(),0);
}

async function verifyAreaSpell(page){
  const nav=page.locator('.sidebar');
  await nav.getByRole('button',{name:'Combat',exact:true}).click();
  await page.getByRole('button',{name:'Nouveau tour'}).click();
  await nav.getByRole('button',{name:'Grimoire',exact:true}).click();
  await page.getByRole('textbox',{name:'Rechercher un sort'}).fill('Death and Decay');
  const spell=page.locator('.book-leaf').filter({has:page.getByRole('heading',{name:'Death and Decay',exact:true})});
  await spell.getByLabel('Cible 1',{exact:true}).fill('Garde');
  await spell.getByRole('combobox',{name:/Sauvegarde 1/}).selectOption('false');
  await spell.getByRole('button',{name:'Ajouter une cible'}).click();
  await spell.getByLabel('Cible 2',{exact:true}).fill('Sentinelle');
  await spell.getByRole('combobox',{name:/Sauvegarde 2/}).selectOption('true');
  await spell.getByRole('button',{name:'Résoudre la zone'}).click();
  await page.getByRole('button',{name:'Confirmer',exact:true}).click();
  await nav.getByRole('button',{name:'Combat',exact:true}).click();
  await page.getByText(/Death and Decay - Garde.*Maudite/).waitFor();
  await page.getByText(/Death and Decay - Sentinelle.*réussi/).waitFor();
  const curses=page.locator('section').filter({has:page.getByRole('heading',{name:'Cibles maudites',exact:true})});
  await curses.getByRole('button',{name:/Garde/}).click();
  await page.getByRole('button',{name:'Confirmer',exact:true}).click();
  await page.getByText(/Death and Decay .* Garde.*supplémentaires/).waitFor();
}

async function verifyTabletTouch(browser,url){
  const tablet=await browser.newContext({viewport:{width:820,height:1180},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'});
  try{
    const page=await tablet.newPage();
    await page.goto(url);
    await page.locator('.hero').waitFor();
    assert.ok(await page.evaluate(()=>navigator.maxTouchPoints>0));
    const bottom=page.locator('.bottom');
    await bottom.getByRole('button',{name:'Campagne',exact:true}).tap();
    await page.getByRole('link',{name:'PNJ',exact:true}).tap();
    await page.getByRole('heading',{name:'Personnages rencontrés',exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'campaign-people');
    await page.screenshot({path:'screenshots/Tablette-Campagne-portrait.png'});

    await page.setViewportSize({width:1180,height:820});
    const sidebar=page.locator('.sidebar');
    await sidebar.getByRole('button',{name:'Paramètres',exact:true}).tap();
    await page.getByRole('link',{name:'Sauvegardes et transfert',exact:true}).tap();
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'settings-transfer');
    await page.getByRole('heading',{name:'Sauvegarde portable',exact:true}).waitFor();
    await page.screenshot({path:'screenshots/Tablette-Sauvegardes-paysage.png'});
    await sidebar.getByRole('button',{name:'Grimoire',exact:true}).tap();
    const before=await page.locator('.book-controls span').textContent();
    await page.getByRole('button',{name:'Page suivante'}).tap();
    assert.notEqual(await page.locator('.book-controls span').textContent(),before);
    await page.getByRole('button',{name:'Préparer au Repos'}).tap();
    await page.getByRole('heading',{name:'Préparer les sorts',exact:true}).waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  }finally{await tablet.close()}
}

async function verifyAppVersion(page){
  const {version}=require('./package.json');
  await page.locator('.sidebar').getByRole('button',{name:'Paramètres',exact:true}).click();
  await page.getByText('Version '+version,{exact:true}).waitFor();
}

async function verifyCombatShortcuts(page){
  await page.getByRole('button',{name:'Subir des dégâts',exact:true}).click();
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'combat-damage');
  await page.getByRole('button',{name:'Se soigner',exact:true}).click();
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'combat-heal-source');
  await page.getByRole('button',{name:'Lancer un sort',exact:true}).click();
  assert.equal(await page.getByRole('button',{name:'Préparés',exact:true}).getAttribute('aria-pressed'),'true');
  const list=page.getByRole('list',{name:'Sorts filtrés'});
  await list.getByRole('button',{name:/^Bless/}).click();
  await page.getByRole('heading',{name:'Bless',exact:true}).waitFor();
  await page.getByRole('button',{name:'Retour à la liste',exact:true}).click();
  await list.getByRole('button',{name:/^Bless/}).waitFor();
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await page.screenshot({path:'screenshots/Grimoire-liste-390.png'});
  await page.getByRole('button',{name:'Revenir au combat',exact:true}).click();
  await page.getByRole('heading',{name:'Tour de combat',exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'combat-cast-shortcut');
}

async function verifyHealthControl(page){
  const nav=page.locator('.bottom');
  await nav.getByRole('button',{name:'Inventaire',exact:true}).click();
  const hud=page.getByRole('button',{name:/Modifier les PV/});
  await hud.focus();
  await page.keyboard.press('Enter');
  const dialog=page.getByRole('dialog',{name:'Modifier les PV'});
  const input=dialog.getByLabel('PV actuels');
  await input.fill('35');
  await dialog.getByRole('button',{name:'Appliquer'}).click();
  assert.equal(await dialog.isVisible(),true);
  await input.fill('17');
  await dialog.getByRole('button',{name:'Appliquer'}).click();
  assert.equal(await hud.getAttribute('aria-label'),'Modifier les PV, 17 sur 34');
  await page.reload();
  await hud.click();
  assert.equal(await input.inputValue(),'17');
  await input.fill('30');
  await page.keyboard.press('Escape');
  assert.equal(await hud.getAttribute('aria-label'),'Modifier les PV, 17 sur 34');
  await hud.click();
  await input.fill('34');
  await dialog.getByRole('button',{name:'Appliquer'}).click();
  await nav.getByRole('button',{name:'Combat',exact:true}).click();
}

async function verifyViewContext(page){
  const nav=page.locator('.bottom');
  const open=name=>nav.getByRole('button',{name,exact:true}).click();
  await open('Grimoire');
  const spellSearch=page.getByRole('textbox',{name:'Rechercher un sort'});
  await page.getByRole('button',{name:'Préparés',exact:true}).click();
  await spellSearch.fill('Bless');
  await open('Combat');
  await page.getByRole('button',{name:'Lancer un sort',exact:true}).click();
  assert.equal(await spellSearch.inputValue(),'');
  await page.getByRole('button',{name:'Revenir au combat',exact:true}).click();
  await open('Grimoire');
  assert.equal(await spellSearch.inputValue(),'Bless');
  assert.equal(await page.getByRole('button',{name:'Préparés',exact:true}).getAttribute('aria-pressed'),'true');
  await open('Inventaire');
  await page.getByText('Ajouter depuis le catalogue D&D',{exact:true}).click();
  const search=page.getByRole('searchbox',{name:'Rechercher un objet'});
  await search.fill('armure');
  const category=page.getByRole('combobox',{name:/Type d.objet/});
  await category.selectOption({label:'Armures lourdes'});
  await page.evaluate(()=>window.scrollTo({top:500,behavior:'instant'}));
  await open('Combat');
  await open('Inventaire');
  assert.equal(await search.inputValue(),'armure');
  assert.equal(await category.inputValue(),'Armures lourdes');
  await page.waitForFunction(()=>window.scrollY===500);
  await open('Combat');
}
