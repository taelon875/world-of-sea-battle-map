// Map Renderer - Renders map elements dynamically
class MapRenderer {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.portsContainer = null;
        this.lighthousesContainer = null;
        this.islandsContainer = null;
        this.productionsContainer = null;
        this.altarsContainer = null;
        this.fortsContainer = null;
        this.printshopsContainer = null;
        this.initContainers();
    }

    initContainers() {
        // Create containers if they don't exist
        const canvas = document.getElementById('canvas');
        
        this.portsContainer = document.getElementById('ports') || this.createContainer('ports');
        this.lighthousesContainer = document.getElementById('lighthouses') || this.createContainer('lighthouses');
        this.islandsContainer = document.getElementById('poi') || this.createContainer('poi');
        this.productionsContainer = this.islandsContainer; // Productions are in the same container
        this.altarsContainer = this.islandsContainer;
        this.fortsContainer = this.islandsContainer;
        this.printshopsContainer = this.islandsContainer;
    }

    createContainer(id) {
        const container = document.createElement('div');
        container.id = id;
        container.style.cssText = 'width: 1863px; height: 1551px; position: absolute; top: 0px; left: 0px;';
        const canvas = document.getElementById('canvas');
        if (canvas) {
            canvas.appendChild(container);
        }
        return container;
    }

    renderPort(port) {
        const iconMap = {
            'k': 'k.png',
            'n': 'n.png',
            'f': 'f.png',
            'p': 'p.png'
        };
        const icon = iconMap[port.type] || 'n.png';
        
        const img = document.createElement('img');
        img.src = icon;
        img.style.cssText = `position: absolute; top: ${port.y - 60}px; left: ${port.x - 30}px;`;
        img.title = port.name;
        img.alt = port.name;
        img.dataset.id = port.id;
        img.dataset.type = 'port';
        
        const label = document.createElement('div');
        label.className = 'label';
        label.style.cssText = `position: absolute; top: ${port.y}px; left: ${port.x}px; text-indent: -2.5ch; z-index: 100;`;
        label.textContent = port.name;
        label.dataset.id = port.id;
        label.dataset.type = 'port';
        
        this.portsContainer.appendChild(img);
        this.portsContainer.appendChild(label);
    }

    renderLighthouse(lighthouse) {
        const img = document.createElement('img');
        img.src = 'lh.png';
        img.style.cssText = `position: absolute; top: ${lighthouse.y}px; left: ${lighthouse.x}px;`;
        img.title = 'Lighthouse';
        img.alt = 'Lighthouse';
        img.dataset.id = lighthouse.id;
        img.dataset.type = 'lighthouse';
        
        this.lighthousesContainer.appendChild(img);
    }

    renderIsland(island) {
        const img = document.createElement('img');
        img.src = 'island.png';
        img.className = 'island';
        img.style.cssText = `position: absolute; top: ${island.y}px; left: ${island.x}px;`;
        img.title = 'Personal Island Spot';
        img.alt = 'Personal Island Spot';
        img.dataset.id = island.id;
        img.dataset.type = 'island';
        
        this.islandsContainer.appendChild(img);
    }

    renderProduction(production) {
        const iconMap = {
            'coal': 'coal.png',
            'copper': 'copper.png',
            'farm': 'farm.png',
            'iron': 'iron.png',
            'resin': 'resin.png',
            'rum': 'rum.png',
            'water': 'water.png',
            'wood': 'wood.png'
        };
        const icon = iconMap[production.type] || 'coal.png';
        
        const img = document.createElement('img');
        img.src = icon;
        img.className = 'poi-icon production';
        img.style.cssText = `position: absolute; top: ${production.y}px; left: ${production.x}px;`;
        img.title = production.type.charAt(0).toUpperCase() + production.type.slice(1);
        img.alt = production.type.charAt(0).toUpperCase() + production.type.slice(1);
        img.dataset.id = production.id;
        img.dataset.type = 'production';
        
        this.productionsContainer.appendChild(img);
    }

    renderAltar(altar) {
        const img = document.createElement('img');
        img.src = 'altar.png';
        img.className = 'altar';
        img.style.cssText = `position: absolute; top: ${altar.y}px; left: ${altar.x}px;`;
        img.title = 'Altar';
        img.alt = 'Altar';
        img.dataset.id = altar.id;
        img.dataset.type = 'altar';
        
        this.altarsContainer.appendChild(img);
    }

    renderFort(fort) {
        const img = document.createElement('img');
        img.src = 'fort.png';
        img.className = 'fort';
        img.style.cssText = `position: absolute; top: ${fort.y}px; left: ${fort.x}px; cursor: pointer;`;
        img.title = 'Imperial fort (Click to record attack)';
        img.alt = 'Imperial fort';
        img.dataset.id = fort.id;
        img.dataset.type = 'fort';
        img.dataset.x = fort.x;
        img.dataset.y = fort.y;
        
        // Add click handler for custom forts
        img.addEventListener('click', (e) => {
            e.stopPropagation();
            if (window.formHandler) {
                window.formHandler.openFortAttackForm(fort);
            }
        });
        
        this.fortsContainer.appendChild(img);
    }

    renderPrintshop(printshop) {
        const img = document.createElement('img');
        img.src = 'printshop-r.png';
        img.className = 'poi-icon production';
        img.style.cssText = `position: absolute; top: ${printshop.y}px; left: ${printshop.x}px;`;
        img.title = 'Underground Print Shop';
        img.alt = 'Underground Print Shop';
        img.dataset.id = printshop.id;
        img.dataset.type = 'printshop';
        
        this.printshopsContainer.appendChild(img);
    }

    // Render all data
    renderAll(data) {
        this.clearCustom();
        
        // Render custom ports
        data.ports.forEach(port => this.renderPort(port));
        
        // Render custom lighthouses
        data.lighthouses.forEach(lh => this.renderLighthouse(lh));
        
        // Render custom islands
        data.islands.forEach(island => this.renderIsland(island));
        
        // Render custom productions
        data.productions.forEach(prod => this.renderProduction(prod));
        
        // Render custom altars
        data.altars.forEach(altar => this.renderAltar(altar));
        
        // Render custom forts
        data.forts.forEach(fort => this.renderFort(fort));
        
        // Render custom printshops
        data.printshops.forEach(ps => this.renderPrintshop(ps));
    }

    // Clear only custom (user-added) elements
    clearCustom() {
        const containers = [
            this.portsContainer,
            this.lighthousesContainer,
            this.islandsContainer
        ];
        
        containers.forEach(container => {
            if (container) {
                const customElements = container.querySelectorAll('[data-id]');
                customElements.forEach(el => el.remove());
            }
        });
    }
}

