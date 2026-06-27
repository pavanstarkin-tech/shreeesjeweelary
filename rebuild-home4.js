const fs = require('fs');

let content = fs.readFileSync('src/pages/Home.jsx', 'utf8');

const newProductsStart = '{/* == New Products Area Start == */}';
const newProductsEnd = '{/* == New Products Area End == */}';

const jewelryStart = '{/* == Jewelry Categories Area Start == */}';
const jewelryEnd = '{/* == Jewelry Categories Area End == */}';

const npStartIdx = content.indexOf(newProductsStart);
const npEndIdx = content.indexOf(newProductsEnd) + newProductsEnd.length;

const jcStartIdx = content.indexOf(jewelryStart);
const jcEndIdx = content.indexOf(jewelryEnd) + jewelryEnd.length;

if (npStartIdx !== -1 && npEndIdx !== -1 && jcStartIdx !== -1 && jcEndIdx !== -1) {
    const npArea = content.substring(npStartIdx, npEndIdx);
    const jcArea = content.substring(jcStartIdx, jcEndIdx);
    
    // They are currently adjacent, so we can just replace the whole combined block with the swapped one.
    // Or, more safely, replace each with empty string, then find where we want to insert.
    // Let's replace the whole combined block since they are adjacent.
    const combinedOriginal = content.substring(Math.min(npStartIdx, jcStartIdx), Math.max(npEndIdx, jcEndIdx));
    
    // We want jcArea first, then npArea
    const swapped = jcArea + '\n\n' + npArea;
    
    content = content.replace(combinedOriginal, swapped);
    
    fs.writeFileSync('src/pages/Home.jsx', content);
    console.log('Successfully swapped New Products and Jewelry Categories areas.');
} else {
    console.log('Could not find one or both of the sections.');
}
