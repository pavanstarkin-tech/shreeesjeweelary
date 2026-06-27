const fs = require('fs');

let content = fs.readFileSync('src/pages/Home.jsx', 'utf8');

// Find the Jewelry Categories Area
const jewelryStart = '{/* == Jewelry Categories Area Start == */}';
const jewelryEnd = '{/* == Jewelry Categories Area End == */}';

const startIndex = content.indexOf(jewelryStart);
const endIndex = content.indexOf(jewelryEnd) + jewelryEnd.length;

if (startIndex !== -1 && endIndex !== -1) {
    const jewelryArea = content.substring(startIndex, endIndex);
    
    // Remove the area from its current position
    content = content.replace(jewelryArea, '');
    
    // Find New Products Area End
    const targetInsertion = '{/* == New Products Area End == */}';
    
    if (content.includes(targetInsertion)) {
        content = content.replace(targetInsertion, targetInsertion + '\n\n' + jewelryArea);
        fs.writeFileSync('src/pages/Home.jsx', content);
        console.log('Successfully moved Jewelry Categories Area.');
    } else {
        console.log('Could not find New Products Area End.');
    }
} else {
    console.log('Could not find Jewelry Categories Area.');
}
