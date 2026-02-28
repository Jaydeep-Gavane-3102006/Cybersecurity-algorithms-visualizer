// Global variables
let currentCipher = null;
let encryptionSteps = [];
let currentStepIndex = 0;
let isPlaying = false;
let playInterval = null;
let animationSpeed = 1000;

// Cipher algorithms information
const cipherInfo = {
    caesar: {
        name: "Caesar Cipher",
        description: `
            <h3>What is Caesar Cipher?</h3>
            <p>The Caesar cipher is one of the simplest and most widely known encryption techniques. It is a substitution cipher where each letter in the plaintext is replaced by a letter some fixed number of positions down the alphabet.</p>
            
            <h3>How it works:</h3>
            <ol>
                <li>Choose a shift value (key) between 1 and 25</li>
                <li>For each letter in the plaintext, shift it forward by the key positions</li>
                <li>If you reach 'Z', wrap around to 'A'</li>
                <li>Non-alphabetic characters remain unchanged</li>
            </ol>
            
            <h3>Example:</h3>
            <p>With shift 3: 'HELLO' becomes 'KHOOR'</p>
            <p>H → K (shift 3 positions)</p>
            <p>E → H (shift 3 positions)</p>
            <p>L → O (shift 3 positions)</p>
            <p>L → O (shift 3 positions)</p>
            <p>O → R (shift 3 positions)</p>
            
            <h3>Formula:</h3>
            <p>Encrypted = (Original + Key) mod 26</p>
        `
    },
    vigenere: {
        name: "Vigenère Cipher",
        description: `
            <h3>What is Vigenère Cipher?</h3>
            <p>The Vigenère cipher is a method of encrypting alphabetic text by using a series of interwoven Caesar ciphers based on the letters of a keyword. It is a polyalphabetic substitution cipher.</p>
            
            <h3>How it works:</h3>
            <ol>
                <li>Choose a keyword (key)</li>
                <li>Repeat the keyword to match the length of the plaintext</li>
                <li>For each letter, use the corresponding key letter to determine the shift</li>
                <li>A=0, B=1, C=2, ..., Z=25</li>
                <li>Apply Caesar cipher with varying shifts based on the key</li>
            </ol>
            
            <h3>Example:</h3>
            <p>Plaintext: 'HELLO', Key: 'KEY'</p>
            <p>Key repeated: 'KEYKE'</p>
            <p>H (7) + K (10) = R (17)</p>
            <p>E (4) + E (4) = I (8)</p>
            <p>L (11) + Y (24) = J (9)</p>
            <p>L (11) + K (10) = V (21)</p>
            <p>O (14) + E (4) = S (18)</p>
            <p>Result: 'RIJVS'</p>
            
            <h3>Formula:</h3>
            <p>Encrypted[i] = (Plaintext[i] + Key[i]) mod 26</p>
        `
    },
    railfence: {
        name: "Rail Fence Cipher",
        description: `
            <h3>What is Rail Fence Cipher?</h3>
            <p>The rail fence cipher is a transposition cipher that follows a simple pattern for encryption. The plaintext is written in a zigzag pattern on multiple "rails" and then read row by row.</p>
            
            <h3>How it works:</h3>
            <ol>
                <li>Choose the number of rails (rows)</li>
                <li>Write the plaintext in a zigzag pattern across the rails</li>
                <li>Read the encrypted text by reading each rail from top to bottom</li>
            </ol>
            
            <h3>Example:</h3>
            <p>Plaintext: 'HELLO WORLD', Rails: 3</p>
            <pre>
H . . . O . . . L .
E . L . W . R . D .
L . . . O . . . .
            </pre>
            <p>Reading row by row: 'HOL' + 'ELWRD' + 'LO' = 'HOLELWRDLO'</p>
            
            <h3>Pattern:</h3>
            <p>The zigzag pattern follows: down, up, down, up, ...</p>
        `
    },
    playfair: {
        name: "Playfair Cipher",
        description: `
            <h3>What is Playfair Cipher?</h3>
            <p>The Playfair cipher is a digraph substitution cipher that encrypts pairs of letters (digraphs) rather than single letters. It uses a 5x5 key square generated from a keyword.</p>
            
            <h3>How it works:</h3>
            <ol>
                <li>Create a 5x5 key square from a keyword (combining I/J)</li>
                <li>Preprocess plaintext: remove spaces, replace J with I, insert X between double letters</li>
                <li>Split into digraphs (pairs of letters)</li>
                <li>Apply rules for each digraph:</li>
                <ul>
                    <li>If same row: replace with letters to the right</li>
                    <li>If same column: replace with letters below</li>
                    <li>If different row and column: form rectangle, use opposite corners</li>
                </ul>
            </ol>
            
            <h3>Example:</h3>
            <p>Key: 'PLAYFAIR', Plaintext: 'HELLO WORLD'</p>
            <p>Key Square:</p>
            <pre>
P L A Y F
I/J R B C D
E G H K M
N O Q S T
U V W X Z
            </pre>
            <p>HE → GK, LX → MP, LO → MT, WO → NT, RL → BR, DX → EX</p>
            <p>Result: 'GKMPMNTNTBREX'</p>
        `
    }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Set up speed control
    const speedControl = document.getElementById('speedControl');
    const speedValue = document.getElementById('speedValue');
    
    speedControl.addEventListener('input', function() {
        animationSpeed = parseInt(this.value);
        speedValue.textContent = (animationSpeed / 1000).toFixed(1) + 's';
        if (isPlaying) {
            stopAnimation();
            startAnimation();
        }
    });
});

// Select cipher algorithm
function selectCipher(cipherType) {
    currentCipher = cipherType;
    
    // Update UI
    document.querySelectorAll('.cipher-btn').forEach(btn => {
        btn.classList.remove('ring-4', 'ring-yellow-400');
    });
    event.target.closest('.cipher-btn').classList.add('ring-4', 'ring-yellow-400');
    
    // Show/hide relevant input fields
    document.getElementById('keySection').classList.add('hidden');
    document.getElementById('shiftSection').classList.add('hidden');
    document.getElementById('railsSection').classList.add('hidden');
    
    switch(cipherType) {
        case 'caesar':
            document.getElementById('shiftSection').classList.remove('hidden');
            break;
        case 'vigenere':
            document.getElementById('keySection').classList.remove('hidden');
            break;
        case 'railfence':
            document.getElementById('railsSection').classList.remove('hidden');
            break;
        case 'playfair':
            document.getElementById('keySection').classList.remove('hidden');
            break;
    }
    
    // Show algorithm information
    showAlgorithmInfo(cipherType);
}

// Show algorithm information
function showAlgorithmInfo(cipherType) {
    const infoSection = document.getElementById('algorithmInfo');
    const description = document.getElementById('algorithmDescription');
    
    description.innerHTML = cipherInfo[cipherType].description;
    infoSection.classList.remove('hidden');
}

// Start encryption process
function startEncryption() {
    if (!currentCipher) {
        alert('Please select a cipher algorithm first.');
        return;
    }
    
    const plaintext = document.getElementById('plaintext').value.toUpperCase();
    if (!plaintext) {
        alert('Please enter plaintext to encrypt.');
        return;
    }
    
    // Generate encryption steps based on selected cipher
    switch(currentCipher) {
        case 'caesar':
            generateCaesarSteps(plaintext);
            break;
        case 'vigenere':
            generateVigenereSteps(plaintext);
            break;
        case 'railfence':
            generateRailFenceSteps(plaintext);
            break;
        case 'playfair':
            generatePlayfairSteps(plaintext);
            break;
    }
    
    // Show visualization section
    document.getElementById('visualizationSection').classList.remove('hidden');
    
    // Reset and start visualization
    currentStepIndex = 0;
    updateVisualization();
}

// Generate Caesar cipher steps
function generateCaesarSteps(plaintext) {
    const shift = parseInt(document.getElementById('shift').value);
    encryptionSteps = [];
    
    for (let i = 0; i < plaintext.length; i++) {
        const char = plaintext[i];
        if (/[A-Z]/.test(char)) {
            const originalCode = char.charCodeAt(0) - 65;
            const encryptedCode = (originalCode + shift) % 26;
            const encryptedChar = String.fromCharCode(encryptedCode + 65);
            
            encryptionSteps.push({
                type: 'caesar',
                index: i,
                original: char,
                encrypted: encryptedChar,
                shift: shift,
                description: `Letter '${char}' (position ${originalCode + 1}) shifted by ${shift} positions becomes '${encryptedChar}' (position ${encryptedCode + 1})`
            });
        } else {
            encryptionSteps.push({
                type: 'caesar',
                index: i,
                original: char,
                encrypted: char,
                shift: shift,
                description: `Character '${char}' remains unchanged (non-alphabetic)`
            });
        }
    }
}

// Generate Vigenère cipher steps
function generateVigenereSteps(plaintext) {
    const key = document.getElementById('key').value.toUpperCase();
    if (!key) {
        alert('Please enter a key for Vigenère cipher.');
        return;
    }
    
    encryptionSteps = [];
    const keyRepeated = key.repeat(Math.ceil(plaintext.length / key.length)).substring(0, plaintext.length);
    
    for (let i = 0; i < plaintext.length; i++) {
        const char = plaintext[i];
        const keyChar = keyRepeated[i];
        
        if (/[A-Z]/.test(char)) {
            const originalCode = char.charCodeAt(0) - 65;
            const keyCode = keyChar.charCodeAt(0) - 65;
            const encryptedCode = (originalCode + keyCode) % 26;
            const encryptedChar = String.fromCharCode(encryptedCode + 65);
            
            encryptionSteps.push({
                type: 'vigenere',
                index: i,
                original: char,
                key: keyChar,
                encrypted: encryptedChar,
                description: `Letter '${char}' (${originalCode + 1}) + key '${keyChar}' (${keyCode + 1}) = '${encryptedChar}' (${encryptedCode + 1})`
            });
        } else {
            encryptionSteps.push({
                type: 'vigenere',
                index: i,
                original: char,
                key: keyChar,
                encrypted: char,
                description: `Character '${char}' remains unchanged (non-alphabetic)`
            });
        }
    }
}

// Generate Rail Fence cipher steps
function generateRailFenceSteps(plaintext) {
    const rails = parseInt(document.getElementById('rails').value);
    encryptionSteps = [];
    
    // Create rail pattern
    const railPattern = [];
    let currentRail = 0;
    let direction = 1; // 1 for down, -1 for up
    
    for (let i = 0; i < plaintext.length; i++) {
        railPattern.push(currentRail);
        
        if (currentRail === 0) direction = 1;
        if (currentRail === rails - 1) direction = -1;
        
        currentRail += direction;
    }
    
    // Group characters by rails
    const railChars = [];
    for (let r = 0; r < rails; r++) {
        railChars[r] = [];
        for (let i = 0; i < plaintext.length; i++) {
            if (railPattern[i] === r) {
                railChars[r].push({
                    index: i,
                    char: plaintext[i]
                });
            }
        }
    }
    
    // Create steps showing the rail pattern
    encryptionSteps.push({
        type: 'railfence',
        stepType: 'pattern',
        pattern: railPattern,
        description: `Creating zigzag pattern with ${rails} rails`
    });
    
    // Create steps showing rail contents
    for (let r = 0; r < rails; r++) {
        encryptionSteps.push({
            type: 'railfence',
            stepType: 'rail',
            railNumber: r,
            characters: railChars[r],
            description: `Rail ${r + 1}: ${railChars[r].map(item => item.char).join('')}`
        });
    }
    
    // Create final encrypted text
    let encryptedText = '';
    for (let r = 0; r < rails; r++) {
        for (let item of railChars[r]) {
            encryptedText += item.char;
        }
    }
    
    encryptionSteps.push({
        type: 'railfence',
        stepType: 'result',
        encrypted: encryptedText,
        description: `Final encrypted text: ${encryptedText}`
    });
}

// Generate Playfair cipher steps
function generatePlayfairSteps(plaintext) {
    const key = document.getElementById('key').value.toUpperCase().replace(/J/g, 'I');
    if (!key) {
        alert('Please enter a key for Playfair cipher.');
        return;
    }
    
    encryptionSteps = [];
    
    // Create key square
    const keySquare = createPlayfairKeySquare(key);
    encryptionSteps.push({
        type: 'playfair',
        stepType: 'keysquare',
        keySquare: keySquare,
        description: 'Created 5x5 key square'
    });
    
    // Preprocess plaintext
    let processedText = plaintext.replace(/[^A-Z]/g, '').replace(/J/g, 'I');
    
    // Insert X between double letters
    for (let i = 0; i < processedText.length - 1; i++) {
        if (processedText[i] === processedText[i + 1]) {
            processedText = processedText.slice(0, i + 1) + 'X' + processedText.slice(i + 1);
        }
    }
    
    // Add X if odd length
    if (processedText.length % 2 === 1) {
        processedText += 'X';
    }
    
    encryptionSteps.push({
        type: 'playfair',
        stepType: 'preprocessed',
        original: plaintext,
        processed: processedText,
        description: `Preprocessed text: ${processedText}`
    });
    
    // Encrypt digraphs
    let encryptedText = '';
    for (let i = 0; i < processedText.length; i += 2) {
        const digraph = processedText.slice(i, i + 2);
        const encryptedDigraph = encryptPlayfairDigraph(digraph, keySquare);
        encryptedText += encryptedDigraph;
        
        encryptionSteps.push({
            type: 'playfair',
            stepType: 'digraph',
            original: digraph,
            encrypted: encryptedDigraph,
            description: `Digraph '${digraph}' → '${encryptedDigraph}'`
        });
    }
    
    encryptionSteps.push({
        type: 'playfair',
        stepType: 'result',
        encrypted: encryptedText,
        description: `Final encrypted text: ${encryptedText}`
    });
}

// Create Playfair key square
function createPlayfairKeySquare(key) {
    const alphabet = 'ABCDEFGHIKLMNOPQRSTUVWXYZ'; // Note: J is omitted
    const keySquare = [];
    const used = new Set();
    
    // Add key letters
    for (let char of key) {
        if (/[A-Z]/.test(char) && !used.has(char)) {
            used.add(char);
        }
    }
    
    // Add remaining alphabet letters
    for (let char of alphabet) {
        if (!used.has(char)) {
            used.add(char);
        }
    }
    
    // Create 5x5 grid
    const letters = Array.from(used);
    for (let i = 0; i < 5; i++) {
        keySquare[i] = letters.slice(i * 5, (i + 1) * 5);
    }
    
    return keySquare;
}

// Encrypt Playfair digraph
function encryptPlayfairDigraph(digraph, keySquare) {
    const [char1, char2] = digraph.split('');
    
    // Find positions in key square
    const pos1 = findPositionInKeySquare(char1, keySquare);
    const pos2 = findPositionInKeySquare(char2, keySquare);
    
    if (!pos1 || !pos2) return digraph;
    
    const [row1, col1] = pos1;
    const [row2, col2] = pos2;
    
    let encrypted1, encrypted2;
    
    if (row1 === row2) {
        // Same row - take letters to the right
        encrypted1 = keySquare[row1][(col1 + 1) % 5];
        encrypted2 = keySquare[row2][(col2 + 1) % 5];
    } else if (col1 === col2) {
        // Same column - take letters below
        encrypted1 = keySquare[(row1 + 1) % 5][col1];
        encrypted2 = keySquare[(row2 + 1) % 5][col2];
    } else {
        // Different row and column - form rectangle
        encrypted1 = keySquare[row1][col2];
        encrypted2 = keySquare[row2][col1];
    }
    
    return encrypted1 + encrypted2;
}

// Find position in Playfair key square
function findPositionInKeySquare(char, keySquare) {
    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 5; col++) {
            if (keySquare[row][col] === char) {
                return [row, col];
            }
        }
    }
    return null;
}

// Update visualization
function updateVisualization() {
    if (encryptionSteps.length === 0) return;
    
    const step = encryptionSteps[currentStepIndex];
    const container = document.getElementById('visualizationContainer');
    const stepInfo = document.getElementById('stepInfo');
    const progressBar = document.getElementById('progressBar');
    
    // Update step information
    document.getElementById('currentStep').textContent = currentStepIndex + 1;
    document.getElementById('totalSteps').textContent = encryptionSteps.length;
    document.getElementById('stepDescription').textContent = step.description;
    
    // Update progress bar
    const progress = ((currentStepIndex + 1) / encryptionSteps.length) * 100;
    progressBar.style.width = progress + '%';
    
    // Render visualization based on cipher type
    container.innerHTML = '';
    
    switch(step.type) {
        case 'caesar':
            renderCaesarVisualization(step);
            break;
        case 'vigenere':
            renderVigenereVisualization(step);
            break;
        case 'railfence':
            renderRailFenceVisualization(step);
            break;
        case 'playfair':
            renderPlayfairVisualization(step);
            break;
    }
    
    // Show results if at the end
    if (currentStepIndex === encryptionSteps.length - 1) {
        showFinalResults();
    }
}

// Render Caesar cipher visualization
function renderCaesarVisualization(step) {
    const container = document.getElementById('visualizationContainer');
    
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const originalPos = step.original.charCodeAt(0) - 65;
    const encryptedPos = step.encrypted.charCodeAt(0) - 65;
    
    // Create alphabet wheel visualization
    let alphabetWheel = '<div class="mb-6"><h4 class="font-semibold mb-3">Alphabet Wheel (0-25)</h4><div class="flex flex-wrap gap-1 justify-center">';
    for (let i = 0; i < 26; i++) {
        let cellClass = 'cipher-cell';
        if (i === originalPos) {
            cellClass += ' processing-cell';
        } else if (i === encryptedPos) {
            cellClass += ' encrypted-cell';
        }
        alphabetWheel += `<div class="${cellClass}"><div class="text-xs">${i}</div><div>${alphabet[i]}</div></div>`;
    }
    alphabetWheel += '</div></div>';
    
    const html = `
        <div class="cipher-step">
            ${alphabetWheel}
            
            <div class="grid grid-cols-3 gap-4 mb-4">
                <div class="text-center">
                    <h4 class="font-semibold mb-2">Original Letter</h4>
                    <div class="text-2xl font-mono">${step.original}</div>
                    <div class="text-sm text-gray-400">Position: ${originalPos}</div>
                </div>
                <div class="text-center">
                    <h4 class="font-semibold mb-2">Shift Operation</h4>
                    <div class="text-2xl font-mono">+${step.shift}</div>
                    <div class="text-sm text-gray-400">mod 26</div>
                </div>
                <div class="text-center">
                    <h4 class="font-semibold mb-2">Encrypted Letter</h4>
                    <div class="text-2xl font-mono">${step.encrypted}</div>
                    <div class="text-sm text-gray-400">Position: ${encryptedPos}</div>
                </div>
            </div>
            
            <div class="flex items-center justify-center space-x-4 mb-4">
                <div class="cipher-cell processing-cell text-2xl">${step.original}</div>
                <i class="fas fa-arrow-right text-2xl"></i>
                <div class="cipher-cell encrypted-cell text-2xl">${step.encrypted}</div>
            </div>
            
            <div class="text-center">
                <div class="inline-block bg-gray-800 rounded-lg p-4">
                    <div class="font-mono text-lg">
                        (${originalPos} + ${step.shift}) mod 26 = ${encryptedPos}
                    </div>
                    <div class="font-mono text-sm text-gray-400 mt-1">
                        ${step.original} → ${step.encrypted}
                    </div>
                </div>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
}

// Render Vigenère cipher visualization
function renderVigenereVisualization(step) {
    const container = document.getElementById('visualizationContainer');
    
    // Debug: log the step data
    console.log('Vigenère step:', step);
    
    // Create Vigenère square
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    
    // Handle non-alphabetic characters
    if (!/[A-Z]/.test(step.original)) {
        container.innerHTML = `
            <div class="cipher-step">
                <div class="text-center">
                    <h4 class="font-semibold mb-4">Non-Alphabetic Character</h4>
                    <div class="text-2xl font-mono">${step.original}</div>
                    <p class="text-gray-400 mt-2">This character remains unchanged in Vigenère cipher</p>
                </div>
            </div>
        `;
        return;
    }
    
    const plaintextPos = step.original.charCodeAt(0) - 65;
    const keyPos = step.key.charCodeAt(0) - 65;
    
    console.log('Plaintext pos:', plaintextPos, 'Key pos:', keyPos);
    
    let vigenereSquare = '<div class="mb-6"><h4 class="font-semibold mb-3">Vigenère Square (26x26)</h4>';
    vigenereSquare += '<div class="mb-3 text-sm text-gray-400">Columns: Plaintext letters | Rows: Key letters</div>';
    vigenereSquare += '<div class="overflow-x-auto"><div class="cipher-grid" style="grid-template-columns: repeat(27, 1fr); min-width: 600px;">';
    
    // Add header row
    vigenereSquare += '<div class="cipher-cell font-bold"></div>';
    for (let i = 0; i < 26; i++) {
        let headerClass = 'cipher-cell font-bold';
        let headerStyle = '';
        if (i === plaintextPos) {
            headerStyle = ' style="background-color: #eab308; color: black;"'; // Highlight plaintext column header
        }
        vigenereSquare += `<div class="${headerClass}"${headerStyle}>${alphabet[i]}</div>`;
    }
    
    // Add table rows
    for (let row = 0; row < 26; row++) {
        let rowHeaderClass = 'cipher-cell font-bold';
        let rowHeaderStyle = '';
        if (row === keyPos) {
            rowHeaderStyle = ' style="background-color: #eab308; color: black;"'; // Highlight key row header
        }
        vigenereSquare += `<div class="${rowHeaderClass}"${rowHeaderStyle}>${alphabet[row]}</div>`;
        for (let col = 0; col < 26; col++) {
            const shiftedChar = alphabet[(row + col) % 26];
            let cellClass = 'cipher-cell text-xs';
            
            // Progressive coloring logic - using inline styles for guaranteed visibility
            let inlineStyle = '';
            if (row === keyPos && col === plaintextPos) {
                // Intersection cell - make it red
                inlineStyle = ' style="background-color: #dc2626; color: white; font-weight: bold;"';
                console.log(`Red intersection at [${row}][${col}]`);
            } else if (row === keyPos && col <= plaintextPos) {
                // Path along key row to intersection - yellow
                inlineStyle = ' style="background-color: #eab308; color: black; font-weight: bold;"';
                console.log(`Yellow row path at [${row}][${col}]`);
            } else if (col === plaintextPos && row <= keyPos) {
                // Path along plaintext column to intersection - yellow
                inlineStyle = ' style="background-color: #eab308; color: black; font-weight: bold;"';
                console.log(`Yellow column path at [${row}][${col}]`);
            }
            
            vigenereSquare += `<div class="${cellClass}"${inlineStyle}>${shiftedChar}</div>`;
        }
    }
    
    vigenereSquare += '</div></div></div>';
    
    const html = `
        <div class="cipher-step">
            ${vigenereSquare}
            
            <div class="grid grid-cols-4 gap-4 mb-4">
                <div class="text-center">
                    <h4 class="font-semibold mb-2">Plaintext</h4>
                    <div class="text-2xl font-mono">${step.original}</div>
                    <div class="text-sm text-gray-400">Column ${plaintextPos}</div>
                </div>
                <div class="text-center">
                    <h4 class="font-semibold mb-2">Key Letter</h4>
                    <div class="text-2xl font-mono">${step.key}</div>
                    <div class="text-sm text-gray-400">Row ${keyPos}</div>
                </div>
                <div class="text-center">
                    <h4 class="font-semibold mb-2">Intersection</h4>
                    <div class="text-2xl font-mono bg-red-600 text-white px-3 py-1 rounded">${step.encrypted}</div>
                    <div class="text-sm text-gray-400">[${keyPos}][${plaintextPos}]</div>
                </div>
                <div class="text-center">
                    <h4 class="font-semibold mb-2">Calculation</h4>
                    <div class="text-lg font-mono">(${plaintextPos}+${keyPos})%26</div>
                    <div class="text-sm text-gray-400">= ${step.encrypted.charCodeAt(0) - 65}</div>
                </div>
            </div>
            
            <div class="flex items-center justify-center space-x-4">
                <div class="cipher-cell processing-cell text-2xl">${step.original}</div>
                <div class="text-xl">+</div>
                <div class="cipher-cell text-2xl">${step.key}</div>
                <i class="fas fa-arrow-right text-2xl"></i>
                <div class="cipher-cell bg-red-600 text-white text-2xl font-bold">${step.encrypted}</div>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
}

// Render Rail Fence cipher visualization
function renderRailFenceVisualization(step) {
    const container = document.getElementById('visualizationContainer');
    
    let html = '<div class="cipher-step">';
    
    if (step.stepType === 'pattern') {
        html += `
            <h4 class="font-semibold mb-4">Zigzag Pattern</h4>
            <div class="space-y-2">
        `;
        
        const rails = Math.max(...step.pattern) + 1;
        for (let r = 0; r < rails; r++) {
            html += '<div class="flex space-x-2">';
            for (let i = 0; i < step.pattern.length; i++) {
                if (step.pattern[i] === r) {
                    const plaintext = document.getElementById('plaintext').value.toUpperCase();
                    html += `<div class="cipher-cell processing-cell">${plaintext[i]}</div>`;
                } else {
                    html += '<div class="w-8"></div>';
                }
            }
            html += '</div>';
        }
        html += '</div>';
    } else if (step.stepType === 'rail') {
        html += `
            <h4 class="font-semibold mb-4">Rail ${step.railNumber + 1} Contents</h4>
            <div class="flex space-x-2">
        `;
        
        step.characters.forEach(item => {
            html += `<div class="cipher-cell processing-cell">${item.char}</div>`;
        });
        
        html += `
            </div>
            <div class="mt-2 text-center">
                <div class="inline-block bg-gray-800 rounded-lg p-2">
                    <div class="font-mono">${step.characters.map(item => item.char).join('')}</div>
                </div>
            </div>
        `;
    } else if (step.stepType === 'result') {
        html += `
            <h4 class="font-semibold mb-4">Final Encrypted Text</h4>
            <div class="text-center">
                <div class="inline-block bg-gray-800 rounded-lg p-4">
                    <div class="font-mono text-xl text-green-400">${step.encrypted}</div>
                </div>
            </div>
        `;
    }
    
    html += '</div>';
    container.innerHTML = html;
}

// Render Playfair cipher visualization
function renderPlayfairVisualization(step) {
    const container = document.getElementById('visualizationContainer');
    
    let html = '<div class="cipher-step">';
    
    if (step.stepType === 'keysquare') {
        html += '<h4 class="font-semibold mb-4">Playfair 5x5 Key Square</h4>';
        html += '<div class="mb-4 text-sm text-gray-400">Note: I/J are combined in the same cell</div>';
        html += '<div class="flex justify-center mb-6"><div class="cipher-grid" style="grid-template-columns: repeat(5, 1fr);">';
        
        // Only show the 5x5 matrix - no headers
        for (let row = 0; row < 5; row++) {
            for (let col = 0; col < 5; col++) {
                html += `<div class="cipher-cell" id="cell-${row}-${col}">${step.keySquare[row][col]}</div>`;
            }
        }
        
        html += '</div></div>';
        
        // Add coordinate reference below
        html += '<div class="text-center text-sm text-gray-400 mb-4">Coordinates: [row][col] format (0-4)</div>';
    } else if (step.stepType === 'preprocessed') {
        html += `
            <h4 class="font-semibold mb-4">Text Preprocessing</h4>
            <div class="grid grid-cols-2 gap-4">
                <div>
                    <h5 class="text-sm text-gray-400 mb-2">Original:</h5>
                    <div class="font-mono bg-gray-800 p-3 rounded">${step.original}</div>
                </div>
                <div>
                    <h5 class="text-sm text-gray-400 mb-2">Processed:</h5>
                    <div class="font-mono bg-gray-800 p-3 rounded text-green-400">${step.processed}</div>
                </div>
            </div>
            <div class="mt-2 text-sm text-gray-400">
                • Remove spaces and punctuation<br>
                • Replace J with I<br>
                • Insert X between double letters<br>
                • Add X if odd length
            </div>
        `;
    } else if (step.stepType === 'digraph') {
        // Get the key square from previous steps
        const keySquareStep = encryptionSteps.find(s => s.stepType === 'keysquare');
        if (keySquareStep) {
            const [char1, char2] = step.original.split('');
            const [enc1, enc2] = step.encrypted.split('');
            
            const pos1 = findPositionInKeySquare(char1, keySquareStep.keySquare);
            const pos2 = findPositionInKeySquare(char2, keySquareStep.keySquare);
            const encPos1 = findPositionInKeySquare(enc1, keySquareStep.keySquare);
            const encPos2 = findPositionInKeySquare(enc2, keySquareStep.keySquare);
            
            html += '<h4 class="font-semibold mb-4">Digraph Encryption Process</h4>';
            
            // Show key square with highlighted positions
            html += '<div class="mb-4"><div class="cipher-grid" style="grid-template-columns: repeat(5, 1fr);">';
            for (let row = 0; row < 5; row++) {
                for (let col = 0; col < 5; col++) {
                    let cellClass = 'cipher-cell';
                    let cellStyle = '';
                    const currentChar = keySquareStep.keySquare[row][col];
                    
                    if ((pos1 && pos1[0] === row && pos1[1] === col) || 
                        (pos2 && pos2[0] === row && pos2[1] === col)) {
                        cellStyle = ' style="background-color: #eab308; color: black; font-weight: bold;"';
                    }
                    if ((encPos1 && encPos1[0] === row && encPos1[1] === col) || 
                        (encPos2 && encPos2[0] === row && encPos2[1] === col)) {
                        cellStyle = ' style="background-color: #dc2626; color: white; font-weight: bold;"';
                    }
                    
                    html += `<div class="${cellClass}"${cellStyle}>${currentChar}</div>`;
                }
            }
            html += '</div></div>';
            
            // Show the transformation
            html += `
                <div class="grid grid-cols-3 gap-4 mb-4">
                    <div class="text-center">
                        <h5 class="font-semibold mb-2">Original Digraph</h5>
                        <div class="text-2xl font-mono">${step.original}</div>
                        <div class="text-xs text-gray-400">[${pos1 ? pos1.join(',') : '?'}] [${pos2 ? pos2.join(',') : '?'}]</div>
                    </div>
                    <div class="text-center">
                        <h5 class="font-semibold mb-2">Rule Applied</h5>
                        <div class="text-sm font-mono bg-gray-800 p-2 rounded">
                            ${getPlayfairRuleDescription(pos1, pos2)}
                        </div>
                    </div>
                    <div class="text-center">
                        <h5 class="font-semibold mb-2">Encrypted Digraph</h5>
                        <div class="text-2xl font-mono text-green-400">${step.encrypted}</div>
                        <div class="text-xs text-gray-400">[${encPos1 ? encPos1.join(',') : '?'}] [${encPos2 ? encPos2.join(',') : '?'}]</div>
                    </div>
                </div>
            `;
        }
    } else if (step.stepType === 'result') {
        html += `
            <h4 class="font-semibold mb-4">Final Encrypted Text</h4>
            <div class="text-center">
                <div class="inline-block bg-gray-800 rounded-lg p-4">
                    <div class="font-mono text-xl text-green-400">${step.encrypted}</div>
                </div>
            </div>
        `;
    }
    
    html += '</div>';
    container.innerHTML = html;
}

// Get Playfair rule description
function getPlayfairRuleDescription(pos1, pos2) {
    if (!pos1 || !pos2) return 'Invalid positions';
    
    const [row1, col1] = pos1;
    const [row2, col2] = pos2;
    
    if (row1 === row2) {
        return 'Same row: take letters to the right';
    } else if (col1 === col2) {
        return 'Same column: take letters below';
    } else {
        return 'Different row/column: rectangle opposite corners';
    }
}

// Show final results
function showFinalResults() {
    const results = document.getElementById('results');
    const originalText = document.getElementById('plaintext').value.toUpperCase();
    let encryptedText = '';
    
    // Calculate final encrypted text
    encryptionSteps.forEach(step => {
        if (step.encrypted) {
            if (step.type === 'railfence' && step.stepType === 'result') {
                encryptedText = step.encrypted;
            } else if (step.type === 'playfair' && step.stepType === 'result') {
                encryptedText = step.encrypted;
            } else if (step.type !== 'railfence' && step.type !== 'playfair') {
                encryptedText += step.encrypted;
            }
        }
    });
    
    document.getElementById('originalText').textContent = originalText;
    document.getElementById('encryptedText').textContent = encryptedText;
    results.classList.remove('hidden');
}

// Navigation controls
function previousStep() {
    if (currentStepIndex > 0) {
        currentStepIndex--;
        updateVisualization();
    }
}

function nextStep() {
    if (currentStepIndex < encryptionSteps.length - 1) {
        currentStepIndex++;
        updateVisualization();
    }
}

function togglePlayPause() {
    if (isPlaying) {
        stopAnimation();
    } else {
        startAnimation();
    }
}

function startAnimation() {
    isPlaying = true;
    const playPauseBtn = document.getElementById('playPauseBtn');
    playPauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
    
    playInterval = setInterval(() => {
        if (currentStepIndex < encryptionSteps.length - 1) {
            currentStepIndex++;
            updateVisualization();
        } else {
            stopAnimation();
        }
    }, animationSpeed);
}

function stopAnimation() {
    isPlaying = false;
    const playPauseBtn = document.getElementById('playPauseBtn');
    playPauseBtn.innerHTML = '<i class="fas fa-play"></i> Play';
    
    if (playInterval) {
        clearInterval(playInterval);
        playInterval = null;
    }
}
