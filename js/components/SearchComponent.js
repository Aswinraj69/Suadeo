import { debounce } from '../utils/helpers.js';

export class SearchComponent {
    constructor(containerId, onSearch) {
        this.containerId = containerId;
        this.onSearch = onSearch;
        this.debouncedSearch = debounce(this.handleSearch.bind(this), 300);
    }

    render() {
        const container = document.getElementById(this.containerId);
        if (!container) return;

        container.innerHTML = `
            <input 
                type="text" 
                id="searchInput" 
                placeholder="Search by name, email, role, or department..."
                autocomplete="off"
            />
        `;

        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.debouncedSearch(e.target.value);
            });
        }
    }

    handleSearch(query) {
        if (this.onSearch) {
            this.onSearch(query);
        }
    }

    clear() {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.value = '';
            this.handleSearch('');
        }
    }
}
