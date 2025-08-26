(function() {
  if (window.countdownOverlayLoaded) return;
  window.countdownOverlayLoaded = true;

  let countdownInterval = null;
  let isDragging = false;
  let dragOffset = { x: 0, y: 0 };
  let overlay = null;

  function createOverlay() {
    if (overlay) return;
    
    overlay = document.createElement('div');
    overlay.id = 'countdown-overlay';
    overlay.style.display = 'none'; // Hidden by default
    overlay.innerHTML = `
      <div class="countdown-content">
        <div class="countdown-input-section">
          <input type="number" id="countdown-minutes" placeholder="Minutes" min="1" max="999">
          <button id="countdown-start">Start</button>
          <button id="countdown-stop" style="display: none;">Stop</button>
          <button id="countdown-close">×</button>
        </div>
        <div class="countdown-display" id="countdown-display">00:00</div>
      </div>
    `;

    document.body.appendChild(overlay);
    setupEventListeners();
  }

  function setupEventListeners() {

    const minutesInput = document.getElementById('countdown-minutes');
    const startButton = document.getElementById('countdown-start');
    const stopButton = document.getElementById('countdown-stop');
    const closeButton = document.getElementById('countdown-close');
    const display = document.getElementById('countdown-display');

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  function updateDisplayColor(seconds) {
    const display = document.getElementById('countdown-display');
    if (!display) return;
    
    if (seconds <= 60) { // 1 minute or less - RED
      display.style.color = '#ff4444';
    } else if (seconds <= 300) { // 5 minutes or less - ORANGE
      display.style.color = '#ff8800';
    } else if (seconds <= 600) { // 10 minutes or less - YELLOW
      display.style.color = '#ffdd44';
    } else { // More than 10 minutes - WHITE
      display.style.color = '#ffffff';
    }
  }

  function startCountdown() {
    const minutes = parseInt(minutesInput.value);
    if (!minutes || minutes <= 0) {
      alert('Please enter a valid number of minutes');
      return;
    }

    let totalSeconds = minutes * 60;
    display.textContent = formatTime(totalSeconds);
    updateDisplayColor(totalSeconds); // Set initial color
    
    startButton.style.display = 'none';
    stopButton.style.display = 'inline-block';
    minutesInput.disabled = true;

    countdownInterval = setInterval(() => {
      totalSeconds--;
      display.textContent = formatTime(totalSeconds);
      
      // Update color based on time remaining
      updateDisplayColor(totalSeconds);
      
      if (totalSeconds <= 0) {
        clearInterval(countdownInterval);
        display.textContent = 'TIME UP!';
        display.style.color = '#ff4444';
        resetCountdown();
      }
    }, 1000);
  }

  function stopCountdown() {
    if (countdownInterval) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
    resetCountdown();
  }

  function resetCountdown() {
    startButton.style.display = 'inline-block';
    stopButton.style.display = 'none';
    minutesInput.disabled = false;
    display.style.color = '#ffffff';
    display.textContent = '00:00';
  }

    startButton.addEventListener('click', startCountdown);
    stopButton.addEventListener('click', stopCountdown);
    closeButton.addEventListener('click', hideOverlay);

    minutesInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        startCountdown();
      }
    });

    // Prevent dragging when interacting with input or buttons
    overlay.addEventListener('mousedown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'BUTTON') {
        return; // Don't start dragging on input/button clicks
      }
      
      isDragging = true;
      const rect = overlay.getBoundingClientRect();
      dragOffset.x = e.clientX - rect.left;
      dragOffset.y = e.clientY - rect.top;
      overlay.style.cursor = 'grabbing';
      e.preventDefault();
    });
  }

  document.addEventListener('mousemove', (e) => {
    if (isDragging) {
      const x = e.clientX - dragOffset.x;
      const y = e.clientY - dragOffset.y;
      
      const maxX = window.innerWidth - overlay.offsetWidth;
      const maxY = window.innerHeight - overlay.offsetHeight;
      
      overlay.style.left = Math.max(0, Math.min(x, maxX)) + 'px';
      overlay.style.top = Math.max(0, Math.min(y, maxY)) + 'px';
      overlay.style.right = 'auto';
    }
  });

  document.addEventListener('mouseup', () => {
    if (isDragging) {
      isDragging = false;
      if (overlay) {
        overlay.style.cursor = 'grab';
      }
    }
  });

  function showOverlay() {
    if (!overlay) {
      createOverlay();
    }
    overlay.style.display = 'block';
    // Focus the input field when overlay is shown
    setTimeout(() => {
      const input = document.getElementById('countdown-minutes');
      if (input) {
        input.focus();
      }
    }, 100);
  }

  function hideOverlay() {
    if (overlay) {
      overlay.style.display = 'none';
      // Stop any running countdown
      if (countdownInterval) {
        clearInterval(countdownInterval);
        countdownInterval = null;
      }
      resetCountdown();
    }
  }

  // Keyboard shortcut: Ctrl+Shift+T to toggle overlay
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey && e.key === 'T') {
      e.preventDefault();
      if (overlay && overlay.style.display !== 'none') {
        hideOverlay();
      } else {
        showOverlay();
      }
    }
  });

})();