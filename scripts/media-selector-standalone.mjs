// Standalone Angular/CDK fixture using the shipped component class/template/CSS.
// Host data and action destinations are in memory; no Sitetheory styles or APIs.
import fs from 'node:fs/promises'
import path from 'node:path'
import http from 'node:http'
import {execFileSync} from 'node:child_process'
import * as sass from 'sass'
import {rollup} from 'rollup'
import {nodeResolve} from '@rollup/plugin-node-resolve'
import commonjs from '@rollup/plugin-commonjs'
import ts from 'typescript'
const root = process.cwd()
const dir = path.join(root, '.private/media-selector-standalone')
await fs.mkdir(dir, {recursive: true})
const component = path.join(root, 'packages/angular/src/media-selector/media-selector.component.ts')
const template = await fs.readFile(component.replace('.ts', '.html'), 'utf8')
const entry = `
import 'reflect-metadata'; import 'zone.js/dist/zone'; import '@angular/compiler';
import {NgModule} from '@angular/core';
import {BrowserModule} from '@angular/platform-browser';
import {platformBrowserDynamic} from '@angular/platform-browser-dynamic';
import {NoopAnimationsModule} from '@angular/platform-browser/animations';
import {DragDropModule} from '@angular/cdk/drag-drop';
import {MatIconModule,MatIconRegistry} from '@angular/material/icon';
import {MatTooltipModule} from '@angular/material/tooltip';
import {MatProgressBarModule} from '@angular/material/progress-bar';
import {of} from 'rxjs';
import {MediaSelectorComponent} from ${JSON.stringify(component)};
const data=[{id:1,title:'First Image',mime:'image/svg+xml',extension:'svg',_thumbnailUrl:'/sample.svg',prefix:'sample'},
{id:2,title:'Second Image',mime:'image/svg+xml',extension:'svg',_thumbnailUrl:'/sample.svg',prefix:'sample'}];
const p=MediaSelectorComponent.prototype;
p.model={completed:true,trigger(){}};
p.fetchData=async()=>null; p.dataRef=()=>data;
p.dataDefer=function(s){if(s)s.next(data)};
for(const method of ['showDetails','downloadLink','removeSelectedModel','copyMediaToClipboard'])p[method]=function(){record(method)};
p.toggleLibrary=function(){this.libraryDisplay=!this.libraryDisplay;document.querySelector('stratus-media-selector').hidden=!this.libraryDisplay};
function record(action){const o=document.querySelector('output');o.textContent=action+':'+(Number(o.dataset.count||0)+1);o.dataset.count=String(Number(o.dataset.count||0)+1)}
const icons={addSvgIcon(){return this},getNamedSvgIcon(){return of(new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="currentColor"/></svg>','image/svg+xml').documentElement)}};
class FixtureModule {ngDoBootstrap(app){const c=app.bootstrap(MediaSelectorComponent);c.instance.styled=true;c.changeDetectorRef.detectChanges();document.body.dataset.ready='true'}}
NgModule({imports:[BrowserModule,NoopAnimationsModule,DragDropModule,MatIconModule,MatTooltipModule,MatProgressBarModule],declarations:[MediaSelectorComponent],entryComponents:[MediaSelectorComponent],providers:[{provide:MatIconRegistry,useValue:icons}]})(FixtureModule);
platformBrowserDynamic().bootstrapModule(FixtureModule).catch(e=>{document.querySelector('output').textContent=String(e);console.error(e)});
`
const protocol = `export class RootComponent {hydrate(){} refresh(){this.ref?.detectChanges()}}
export class EventManager{};export class EventBase{};export class Model{};export class Collection{};export class Registry{};
export const cookie=()=>false;export const keys=()=>[];
export const Stratus={BaseUrl:'/',Instances:{},Environment:{trigger(){}},Internals:{CssLoader:()=>Promise.resolve()}};`
const bundle = await rollup({input:'fixture-entry',plugins:[{
 name:'standalone-host-adapter',resolveId(id){if(id==='fixture-entry')return '\0entry';if(id.startsWith('@stratusjs/')||id==='ts-transformer-keys'||id.endsWith('/core/root.component'))return '\0protocol'},
 load(id){if(id==='\0entry')return entry;if(id==='\0protocol')return protocol},
 async transform(source,id){if(id!==component)return;source=source.replace(/templateUrl:.*\n/,`template: ${JSON.stringify(template)},\n`);return ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2017,module:ts.ModuleKind.ES2020,experimentalDecorators:true,emitDecoratorMetadata:true}}).outputText}
},nodeResolve({browser:true}),commonjs()],onwarn(w){if(w.code!=='CIRCULAR_DEPENDENCY')console.warn(w.message)}})
await bundle.write({file:path.join(dir,'fixture.js'),format:'iife',sourcemap:false})
await bundle.close()
const html=`<!doctype html><meta charset="utf-8"><title>Standalone Media Selector Regression</title><link rel="stylesheet" href="/selector.css"><style>
body{font:16px sans-serif;margin:32px;background:#eee}main{max-width:620px;margin:auto}sa-media-selector{display:block}stratus-media-selector{display:block;background:white;padding:30px;margin-top:8px}stratus-media-selector[hidden]{display:none}.library-grid{position:relative;z-index:2147482990;background:#ddd;height:180px;padding:24px}.image-hover-info{background:white;padding:12px;box-shadow:0 2px 6px #888;width:180px}.action-btns{display:flex;gap:12px}.action-btns a{display:block;cursor:pointer;width:24px;height:24px}.native-media-thumbnail{width:100%;height:100%;object-fit:cover}.media-selected-box{margin-right:12px}output{display:block;margin:24px 0}sa-media-selector.popup-below .selected-media-item .info-hover-container{top:100%;transform:translate(-50%,0)}.next-field{position:relative;background:white;padding:20px;margin-top:8px}
</style><main><h1>Standalone Media Selector</h1><p>Actual Angular component, template and CDK; in-memory host adapter. No Sitetheory CSS.</p><label><input id="below" type="checkbox" checked> Host Positions Popup Below</label><sa-media-selector class="popup-below"><sa-internal-media-selector></sa-internal-media-selector></sa-media-selector><stratus-media-selector hidden><div class="library-grid">Adjacent Library <button type="button">Library Control</button></div></stratus-media-selector><div class="next-field"><label>Next Field <input></label></div><output data-count="0">No Actions</output></main><script>window.boot={configuration:{paths:{'@stratusjs/angular/*':'/src/*'}}}</script><script src="/fixture.js"></script><script>document.getElementById("below").onchange=e=>document.querySelector("sa-media-selector").classList.toggle("popup-below",e.target.checked)</script>`
const baselineRef=process.env.MEDIA_SELECTOR_BASELINE_REF || '740e3a02'
const before=sass.compileString(execFileSync('git',['show',baselineRef+':packages/angular/src/media-selector/media-selector.component.scss'],{encoding:'utf8'})).css
const routes={'/before':{body:html.replace('/selector.css','/selector-before.css'),type:'text/html'},'/selector-before.css':{body:before,type:'text/css'},'/':{body:html,type:'text/html'},'/fixture.js':{file:path.join(dir,'fixture.js'),type:'text/javascript'},'/selector.css':{file:component.replace('.ts','.css'),type:'text/css'},'/sample.svg':{body:'<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="#66737c"/></svg>',type:'image/svg+xml'}}
const port=Number(process.env.PORT||4194)
http.createServer(async(req,res)=>{const r=routes[new URL(req.url,'http://localhost').pathname];if(!r){res.writeHead(404);res.end();return}res.setHeader('Content-Type',r.type);res.setHeader('Cache-Control','no-store');res.end(r.body||await fs.readFile(r.file))}).listen(port,'127.0.0.1',()=>console.log('Standalone fixture http://127.0.0.1:'+port))
