// GameState Object
class GameState {
    constructor(word, hint) {
        this.word = word;
        this.hint = hint;
        this.guessedLetters = new Set();
        this.wrongGuesses = 0;
        this.maxWrongGuesses = 6;
    }

    guessLetter(letter) {
        this.guessedLetters.add(letter);
        if (!this.word.includes(letter)) {
            this.wrongGuesses++;
        }
    }

    getDisplayWord() {
        return this.word.split('').map(letter => 
            this.guessedLetters.has(letter) ? letter : '_'
        ).join(' ');
    }

    isGameWon() {
        return this.word.split('').every(letter => this.guessedLetters.has(letter));
    }

    isGameLost() {
        return this.wrongGuesses >= this.maxWrongGuesses;
    }

    isGameOver() {
        return this.isGameWon() || this.isGameLost();
    }
}

// Global variables
let gameState = null;
let sceneRef = null;

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
    fetchWordsAndStartGame();
    setupPlayAgainButton();
});

// Fetch words from JSON file
function fetchWordsAndStartGame() {
    fetch('words.json')
        .then(response => response.json())
        .then(data => {
            const randomIndex = Math.floor(Math.random() * data.words.length);
            const { word, hint } = data.words[randomIndex];
            startNewGame(word, hint);
        })
        .catch(error => {
            console.error('Error loading words:', error);
            // Fallback words if JSON fails
            const fallbackWords = [
                { word: "JAVASCRIPT", hint: "Popular programming language for web development" },
                { word: "COMPUTER", hint: "Electronic device for processing data" }
            ];
            const randomIndex = Math.floor(Math.random() * fallbackWords.length);
            const { word, hint } = fallbackWords[randomIndex];
            startNewGame(word, hint);
        });
}

// Start new game function
function startNewGame(word, hint) {
    gameState = new GameState(word, hint);
    
    // Update UI
    document.getElementById('hint-text').textContent = hint;
    document.getElementById('word-text').textContent = gameState.getDisplayWord();
    document.getElementById('game-over-box').classList.add('hidden');
    
    // Reset letter buttons
    createLetterButtons();
    
    // Initialize or reset 3D scene
    if (sceneRef) {
        updateCarPosition(0);
    } else {
        initThreeJS();
    }
    
    // Update alert status
    updateAlertStatus();
}

// Create letter buttons
function createLetterButtons() {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const letterGrid = document.getElementById('letter-grid');
    letterGrid.innerHTML = '';
    
    alphabet.forEach(letter => {
        const btn = document.createElement('button');
        btn.textContent = letter;
        btn.className = 'available';
        btn.onclick = () => handleLetterClick(letter, btn);
        letterGrid.appendChild(btn);
    });
}

// Handle letter click
function handleLetterClick(letter, btn) {
    if (gameState.isGameOver() || gameState.guessedLetters.has(letter)) {
        return;
    }
    
    const wasCorrect = gameState.word.includes(letter);
    gameState.guessLetter(letter);
    
    // Update button state
    btn.className = wasCorrect ? 'correct' : 'incorrect';
    
    // Update word display
    document.getElementById('word-text').textContent = gameState.getDisplayWord();
    
    // Update 3D car position
    updateCarPosition(gameState.wrongGuesses);
    
    // Update alert status
    updateAlertStatus();
    
    // Check game over
    if (gameState.isGameOver()) {
        showGameOver();
    }
}

// Update alert status colors
function updateAlertStatus() {
    const container = document.getElementById('game-container');
    const title = document.getElementById('game-title');
    const sceneContainer = document.getElementById('scene-container');
    const statusDisplay = document.getElementById('status-display');
    const statusEmoji = document.getElementById('status-emoji');
    const statusText = document.getElementById('status-text');
    
    // Remove all alert classes
    for (let i = 0; i <= 6; i++) {
        container.classList.remove(`alert-${i}`);
    }
    
    // Add current alert class
    container.classList.add(`alert-${gameState.wrongGuesses}`);
    
    // Update status display
    const statusConfigs = [
        { emoji: '✅ Perfect!', bg: '#f0fdf4', border: '#86efac', color: '#15803d' },
        { emoji: '⚠️ Be Careful', bg: '#fefce8', border: '#fde047', color: '#854d0e' },
        { emoji: '⚠️ Warning', bg: '#fef3c7', border: '#fbbf24', color: '#92400e' },
        { emoji: '🔶 Caution!', bg: '#ffedd5', border: '#fb923c', color: '#9a3412' },
        { emoji: '🔥 Danger Zone!', bg: '#fee2e2', border: '#f97316', color: '#991b1b' },
        { emoji: '🚨 Critical!', bg: '#fee2e2', border: '#ef4444', color: '#991b1b' },
        { emoji: '💥 Game Over!', bg: '#fee2e2', border: '#dc2626', color: '#7f1d1d' }
    ];
    
    const config = statusConfigs[gameState.wrongGuesses];
    statusEmoji.textContent = config.emoji;
    statusEmoji.style.color = config.color;
    statusDisplay.style.background = config.bg;
    statusDisplay.style.borderColor = config.border;
    
    // Update scene container
    sceneContainer.style.background = `linear-gradient(135deg, ${config.bg} 0%, ${config.bg} 100%)`;
    sceneContainer.style.borderColor = config.border;
    
    // Update title gradient
    const titleGradients = [
        'linear-gradient(90deg, #059669, #10b981, #059669)',
        'linear-gradient(90deg, #ca8a04, #eab308, #ca8a04)',
        'linear-gradient(90deg, #d97706, #f59e0b, #d97706)',
        'linear-gradient(90deg, #ea580c, #f97316, #ea580c)',
        'linear-gradient(90deg, #dc2626, #ef4444, #dc2626)',
        'linear-gradient(90deg, #dc2626, #ef4444, #dc2626)',
        'linear-gradient(90deg, #b91c1c, #dc2626, #b91c1c)'
    ];
    title.style.background = titleGradients[gameState.wrongGuesses];
    title.style['-webkit-background-clip'] = 'text';
    title.style['-webkit-text-fill-color'] = 'transparent';
    title.style['background-clip'] = 'text';
    
    // Update wrong count
    document.getElementById('wrong-count').textContent = gameState.wrongGuesses;
}

// Show game over screen
function showGameOver() {
    const gameOverBox = document.getElementById('game-over-box');
    const resultIcon = document.getElementById('result-icon');
    const resultTitle = document.getElementById('result-title');
    const resultMessage = document.getElementById('result-message');
    
    gameOverBox.classList.remove('hidden');
    
    if (gameState.isGameWon()) {
        gameOverBox.className = 'win';
        resultIcon.textContent = '🏆';
        resultTitle.textContent = 'You Won!';
        resultTitle.style.color = '#15803d';
        resultMessage.textContent = 'Congratulations! You guessed the word!';
        resultMessage.style.color = '#166534';
    } else {
        gameOverBox.className = 'lose';
        resultIcon.textContent = '❌';
        resultTitle.textContent = 'You Lost!';
        resultTitle.style.color = '#991b1b';
        resultMessage.textContent = `The word was: ${gameState.word}`;
        resultMessage.style.color = '#991b1b';
    }
    
    // Disable all letter buttons
    const buttons = document.querySelectorAll('#letter-grid button');
    buttons.forEach(btn => {
        if (!btn.classList.contains('correct') && !btn.classList.contains('incorrect')) {
            btn.className = 'disabled';
        }
    });
}

// Setup play again button
function setupPlayAgainButton() {
    document.getElementById('play-again-btn').onclick = () => {
        fetchWordsAndStartGame();
    };
}

// Three.js initialization
function initThreeJS() {
    const container = document.getElementById('scene-container');
    
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf3e5f5);
    
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    camera.position.set(5, 3, 8);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    const size = Math.min(container.clientWidth, container.clientHeight, 400);
    renderer.setSize(size, size);
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    // Cliff
    const cliffGeometry = new THREE.BoxGeometry(6, 1, 4);
    const cliffMaterial = new THREE.MeshPhongMaterial({ color: 0x8b4513 });
    const cliff = new THREE.Mesh(cliffGeometry, cliffMaterial);
    cliff.position.set(-2, -0.5, 0);
    cliff.castShadow = true;
    cliff.receiveShadow = true;
    scene.add(cliff);

    // Cliff edge
    const edgeGeometry = new THREE.BoxGeometry(0.5, 1.2, 4);
    const edgeMaterial = new THREE.MeshPhongMaterial({ color: 0xa0522d });
    const edge = new THREE.Mesh(edgeGeometry, edgeMaterial);
    edge.position.set(1, -0.5, 0);
    scene.add(edge);

    // Car body
    const carBodyGeometry = new THREE.BoxGeometry(2, 0.8, 1.2);
    const carBodyMaterial = new THREE.MeshPhongMaterial({ color: 0xff0000 });
    const carBody = new THREE.Mesh(carBodyGeometry, carBodyMaterial);
    carBody.position.set(0, 0.4, 0);
    carBody.castShadow = true;
    scene.add(carBody);

    // Car roof
    const carRoofGeometry = new THREE.BoxGeometry(1.2, 0.6, 1.1);
    const carRoof = new THREE.Mesh(carRoofGeometry, carBodyMaterial);
    carRoof.position.set(-0.2, 1, 0);
    carRoof.castShadow = true;
    scene.add(carRoof);

    // Wheels
    const wheelGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.2, 16);
    const wheelMaterial = new THREE.MeshPhongMaterial({ color: 0x333333 });
    
    const wheel1 = new THREE.Mesh(wheelGeometry, wheelMaterial);
    wheel1.rotation.z = Math.PI / 2;
    wheel1.position.set(-0.6, 0, 0.7);
    scene.add(wheel1);

    const wheel2 = new THREE.Mesh(wheelGeometry, wheelMaterial);
    wheel2.rotation.z = Math.PI / 2;
    wheel2.position.set(-0.6, 0, -0.7);
    scene.add(wheel2);

    const wheel3 = new THREE.Mesh(wheelGeometry, wheelMaterial);
    wheel3.rotation.z = Math.PI / 2;
    wheel3.position.set(0.6, 0, 0.7);
    scene.add(wheel3);

    const wheel4 = new THREE.Mesh(wheelGeometry, wheelMaterial);
    wheel4.rotation.z = Math.PI / 2;
    wheel4.position.set(0.6, 0, -0.7);
    scene.add(wheel4);

    // Ground below cliff
    const groundGeometry = new THREE.PlaneGeometry(20, 20);
    const groundMaterial = new THREE.MeshPhongMaterial({ color: 0x90ee90 });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -5;
    ground.receiveShadow = true;
    scene.add(ground);

    sceneRef = {
        scene,
        camera,
        renderer,
        carBody,
        carRoof,
        wheels: [wheel1, wheel2, wheel3, wheel4]
    };

    function animate() {
        requestAnimationFrame(animate);
        renderer.render(scene, camera);
    }
    animate();
}

// Update car position based on wrong guesses
function updateCarPosition(stage) {
    if (!sceneRef) return;
    
    const { carBody, carRoof, wheels } = sceneRef;
    
    const positions = [
        { x: 0, y: 0.4, rot: 0 },
        { x: 0.5, y: 0.4, rot: 0 },
        { x: 1, y: 0.3, rot: -0.1 },
        { x: 1.5, y: 0, rot: -0.3 },
        { x: 2, y: -1, rot: -0.6 },
        { x: 2.5, y: -2.5, rot: -1 },
        { x: 3, y: -4, rot: -1.5 }
    ];

    const pos = positions[stage] || positions[0];
    
    carBody.position.x = pos.x;
    carBody.position.y = pos.y;
    carBody.rotation.z = pos.rot;
    
    carRoof.position.x = pos.x - 0.2;
    carRoof.position.y = pos.y + 0.6;
    carRoof.rotation.z = pos.rot;

    wheels.forEach((wheel, i) => {
        const offsetX = i < 2 ? -0.6 : 0.6;
        const offsetZ = i % 2 === 0 ? 0.7 : -0.7;
        wheel.position.x = pos.x + offsetX * Math.cos(pos.rot);
        wheel.position.y = pos.y - 0.4 + Math.abs(offsetX * Math.sin(pos.rot));
        wheel.position.z = offsetZ;
        wheel.rotation.x = pos.rot;
    });
}