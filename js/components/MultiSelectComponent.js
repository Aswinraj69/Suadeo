export class MultiSelectComponent {
    constructor(containerId, options, onSelectionChange) {
        this.containerId = containerId;
        this.options = options;
        this.onSelectionChange = onSelectionChange;
        this.selectedValues = [];
        this.isOpen = false;
    }

    render() {
        const container = document.getElementById(this.containerId);
        if (!container) return;

        container.innerHTML = `
            <div class="multi-select-wrapper">
                <label style="font-weight: 500; margin-right: 10px;">Department:</label>
                <div class="multi-select">
                    <div class="multi-select-trigger" id="multiSelectTrigger">
                        <span class="multi-select-text" id="multiSelectText">All Departments</span>
                        <span class="multi-select-arrow">▼</span>
                    </div>
                    <div class="multi-select-dropdown" id="multiSelectDropdown" style="display: none;">
                        <div class="multi-select-options">
                            ${this.options.map(option => `
                                <label class="multi-select-option">
                                    <input type="checkbox" value="${option}" class="multi-select-checkbox">
                                    <span>${option}</span>
                                </label>
                            `).join('')}
                        </div>
                    </div>
                </div>
                <button id="clearFilterBtn" class="btn btn-secondary" style="padding: 8px 15px; margin-left: 10px;">Clear</button>
            </div>
        `;

        this.setupEventListeners();
    }

    setupEventListeners() {
        const trigger = document.getElementById('multiSelectTrigger');
        const dropdown = document.getElementById('multiSelectDropdown');
        const checkboxes = dropdown.querySelectorAll('.multi-select-checkbox');
        const clearBtn = document.getElementById('clearFilterBtn');

        if (trigger) {
            trigger.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleDropdown();
            });
        }

        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                e.stopPropagation();
                this.handleCheckboxChange();
            });
        });

        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                this.clearSelection();
            });
        }

        document.addEventListener('click', (e) => {
            if (!dropdown.contains(e.target) && !trigger.contains(e.target)) {
                this.closeDropdown();
            }
        });
    }

    toggleDropdown() {
        const dropdown = document.getElementById('multiSelectDropdown');
        if (!dropdown) return;

        this.isOpen = !this.isOpen;
        dropdown.style.display = this.isOpen ? 'block' : 'none';
        
        const arrow = document.querySelector('.multi-select-arrow');
        if (arrow) {
            arrow.textContent = this.isOpen ? '▲' : '▼';
        }
    }

    closeDropdown() {
        const dropdown = document.getElementById('multiSelectDropdown');
        if (!dropdown) return;

        this.isOpen = false;
        dropdown.style.display = 'none';
        
        const arrow = document.querySelector('.multi-select-arrow');
        if (arrow) {
            arrow.textContent = '▼';
        }
    }

    handleCheckboxChange() {
        const checkboxes = document.querySelectorAll('.multi-select-checkbox');
        this.selectedValues = Array.from(checkboxes)
            .filter(cb => cb.checked)
            .map(cb => cb.value);

        this.updateDisplayText();
        
        if (this.onSelectionChange) {
            this.onSelectionChange(this.selectedValues);
        }
    }

    updateDisplayText() {
        const textElement = document.getElementById('multiSelectText');
        if (!textElement) return;

        if (this.selectedValues.length === 0) {
            textElement.textContent = 'All Departments';
        } else if (this.selectedValues.length === 1) {
            textElement.textContent = this.selectedValues[0];
        } else {
            textElement.textContent = `${this.selectedValues.length} selected`;
        }
    }

    clearSelection() {
        const checkboxes = document.querySelectorAll('.multi-select-checkbox');
        checkboxes.forEach(cb => {
            cb.checked = false;
        });
        this.selectedValues = [];
        this.updateDisplayText();
        
        if (this.onSelectionChange) {
            this.onSelectionChange([]);
        }
    }
}

