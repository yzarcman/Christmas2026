let config = null;
let unlocked = new Set();
let totalPieces = 9;

async function init() {
  const res = await fetch('questions.json');
  config = await res.json();
  totalPieces = config.pieces.length;
  
  // Load progress from localStorage
  const saved = localStorage.getItem('tripRevealProgress');
  if (saved) {
    unlocked = new Set(JSON.parse(saved));
  }
  
  renderPuzzle();
  renderQuestions();
  checkComplete();
}

function renderPuzzle() {
  const container = document.getElementById('puzzle-container');
  container.innerHTML = '';
  
  config.pieces.forEach(piece => {
    const div = document.createElement('div');
    div.className = 'puzzle-piece';
    div.id = piece.id;
    div.style.backgroundImage = `url('pieces/piece_${piece.row}_${piece.col}.jpg')`;
    div.style.backgroundPosition = 'center';
    div.style.backgroundSize = 'cover';
    
    if (unlocked.has(piece.id)) {
      div.classList.add('unlocked');
    }
    
    container.appendChild(div);
  });
}

function renderQuestions() {
  const container = document.getElementById('questions-container');
  container.innerHTML = '';
  
  // Find the next unanswered question
  const nextPiece = config.pieces.find(piece => !unlocked.has(piece.id));
  
  if (!nextPiece) {
    // All questions answered
    return;
  }
  
  const card = document.createElement('div');
  card.className = 'question-card';
  card.innerHTML = `<h3>${nextPiece.question}</h3><div class="choices"></div>`;
  
  const choicesDiv = card.querySelector('.choices');
  nextPiece.choices.forEach(choice => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.textContent = choice;
    btn.onclick = () => handleAnswer(nextPiece, choice, btn, card);
    choicesDiv.appendChild(btn);
  });
  
  container.appendChild(card);
}

function handleAnswer(piece, choice, btn, card) {
  const buttons = card.querySelectorAll('.choice-btn');
  buttons.forEach(b => b.disabled = true);
  
  if (choice === piece.correct) {
    btn.classList.add('correct');
    unlocked.add(piece.id);
    localStorage.setItem('tripRevealProgress', JSON.stringify([...unlocked]));
    
    const pieceEl = document.getElementById(piece.id);
    if (pieceEl) pieceEl.classList.add('unlocked');
    
    setTimeout(() => {
      card.style.opacity = '0';
      card.style.transition = 'opacity 0.4s';
      setTimeout(() => {
        card.remove();
        renderQuestions(); // Show the next question
        checkComplete();
      }, 400);
    }, 600);
  } else {
    btn.classList.add('wrong');
    setTimeout(() => {
      buttons.forEach(b => {
        b.disabled = false;
        b.classList.remove('wrong');
      });
    }, 800);
  }
}

function checkComplete() {
  if (unlocked.size === totalPieces) {
    // Fade all pieces to clear
    document.querySelectorAll('.puzzle-piece').forEach(p => p.classList.add('clear'));
    
    // Start typewriter after blur clears
    setTimeout(startTypewriter, 2200);
  }
}

function startTypewriter() {
  const el = document.getElementById('reveal-text');
  const text = config.revealText;
  let i = 0;
  el.textContent = '';
  
  function type() {
    if (i < text.length) {
      el.textContent += text[i];
      i++;
      setTimeout(type, 40);
    }
  }
  type();
}

init();
