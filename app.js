/**
 * Savory Snack Portal & 3D Prep Lab - Application State and Logic
 * Handles recipe databases, category filtering, user interactive events,
 * DOM updates, 3D card tilt effects, and cook assistant voice/timer widgets.
 */

// 1. Recipe Database
const recipes = {
  'bombay-mix': {
    name: 'Bombay Snack Mix',
    category: 'mix',
    prepTime: '10 mins',
    difficulty: 'Easy Prep',
    servings: 'Yields: 4 Bowls',
    desc: 'An explosive sweet & spicy combination of crunchy chickpea flour strands (sev), fried lentils, peanuts, and aromatic spices.',
    ingredients: [
      '2 cups Chickpea flour sev (crunchy strands)',
      '1/2 cup Roasted red-skin peanuts',
      '1/2 cup Fried green lentils (moong dal)',
      '1/4 cup Cashew nut halves',
      '1 tsp Red chili powder',
      '1/2 tsp Turmeric powder',
      '1 tsp Chaat masala spice mix',
      '10-12 Fresh curry leaves'
    ],
    steps: [
      { title: 'Load Base', desc: 'Pour the chickpea sev, roasted peanuts, fried lentils, and cashews into your mixing pan.' },
      { title: 'Seasoning Dust', desc: 'Sprinkle red chili, turmeric, salt, and tangy chaat masala evenly over the dry base ingredients.' },
      { title: 'Toss & Combine', desc: 'Toss the ingredients repeatedly to distribute the fine spices and nuts evenly through the strands.' },
      { title: 'Warm Roasting', desc: 'Dry roast the mix in a pan or oven at 160°C (320°F) for 5 minutes until crispy and fragrant.' }
    ],
    nutrition: {
      calories: '210',
      fat: '12g',
      carbs: '18g',
      protein: '6g'
    }
  },
  'garlic-almonds': {
    name: 'Rosemary Garlic Almonds',
    category: 'nibbles',
    prepTime: '15 mins',
    difficulty: 'Quick Roast',
    servings: 'Yields: 6 Servings',
    desc: 'Gourmet almonds slow-roasted with virgin olive oil, crushed fresh rosemary, sea salt crystals, and caramelized garlic cloves.',
    ingredients: [
      '2.5 cups Raw organic almonds',
      '8 Whole garlic cloves (peeled)',
      '3 sprigs Fresh rosemary (needles stripped)',
      '1.5 tbsp Extra virgin olive oil',
      '1.5 tsp Coarse sea salt crystals',
      '1/2 tsp Freshly cracked black pepper'
    ],
    steps: [
      { title: 'Tray Base', desc: 'Lay raw almonds, whole garlic cloves, and fresh rosemary needles flat on a lined baking tray.' },
      { title: 'Oil & Herb Seasoning', desc: 'Drizzle with extra virgin olive oil and sprinkle sea salt and black pepper.' },
      { title: 'Toss & Coat', desc: 'Thoroughly mix the ingredients so the almonds and garlic are evenly coated with oil and herbs.' },
      { title: 'Slow Oven Roast', desc: 'Roast at 180°C (350°F) for 12-15 minutes, stirring occasionally, until garlic is soft and almonds crackle.' }
    ],
    nutrition: {
      calories: '170',
      fat: '15g',
      carbs: '6g',
      protein: '6g'
    }
  },
  'potato-crisps': {
    name: 'Sea Salt Potato Crisps',
    category: 'salty',
    prepTime: '25 mins',
    difficulty: 'Crispy Fry',
    servings: 'Yields: 3 Servings',
    desc: 'Paper-thin, golden potato slices fried to crunchy perfection, sprinkled with crushed Himalayan sea salt and rosemary herbs.',
    ingredients: [
      '3 Large Russet potatoes',
      '3 cups High-heat vegetable oil (for frying)',
      '2 tsp Fine Himalayan sea salt',
      '1/2 tsp Rosemary powder (optional)'
    ],
    steps: [
      { title: 'Slices Base', desc: 'Slice potatoes paper-thin, rinse in cold water, dry completely, and stack them.' },
      { title: 'Salt & Herb Season', desc: 'Dust the potato slices with fine Himalayan sea salt and dried rosemary powder.' },
      { title: 'Tumble Layering', desc: 'Toss the slices gently to ensure salt grains cling to both sides of each slice.' },
      { title: 'Golden Frying', desc: 'Fry in hot oil at 175°C (350°F) in small batches until curled and golden brown, then drain on racks.' }
    ],
    nutrition: {
      calories: '150',
      fat: '9g',
      carbs: '16g',
      protein: '2g'
    }
  },
  'salty-popcorn': {
    name: 'Salted Butter Popcorn',
    category: 'salty',
    prepTime: '8 mins',
    difficulty: 'Fun Pop',
    servings: 'Yields: 5 Bowls',
    desc: 'Light and fluffy gourmet popcorn kernels popped and coated in rich, melted clarified butter and fine popcorn salt crystals.',
    ingredients: [
      '1/2 cup Organic yellow popcorn kernels',
      '3 tbsp Clarified butter (melted ghee)',
      '1 tbsp Coconut oil (for cooking)',
      '1.5 tsp Extra-fine popcorn salt'
    ],
    steps: [
      { title: 'Pot Base', desc: 'Add coconut oil and unpopped popcorn kernels to a deep, heavy-bottomed pot.' },
      { title: 'Butter & Salt Coat', desc: 'Pour in half of the melted clarified butter and sprinkle fine popcorn salt.' },
      { title: 'Stir to Mix', desc: 'Shake the pot gently to coat every kernel with oil, butter, and salt before heating.' },
      { title: 'Heat & Pop', desc: 'Cover, place on medium heat, and shake pot occasionally. Heat until popping slows down to 2 seconds apart.' }
    ],
    nutrition: {
      calories: '120',
      fat: '7g',
      carbs: '13g',
      protein: '3g'
    }
  }
};

// 2. Main DOM Element References
const categoryButtons = document.querySelectorAll('.filter-btn');
const snackCards = document.querySelectorAll('.snack-card');
const snacksGrid = document.getElementById('snacks-grid');
const themeToggleBtn = document.getElementById('theme-toggle');

// 3D Prep Panel Elements
const canvasSnackTitle = document.getElementById('canvas-snack-title');
const stepBaseBtn = document.getElementById('btn-step-base');
const stepSeasonBtn = document.getElementById('btn-step-season');
const stepMixBtn = document.getElementById('btn-step-mix');
const stepHeatBtn = document.getElementById('btn-step-heat');
const cameraResetBtn = document.getElementById('camera-reset');

// Recipe Info Panel Elements
const recipeName = document.getElementById('recipe-name');
const recipePrepTime = document.getElementById('recipe-prep-time');
const recipeDifficulty = document.getElementById('recipe-difficulty');
const recipeServings = document.getElementById('recipe-servings');
const recipeDesc = document.getElementById('recipe-desc');
const ingredientsList = document.getElementById('ingredients-list');
const prepInstructions = document.getElementById('prep-instructions');

// Nutrition Info Elements
const nutrCal = document.getElementById('nutr-cal');
const nutrFat = document.getElementById('nutr-fat');
const nutrCarb = document.getElementById('nutr-carb');
const nutrProtein = document.getElementById('nutr-protein');

// Floating Cook Assistant Elements
const assistantToggle = document.getElementById('assistant-toggle');
const assistantMenu = document.getElementById('assistant-menu');
const btnReadSteps = document.getElementById('btn-read-steps');
const btnTimerStart = document.getElementById('btn-timer-start');
const btnTips = document.getElementById('btn-tips');

// Currently selected recipe key
let activeSnackId = 'bombay-mix';

// ----------------------------------------------------
// 3. APPLICATION LOGIC & STATE HANDLING
// ----------------------------------------------------

// Select snack and load it into both the recipe panel and 3D Prep Lab
function selectSnackById(snackId) {
  if (!recipes[snackId]) return;
  activeSnackId = snackId;
  const snack = recipes[snackId];

  // Update UI texts
  recipeName.textContent = snack.name;
  recipeDesc.textContent = snack.desc;
  recipePrepTime.innerHTML = `<i class="fa-regular fa-clock"></i> Prep: ${snack.prepTime}`;
  recipeDifficulty.innerHTML = `<i class="fa-solid fa-bolt"></i> ${snack.difficulty}`;
  recipeServings.innerHTML = `<i class="fa-solid fa-users"></i> ${snack.servings}`;

  // Update canvas title
  canvasSnackTitle.innerHTML = `<i class="fa-solid fa-kitchen-set"></i> ${snack.name}`;

  // Update Nutrition
  nutrCal.textContent = snack.nutrition.calories;
  nutrFat.textContent = snack.nutrition.fat;
  nutrCarb.textContent = snack.nutrition.carbs;
  nutrProtein.textContent = snack.nutrition.protein;

  // Build ingredients list (with checkbox interactive element)
  ingredientsList.innerHTML = '';
  snack.ingredients.forEach((ing, index) => {
    const li = document.createElement('li');
    li.className = 'ingredient-item';
    li.innerHTML = `
      <input type="checkbox" id="ing-${index}">
      <span>${ing}</span>
    `;
    // Toggle strike-through on check
    li.addEventListener('click', (e) => {
      if (e.target.tagName !== 'INPUT') {
        const checkbox = li.querySelector('input');
        checkbox.checked = !checkbox.checked;
      }
    });
    ingredientsList.appendChild(li);
  });

  // Build recipe steps instructions (linking states to 3D prep actions)
  prepInstructions.innerHTML = '';
  snack.steps.forEach((step, idx) => {
    const div = document.createElement('div');
    div.className = `prep-step-item ${idx === 0 ? 'active-step' : ''}`;
    div.id = `instruction-step-${idx}`;
    div.innerHTML = `
      <h5>${step.title}</h5>
      <p>${step.desc}</p>
    `;
    prepInstructions.appendChild(div);
  });

  // Reset 3D Prep Lab control button state states
  resetPrepButtons();

  // Load snack base in Three.js
  if (typeof loadSnack3DBase === 'function') {
    loadSnack3DBase(snackId);
  }
}

// Reset prep step buttons to only step 1 enabled
function resetPrepButtons() {
  stepBaseBtn.className = 'step-control-btn active';
  stepSeasonBtn.className = 'step-control-btn';
  stepMixBtn.className = 'step-control-btn';
  stepHeatBtn.className = 'step-control-btn';

  stepBaseBtn.disabled = false;
  stepSeasonBtn.disabled = true;
  stepMixBtn.disabled = true;
  stepHeatBtn.disabled = true;
}

// Highlight instruction step based on current index
function highlightStep(stepIndex) {
  const steps = document.querySelectorAll('.prep-step-item');
  steps.forEach((step, idx) => {
    if (idx === stepIndex) {
      step.classList.add('active-step');
    } else {
      step.classList.remove('active-step');
    }
  });
}

// ----------------------------------------------------
// 4. BUTTON LISTENERS & EVENTS
// ----------------------------------------------------

// Categories Filter buttons
categoryButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    categoryButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const cat = btn.getAttribute('data-category');
    
    // Filter Snack Cards
    snackCards.forEach(card => {
      const cardCat = card.getAttribute('data-category');
      if (cat === 'all' || cardCat === cat) {
        card.style.display = 'block';
      } else {
        card.style.display = 'none';
      }
    });
  });
});

// Card Clicks (triggers portal detail selection)
snackCards.forEach(card => {
  card.addEventListener('click', () => {
    const snackId = card.getAttribute('data-snack-id');
    selectSnackById(snackId);
    
    // Smooth scroll down to Prep Lab Section
    document.getElementById('prep-lab').scrollIntoView({ behavior: 'smooth' });
  });

  // 3D Card tilt mouse hover dynamics (adds modern premium depth)
  card.addEventListener('mousemove', (e) => {
    const cardInner = card.querySelector('.snack-card-inner');
    const rect = card.getBoundingClientRect();
    
    // Calculate relative mouse position inside the card
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Translate coordinate to rotation values (-10 to 10 deg)
    const rotateY = ((x / rect.width) - 0.5) * 20;
    const rotateX = -(((y / rect.height) - 0.5) * 20);
    
    cardInner.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
  });

  card.addEventListener('mouseleave', () => {
    const cardInner = card.querySelector('.snack-card-inner');
    cardInner.style.transform = 'rotateX(0) rotateY(0) translateY(0)';
  });
});

// 3D Prep step control clicks
stepBaseBtn.addEventListener('click', () => {
  highlightStep(0);
  if (typeof loadSnack3DBase === 'function') {
    loadSnack3DBase(activeSnackId);
  }
  stepBaseBtn.classList.add('active');
  stepSeasonBtn.classList.remove('active');
  stepMixBtn.classList.remove('active');
  stepHeatBtn.classList.remove('active');
});

stepSeasonBtn.addEventListener('click', () => {
  highlightStep(1);
  if (typeof trigger3DSeason === 'function') {
    trigger3DSeason();
  }
  stepBaseBtn.classList.remove('active');
  stepSeasonBtn.classList.add('active');
  stepMixBtn.classList.remove('active');
  stepHeatBtn.classList.remove('active');
});

stepMixBtn.addEventListener('click', () => {
  highlightStep(2);
  if (typeof trigger3DMix === 'function') {
    trigger3DMix();
  }
  stepBaseBtn.classList.remove('active');
  stepSeasonBtn.classList.remove('active');
  stepMixBtn.classList.add('active');
  stepHeatBtn.classList.remove('active');
});

stepHeatBtn.addEventListener('click', () => {
  highlightStep(3);
  if (typeof trigger3DHeat === 'function') {
    trigger3DHeat();
  }
  stepBaseBtn.classList.remove('active');
  stepSeasonBtn.classList.remove('active');
  stepMixBtn.classList.remove('active');
  stepHeatBtn.classList.add('active');
});

// Reset Camera
cameraResetBtn.addEventListener('click', () => {
  if (prepCamera && prepControls) {
    prepCamera.position.set(0, 8, 12);
    prepControls.target.set(0, 0, 0);
    prepControls.update();
  }
});

// ----------------------------------------------------
// 5. COOK ASSISTANT FLOATING WIDGET
// ----------------------------------------------------
assistantToggle.addEventListener('click', () => {
  assistantMenu.classList.toggle('open');
});

// Close assistant if click is outside
document.addEventListener('click', (e) => {
  if (!assistantToggle.contains(e.target) && !assistantMenu.contains(e.target)) {
    assistantMenu.classList.remove('open');
  }
});

// Text-to-Speech: Read steps out loud
btnReadSteps.addEventListener('click', () => {
  const snack = recipes[activeSnackId];
  if (!snack) return;

  // Combine title, description and steps into readable speech text
  let speechText = `Preparing ${snack.name}. ${snack.desc}. Here are the instructions. `;
  snack.steps.forEach((step, idx) => {
    speechText += `Step ${idx + 1}: ${step.title}. ${step.desc}. `;
  });

  // Check speech synthesis support
  if ('speechSynthesis' in window) {
    // Cancel ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.pitch = 1.0;
    utterance.rate = 1.0;
    utterance.volume = 1.0;
    
    // Visual feedback indicator
    btnReadSteps.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Reading Out Loud...`;
    
    utterance.onend = () => {
      btnReadSteps.innerHTML = `<i class="fa-solid fa-volume-high"></i> Read Instructions Out Loud`;
    };
    
    window.speechSynthesis.speak(utterance);
  } else {
    alert("Speech Synthesis is not supported in this browser.");
  }
});

// Timer utility
let activeTimer = null;
btnTimerStart.addEventListener('click', () => {
  if (activeTimer) {
    clearInterval(activeTimer);
    activeTimer = null;
    btnTimerStart.innerHTML = `<i class="fa-solid fa-stopwatch"></i> Start 5-Minute Roast Timer`;
    return;
  }

  let duration = 5 * 60; // 5 minutes in seconds
  btnTimerStart.innerHTML = `<i class="fa-solid fa-stopwatch"></i> 05:00 Remaining`;

  activeTimer = setInterval(() => {
    duration--;
    if (duration <= 0) {
      clearInterval(activeTimer);
      activeTimer = null;
      btnTimerStart.innerHTML = `<i class="fa-solid fa-stopwatch"></i> Roast Complete!`;
      // Play a notification sound
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        osc.connect(audioCtx.destination);
        osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
      } catch (err) {
        console.log("Audio notify support failed: ", err);
      }
    } else {
      const minutes = Math.floor(duration / 60);
      const seconds = duration % 60;
      const displaySec = seconds < 10 ? '0' + seconds : seconds;
      const displayMin = minutes < 10 ? '0' + minutes : minutes;
      btnTimerStart.innerHTML = `<i class="fa-solid fa-stopwatch"></i> ${displayMin}:${displaySec} Remaining`;
    }
  }, 1000);
});

// Show Crunchy Tips
btnTips.addEventListener('click', () => {
  const tips = [
    "To make roasted snacks crispier, coat them lightly with olive oil before baking.",
    "Store savory mixes in airtight glass containers to maintain crispness for up to 3 weeks.",
    "If spices fall to the bottom of the jar, add 1/2 teaspoon of oil and toss again to stick.",
    "For the ultimate popcorn popping yield, keep pot lids slightly cracked to let moisture steam escape."
  ];

  const randomTip = tips[Math.floor(Math.random() * tips.length)];
  alert(`💡 Crunchy Tip:\n\n${randomTip}`);
});

// Load first default snack
selectSnackById('bombay-mix');

// Theme Toggle Event Listener and State Persistence
if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    const isLight = document.body.classList.toggle('light-theme');
    
    // Update theme toggle button icon
    const icon = themeToggleBtn.querySelector('i');
    if (isLight) {
      icon.className = 'fa-solid fa-sun';
      localStorage.setItem('theme', 'light');
    } else {
      icon.className = 'fa-solid fa-moon';
      localStorage.setItem('theme', 'dark');
    }
    
    // Notify WebGL scene
    if (typeof update3DTheme === 'function') {
      update3DTheme(isLight);
    }
  });

  // Initial Theme Check from Local Storage or System Prefer
  const savedTheme = localStorage.getItem('theme');
  const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;

  if (savedTheme === 'light' || (!savedTheme && prefersLight)) {
    document.body.classList.add('light-theme');
    const icon = themeToggleBtn.querySelector('i');
    if (icon) icon.className = 'fa-solid fa-sun';
    
    // Wait for WebGL to load before triggering color update
    setTimeout(() => {
      if (typeof update3DTheme === 'function') {
        update3DTheme(true);
      }
    }, 500);
  }
}
