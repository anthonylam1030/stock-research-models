const fs=require('fs'),vm=require('vm'),assert=require('assert'),{parseHTML}=require('/workspace/scratch/c2ab6da1326a/qa-runtime/node_modules/linkedom');
for(const file of ['dist/index.html','dist/shipping-sensitivity-report.html']){
 const {window}=parseHTML(fs.readFileSync(file,'utf8'));for(const el of window.document.querySelectorAll('input')){el.min=el.getAttribute('min');el.max=el.getAttribute('max');}const ctx=vm.createContext({window,document:window.document,navigator:{},console});
 for(const name of ['data','model','app'])vm.runInContext(fs.readFileSync('dist/'+name+'.js','utf8'),ctx);
 const $=x=>window.document.getElementById(x);assert.equal($('resultValue').textContent,'30.87');assert.equal($('annual').querySelectorAll('tbody tr').length,25);
 $('price').value='-10';vm.runInContext('update()',ctx);assert.equal($('resultValue').textContent,'20.25');
 assert.equal($('balances').querySelectorAll('tbody tr').length,5);assert.equal($('shock').querySelectorAll('tbody tr').length,5);
 console.log('PASS HTML DOM: '+file+'; baseline, price shock, historical/financial/scenario tables');
}
