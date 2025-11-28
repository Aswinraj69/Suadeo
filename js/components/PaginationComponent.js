export class PaginationComponent {
    constructor(containerId, onPageChange) {
        this.containerId = containerId;
        this.onPageChange = onPageChange;
    }

    render(currentPage, totalPages, totalItems) {
        const container = document.getElementById(this.containerId);
        if (!container) return;

        if (totalPages <= 1) {
            container.innerHTML = `
                <div class="pagination-info">
                    Showing ${totalItems} employee${totalItems !== 1 ? 's' : ''}
                </div>
            `;
            return;
        }

        const startItem = (currentPage - 1) * 10 + 1;
        const endItem = Math.min(currentPage * 10, totalItems);

        container.innerHTML = `
            <button 
                class="pagination-btn" 
                id="prevBtn"
                ${currentPage === 1 ? 'disabled' : ''}
            >
                Previous
            </button>
            <div class="pagination-info">
                Showing ${startItem}-${endItem} of ${totalItems} employees
            </div>
            <button 
                class="pagination-btn" 
                id="nextBtn"
                ${currentPage === totalPages ? 'disabled' : ''}
            >
                Next
            </button>
        `;

        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');

        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (currentPage > 1) {
                    this.onPageChange(currentPage - 1);
                }
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (currentPage < totalPages) {
                    this.onPageChange(currentPage + 1);
                }
            });
        }
    }
}
