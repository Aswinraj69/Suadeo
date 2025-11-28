export class Employee {
    constructor(data = {}) {
        this.id = data.id || null;
        this.name = data.name || '';
        this.email = data.email || '';
        this.role = data.role || data.job || '';
        this.department = data.department || '';
        this.phone = data.phone || data.phoneNumber || '';
        this.address = data.address || {};
        this.company = data.company || {};
    }

    getFullName() {
        return this.name;
    }

    getFormattedPhone() {
        if (!this.phone) return 'N/A';
        return this.phone;
    }

    getDepartment() {
        return this.department || 'Unassigned';
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            email: this.email,
            role: this.role,
            department: this.department,
            phone: this.phone,
            address: this.address,
            company: this.company
        };
    }

    static fromAPI(data) {
        const employee = new Employee();
        employee.id = data.id;
        employee.name = `${data.firstName || data.name?.first || ''} ${data.lastName || data.name?.last || ''}`.trim() || data.name || data.username || 'Unknown';
        employee.email = data.email || '';
        employee.role = data.jobTitle || data.title || data.position || 'Employee';
        employee.department = data.department || data.company?.department || 'Unassigned';
        employee.phone = data.phone || data.phoneNumber || '';
        employee.address = data.address || {};
        employee.company = data.company || {};
        
        return employee;
    }
}
