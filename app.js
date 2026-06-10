// Global state variables
let targetScrollY = 0;
let currentScrollY = 0;
const lerpFactor = 0.08; // Smooth momentum factor

let maxScroll = 0;
let scrollPercent = 0;
let lastScrollY = 0;
let scrollVelocity = 0;

// Orbit angle for skills section
let orbitBaseAngle = 0;

// Project-specific animation flags
let cgpaAnimated = false;
let guardianAlertTriggered = false;

// Cursor and mouse tracking state
let mouseX = 0;
let mouseY = 0;
let cursorRingX = 0;
let cursorRingY = 0;
let cursorVisible = false;

// DOM Elements
const scrollProgress = document.getElementById('scroll-progress-bar');
const navLinks = document.querySelectorAll('#section-nav a');
const scenes = document.querySelectorAll('.scene');
const sections = document.querySelectorAll('.overlay-section');
const orbitContainer = document.getElementById('orbit-container');
const orbitNodes = document.querySelectorAll('.orbit-node');
const cgpaNumber = document.getElementById('cgpa-number');

// DOM references for terminal and custom cursor
let cyberCursor, cyberCursorDot, cyberCursorRing, cyberCursorCoords;
let btnOpenTerminal, btnCloseTerminal, heroContainer, heroTerminal, terminalTextInput, terminalOutputLog;

// Chat Ticker setup
const chatContainer = document.getElementById('chat-ticker-container');
const chatMsgs = [
  { sender: 'user', text: 'Having a bottleneck in Node API queries...' },
  { sender: 'agent', text: 'Analyzing database indexes now...' },
  { sender: 'agent', text: 'Created index on query predicate. Speed +85%.' },
  { sender: 'user', text: 'That resolved it! Average latency under 45ms.' },
  { sender: 'user', text: 'Need a Flutter chart widget update next.' },
  { sender: 'agent', text: 'Adding FlChart representation to dashboard...' },
];
let chatIdx = 0;

// Setup Event Listeners
window.addEventListener('load', init);
window.addEventListener('resize', handleResize);
window.addEventListener('scroll', () => {
  // Update target scroll position on scroll
  targetScrollY = window.scrollY;
});

// Mouse move tracking for 3D card tilt & custom cursor coordinates
document.addEventListener('mousemove', handleMouseMove);

function init() {
  handleResize();
  setupOrbitNodes();

  // Cache new elements for custom cursor and terminal
  cyberCursor = document.getElementById('cyber-cursor');
  cyberCursorDot = cyberCursor ? cyberCursor.querySelector('.cursor-dot') : null;
  cyberCursorRing = cyberCursor ? cyberCursor.querySelector('.cursor-ring') : null;
  cyberCursorCoords = document.getElementById('cursor-coords');
  
  btnOpenTerminal = document.getElementById('btn-open-terminal');
  btnCloseTerminal = document.getElementById('btn-close-terminal');
  heroContainer = document.querySelector('.hero-container');
  heroTerminal = document.getElementById('hero-terminal');
  terminalTextInput = document.getElementById('terminal-text-input');
  terminalOutputLog = document.getElementById('terminal-output-log');

  setupTerminal();
  setupCyberCursor();
  animate();
  
  // Set up periodic dashboard updates (Client Support Portal and Sensors)
  setInterval(updateChatTicker, 3000);
  setInterval(simulateSensorData, 2000);
}

function handleResize() {
  maxScroll = document.documentElement.scrollHeight - window.innerHeight;
}

// 3D positioning of the skills orbit nodes
function setupOrbitNodes() {
  const radiusX = 140; // horizontal radius
  const radiusY = 70;  // vertical tilt radius
  const count = orbitNodes.length;

  orbitNodes.forEach((node, index) => {
    // Distribute nodes evenly in circle
    const angle = (index / count) * Math.PI * 2;
    node.dataset.baseAngle = angle;
    
    // Position
    updateNodePosition(node, angle, radiusX, radiusY);
  });
}

function updateNodePosition(node, angle, rx, ry) {
  const x = Math.cos(angle) * rx;
  const y = Math.sin(angle) * ry;
  
  // Z-coordinate for 3D layering
  const z = Math.sin(angle) * 50; 
  
  // Rotate each node slightly to face front
  node.style.transform = `translate3d(${x}px, ${y}px, ${z}px) scale(${0.85 + (z + 50) / 400})`;
  node.style.zIndex = Math.round(z + 100);
  
  // Fade nodes in background slightly
  node.style.opacity = 0.5 + (z + 50) / 150;
}

// Lerp loop and Camera animation
function animate() {
  // Lerp equation for inertia
  const diff = targetScrollY - currentScrollY;
  currentScrollY += diff * lerpFactor;

  // Prevent tiny infinite calculations
  if (Math.abs(diff) < 0.05) {
    currentScrollY = targetScrollY;
  }

  // Calculate velocity
  scrollVelocity = Math.abs(currentScrollY - lastScrollY);
  lastScrollY = currentScrollY;

  // Scroll Percentage
  scrollPercent = maxScroll > 0 ? currentScrollY / maxScroll : 0;
  
  // Update progress bar
  if (scrollProgress) {
    scrollProgress.style.width = `${scrollPercent * 100}%`;
    scrollProgress.setAttribute('aria-valuenow', Math.round(scrollPercent * 100));
  }

  // Animate Background Camera Scenes & Overlays
  animateScenesAndSections();

  // Dynamic Skill Sphere Orbiting
  animateSkillsOrbit();

  // Trigger contextual project visual animations
  checkProjectTriggers();

  // Update Cyber Cursor positioning
  if (cyberCursor && cursorVisible) {
    // Smooth lerp for outer ring
    cursorRingX += (mouseX - cursorRingX) * 0.18;
    cursorRingY += (mouseY - cursorRingY) * 0.18;
    
    if (cyberCursorRing) {
      cyberCursorRing.style.transform = `translate3d(${cursorRingX}px, ${cursorRingY}px, 0)`;
    }
    if (cyberCursorDot) {
      cyberCursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
    }
    if (cyberCursorCoords) {
      cyberCursorCoords.style.transform = `translate3d(${mouseX + 16}px, ${mouseY + 8}px, 0)`;
      cyberCursorCoords.textContent = `x: ${Math.round(mouseX)}, y: ${Math.round(mouseY)}`;
    }
  }

  requestAnimationFrame(animate);
}

function animateScenesAndSections() {
  // Define active threshold indexes based on progress
  // 5 sections total: Hero (0), About (1), Skills (2), Projects (3), Contact (4)
  const count = 5;
  const activeIdx = Math.max(0, Math.min(Math.floor(scrollPercent * count), count - 1));

  // Active section toggles
  sections.forEach((sec, idx) => {
    if (idx === activeIdx) {
      if (!sec.classList.contains('active')) sec.classList.add('active');
    } else {
      if (sec.classList.contains('active')) sec.classList.remove('active');
    }
  });

  // Active scene toggles
  scenes.forEach((scene, idx) => {
    if (idx === activeIdx) {
      if (!scene.classList.contains('active')) scene.classList.add('active');
    } else {
      if (scene.classList.contains('active')) scene.classList.remove('active');
    }
  });

  // Update nav dots active state
  navLinks.forEach((link) => {
    const idx = parseInt(link.dataset.index, 10);
    if (idx === activeIdx) {
      if (!link.classList.contains('active')) link.classList.add('active');
    } else {
      if (link.classList.contains('active')) link.classList.remove('active');
    }
  });

  // Simulated 3D Camera flight translations based on scroll progress
  // Hero (Scroll 0 - 0.2)
  const heroScene = document.getElementById('scene-hero');
  if (heroScene && activeIdx === 0) {
    const scale = 1.0 + (scrollPercent * 5) * 0.1;
    const rotate = (scrollPercent * 5) * 4; // rotate 4 deg
    heroScene.style.transform = `translateZ(0) scale(${scale}) rotateY(${rotate}deg)`;
  }

  // About Camera Orbit (Scroll 0.2 - 0.4)
  const aboutScene = document.getElementById('scene-about');
  if (aboutScene && activeIdx === 1) {
    const progress = (scrollPercent - 0.2) * 5; // normalize to 0-1
    const rotate = 15 - (progress * 15); // orbit correction
    const zoom = 1.05 - (progress * 0.05);
    aboutScene.style.transform = `translateZ(0) rotateY(${rotate}deg) scale(${zoom})`;
  }

  // Skills Tilt (Scroll 0.4 - 0.6)
  const skillsScene = document.getElementById('scene-skills');
  if (skillsScene && activeIdx === 2) {
    const progress = (scrollPercent - 0.4) * 5;
    const rotateX = 10 * progress;
    skillsScene.style.transform = `translateZ(0) rotateX(${rotateX}deg) scale(1.02)`;
  }

  // Projects Lighting Cool Hue (Scroll 0.6 - 0.8)
  const projectsScene = document.getElementById('scene-projects');
  if (projectsScene && activeIdx === 3) {
    const progress = (scrollPercent - 0.6) * 5;
    const translateZ = -30 * (1 - progress);
    projectsScene.style.transform = `translate3d(0, 0, ${translateZ}px) scale(1)`;
  }

  // Contact Symmetrical Layout (Scroll 0.8 - 1.0)
  const contactScene = document.getElementById('scene-contact');
  if (contactScene && activeIdx === 4) {
    const progress = (scrollPercent - 0.8) * 5;
    const scale = 1.05 - (progress * 0.05);
    contactScene.style.transform = `translate3d(0, 0, 0) scale(${scale})`;
  }
}

function animateSkillsOrbit() {
  // Node movement speed increases with scroll velocity
  const speed = 0.008 + (scrollVelocity * 0.015);
  orbitBaseAngle += speed;

  const radiusX = 140;
  const radiusY = 70;

  orbitNodes.forEach((node) => {
    const baseAngle = parseFloat(node.dataset.baseAngle);
    const currentAngle = baseAngle + orbitBaseAngle;
    updateNodePosition(node, currentAngle, radiusX, radiusY);
  });
}

function checkProjectTriggers() {
  // Current active section
  const count = 5;
  const activeIdx = Math.max(0, Math.min(Math.floor(scrollPercent * count), count - 1));

  // Trigger CGPA Calculator animation when scrolling into projects
  if (activeIdx === 3 && !cgpaAnimated) {
    cgpaAnimated = true;
    animateCgpaCounter();
  }

  // Trigger Guardian Sense Alarm bell vibration briefly on entering projects section
  if (activeIdx === 3 && !guardianAlertTriggered) {
    guardianAlertTriggered = true;
    triggerGuardianAlarm();
  }
  
  // Reset animations when scrolled away so they re-trigger next time
  if (activeIdx !== 3) {
    cgpaAnimated = false;
    guardianAlertTriggered = false;
  }
}

// Smoothly rolls up the CGPA grades number
function animateCgpaCounter() {
  let currentVal = 0.00;
  const targetVal = 9.40;
  const duration = 2000; // ms
  const steps = 60;
  const stepTime = duration / steps;
  const increment = targetVal / steps;

  const interval = setInterval(() => {
    currentVal += increment;
    if (currentVal >= targetVal) {
      currentVal = targetVal;
      clearInterval(interval);
    }
    cgpaNumber.textContent = currentVal.toFixed(2);
  }, stepTime);
}

// Alarm ringing alerts simulation
function triggerGuardianAlarm() {
  const alarmBell = document.getElementById('alarm-bell');
  const motionCard = document.getElementById('motion-sensor-card');
  const motionStatus = document.getElementById('motion-status-txt');

  if (alarmBell && motionCard && motionStatus) {
    // Ring bell
    alarmBell.classList.add('ring');
    motionCard.style.borderColor = '#ff3333';
    motionStatus.textContent = 'ALERT: INTRUSION';
    motionStatus.classList.add('active-alert');

    // De-activate after 4 seconds
    setTimeout(() => {
      alarmBell.classList.remove('ring');
      motionCard.style.borderColor = 'rgba(57, 255, 20, 0.2)';
      motionStatus.textContent = 'SECURE';
      motionStatus.classList.remove('active-alert');
    }, 4000);
  }
}

// Simulated ticket updates on the portal mockup
function updateChatTicker() {
  if (!chatContainer) return;

  const currentMsg = chatMsgs[chatIdx];
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${currentMsg.sender}`;
  bubble.textContent = currentMsg.text;
  
  chatContainer.appendChild(bubble);

  // Scroll to bottom
  chatContainer.scrollTop = chatContainer.scrollHeight;

  // Cycle index
  chatIdx = (chatIdx + 1) % chatMsgs.length;

  // Limit elements inside container
  if (chatContainer.children.length > 4) {
    chatContainer.removeChild(chatContainer.firstChild);
  }
}

// Simulated real-time sensor streams
function simulateSensorData() {
  const valSound = document.getElementById('val-sound');
  const valTemp = document.getElementById('val-temp');

  if (valSound && valTemp) {
    // Random fluctuation around normal values
    const newSound = Math.round(20 + Math.random() * 15);
    const newTemp = Math.round(22 + Math.random() * 4);
    
    valSound.textContent = `${newSound} dB`;
    valTemp.textContent = `${newTemp}°C`;
  }
}

// Mouse Move Parallax: tilt cards in active section relative to mouse
function handleMouseMove(e) {
  mouseX = e.clientX;
  mouseY = e.clientY;
  
  if (!cursorVisible) {
    cursorVisible = true;
    if (cyberCursor) cyberCursor.classList.add('visible');
  }

  // Normalize cursor position from -1 to 1
  const x = (e.clientX / window.innerWidth) * 2 - 1;
  const y = (e.clientY / window.innerHeight) * 2 - 1;

  // Tilt background scene slightly
  const activeScene = document.querySelector('.scene.active');
  if (activeScene) {
    activeScene.style.transform = `${activeScene.style.transform.split('rotate')[0]} rotateY(${x * 2.5}deg) rotateX(${-y * 2}deg)`;
  }

  // Tilt glass cards inside active section
  const activeSection = document.querySelector('.overlay-section.active');
  if (activeSection) {
    const tiltCards = activeSection.querySelectorAll('.glass-card, .smartphone-mockup, .browser-mockup, .iot-dashboard, .hero-container, .terminal-container');
    tiltCards.forEach((card) => {
      // Small 3D tilt (skip actual 3D translate cursor elements)
      if (!card.id || card.id !== 'cyber-cursor') {
        card.style.transform = `${card.style.transform.split('rotate')[0]} rotateY(${x * 12}deg) rotateX(${-y * 10}deg)`;
      }
    });
  }
}

function setupCyberCursor() {
  if (!cyberCursor) return;

  document.addEventListener('mouseleave', () => {
    cursorVisible = false;
    if (cyberCursor) cyberCursor.classList.remove('visible');
  });

  // Track hover state for links, buttons, and custom chips
  const interactiveSelector = 'a, button, .orbit-node, .chip-btn, .deck-btn';
  
  document.addEventListener('mouseover', (e) => {
    const target = e.target.closest(interactiveSelector);
    if (target) {
      cyberCursor.classList.add('hovered');
      if (target.closest('.chip-btn, .deck-btn, button, .orbit-node')) {
        cyberCursor.classList.add('magnetic');
      }
    }
  });

  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(interactiveSelector)) {
      cyberCursor.classList.remove('hovered');
      cyberCursor.classList.remove('magnetic');
    }
  });
}

function setupTerminal() {
  if (!btnOpenTerminal || !btnCloseTerminal || !heroTerminal || !terminalTextInput) return;

  btnOpenTerminal.addEventListener('click', () => {
    if (heroContainer) {
      heroContainer.style.opacity = '0';
      setTimeout(() => {
        heroContainer.style.display = 'none';
        heroTerminal.style.display = 'flex';
        heroTerminal.style.opacity = '0';
        heroTerminal.offsetHeight; // force reflow
        heroTerminal.style.opacity = '1';
        terminalTextInput.focus();
      }, 300);
    }
  });

  btnCloseTerminal.addEventListener('click', () => {
    heroTerminal.style.opacity = '0';
    setTimeout(() => {
      heroTerminal.style.display = 'none';
      if (heroContainer) {
        heroContainer.style.display = 'flex';
        heroContainer.style.opacity = '0';
        heroContainer.offsetHeight; // force reflow
        heroContainer.style.opacity = '1';
      }
    }, 300);
  });

  terminalTextInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      const command = terminalTextInput.value.trim().toLowerCase();
      terminalTextInput.value = '';
      
      // Print command line
      writeTerminalLine(`<span class="prompt-symbol">&gt;</span> ${command}`, 'user-input');
      executeTerminalCommand(command);
    }
  });

  // Handle command chips
  const chips = heroTerminal.querySelectorAll('.chip-btn');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const cmd = chip.dataset.cmd;
      writeTerminalLine(`<span class="prompt-symbol">&gt;</span> ${cmd}`, 'user-input');
      executeTerminalCommand(cmd);
      terminalTextInput.focus();
    });
  });
}

function writeTerminalLine(text, type = 'normal') {
  if (!terminalOutputLog) return;
  
  const line = document.createElement('div');
  line.className = `terminal-line ${type}-line`;
  line.innerHTML = text;
  terminalOutputLog.appendChild(line);
  
  // Keep scrolling to the bottom
  terminalOutputLog.scrollTop = terminalOutputLog.scrollHeight;
}

function executeTerminalCommand(cmd) {
  switch (cmd) {
    case 'help':
      writeTerminalLine('Available neural commands:', 'system');
      writeTerminalLine('  <span class="cmd-highlight">about</span>    - Display profile overview', 'system');
      writeTerminalLine('  <span class="cmd-highlight">skills</span>   - List technical competencies', 'system');
      writeTerminalLine('  <span class="cmd-highlight">projects</span> - View featured application workspace', 'system');
      writeTerminalLine('  <span class="cmd-highlight">contact</span>  - Print communication connection endpoints', 'system');
      writeTerminalLine('  <span class="cmd-highlight">clear</span>    - Wipe the terminal display buffer', 'system');
      writeTerminalLine('  <span class="cmd-highlight">exit</span>     - Return to the graphical interface', 'system');
      break;
      
    case 'about':
      writeTerminalLine('// Profile Query Response:', 'system');
      writeTerminalLine('Mohammed Shejin K is a Full Stack Developer specializing in mobile application engineering (Flutter) and highly optimized server-side logic (Node.js). Equipped with analytical systems expertise to leverage telemetry data for predictive analytics.', 'response');
      break;
      
    case 'skills':
      writeTerminalLine('// Skillset Spectrum Map:', 'system');
      writeTerminalLine('<strong>Core Engineering:</strong> Flutter, Dart, Node.js, JavaScript, Express, REST APIs, GraphQL, Databases (SQL/NoSQL)', 'response');
      writeTerminalLine('<strong>Data & Insights:</strong> Python, Pandas, NumPy, Data Analytics, Visualizations', 'response');
      break;
      
    case 'projects':
      writeTerminalLine('// Active Workspaces Catalog:', 'system');
      writeTerminalLine('1. <strong>CGPA Calculator:</strong> Flutter-based academic utility tracking grades & trends. (Predictive GPA outcomes integration)', 'response');
      writeTerminalLine('2. <strong>Client Support Portal:</strong> Node.js & WebSockets real-time ticketing database dashboard.', 'response');
      writeTerminalLine('3. <strong>Guardian Sense:</strong> Multi-sensor security platform alerting environmental anomalies.', 'response');
      break;
      
    case 'contact':
      writeTerminalLine('// Secure Connection Endpoints:', 'system');
      writeTerminalLine('Email:    <a href="mailto:shejinkalady@gmail.com" class="terminal-link">shejinkalady@gmail.com</a>', 'response');
      writeTerminalLine('LinkedIn: <a href="https://linkedin.com/in/mohammed-shejin-k-694a57350" target="_blank" class="terminal-link">/in/mohammed-shejin-k</a>', 'response');
      writeTerminalLine('GitHub:   <a href="https://github.com/shejinkalady" target="_blank" class="terminal-link">/shejinkalady</a>', 'response');
      writeTerminalLine('WhatsApp: <a href="https://wa.me/918075774490" target="_blank" class="terminal-link">+91 8075774490</a>', 'response');
      break;
      
    case 'clear':
      if (terminalOutputLog) {
        terminalOutputLog.innerHTML = '<div class="system-line">// Terminal display buffer cleared.</div>';
      }
      break;
      
    case 'exit':
      writeTerminalLine('Closing neural connection...', 'system');
      setTimeout(() => {
        if (btnCloseTerminal) btnCloseTerminal.click();
      }, 500);
      break;
      
    case '':
      // Empty input - do nothing
      break;
      
    default:
      writeTerminalLine(`err: command not recognized: '${cmd}'. Type <span class="cmd-highlight">'help'</span> for list of endpoints.`, 'error');
  }
}
