const fs=require('fs'),assert=require('assert');global.window={};eval(fs.readFileSync('dist/data.js','utf8'));const D=window.SHIPPING_DATA,{calculate}=require('./dist/model.js');
for(const id of D.companies.map(c=>c.id)){const r=calculate(D,id);assert(Math.abs(r.value-r.base)<1e-6,id+' base mismatch');assert(calculate(D,id,{price:10}).value>r.value);assert(calculate(D,id,{cost:10}).value<r.value);}
assert(Math.abs(calculate(D,'cosco',{price:10}).value-calculate(D,'cosco').value-10.618)<.002);
assert(calculate(D,'cosco',{price:-30}).value<0);
assert(calculate(D,'yangming',{volume:20}).value===calculate(D,'yangming').value);
assert(D.companies.every(c=>c.annual.length===5));
console.log('PASS: five baselines, shock direction, negative-tax scenario, Yang Ming volume guard, 25 historical records');console.log(D.companies.map(c=>({company:c.name,base:calculate(D,c.id).value,down10:calculate(D,c.id,{price:-10,realized:true}).value})));
