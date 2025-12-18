// Data Manager for World of Sea Battle Map
// Handles loading, saving, and managing map data
// Uses Firestore for database storage and localStorage as fallback

class MapDataManager {
    constructor() {
        this.storageKey = 'wosb-map-data';
        this.useFirebase = false; // Will be set to true when Firebase is initialized
        this.db = null;
        this.data = {
            ports: [],
            lighthouses: [],
            islands: [],
            productions: [],
            altars: [],
            forts: [],
            printshops: [],
            fortAttacks: [] // Store attack records (will use Firestore)
        };
        this.initializeDatabase();
    }

    async initializeDatabase() {
        // Try to initialize Firebase
        try {
            this.db = await getDatabase();
            if (this.db) {
                this.useFirebase = true;
                console.log('Using Firestore database');
                // Load attacks from Firestore
                await this.loadAttacksFromFirestore();
            } else {
                console.log('Firebase not configured, using localStorage');
                this.loadFromStorage();
            }
        } catch (error) {
            console.error('Error initializing database:', error);
            console.log('Falling back to localStorage');
            this.loadFromStorage();
        }
    }

    // Load data from localStorage
    loadFromStorage() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                this.data = JSON.parse(stored);
            }
        } catch (e) {
            console.error('Error loading from storage:', e);
        }
    }

    // Save data to localStorage
    saveToStorage() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.data));
            return true;
        } catch (e) {
            console.error('Error saving to storage:', e);
            return false;
        }
    }

    // Add a new port
    addPort(name, x, y, type) {
        const port = { name, x: parseInt(x), y: parseInt(y), type, id: Date.now() };
        this.data.ports.push(port);
        this.saveToStorage();
        return port;
    }

    // Add a new lighthouse
    addLighthouse(x, y) {
        const lighthouse = { x: parseInt(x), y: parseInt(y), id: Date.now() };
        this.data.lighthouses.push(lighthouse);
        this.saveToStorage();
        return lighthouse;
    }

    // Add a new island
    addIsland(x, y, number) {
        const island = { x: parseInt(x), y: parseInt(y), number, id: Date.now() };
        this.data.islands.push(island);
        this.saveToStorage();
        return island;
    }

    // Add a new production site
    addProduction(type, x, y, number) {
        const production = { type, x: parseInt(x), y: parseInt(y), number, id: Date.now() };
        this.data.productions.push(production);
        this.saveToStorage();
        return production;
    }

    // Add a new altar
    addAltar(x, y, number) {
        const altar = { x: parseInt(x), y: parseInt(y), number, id: Date.now() };
        this.data.altars.push(altar);
        this.saveToStorage();
        return altar;
    }

    // Add a new fort
    addFort(x, y, number) {
        const fort = { x: parseInt(x), y: parseInt(y), number, id: Date.now() };
        this.data.forts.push(fort);
        this.saveToStorage();
        return fort;
    }

    // Add a new printshop
    addPrintshop(x, y, number) {
        const printshop = { x: parseInt(x), y: parseInt(y), number, id: Date.now() };
        this.data.printshops.push(printshop);
        this.saveToStorage();
        return printshop;
    }

    // Delete an item by ID and type
    deleteItem(type, id) {
        if (this.data[type]) {
            this.data[type] = this.data[type].filter(item => item.id !== id);
            this.saveToStorage();
            return true;
        }
        return false;
    }

    // Export data as JSON
    exportJSON() {
        return JSON.stringify(this.data, null, 2);
    }

    // Import data from JSON
    importJSON(jsonString) {
        try {
            const imported = JSON.parse(jsonString);
            this.data = imported;
            this.saveToStorage();
            return true;
        } catch (e) {
            console.error('Error importing JSON:', e);
            return false;
        }
    }

    // Export data as CSV (for ports)
    exportPortsCSV() {
        let csv = 'Name;X;Y;Type\n';
        this.data.ports.forEach(port => {
            csv += `${port.name};${port.x};${port.y};${port.type}\n`;
        });
        return csv;
    }

    // Export data as CSV (for POIs)
    exportPOIsCSV() {
        let csv = '';
        
        // Islands
        this.data.islands.forEach(island => {
            csv += `island;${island.x};${island.y};#${island.number || ''}\n`;
        });
        
        // Productions
        this.data.productions.forEach(prod => {
            csv += `${prod.type};${prod.x};${prod.y};#${prod.number || ''}\n`;
        });
        
        // Altars
        this.data.altars.forEach(altar => {
            csv += `altar;${altar.x};${altar.y};#${altar.number || ''}\n`;
        });
        
        // Forts
        this.data.forts.forEach(fort => {
            csv += `fort;${fort.x};${fort.y};#${fort.number || ''}\n`;
        });
        
        // Printshops
        this.data.printshops.forEach(ps => {
            csv += `printshop;${ps.x};${ps.y};#${ps.number || ''}\n`;
        });
        
        return csv;
    }

    // Export attacks as CSV
    exportAttacksCSV() {
        let csv = 'Fort ID;Username;Start Time;Finish Time;Duration (minutes);Loot\n';
        this.data.fortAttacks.forEach(attack => {
            const startDate = new Date(attack.startTime);
            const finishDate = new Date(attack.finishTime);
            const duration = Math.round((finishDate - startDate) / 1000 / 60);
            csv += `${attack.fortId};${attack.username || 'Anonymous'};${attack.startTime};${attack.finishTime};${duration};${attack.loot || ''}\n`;
        });
        return csv;
    }

    // Clear all data
    clearAll() {
        if (confirm('Are you sure you want to clear all custom data? This cannot be undone.')) {
            this.data = {
                ports: [],
                lighthouses: [],
                islands: [],
                productions: [],
                altars: [],
                forts: [],
                printshops: [],
                fortAttacks: []
            };
            this.saveToStorage();
            return true;
        }
        return false;
    }

    // Get all data
    getAllData() {
        return this.data;
    }

    // Record a fort attack (with username)
    async recordFortAttack(fortId, startTime, finishTime, loot, username) {
        const attack = {
            id: Date.now().toString(),
            fortId: fortId,
            startTime: startTime,
            finishTime: finishTime,
            loot: loot || '',
            username: username || 'Anonymous',
            recordedAt: new Date().toISOString()
        };

        if (this.useFirebase && this.db) {
            try {
                // Save to Firestore
                await this.db.collection('fortAttacks').add({
                    fortId: attack.fortId,
                    startTime: attack.startTime,
                    finishTime: attack.finishTime,
                    loot: attack.loot,
                    username: attack.username,
                    recordedAt: firebase.firestore.FieldValue.serverTimestamp()
                });
                // Also add to local data for immediate display
                this.data.fortAttacks.push(attack);
                return attack;
            } catch (error) {
                console.error('Error saving attack to Firestore:', error);
                // Fallback to localStorage
                this.data.fortAttacks.push(attack);
                this.saveToStorage();
                return attack;
            }
        } else {
            // Use localStorage
            this.data.fortAttacks.push(attack);
            this.saveToStorage();
            return attack;
        }
    }

    // Load attacks from Firestore
    async loadAttacksFromFirestore() {
        if (!this.useFirebase || !this.db) {
            return;
        }

        try {
            const snapshot = await this.db.collection('fortAttacks')
                .orderBy('recordedAt', 'desc')
                .get();
            
            this.data.fortAttacks = [];
            snapshot.forEach(doc => {
                const data = doc.data();
                this.data.fortAttacks.push({
                    id: doc.id,
                    fortId: data.fortId,
                    startTime: data.startTime,
                    finishTime: data.finishTime,
                    loot: data.loot || '',
                    username: data.username || 'Anonymous',
                    recordedAt: data.recordedAt ? data.recordedAt.toDate().toISOString() : new Date().toISOString()
                });
            });
        } catch (error) {
            console.error('Error loading attacks from Firestore:', error);
            // Fallback to localStorage
            this.loadFromStorage();
        }
    }

    // Get attacks for a specific fort
    getFortAttacks(fortId) {
        return this.data.fortAttacks.filter(attack => attack.fortId === fortId);
    }

    // Get all attacks
    getAllAttacks() {
        return this.data.fortAttacks;
    }

    // Delete an attack
    async deleteAttack(attackId) {
        if (this.useFirebase && this.db) {
            try {
                // Delete from Firestore
                await this.db.collection('fortAttacks').doc(attackId).delete();
                // Remove from local data
                this.data.fortAttacks = this.data.fortAttacks.filter(attack => attack.id !== attackId);
                return true;
            } catch (error) {
                console.error('Error deleting attack from Firestore:', error);
                // Fallback to localStorage
                this.data.fortAttacks = this.data.fortAttacks.filter(attack => attack.id !== attackId);
                this.saveToStorage();
                return true;
            }
        } else {
            // Use localStorage
            this.data.fortAttacks = this.data.fortAttacks.filter(attack => attack.id !== attackId);
            this.saveToStorage();
            return true;
        }
    }

    // Get fort by coordinates (for existing forts in HTML)
    getFortByCoordinates(x, y) {
        // Check custom forts first
        const customFort = this.data.forts.find(f => 
            Math.abs(f.x - x) < 20 && Math.abs(f.y - y) < 20
        );
        if (customFort) {
            return customFort;
        }
        // Return a reference object for existing forts
        return { x, y, id: `fort-${x}-${y}`, isExisting: true };
    }
}

// Initialize global data manager
const mapDataManager = new MapDataManager();

