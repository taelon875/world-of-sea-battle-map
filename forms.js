// Form Handler for fort attack tracking
class FormHandler {
    constructor(dataManager, mapRenderer) {
        this.dataManager = dataManager;
        this.mapRenderer = mapRenderer;
        this.currentFort = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.attachListeners());
        } else {
            this.attachListeners();
        }
    }

    attachListeners() {
        // Fort attack form handler
        document.getElementById('fort-attack-form')?.addEventListener('submit', (e) => this.handleFortAttack(e));

        // Export button
        document.getElementById('export-csv-btn')?.addEventListener('click', () => this.exportCSV());
        
        // Attack history buttons
        document.getElementById('view-attacks-btn')?.addEventListener('click', () => this.showAttackHistory());
        document.getElementById('close-attack-history-btn')?.addEventListener('click', () => this.hideAttackHistory());
        
        // Setup fort click handlers
        this.setupFortClickHandlers();
    }
    
    setupFortClickHandlers() {
        // Handle clicks on existing forts in HTML
        $(document).on('click', '.fort', (e) => {
            e.stopPropagation();
            const fortElement = e.target;
            const rect = fortElement.getBoundingClientRect();
            const canvas = document.getElementById('canvas');
            const canvasRect = canvas.getBoundingClientRect();
            
            // Calculate fort position relative to canvas
            const x = Math.round(rect.left - canvasRect.left + rect.width / 2);
            const y = Math.round(rect.top - canvasRect.top + rect.height / 2);
            
            // Get or create fort reference
            const fort = this.dataManager.getFortByCoordinates(x, y);
            this.openFortAttackForm(fort);
        });
    }
    
    async openFortAttackForm(fort) {
        this.currentFort = fort;
        const panel = document.getElementById('fort-attack-panel');
        const form = document.getElementById('fort-attack-form');
        
        if (panel && form) {
            // Set current date/time as default
            const now = new Date();
            const nowStr = now.toISOString().slice(0, 16); // Format for datetime-local input
            
            const startInput = form.querySelector('input[name="start-time"]');
            const finishInput = form.querySelector('input[name="finish-time"]');
            const lootTextarea = form.querySelector('textarea[name="loot"]');
            const usernameInput = form.querySelector('input[name="username"]');
            
            if (startInput) startInput.value = nowStr;
            if (finishInput) finishInput.value = nowStr;
            if (lootTextarea) lootTextarea.value = '';
            // Keep username if already entered, otherwise leave empty
            if (usernameInput && !usernameInput.value) {
                // Try to get last used username from localStorage
                const lastUsername = localStorage.getItem('last-username');
                if (lastUsername) {
                    usernameInput.value = lastUsername;
                }
            }
            
            // Show form panel and form
            panel.style.display = 'block';
            form.style.display = 'block';
            
            // Show attack history for this fort
            await this.displayFortAttackHistory(fort);
        }
    }
    
    async handleFortAttack(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const startTime = formData.get('start-time');
        const finishTime = formData.get('finish-time');
        const loot = formData.get('loot');
        const username = formData.get('username');
        
        if (startTime && finishTime && this.currentFort && username) {
            try {
                // Save username to localStorage for next time
                localStorage.setItem('last-username', username);
                
                const attack = await this.dataManager.recordFortAttack(
                    this.currentFort.id || this.currentFort.x + '-' + this.currentFort.y,
                    startTime,
                    finishTime,
                    loot,
                    username
                );
                
                this.showMessage('Attack recorded successfully!', 'success');
                await this.displayFortAttackHistory(this.currentFort);
                
                // Reset form but keep username
                const usernameInput = e.target.querySelector('input[name="username"]');
                const savedUsername = usernameInput.value;
                e.target.reset();
                usernameInput.value = savedUsername;
            } catch (error) {
                console.error('Error recording attack:', error);
                this.showMessage('Error recording attack. Please try again.', 'error');
            }
        } else {
            this.showMessage('Please fill in all required fields (including username)', 'error');
        }
    }
    
    async displayFortAttackHistory(fort) {
        const historyContainer = document.getElementById('fort-attack-history');
        if (!historyContainer) return;
        
        // Reload attacks from database if using Firebase
        if (this.dataManager.useFirebase) {
            await this.dataManager.loadAttacksFromFirestore();
        }
        
        const fortId = fort.id || fort.x + '-' + fort.y;
        const attacks = this.dataManager.getFortAttacks(fortId);
        
        if (attacks.length === 0) {
            historyContainer.innerHTML = '<p style="color: #666; font-style: italic;">No attacks recorded yet.</p>';
            return;
        }
        
        // Sort by finish time (newest first)
        attacks.sort((a, b) => new Date(b.finishTime) - new Date(a.finishTime));
        
        let html = '<h4>Attack History</h4><ul style="list-style: none; padding: 0;">';
        attacks.forEach(attack => {
            const startDate = new Date(attack.startTime);
            const finishDate = new Date(attack.finishTime);
            const duration = Math.round((finishDate - startDate) / 1000 / 60); // minutes
            
            html += `
                <li style="background: #f5f5f5; margin: 5px 0; padding: 10px; border-radius: 4px;">
                    <strong>Username:</strong> ${attack.username || 'Anonymous'}<br/>
                    <strong>Started:</strong> ${startDate.toLocaleString()}<br/>
                    <strong>Finished:</strong> ${finishDate.toLocaleString()}<br/>
                    <strong>Duration:</strong> ${duration} minutes<br/>
                    ${attack.loot ? `<strong>Loot:</strong> ${attack.loot}<br/>` : ''}
                    <button onclick="formHandler.deleteAttack('${attack.id}')" style="background: #f44336; color: white; border: none; padding: 4px 8px; cursor: pointer; margin-top: 5px; border-radius: 3px;">Delete</button>
                </li>
            `;
        });
        html += '</ul>';
        historyContainer.innerHTML = html;
    }
    
    async deleteAttack(attackId) {
        if (confirm('Are you sure you want to delete this attack record?')) {
            try {
                await this.dataManager.deleteAttack(attackId);
                if (this.currentFort) {
                    await this.displayFortAttackHistory(this.currentFort);
                }
                this.showMessage('Attack record deleted!', 'success');
                // Refresh all attacks view if open
                if (document.getElementById('fort-attack-history-panel').style.display === 'block') {
                    this.displayAllAttacks();
                }
            } catch (error) {
                console.error('Error deleting attack:', error);
                this.showMessage('Error deleting attack. Please try again.', 'error');
            }
        }
    }
    
    async showAttackHistory() {
        const panel = document.getElementById('fort-attack-history-panel');
        if (panel) {
            panel.style.display = 'block';
            await this.displayAllAttacks();
        }
    }
    
    hideAttackHistory() {
        const panel = document.getElementById('fort-attack-history-panel');
        if (panel) {
            panel.style.display = 'none';
        }
    }
    
    async displayAllAttacks() {
        const container = document.getElementById('all-attacks-list');
        if (!container) return;
        
        // Reload attacks from database if using Firebase
        if (this.dataManager.useFirebase) {
            await this.dataManager.loadAttacksFromFirestore();
        }
        
        const allAttacks = this.dataManager.getAllAttacks();
        
        if (allAttacks.length === 0) {
            container.innerHTML = '<p style="color: #666; font-style: italic;">No attacks recorded yet.</p>';
            return;
        }
        
        // Sort by finish time (newest first)
        allAttacks.sort((a, b) => new Date(b.finishTime) - new Date(a.finishTime));
        
        let html = '<ul style="list-style: none; padding: 0;">';
        allAttacks.forEach(attack => {
            const startDate = new Date(attack.startTime);
            const finishDate = new Date(attack.finishTime);
            const duration = Math.round((finishDate - startDate) / 1000 / 60);
            
            html += `
                <li style="background: #f5f5f5; margin: 5px 0; padding: 10px; border-radius: 4px;">
                    <strong>Fort ID:</strong> ${attack.fortId}<br/>
                    <strong>Username:</strong> ${attack.username || 'Anonymous'}<br/>
                    <strong>Started:</strong> ${startDate.toLocaleString()}<br/>
                    <strong>Finished:</strong> ${finishDate.toLocaleString()}<br/>
                    <strong>Duration:</strong> ${duration} minutes<br/>
                    ${attack.loot ? `<strong>Loot:</strong> ${attack.loot}<br/>` : ''}
                    <button onclick="formHandler.deleteAttack('${attack.id}')" style="background: #f44336; color: white; border: none; padding: 4px 8px; cursor: pointer; margin-top: 5px; border-radius: 3px;">Delete</button>
                </li>
            `;
        });
        html += '</ul>';
        container.innerHTML = html;
    }

    exportCSV() {
        const attacksCSV = this.dataManager.exportAttacksCSV();
        
        // Export attacks
        if (attacksCSV.split('\n').length > 1) {
            const attacksBlob = new Blob([attacksCSV], { type: 'text/csv' });
            const attacksUrl = URL.createObjectURL(attacksBlob);
            const attacksA = document.createElement('a');
            attacksA.href = attacksUrl;
            attacksA.download = 'fort-attacks.csv';
            attacksA.click();
            URL.revokeObjectURL(attacksUrl);
            this.showMessage('Attacks exported as CSV!', 'success');
        } else {
            this.showMessage('No attacks to export.', 'error');
        }
    }
    
    closeFortAttackForm() {
        document.getElementById('fort-attack-panel').style.display = 'none';
        this.currentFort = null;
    }

    showMessage(message, type) {
        // Show in fort attack panel
        const fortMessageDiv = document.getElementById('form-message-fort');
        if (fortMessageDiv) {
            fortMessageDiv.textContent = message;
            fortMessageDiv.className = `form-message ${type}`;
            fortMessageDiv.style.display = 'block';
            setTimeout(() => {
                fortMessageDiv.style.display = 'none';
            }, 3000);
        }
    }
}

