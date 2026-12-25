/* "from 500 on, 50 off" and five small changes to it; the last one is equivalent for amounts from 0 */
const SHOP={orig:a=>a>=500?a-50:a,list:[
 ['ROR','amount > 500',a=>a>500?a-50:a],['ROR','amount <= 500',a=>a<=500?a-50:a],['AOR','amount + 50',a=>a>=500?a+50:a],['BSR','Bomb()',a=>a>=500?'crash':a],['ABS','return abs(amount)',a=>Math.abs(a>=500?a-50:a)]]};
if(typeof module!=='undefined')module.exports=SHOP;
