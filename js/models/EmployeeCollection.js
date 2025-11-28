import { Employee } from './Employee.js';

export class EmployeeCollection {
    constructor(employees = []) {
        this.employees = employees.map(emp => 
            emp instanceof Employee ? emp : new Employee(emp)
        );
    }

    getAll() {
        return this.employees;
    }

    getById(id) {
        return this.employees.find(emp => emp.id === id);
    }

    add(employee) {
        const emp = employee instanceof Employee ? employee : new Employee(employee);
        this.employees.push(emp);
        return emp;
    }

    remove(id) {
        const index = this.employees.findIndex(emp => emp.id === id);
        if (index !== -1) {
            return this.employees.splice(index, 1)[0];
        }
        return null;
    }

    update(id, data) {
        const employee = this.getById(id);
        if (employee) {
            Object.assign(employee, data);
            return employee;
        }
        return null;
    }

    filter(callback) {
        return new EmployeeCollection(this.employees.filter(callback));
    }

    search(query) {
        if (!query || query.trim() === '') {
            return this.employees;
        }

        const lowerQuery = query.toLowerCase();
        return this.employees.filter(emp => 
            emp.name.toLowerCase().includes(lowerQuery) ||
            emp.email.toLowerCase().includes(lowerQuery) ||
            emp.role.toLowerCase().includes(lowerQuery) ||
            emp.department.toLowerCase().includes(lowerQuery)
        );
    }

    filterByDepartments(departments) {
        if (!departments || departments.length === 0) {
            return this.employees;
        }

        return this.employees.filter(emp => 
            departments.includes(emp.department)
        );
    }

    getDepartments() {
        const departments = this.employees
            .map(emp => emp.department || 'Unassigned')
            .filter((dept, index, self) => self.indexOf(dept) === index);
        return departments.sort();
    }

    count() {
        return this.employees.length;
    }

    paginate(page, pageSize) {
        const start = (page - 1) * pageSize;
        const end = start + pageSize;
        return this.employees.slice(start, end);
    }

    getTotalPages(pageSize) {
        return Math.ceil(this.employees.length / pageSize);
    }
}
