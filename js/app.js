import { DataService } from './services/DataService.js';
import { TableComponent } from './components/TableComponent.js';
import { SearchComponent } from './components/SearchComponent.js';
import { PaginationComponent } from './components/PaginationComponent.js';
import { MultiSelectComponent } from './components/MultiSelectComponent.js';
import { downloadFile, convertToCSV } from './utils/helpers.js';
import { generateId } from './utils/helpers.js';

export class EmployeeManagementApp {
    constructor() {
        this.dataService = new DataService();
        this.tableComponent = null;
        this.searchComponent = null;
        this.paginationComponent = null;
        this.deleteEmployeeId = null;
    }

    async init() {
        try {
            this.showLoading();

            await this.dataService.initialize();

            this.initializeComponents();

            this.setupEventListeners();

            this.dataService.subscribe(() => {
                this.updateUI();
            });

            this.updateUI();
        } catch (error) {
            console.error('Error initializing app:', error);
            this.showError('Failed to load employees. Please refresh the page.');
        }
    }

    initializeComponents() {
        this.tableComponent = new TableComponent('tableContainer', (id) => {
            this.handleDeleteClick(id);
        });

        this.searchComponent = new SearchComponent('searchContainer', (query) => {
            this.dataService.setSearchQuery(query);
        });

        this.paginationComponent = new PaginationComponent('paginationContainer', (page) => {
            this.dataService.setPage(page);
        });

        this.searchComponent.render();

        this.setupDepartmentFilter();
    }

    setupDepartmentFilter() {
        const filterContainer = document.getElementById('filterContainer');
        if (!filterContainer) return;

        const departments = this.dataService.getDepartments();
        
        this.multiSelectComponent = new MultiSelectComponent(
            'filterContainer',
            departments,
            (selected) => {
                this.dataService.setDepartmentFilter(selected);
            }
        );

        this.multiSelectComponent.render();
    }

    setupEventListeners() {
        const addBtn = document.getElementById('addEmployeeBtn');
        if (addBtn) {
            addBtn.addEventListener('click', () => {
                this.openAddModal();
            });
        }

        const closeBtn = document.querySelector('.close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.closeAddModal();
            });
        }

        const cancelBtn = document.getElementById('cancelBtn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.closeAddModal();
            });
        }

        const form = document.getElementById('employeeForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleAddEmployee();
            });
        }

        const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
        if (confirmDeleteBtn) {
            confirmDeleteBtn.addEventListener('click', () => {
                this.handleConfirmDelete();
            });
        }

        const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
        if (cancelDeleteBtn) {
            cancelDeleteBtn.addEventListener('click', () => {
                this.closeDeleteModal();
            });
        }

        const exportCSV = document.getElementById('exportCSV');
        if (exportCSV) {
            exportCSV.addEventListener('click', () => {
                this.exportToCSV();
            });
        }

        const exportJSON = document.getElementById('exportJSON');
        if (exportJSON) {
            exportJSON.addEventListener('click', () => {
                this.exportToJSON();
            });
        }

        window.addEventListener('click', (e) => {
            const employeeModal = document.getElementById('employeeModal');
            const deleteModal = document.getElementById('deleteModal');
            
            if (e.target === employeeModal) {
                this.closeAddModal();
            }
            if (e.target === deleteModal) {
                this.closeDeleteModal();
            }
        });
    }

    updateUI() {
        const employees = this.dataService.getCurrentEmployees();
        const currentPage = this.dataService.getCurrentPage();
        const totalPages = this.dataService.getTotalPages();
        const totalCount = this.dataService.getTotalCount();

        this.tableComponent.render(employees);

        this.paginationComponent.render(currentPage, totalPages, totalCount);
    }

    openAddModal() {
        const modal = document.getElementById('employeeModal');
        if (modal) {
            modal.style.display = 'block';
            document.getElementById('employeeForm').reset();
        }
    }

    closeAddModal() {
        const modal = document.getElementById('employeeModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    async handleAddEmployee() {
        const form = document.getElementById('employeeForm');
        const formData = new FormData(form);
        
        const employeeData = {
            name: formData.get('name'),
            email: formData.get('email'),
            role: formData.get('role'),
            department: formData.get('department'),
            phone: formData.get('phone')
        };

        try {
            await this.dataService.addEmployee(employeeData);
            this.closeAddModal();
            this.showSuccess('Employee added successfully!');
        } catch (error) {
            console.error('Error adding employee:', error);
            this.showError('Failed to add employee. Please try again.');
        }
    }

    handleDeleteClick(id) {
        const employee = this.dataService.collection.getById(id);
        if (employee) {
            this.deleteEmployeeId = id;
            this.openDeleteModal(employee);
        }
    }

    openDeleteModal(employee) {
        const modal = document.getElementById('deleteModal');
        const nameElement = document.getElementById('deleteEmployeeName');
        
        if (modal && nameElement) {
            nameElement.textContent = employee.name;
            modal.style.display = 'block';
        }
    }

    closeDeleteModal() {
        const modal = document.getElementById('deleteModal');
        if (modal) {
            modal.style.display = 'none';
            this.deleteEmployeeId = null;
        }
    }

    async handleConfirmDelete() {
        if (!this.deleteEmployeeId) return;

        try {
            await this.dataService.deleteEmployee(this.deleteEmployeeId);
            this.closeDeleteModal();
            this.showSuccess('Employee deleted successfully!');
        } catch (error) {
            console.error('Error deleting employee:', error);
            this.showError('Failed to delete employee. Please try again.');
        }
    }

    exportToCSV() {
        const employees = this.dataService.getAllFilteredEmployees();
        if (employees.length === 0) {
            this.showError('No employees to export.');
            return;
        }

        const headers = ['ID', 'Name', 'Email', 'Role', 'Department', 'Phone'];
        const data = employees.map(emp => ({
            'ID': emp.id,
            'Name': emp.name,
            'Email': emp.email,
            'Role': emp.role,
            'Department': emp.department || 'Unassigned',
            'Phone': emp.phone || 'N/A'
        }));

        const csv = convertToCSV(data, headers);
        const filename = `employees_${new Date().toISOString().split('T')[0]}.csv`;
        downloadFile(csv, filename, 'text/csv');
        this.showSuccess('CSV exported successfully!');
    }

    exportToJSON() {
        const employees = this.dataService.getAllFilteredEmployees();
        if (employees.length === 0) {
            this.showError('No employees to export.');
            return;
        }

        const data = employees.map(emp => emp.toJSON ? emp.toJSON() : emp);
        const json = JSON.stringify(data, null, 2);
        const filename = `employees_${new Date().toISOString().split('T')[0]}.json`;
        downloadFile(json, filename, 'application/json');
        this.showSuccess('JSON exported successfully!');
    }

    showLoading() {
        const container = document.getElementById('tableContainer');
        if (container) {
            container.innerHTML = '<div class="loading">Loading employees...</div>';
        }
    }

    showError(message) {
        alert(`Error: ${message}`);
    }

    showSuccess(message) {
        alert(`Success: ${message}`);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const app = new EmployeeManagementApp();
    app.init();
});
