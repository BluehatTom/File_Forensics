import {build} from 'esbuild';
import path from 'node:path';
const root=import.meta.dirname;
await build({absWorkingDir:root,tsconfigRaw:{},entryPoints:[path.join(root,'src/app.js')],bundle:true,format:'iife',outfile:path.join(root,'dist/app.js'),target:'es2022'});
await build({absWorkingDir:root,tsconfigRaw:{},entryPoints:[path.join(root,'src/worker.js')],bundle:true,format:'iife',outfile:path.join(root,'dist/worker.js'),target:'es2022'});
console.log('Built application and extraction worker.');
