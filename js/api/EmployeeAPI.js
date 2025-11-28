import { Employee } from '../models/Employee.js';

export class EmployeeAPI {
    constructor() {
        this.baseURL = 'https://dummyjson.com/users';
        this.localStorageKey = 'employee_management_data';
    }

    async fetchEmployees() {
        try {
            const response = await fetch(`${this.baseURL}?limit=100`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            
            const employees = data.users.map(user => {
                const employeeData = {
                    id: user.id,
                    name: `${user.firstName} ${user.lastName}`,
                    email: user.email,
                    role: user.company?.title || 'Employee',
                    department: this.mapDepartment(user.company?.department || 'Engineering'),
                    phone: user.phone,
                    address: {
                        address: user.address?.address,
                        city: user.address?.city,
                        state: user.address?.state
                    },
                    company: {
                        name: user.company?.name || 'Unknown'
                    }
                };
                return Employee.fromAPI(employeeData);
            });

            this.saveToLocalStorage(employees);
            
            return employees;
        } catch (error) {
            console.error('Error fetching employees:', error);
            return this.getFromLocalStorage();
        }
    }

    mapDepartment(dept) {
        const departmentMap = {
            'Engineering': 'Engineering',
            'Marketing': 'Marketing',
            'Sales': 'Sales',
            'Human Resources': 'HR',
            'Finance': 'Finance',
            'Operations': 'Operations'
        };
        
        for (const [key, value] of Object.entries(departmentMap)) {
            if (dept && dept.toLowerCase().includes(key.toLowerCase())) {
                return value;
            }
        }
        
        return dept || 'Engineering';
    }

    async createEmployee(employeeData) {
        try {
            const newEmployee = new Employee({
                id: Date.now(),
                ...employeeData
            });

            const employees = this.getFromLocalStorage();
            employees.push(newEmployee);
            
            this.saveToLocalStorage(employees);
            
            return newEmployee;
        } catch (error) {
            console.error('Error creating employee:', error);
            throw error;
        }
    }

    async updateEmployee(id, employeeData) {
        try {
            const employees = this.getFromLocalStorage();
            const index = employees.findIndex(emp => emp.id === id);
            
            if (index === -1) {
                throw new Error('Employee not found');
            }

            employees[index] = { ...employees[index], ...employeeData };
            this.saveToLocalStorage(employees);
            
            return employees[index];
        } catch (error) {
            console.error('Error updating employee:', error);
            throw error;
        }
    }

    async deleteEmployee(id) {
        try {
            const employees = this.getFromLocalStorage();
            const filtered = employees.filter(emp => emp.id !== id);
            
            if (filtered.length === employees.length) {
                throw new Error('Employee not found');
            }

            this.saveToLocalStorage(filtered);
            return true;
        } catch (error) {
            console.error('Error deleting employee:', error);
            throw error;
        }
    }

    saveToLocalStorage(employees) {
        try {
            const data = employees.map(emp => emp.toJSON ? emp.toJSON() : emp);
            localStorage.setItem(this.localStorageKey, JSON.stringify(data));
        } catch (error) {
            console.error('Error saving to localStorage:', error);
        }
    }

    getFromLocalStorage() {
        try {
            const data = localStorage.getItem(this.localStorageKey);
            if (data) {
                const parsed = JSON.parse(data);
                return parsed.map(emp => new Employee(emp));
            }
            return [];
        } catch (error) {
            console.error('Error reading from localStorage:', error);
            return [];
        }
    }
}
