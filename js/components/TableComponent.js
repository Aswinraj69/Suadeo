export class TableComponent {
    constructor(containerId, onDelete) {
        this.containerId = containerId;
        this.onDelete = onDelete;
        this.container = null;
        this.tableWrapper = null;
        this.tbody = null;
        this.visibleStart = 0;
        this.visibleEnd = 0;
        this.rowHeight = 50;
        this.visibleRows = 15;
    }

    render(employees) {
        const container = document.getElementById(this.containerId);
        if (!container) return;

        if (employees.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>No employees found</h3>
                    <p>Try adjusting your search or filters</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="table-wrapper" id="tableWrapper">
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Department</th>
                            <th>Phone</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="tableBody">
                    </tbody>
                </table>
            </div>
        `;

        this.container = container;
        this.tableWrapper = document.getElementById('tableWrapper');
        this.tbody = document.getElementById('tableBody');

        this.renderRows(employees);
        this.setupVirtualScrolling(employees);
    }

    renderRows(employees) {
        if (!this.tbody) return;

        if (employees.length <= 20 || !this.tableWrapper) {
            let html = '';
            employees.forEach(emp => {
                html += this.createRowHTML(emp);
            });
            this.tbody.innerHTML = html;
            this.attachEventListeners();
            return;
        }

        const start = this.visibleStart;
        const end = Math.min(this.visibleEnd, employees.length);

        let html = '';
        
        if (start > 0) {
            html += `<tr style="height: ${start * this.rowHeight}px;"><td colspan="7"></td></tr>`;
        }

        for (let i = start; i < end; i++) {
            const emp = employees[i];
            html += this.createRowHTML(emp);
        }

        if (end < employees.length) {
            const remaining = employees.length - end;
            html += `<tr style="height: ${remaining * this.rowHeight}px;"><td colspan="7"></td></tr>`;
        }

        this.tbody.innerHTML = html;

        this.attachEventListeners();
    }

    createRowHTML(employee) {
        return `
            <tr data-id="${employee.id}">
                <td>${employee.id}</td>
                <td>${this.escapeHtml(employee.name)}</td>
                <td>${this.escapeHtml(employee.email)}</td>
                <td>${this.escapeHtml(employee.role)}</td>
                <td>${this.escapeHtml(employee.department || 'Unassigned')}</td>
                <td>${this.escapeHtml(employee.phone || 'N/A')}</td>
                <td>
                    <div class="action-buttons">
                        <button class="action-btn delete" data-id="${employee.id}">
                            Delete
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }

    setupVirtualScrolling(employees) {
        if (!this.tableWrapper || employees.length < 20) {
            this.visibleStart = 0;
            this.visibleEnd = employees.length;
            this.renderRows(employees);
            return;
        }

        this.currentEmployees = employees;

        if (this.scrollHandler) {
            this.tableWrapper.removeEventListener('scroll', this.scrollHandler);
        }

        this.scrollHandler = () => {
            const scrollTop = this.tableWrapper.scrollTop;
            
            this.visibleStart = Math.max(0, Math.floor(scrollTop / this.rowHeight) - 2);
            this.visibleEnd = Math.min(
                this.visibleStart + this.visibleRows + 5,
                this.currentEmployees.length
            );

            this.renderRows(this.currentEmployees);
        };

        this.tableWrapper.addEventListener('scroll', this.scrollHandler);

        this.visibleStart = 0;
        this.visibleEnd = Math.min(this.visibleRows + 5, employees.length);
        this.renderRows(employees);
    }

    attachEventListeners() {
        const deleteButtons = this.tbody?.querySelectorAll('.action-btn.delete');
        if (deleteButtons) {
            deleteButtons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const id = parseInt(e.target.getAttribute('data-id'));
                    if (this.onDelete && id) {
                        this.onDelete(id);
                    }
                });
            });
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showLoading() {
        const container = document.getElementById(this.containerId);
        if (container) {
            container.innerHTML = '<div class="loading">Loading employees...</div>';
        }
    }
}
