import { EmployeeCollection } from '../models/EmployeeCollection.js';
import { EmployeeAPI } from '../api/EmployeeAPI.js';

export class DataService {
    constructor() {
        this.api = new EmployeeAPI();
        this.collection = new EmployeeCollection();
        this.filteredCollection = new EmployeeCollection();
        this.currentPage = 1;
        this.pageSize = 10;
        this.searchQuery = '';
        this.selectedDepartments = [];
        this.listeners = [];
    }

    async initialize() {
        try {
            const employees = await this.api.fetchEmployees();
            this.collection = new EmployeeCollection(employees);
            this.applyFilters();
            this.notifyListeners();
            return this.collection;
        } catch (error) {
            console.error('Error initializing data service:', error);
            throw error;
        }
    }

    getCurrentEmployees() {
        return this.filteredCollection.paginate(this.currentPage, this.pageSize);
    }

    getAllFilteredEmployees() {
        return this.filteredCollection.getAll();
    }

    getTotalCount() {
        return this.filteredCollection.count();
    }

    getTotalPages() {
        return this.filteredCollection.getTotalPages(this.pageSize);
    }

    getCurrentPage() {
        return this.currentPage;
    }

    setSearchQuery(query) {
        this.searchQuery = query;
        this.currentPage = 1;
        this.applyFilters();
        this.notifyListeners();
    }

    setDepartmentFilter(departments) {
        this.selectedDepartments = Array.isArray(departments) ? departments : [departments];
        this.currentPage = 1;
        this.applyFilters();
        this.notifyListeners();
    }

    applyFilters() {
        let filtered = this.collection;

        if (this.searchQuery) {
            const searchResults = filtered.search(this.searchQuery);
            filtered = new EmployeeCollection(searchResults);
        }

        if (this.selectedDepartments.length > 0) {
            const deptResults = filtered.filterByDepartments(this.selectedDepartments);
            filtered = new EmployeeCollection(deptResults);
        }

        this.filteredCollection = filtered;
    }

    setPage(page) {
        const totalPages = this.getTotalPages();
        if (page >= 1 && page <= totalPages) {
            this.currentPage = page;
            this.notifyListeners();
        }
    }

    async addEmployee(employeeData) {
        try {
            const employee = await this.api.createEmployee(employeeData);
            this.collection.add(employee);
            this.applyFilters();
            this.notifyListeners();
            return employee;
        } catch (error) {
            console.error('Error adding employee:', error);
            throw error;
        }
    }

    async deleteEmployee(id) {
        try {
            await this.api.deleteEmployee(id);
            this.collection.remove(id);
            this.applyFilters();
            this.notifyListeners();
            return true;
        } catch (error) {
            console.error('Error deleting employee:', error);
            throw error;
        }
    }

    getDepartments() {
        return this.collection.getDepartments();
    }

    subscribe(callback) {
        this.listeners.push(callback);
    }

    unsubscribe(callback) {
        this.listeners = this.listeners.filter(listener => listener !== callback);
    }

    notifyListeners() {
        this.listeners.forEach(callback => callback());
    }
}
