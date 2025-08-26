let countdownInterval = null;
let timerState = {
  isRunning: false,
  remainingSeconds: 0,
  totalSeconds: 0,
  startTime: null
};

// Initialize extension
chrome.runtime.onInstalled.addListener(() => {
  console.log('Countdown Timer installed');
});

// Handle messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.action) {
    case 'getTimerState':
      sendResponse(timerState);
      break;
      
    case 'startTimer':
      startTimer(message.minutes);
      sendResponse({ success: true });
      break;
      
    case 'stopTimer':
      stopTimer();
      sendResponse({ success: true });
      break;
      
    default:
      sendResponse({ error: 'Unknown action' });
  }
});

function startTimer(minutes) {
  if (countdownInterval) {
    clearInterval(countdownInterval);
  }
  
  timerState.totalSeconds = minutes * 60;
  timerState.remainingSeconds = timerState.totalSeconds;
  timerState.isRunning = true;
  timerState.startTime = Date.now();
  
  // Save state to storage for persistence
  chrome.storage.local.set({ timerState });
  
  countdownInterval = setInterval(() => {
    timerState.remainingSeconds--;
    
    if (timerState.remainingSeconds <= 0) {
      // Timer finished
      clearInterval(countdownInterval);
      countdownInterval = null;
      timerState.isRunning = false;
      timerState.remainingSeconds = 0;
      
      // Show notification
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDgiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCA0OCA0OCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjQiIGN5PSIyNCIgcj0iMjIiIGZpbGw9IiNmZjQ0NDQiLz4KPHN2ZyB3aWR0aD0iNDgiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCA0OCA0OCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8dGV4dCB4PSIyNCIgeT0iMzAiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIyNCIgZmlsbD0id2hpdGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPiE8L3RleHQ+Cjwvc3ZnPgo=',
        title: 'Countdown Timer',
        message: 'Time\'s up!'
      });
      
      // Clear storage
      chrome.storage.local.remove('timerState');
    } else {
      // Update storage periodically (every 10 seconds to avoid too many writes)
      if (timerState.remainingSeconds % 10 === 0) {
        chrome.storage.local.set({ timerState });
      }
    }
  }, 1000);
}

function stopTimer() {
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }
  
  timerState.isRunning = false;
  timerState.remainingSeconds = 0;
  timerState.totalSeconds = 0;
  timerState.startTime = null;
  
  // Clear storage
  chrome.storage.local.remove('timerState');
}

// Restore timer state on extension startup (if browser was restarted)
chrome.storage.local.get('timerState', (result) => {
  if (result.timerState && result.timerState.isRunning) {
    const savedState = result.timerState;
    const elapsedTime = Math.floor((Date.now() - savedState.startTime) / 1000);
    const remainingTime = savedState.totalSeconds - elapsedTime;
    
    if (remainingTime > 0) {
      // Resume timer
      timerState = savedState;
      timerState.remainingSeconds = remainingTime;
      
      countdownInterval = setInterval(() => {
        timerState.remainingSeconds--;
        
        if (timerState.remainingSeconds <= 0) {
          clearInterval(countdownInterval);
          countdownInterval = null;
          timerState.isRunning = false;
          timerState.remainingSeconds = 0;
          
          chrome.notifications.create({
            type: 'basic',
            iconUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDgiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCA0OCA0OCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjQiIGN5PSIyNCIgcj0iMjIiIGZpbGw9IiNmZjQ0NDQiLz4KPHN2ZyB3aWR0aD0iNDgiIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgMCA0OCA0OCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KICA8dGV4dCB4PSIyNCIgeT0iMzAiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIyNCIgZmlsbD0id2hpdGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPiE8L3RleHQ+Cjwvc3ZnPgo=',
            title: 'Countdown Timer',
            message: 'Time\'s up!'
          });
          
          chrome.storage.local.remove('timerState');
        }
      }, 1000);
    } else {
      // Timer already expired
      stopTimer();
    }
  }
});