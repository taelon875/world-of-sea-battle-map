// Authentication Manager
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.userRole = null;
        this.init();
    }

    async init() {
        await initializeFirebase();
        this.setupAuthListeners();
        this.checkAuthState();
    }

    setupAuthListeners() {
        // Check if we're on login page
        if (document.getElementById('login-form')) {
            document.getElementById('login-form').addEventListener('submit', (e) => this.handleLogin(e));
            document.getElementById('register-link')?.addEventListener('click', (e) => {
                e.preventDefault();
                this.showRegisterForm();
            });
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        const errorDiv = document.getElementById('error-message');

        try {
            const user = await this.authenticateUser(username, password);
            if (user) {
                // Store user session
                sessionStorage.setItem('currentUser', JSON.stringify(user));
                // Redirect to donation page
                window.location.href = 'donations.html';
            } else {
                this.showError('Invalid username or password');
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showError('Error logging in. Please try again.');
        }
    }

    async authenticateUser(username, password) {
        const db = await getDatabase();
        if (!db) {
            // Fallback to localStorage
            return this.authenticateLocal(username, password);
        }

        try {
            // Get user from Firestore
            const usersRef = db.collection('users');
            const snapshot = await usersRef.where('username', '==', username).get();
            
            if (snapshot.empty) {
                return null;
            }

            const userDoc = snapshot.docs[0];
            const userData = userDoc.data();

            // Simple password check (in production, use proper hashing)
            if (userData.password === password) {
                return {
                    id: userDoc.id,
                    username: userData.username,
                    role: userData.role || 'user',
                    points: userData.points || 0
                };
            }

            return null;
        } catch (error) {
            console.error('Auth error:', error);
            return this.authenticateLocal(username, password);
        }
    }

    authenticateLocal(username, password) {
        // Fallback to localStorage
        const users = JSON.parse(localStorage.getItem('wosb-users') || '{}');
        const user = users[username];
        
        if (user && user.password === password) {
            return {
                id: username,
                username: username,
                role: user.role || 'user',
                points: user.points || 0
            };
        }
        
        return null;
    }

    async registerUser(username, password, role = 'user') {
        const db = await getDatabase();
        
        const userData = {
            username: username,
            password: password, // In production, hash this!
            role: role,
            points: 0,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        };

        if (db) {
            try {
                await db.collection('users').add(userData);
            } catch (error) {
                console.error('Registration error:', error);
                // Fallback to localStorage
                this.registerLocal(username, password, role);
            }
        } else {
            this.registerLocal(username, password, role);
        }
    }

    registerLocal(username, password, role) {
        const users = JSON.parse(localStorage.getItem('wosb-users') || '{}');
        users[username] = {
            password: password,
            role: role,
            points: 0
        };
        localStorage.setItem('wosb-users', JSON.stringify(users));
    }

    showError(message) {
        const errorDiv = document.getElementById('error-message');
        if (errorDiv) {
            errorDiv.textContent = message;
            errorDiv.style.display = 'block';
        }
    }

    showRegisterForm() {
        const container = document.querySelector('.login-container');
        container.innerHTML = `
            <h1>Register</h1>
            <div id="error-message" class="error-message"></div>
            <form id="register-form">
                <div class="form-group">
                    <label for="reg-username">Username</label>
                    <input type="text" id="reg-username" name="username" required>
                </div>
                <div class="form-group">
                    <label for="reg-password">Password</label>
                    <input type="password" id="reg-password" name="password" required>
                </div>
                <button type="submit">Register</button>
            </form>
            <div class="register-link">
                Already have an account? <a href="#" id="login-link">Login</a>
            </div>
        `;

        document.getElementById('register-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('reg-username').value;
            const password = document.getElementById('reg-password').value;
            
            try {
                await this.registerUser(username, password);
                this.showError('Registration successful! Please login.');
                setTimeout(() => {
                    window.location.reload();
                }, 1500);
            } catch (error) {
                this.showError('Error registering. Please try again.');
            }
        });

        document.getElementById('login-link').addEventListener('click', (e) => {
            e.preventDefault();
            window.location.reload();
        });
    }

    checkAuthState() {
        // Check if user is logged in
        const userStr = sessionStorage.getItem('currentUser');
        if (userStr) {
            this.currentUser = JSON.parse(userStr);
            this.userRole = this.currentUser.role;
        }
    }

    getCurrentUser() {
        return this.currentUser;
    }

    getUserRole() {
        return this.userRole;
    }

    logout() {
        sessionStorage.removeItem('currentUser');
        this.currentUser = null;
        this.userRole = null;
        window.location.href = 'login.html';
    }

    isOfficer() {
        return this.userRole === 'officer' || this.userRole === 'admin';
    }

    isAdmin() {
        return this.userRole === 'admin';
    }
}

// Initialize global auth manager
const authManager = new AuthManager();

