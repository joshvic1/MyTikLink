import test from 'node:test';import assert from 'node:assert/strict';
import {normalizeAmount,validAmount} from '../V1.1/store/amountInput.mjs';
test('typed and pasted grouped amounts normalize without losing decimals',()=>{
 for(const [input,expected] of [['5,000','5000'],['1,250,000.50','1250000.50'],[' 5 000.25 ','5000.25'],['5\u00a0000','5000'],['5,','5'],['12.','12.'],['','']])assert.equal(normalizeAmount(input),expected);
 assert.equal(validAmount('5,000.50',{positive:true}),true);assert.equal(validAmount('',{optional:true}),true);
});
test('invalid prices do not silently become different numbers',()=>{
 for(const value of ['abc','12x50','1.2.3','-500','Infinity','1e5'])assert.equal(validAmount(value),false);
 assert.equal(validAmount('0',{positive:true}),false);assert.equal(validAmount('0'),true);assert.equal(validAmount(''),false);
});
