
        // Éléments DOM
        const tabs = document.querySelectorAll('.tab');
        const contents = {
            clock: document.getElementById('clock-content'),
            timer: document.getElementById('timer-content'),
            stopwatch: document.getElementById('stopwatch-content')
        };
        
        const clockTime = document.getElementById('clock-time');
        const timerDisplay = document.getElementById('timer-display');
        const stopwatchTime = document.getElementById('stopwatch-time');
        const lapsContainer = document.getElementById('laps-container');
        const notification = document.getElementById('notification');
        
        // Inputs du minuteur
        const hoursInput = document.getElementById('hours');
        const minutesInput = document.getElementById('minutes');
        const secondsInput = document.getElementById('seconds');
        
        // Boutons
        const timerStartBtn = document.getElementById('timer-start');
        const timerPauseBtn = document.getElementById('timer-pause');
        const timerResetBtn = document.getElementById('timer-reset');
        const stopwatchStartBtn = document.getElementById('stopwatch-start');
        const stopwatchPauseBtn = document.getElementById('stopwatch-pause');
        const stopwatchResetBtn = document.getElementById('stopwatch-reset');
        const stopwatchLapBtn = document.getElementById('stopwatch-lap');
        
        // États
        let timerInterval = null;
        let stopwatchInterval = null;
        let stopwatchRunning = false;
        let timerRunning = false;
        let lapCount = 0;
        let startTime = 0;
        let elapsedTime = 0;
        let timerHours = 0;
        let timerMinutes = 0;
        let timerSeconds = 0;
        let timerTotalSeconds = 0;
        
        // Fonction pour formater le temps (HH:MM:SS)
        function formatTime(hours, minutes, seconds) {
            return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
        
        // Fonction pour formater le chronomètre (HH:MM:SS:ms)
        function formatStopwatchTime(totalMs) {
            const totalSeconds = Math.floor(totalMs / 1000);
            const hours = Math.floor(totalSeconds / 3600);
            const minutes = Math.floor((totalSeconds % 3600) / 60);
            const seconds = totalSeconds % 60;
            const milliseconds = Math.floor((totalMs % 1000) / 10);
            
            return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}:${milliseconds.toString().padStart(2, '0')}`;
        }
        
        // Horloge
        function updateClock() {
            const now = new Date();
            const hours = now.getHours();
            const minutes = now.getMinutes();
            const seconds = now.getSeconds();
            
            clockTime.textContent = formatTime(hours, minutes, seconds);
        }
        
        // Minuteur
        function startTimer() {
            if (timerRunning) return;
            
            // Récupérer les valeurs des inputs
            timerHours = parseInt(hoursInput.value) || 0;
            timerMinutes = parseInt(minutesInput.value) || 0;
            timerSeconds = parseInt(secondsInput.value) || 0;
            
            // Calculer le temps total en secondes
            timerTotalSeconds = timerHours * 3600 + timerMinutes * 60 + timerSeconds;
            
            if (timerTotalSeconds <= 0) {
                alert("Veuillez définir un temps valide !");
                return;
            }
            
            timerRunning = true;
            timerInterval = setInterval(updateTimer, 1000);
            updateTimer();
        }
        
        function updateTimer() {
            if (timerTotalSeconds <= 0) {
                clearInterval(timerInterval);
                timerRunning = false;
                showNotification();
                timerDisplay.textContent = "00:00:00";
                return;
            }
            
            timerTotalSeconds--;
            const hours = Math.floor(timerTotalSeconds / 3600);
            const minutes = Math.floor((timerTotalSeconds % 3600) / 60);
            const seconds = timerTotalSeconds % 60;
            
            timerDisplay.textContent = formatTime(hours, minutes, seconds);
        }
        
        function pauseTimer() {
            clearInterval(timerInterval);
            timerRunning = false;
        }
        
        function resetTimer() {
            clearInterval(timerInterval);
            timerRunning = false;
            timerDisplay.textContent = "00:00:00";
            hoursInput.value = 0;
            minutesInput.value = 0;
            secondsInput.value = 0;
        }
        
        // Chronomètre
        function startStopwatch() {
            if (stopwatchRunning) return;
            
            stopwatchRunning = true;
            startTime = Date.now() - elapsedTime;
            
            stopwatchInterval = setInterval(() => {
                elapsedTime = Date.now() - startTime;
                stopwatchTime.textContent = formatStopwatchTime(elapsedTime);
            }, 10);
        }
        
        function pauseStopwatch() {
            clearInterval(stopwatchInterval);
            stopwatchRunning = false;
        }
        
        function resetStopwatch() {
            clearInterval(stopwatchInterval);
            stopwatchRunning = false;
            elapsedTime = 0;
            stopwatchTime.textContent = "00:00:00:00";
            lapsContainer.innerHTML = "";
            lapCount = 0;
        }
        
        function recordLap() {
            if (!stopwatchRunning) return;
            
            lapCount++;
            const lapTime = formatStopwatchTime(elapsedTime);
            
            const lapElement = document.createElement('div');
            lapElement.className = 'lap';
            lapElement.innerHTML = `
                <span class="lap-number">Tour ${lapCount}</span>
                <span class="lap-time">${lapTime}</span>
            `;
            
            lapsContainer.prepend(lapElement);
        }
        
        // Notification
        function showNotification() {
            notification.classList.add('show');
            setTimeout(() => {
                notification.classList.remove('show');
            }, 3000);
            
            // Son de notification (simulé)
            try {
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.frequency.value = 800;
                oscillator.type = 'sine';
                
                gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);
                
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 1);
            } catch (e) {
                console.log("Audio not supported in this environment");
            }
        }
        
        // Gestion des onglets
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                // Retirer la classe active de tous les onglets
                tabs.forEach(t => t.classList.remove('active'));
                // Masquer tous les contenus
                Object.values(contents).forEach(content => content.classList.add('hidden'));
                
                // Ajouter la classe active à l'onglet cliqué
                tab.classList.add('active');
                // Afficher le contenu correspondant
                const tabName = tab.getAttribute('data-tab');
                contents[tabName].classList.remove('hidden');
            });
        });
        
        // Événements des boutons
        timerStartBtn.addEventListener('click', startTimer);
        timerPauseBtn.addEventListener('click', pauseTimer);
        timerResetBtn.addEventListener('click', resetTimer);
        
        stopwatchStartBtn.addEventListener('click', startStopwatch);
        stopwatchPauseBtn.addEventListener('click', pauseStopwatch);
        stopwatchResetBtn.addEventListener('click', resetStopwatch);
        stopwatchLapBtn.addEventListener('click', recordLap);
        
        // Initialisation
        updateClock();
        setInterval(updateClock, 1000);
        
        // Validation des inputs du minuteur
        [hoursInput, minutesInput, secondsInput].forEach(input => {
            input.addEventListener('input', function() {
                let value = parseInt(this.value) || 0;
                if (value < 0) value = 0;
                if (this === hoursInput && value > 99) value = 99;
                if ((this === minutesInput || this === secondsInput) && value > 59) value = 59;
                this.value = value;
            });
        });
    
