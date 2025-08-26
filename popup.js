document.addEventListener('DOMContentLoaded', function() {
  const minutesInput = document.getElementById('minutes-input');
  const startBtn = document.getElementById('start-btn');
  const stopBtn = document.getElementById('stop-btn');
  const resetBtn = document.getElementById('reset-btn');
  const countdownDisplay = document.getElementById('countdown-display');
  const inputSection = document.getElementById('input-section');
  const timerSection = document.getElementById('timer-section');
  const status = document.getElementById('status');
  
  let updateInterval = null;
  
  // Initialize popup
  updateUI();
  
  // Start update interval to refresh display
  updateInterval = setInterval(updateUI, 1000);
  
  // Event listeners
  startBtn.addEventListener('click', startTimer);
  stopBtn.addEventListener('click', stopTimer);
  resetBtn.addEventListener('click', resetTimer);
  
  minutesInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      startTimer();
    }
  });
  
  function startTimer() {
    const minutes = parseInt(minutesInput.value);
    if (!minutes || minutes < 1) {
      showStatus('Please enter a valid number of minutes', 'error');
      return;
    }
    
    chrome.runtime.sendMessage({
      action: 'startTimer',
      minutes: minutes
    }, function(response) {
      if (response.success) {
        showStatus(`Timer started for ${minutes} minute${minutes !== 1 ? 's' : ''}`, 'success');
        updateUI();
      } else {
        showStatus('Failed to start timer', 'error');
      }
    });
  }
  
  function stopTimer() {
    chrome.runtime.sendMessage({
      action: 'stopTimer'
    }, function(response) {
      if (response.success) {
        showStatus('Timer stopped', 'info');
        updateUI();
      }
    });
  }
  
  function resetTimer() {
    stopTimer();
  }
  
  function updateUI() {
    chrome.runtime.sendMessage({
      action: 'getTimerState'
    }, function(timerState) {
      if (timerState.isRunning) {
        showTimerRunning(timerState.remainingSeconds);
      } else {
        showTimerStopped();
      }
    });
  }
  
  function showTimerRunning(remainingSeconds) {
    inputSection.style.display = 'none';
    timerSection.style.display = 'block';
    
    const timeString = formatTime(remainingSeconds);
    countdownDisplay.textContent = timeString;
    
    // Update color based on time remaining
    updateDisplayColor(remainingSeconds);
  }
  
  function showTimerStopped() {
    inputSection.style.display = 'block';
    timerSection.style.display = 'none';
    minutesInput.value = '';
    minutesInput.focus();
  }
  
  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  
  function updateDisplayColor(seconds) {
    if (seconds <= 60) { // 1 minute or less - RED
      countdownDisplay.style.color = '#ff4444';
    } else if (seconds <= 300) { // 5 minutes or less - ORANGE
      countdownDisplay.style.color = '#ff8800';
    } else if (seconds <= 600) { // 10 minutes or less - YELLOW
      countdownDisplay.style.color = '#ffdd44';
    } else { // More than 10 minutes - WHITE
      countdownDisplay.style.color = '#ffffff';
    }
  }
  
  function showStatus(message, type) {
    status.textContent = message;
    status.className = `status ${type}`;
    
    // Clear status after 3 seconds
    setTimeout(() => {
      status.textContent = '';
      status.className = 'status';
    }, 3000);
  }
  
  // Clean up interval when popup closes
  window.addEventListener('beforeunload', function() {
    if (updateInterval) {
      clearInterval(updateInterval);
    }
  });
});