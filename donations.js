// Donations and Points Management System
class DonationsManager {
    constructor() {
        this.currentUser = null;
        this.materials = [];
        this.pendingDonations = [];
        this.pointLogs = [];
        this.init();
    }

    async init() {
        // Check authentication
        this.currentUser = authManager.getCurrentUser();
        if (!this.currentUser) {
            window.location.href = 'login.html';
            return;
        }

        // Update UI
        this.updateUserDisplay();
        this.setupEventListeners();
        this.setupTabs();
        
        // Load data
        await this.loadMaterials();
        await this.loadUserDonations();
        
        // Load officer/admin data if applicable
        if (authManager.isOfficer()) {
            await this.loadPendingDonations();
        }
        
        if (authManager.isAdmin()) {
            await this.loadPointLogs();
        }
    }

    updateUserDisplay() {
        document.getElementById('username-display').textContent = `User: ${this.currentUser.username}`;
        document.getElementById('points-display').textContent = `Points: ${this.currentUser.points || 0}`;
        
        // Show/hide tabs based on role
        if (authManager.isOfficer()) {
            document.getElementById('officer-tab').style.display = 'inline-block';
        }
        if (authManager.isAdmin()) {
            document.getElementById('admin-tab').style.display = 'inline-block';
        }
    }

    setupEventListeners() {
        // Logout
        document.getElementById('logout-btn').addEventListener('click', () => {
            authManager.logout();
        });

        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabName = e.target.dataset.tab;
                this.switchTab(tabName);
            });
        });

        // Add material form
        document.getElementById('add-material-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addMaterial();
        });

        // Adjust points form
        document.getElementById('adjust-points-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.adjustUserPoints();
        });

        // Donation modal
        const modal = document.getElementById('donation-modal');
        const closeBtn = modal.querySelector('.close');
        closeBtn.addEventListener('click', () => {
            modal.style.display = 'none';
        });

        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });

        // Donation form
        document.getElementById('donation-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitDonation();
        });

        // Quantity change
        document.getElementById('donation-quantity')?.addEventListener('input', (e) => {
            this.updateDonationTotal();
        });

        // Export logs
        document.getElementById('export-logs-btn')?.addEventListener('click', () => {
            this.exportLogs();
        });

        // Log search
        document.getElementById('log-search')?.addEventListener('input', (e) => {
            this.filterLogs(e.target.value);
        });
    }

    setupTabs() {
        this.switchTab('donate');
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.tab === tabName) {
                btn.classList.add('active');
            }
        });

        // Update tab content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(`${tabName}-tab`).classList.add('active');

        // Load data for specific tabs
        if (tabName === 'my-donations') {
            this.loadUserDonations();
        } else if (tabName === 'officer') {
            this.loadPendingDonations();
        } else if (tabName === 'admin') {
            this.loadPointLogs();
        }
    }

    async loadMaterials() {
        const db = await getDatabase();
        
        if (db) {
            try {
                const snapshot = await db.collection('materials').orderBy('name').get();
                this.materials = [];
                snapshot.forEach(doc => {
                    this.materials.push({
                        id: doc.id,
                        ...doc.data()
                    });
                });
            } catch (error) {
                console.error('Error loading materials:', error);
                this.loadMaterialsLocal();
            }
        } else {
            this.loadMaterialsLocal();
        }

        this.renderMaterials();
    }

    loadMaterialsLocal() {
        const stored = localStorage.getItem('wosb-materials');
        if (stored) {
            this.materials = JSON.parse(stored);
        }
    }

    renderMaterials() {
        const container = document.getElementById('materials-list');
        if (!container) return;

        if (this.materials.length === 0) {
            container.innerHTML = '<p>No materials available. Officers can add materials.</p>';
            return;
        }

        container.innerHTML = this.materials.map(material => `
            <div class="material-card" onclick="donationsManager.openDonationModal('${material.id}')">
                <div class="material-name">${material.name}</div>
                <div class="material-points">${material.points} pts</div>
                <div class="material-category">${material.category || 'materials'}</div>
            </div>
        `).join('');
    }

    openDonationModal(materialId) {
        const material = this.materials.find(m => m.id === materialId);
        if (!material) return;

        document.getElementById('donation-material-id').value = materialId;
        document.getElementById('donation-material-name').value = material.name;
        document.getElementById('donation-points-per-unit').value = material.points;
        document.getElementById('donation-quantity').value = 1;
        this.updateDonationTotal();
        
        document.getElementById('donation-modal').style.display = 'block';
    }

    updateDonationTotal() {
        const quantity = parseInt(document.getElementById('donation-quantity').value) || 1;
        const pointsPerUnit = parseInt(document.getElementById('donation-points-per-unit').value) || 0;
        document.getElementById('donation-total-points').value = quantity * pointsPerUnit;
    }

    async submitDonation() {
        const materialId = document.getElementById('donation-material-id').value;
        const material = this.materials.find(m => m.id === materialId);
        const quantity = parseInt(document.getElementById('donation-quantity').value);
        const notes = document.getElementById('donation-notes').value;
        const totalPoints = quantity * material.points;

        const donation = {
            userId: this.currentUser.id,
            username: this.currentUser.username,
            materialId: materialId,
            materialName: material.name,
            quantity: quantity,
            pointsPerUnit: material.points,
            totalPoints: totalPoints,
            notes: notes,
            status: 'pending',
            createdAt: new Date().toISOString()
        };

        const db = await getDatabase();
        
        if (db) {
            try {
                await db.collection('donations').add({
                    ...donation,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            } catch (error) {
                console.error('Error submitting donation:', error);
                this.saveDonationLocal(donation);
            }
        } else {
            this.saveDonationLocal(donation);
        }

        alert('Donation submitted! An officer will review it.');
        document.getElementById('donation-modal').style.display = 'none';
        document.getElementById('donation-form').reset();
    }

    saveDonationLocal(donation) {
        const donations = JSON.parse(localStorage.getItem('wosb-donations') || '[]');
        donations.push({ ...donation, id: Date.now().toString() });
        localStorage.setItem('wosb-donations', JSON.stringify(donations));
    }

    async loadUserDonations() {
        const db = await getDatabase();
        let donations = [];

        if (db) {
            try {
                const snapshot = await db.collection('donations')
                    .where('userId', '==', this.currentUser.id)
                    .orderBy('createdAt', 'desc')
                    .get();
                
                snapshot.forEach(doc => {
                    const data = doc.data();
                    donations.push({
                        id: doc.id,
                        ...data,
                        createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt
                    });
                });
            } catch (error) {
                console.error('Error loading donations:', error);
                donations = this.loadDonationsLocal();
            }
        } else {
            donations = this.loadDonationsLocal();
        }

        this.renderUserDonations(donations);
    }

    loadDonationsLocal() {
        const all = JSON.parse(localStorage.getItem('wosb-donations') || '[]');
        return all.filter(d => d.userId === this.currentUser.id);
    }

    renderUserDonations(donations) {
        const container = document.getElementById('my-donations-list');
        if (!container) return;

        if (donations.length === 0) {
            container.innerHTML = '<p>You haven\'t submitted any donations yet.</p>';
            return;
        }

        container.innerHTML = donations.map(donation => `
            <div class="donation-item">
                <div>
                    <strong>${donation.materialName}</strong> x${donation.quantity}<br>
                    <small>${new Date(donation.createdAt).toLocaleString()}</small>
                    ${donation.notes ? `<br><em>${donation.notes}</em>` : ''}
                </div>
                <div>
                    <span class="donation-status status-${donation.status}">${donation.status}</span><br>
                    <strong>${donation.totalPoints} pts</strong>
                </div>
            </div>
        `).join('');
    }

    async addMaterial() {
        const name = document.getElementById('material-name').value;
        const points = parseInt(document.getElementById('material-points').value);
        const category = document.getElementById('material-category').value;

        const material = {
            name: name,
            points: points,
            category: category,
            createdAt: new Date().toISOString()
        };

        const db = await getDatabase();
        
        if (db) {
            try {
                await db.collection('materials').add({
                    ...material,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            } catch (error) {
                console.error('Error adding material:', error);
                this.saveMaterialLocal(material);
            }
        } else {
            this.saveMaterialLocal(material);
        }

        alert('Material added successfully!');
        document.getElementById('add-material-form').reset();
        await this.loadMaterials();
    }

    saveMaterialLocal(material) {
        const materials = JSON.parse(localStorage.getItem('wosb-materials') || '[]');
        materials.push({ ...material, id: Date.now().toString() });
        localStorage.setItem('wosb-materials', JSON.stringify(materials));
    }

    async loadPendingDonations() {
        const db = await getDatabase();
        let donations = [];

        if (db) {
            try {
                const snapshot = await db.collection('donations')
                    .where('status', '==', 'pending')
                    .orderBy('createdAt', 'desc')
                    .get();
                
                snapshot.forEach(doc => {
                    const data = doc.data();
                    donations.push({
                        id: doc.id,
                        ...data,
                        createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt
                    });
                });
            } catch (error) {
                console.error('Error loading pending donations:', error);
                donations = this.loadPendingDonationsLocal();
            }
        } else {
            donations = this.loadPendingDonationsLocal();
        }

        this.renderPendingDonations(donations);
    }

    loadPendingDonationsLocal() {
        const all = JSON.parse(localStorage.getItem('wosb-donations') || '[]');
        return all.filter(d => d.status === 'pending');
    }

    renderPendingDonations(donations) {
        const container = document.getElementById('pending-donations-list');
        if (!container) return;

        if (donations.length === 0) {
            container.innerHTML = '<p>No pending donations.</p>';
            return;
        }

        container.innerHTML = donations.map(donation => `
            <div class="donation-item">
                <div>
                    <strong>${donation.username}</strong> - ${donation.materialName} x${donation.quantity}<br>
                    <small>${new Date(donation.createdAt).toLocaleString()}</small>
                    ${donation.notes ? `<br><em>${donation.notes}</em>` : ''}
                </div>
                <div>
                    <strong>${donation.totalPoints} pts</strong><br>
                    <button onclick="donationsManager.approveDonation('${donation.id}', ${donation.totalPoints}, '${donation.userId}', '${donation.username}')" class="btn-primary" style="margin-top: 5px;">Approve</button>
                    <button onclick="donationsManager.rejectDonation('${donation.id}')" class="btn-secondary" style="margin-top: 5px;">Reject</button>
                </div>
            </div>
        `).join('');
    }

    async approveDonation(donationId, points, userId, username) {
        if (!confirm(`Approve this donation and award ${points} points to ${username}?`)) {
            return;
        }

        const db = await getDatabase();
        
        if (db) {
            try {
                // Update donation status
                await db.collection('donations').doc(donationId).update({
                    status: 'approved',
                    approvedAt: firebase.firestore.FieldValue.serverTimestamp(),
                    approvedBy: this.currentUser.username
                });

                // Update user points
                await this.updateUserPoints(userId, points, `Donation approved: ${points} points`);

                // Log transaction
                await this.logPointTransaction(userId, username, points, 'donation', `Donation approved`);
            } catch (error) {
                console.error('Error approving donation:', error);
                this.approveDonationLocal(donationId, points, userId, username);
            }
        } else {
            this.approveDonationLocal(donationId, points, userId, username);
        }

        alert('Donation approved and points awarded!');
        await this.loadPendingDonations();
    }

    approveDonationLocal(donationId, points, userId, username) {
        // Update donation
        const donations = JSON.parse(localStorage.getItem('wosb-donations') || '[]');
        const donation = donations.find(d => d.id === donationId);
        if (donation) {
            donation.status = 'approved';
            donation.approvedAt = new Date().toISOString();
            donation.approvedBy = this.currentUser.username;
            localStorage.setItem('wosb-donations', JSON.stringify(donations));
        }

        // Update user points
        this.updateUserPointsLocal(userId, points);
        
        // Log transaction
        this.logPointTransactionLocal(userId, username, points, 'donation', 'Donation approved');
    }

    async rejectDonation(donationId) {
        if (!confirm('Reject this donation?')) {
            return;
        }

        const db = await getDatabase();
        
        if (db) {
            try {
                await db.collection('donations').doc(donationId).update({
                    status: 'rejected',
                    rejectedAt: firebase.firestore.FieldValue.serverTimestamp(),
                    rejectedBy: this.currentUser.username
                });
            } catch (error) {
                console.error('Error rejecting donation:', error);
                this.rejectDonationLocal(donationId);
            }
        } else {
            this.rejectDonationLocal(donationId);
        }

        alert('Donation rejected.');
        await this.loadPendingDonations();
    }

    rejectDonationLocal(donationId) {
        const donations = JSON.parse(localStorage.getItem('wosb-donations') || '[]');
        const donation = donations.find(d => d.id === donationId);
        if (donation) {
            donation.status = 'rejected';
            donation.rejectedAt = new Date().toISOString();
            donation.rejectedBy = this.currentUser.username;
            localStorage.setItem('wosb-donations', JSON.stringify(donations));
        }
    }

    async adjustUserPoints() {
        const username = document.getElementById('adjust-username').value;
        const pointsChange = parseInt(document.getElementById('adjust-points').value);
        const reason = document.getElementById('adjust-reason').value || 'Manual adjustment';

        if (!confirm(`Adjust ${pointsChange > 0 ? '+' : ''}${pointsChange} points for ${username}?`)) {
            return;
        }

        const db = await getDatabase();
        let userId = null;

        // Find user
        if (db) {
            try {
                const snapshot = await db.collection('users').where('username', '==', username).get();
                if (snapshot.empty) {
                    alert('User not found!');
                    return;
                }
                userId = snapshot.docs[0].id;
            } catch (error) {
                console.error('Error finding user:', error);
                userId = this.findUserLocal(username);
            }
        } else {
            userId = this.findUserLocal(username);
        }

        if (!userId) {
            alert('User not found!');
            return;
        }

        // Update points
        await this.updateUserPoints(userId, pointsChange, reason);
        
        // Log transaction
        await this.logPointTransaction(userId, username, pointsChange, 'manual', reason);

        alert(`Points adjusted successfully!`);
        document.getElementById('adjust-points-form').reset();
    }

    findUserLocal(username) {
        const users = JSON.parse(localStorage.getItem('wosb-users') || '{}');
        return users[username] ? username : null;
    }

    async updateUserPoints(userId, pointsChange, reason) {
        const db = await getDatabase();
        
        if (db) {
            try {
                const userRef = db.collection('users').doc(userId);
                const userDoc = await userRef.get();
                const currentPoints = userDoc.data().points || 0;
                await userRef.update({
                    points: currentPoints + pointsChange
                });
            } catch (error) {
                console.error('Error updating points:', error);
                this.updateUserPointsLocal(userId, pointsChange);
            }
        } else {
            this.updateUserPointsLocal(userId, pointsChange);
        }
    }

    updateUserPointsLocal(userId, pointsChange) {
        const users = JSON.parse(localStorage.getItem('wosb-users') || '{}');
        if (users[userId]) {
            users[userId].points = (users[userId].points || 0) + pointsChange;
            localStorage.setItem('wosb-users', JSON.stringify(users));
        }
    }

    async logPointTransaction(userId, username, points, type, reason) {
        const log = {
            userId: userId,
            username: username,
            points: points,
            type: type,
            reason: reason,
            performedBy: this.currentUser.username,
            timestamp: new Date().toISOString()
        };

        const db = await getDatabase();
        
        if (db) {
            try {
                await db.collection('pointLogs').add({
                    ...log,
                    timestamp: firebase.firestore.FieldValue.serverTimestamp()
                });
            } catch (error) {
                console.error('Error logging transaction:', error);
                this.logPointTransactionLocal(log);
            }
        } else {
            this.logPointTransactionLocal(log);
        }
    }

    logPointTransactionLocal(log) {
        const logs = JSON.parse(localStorage.getItem('wosb-pointLogs') || '[]');
        logs.push({ ...log, id: Date.now().toString() });
        localStorage.setItem('wosb-pointLogs', JSON.stringify(logs));
    }

    async loadPointLogs() {
        const db = await getDatabase();
        let logs = [];

        if (db) {
            try {
                const snapshot = await db.collection('pointLogs')
                    .orderBy('timestamp', 'desc')
                    .limit(100)
                    .get();
                
                snapshot.forEach(doc => {
                    const data = doc.data();
                    logs.push({
                        id: doc.id,
                        ...data,
                        timestamp: data.timestamp?.toDate?.()?.toISOString() || data.timestamp
                    });
                });
            } catch (error) {
                console.error('Error loading logs:', error);
                logs = this.loadPointLogsLocal();
            }
        } else {
            logs = this.loadPointLogsLocal();
        }

        this.pointLogs = logs;
        this.renderPointLogs(logs);
    }

    loadPointLogsLocal() {
        const stored = localStorage.getItem('wosb-pointLogs');
        if (stored) {
            return JSON.parse(stored).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        }
        return [];
    }

    renderPointLogs(logs) {
        const container = document.getElementById('point-logs-list');
        if (!container) return;

        if (logs.length === 0) {
            container.innerHTML = '<p>No point transactions logged yet.</p>';
            return;
        }

        container.innerHTML = logs.map(log => `
            <div class="log-entry">
                <div class="log-entry-header">
                    <span class="log-username">${log.username}</span>
                    <span class="log-points ${log.points > 0 ? 'positive' : 'negative'}">
                        ${log.points > 0 ? '+' : ''}${log.points}
                    </span>
                </div>
                <div class="log-details">
                    <strong>Type:</strong> ${log.type} | 
                    <strong>Reason:</strong> ${log.reason} | 
                    <strong>By:</strong> ${log.performedBy}
                </div>
                <div class="log-timestamp">${new Date(log.timestamp).toLocaleString()}</div>
            </div>
        `).join('');
    }

    filterLogs(searchTerm) {
        const filtered = this.pointLogs.filter(log => 
            log.username.toLowerCase().includes(searchTerm.toLowerCase())
        );
        this.renderPointLogs(filtered);
    }

    exportLogs() {
        const csv = 'Username,Points,Type,Reason,Performed By,Timestamp\n' +
            this.pointLogs.map(log => 
                `"${log.username}",${log.points},"${log.type}","${log.reason}","${log.performedBy}","${log.timestamp}"`
            ).join('\n');
        
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `point-logs-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }
}

// Initialize donations manager
let donationsManager;
document.addEventListener('DOMContentLoaded', () => {
    donationsManager = new DonationsManager();
});

