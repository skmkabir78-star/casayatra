import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const source=readFileSync(new URL('../lib/content.ts',import.meta.url),'utf8');
const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const contentForPresentation=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const {seed,entryPath,resolve,publicEntries,waLink,defaultSettings,safeLink}=contentForPresentation;
test('unique independent page routes',()=>{const routes=seed.map(entryPath);assert.equal(new Set(routes).size,routes.length);assert.ok(resolve('/tours/girls-trips',seed));assert.ok(resolve('/packages/private-packages',seed));assert.ok(resolve('/tours/details/gujarat-discovery',seed));});
test('private drafts do not resolve',()=>{assert.equal(resolve('/privacy-policy',seed),undefined);assert.ok(publicEntries(seed).every(e=>e.published));});
test('whatsapp requires configured number and encodes message',()=>{assert.equal(waLink(defaultSettings,'Hello'),'');assert.equal(waLink({...defaultSettings,whatsapp:'+91 9876543210'},'Test & travel'),'https://wa.me/919876543210?text=Test%20%26%20travel');});
test('reject active content links',()=>{assert.equal(safeLink('javascript:alert(1)'),'#');assert.equal(safeLink('//example.com'),'#');assert.equal(safeLink('/tours'),' /tours'.trim());});
test('rules never allow unrestricted client writes',()=>{const rules=readFileSync(new URL('../firestore.rules',import.meta.url),'utf8');assert.match(rules,/allow list, write: if false/);assert.match(rules,/allow create: if false/);assert.match(rules,/resource.data.published == true/);});
test('CasaYatra uses an isolated Firestore namespace',()=>{
 const config=readFileSync(new URL('../lib/firebase-config.ts',import.meta.url),'utf8');
 const rules=readFileSync(new URL('../firestore.rules',import.meta.url),'utf8');
 assert.match(config,/siteRoot='casayatra\/site'/);
 assert.match(rules,/match \/casayatra\/site/);
 assert.match(rules,/documents\/casayatra\/site\/admins/);
 for(const file of ['../components/Site.tsx','../components/Admin.tsx']){
  const src=readFileSync(new URL(file,import.meta.url),'utf8');
  assert.doesNotMatch(src,/\b(?:doc|collection)\(db!?,(?!siteRoot,)/);
 }
});
test('editorial imagery upgrades only existing default artwork',()=>{
 const {displayEntry,displaySettings}=contentForPresentation;
 assert.equal(displayEntry({...seed.find(x=>x.slug==='girls-trips'),image:'/branding/categories.webp',imagePosition:'26%'}).image,'/photos/girls.webp');
 assert.equal(displayEntry({...seed.find(x=>x.slug==='girls-trips'),image:'media:custom'}).image,'media:custom');
 assert.equal(displaySettings({...defaultSettings,hero:'/branding/hero.webp'}).hero,'/photos/hero.webp');
 assert.equal(displaySettings({...defaultSettings,hero:'media:custom'}).hero,'media:custom');
});
