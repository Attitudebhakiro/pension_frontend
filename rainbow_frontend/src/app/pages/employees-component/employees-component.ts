import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, EventEmitter, Output } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { CountryCode } from 'src/app/core/data-sources/CountryCode';
import { AddOrgEmployeeDto, AddPlanDto } from 'src/app/core/models/dtos/add-record-dtos';
import { User } from 'src/app/core/models/entities/entities';
import { PensionType, Role, Gender } from 'src/app/core/models/general-models/general-models';
import { AddEmployeesResponseItem, AddEmployeesResponse } from 'src/app/core/models/response/response';
import { PhoneFormatPipe } from 'src/app/core/pipes/phone-format-pipe';
import { AuthService } from 'src/app/core/services/auth-service';
import { CountryCodeService } from 'src/app/core/services/country-code.service';
import { DashboardService } from 'src/app/core/services/dashboard-service';
import { PlanService } from 'src/app/core/services/plan-service';
import { EmploymentService } from '../../core/services/employment.service';
import { EmployeeService } from 'src/app/core/services/emplyee-service';

@Component({
  selector: 'app-employees-component',
  imports: [ReactiveFormsModule, BrowserModule, CommonModule, FormsModule, PhoneFormatPipe],
  templateUrl: './employees-component.html',
  styleUrl: './employees-component.scss',
})
export class EmployeesComponent {
    @Output() add = new EventEmitter<AddOrgEmployeeDto>();

    form: FormGroup;
    showModal = false;
    submitted = false;
    countryCodes: CountryCode[] = [];
    employees: AddOrgEmployeeDto[] = [];
    private NAME_REGEX = /^[a-zA-Z_ ]*$/;

    public Math = Math;
    allEmployzForStats: User[] = [];
    employz: User[] = [];
    pagedEmployz: User[] = [];
    page = 0;
    size = 5;
    maxRecords = 5000;
    backendPageSize = 5000;
    total = 0;

    filteredEmployz: User[] = [];
    searchTerm = '';

    // simple stats
    totalEmployees = 0;
    maleCount = 0;
    femaleCount = 0;
    rolesCount: Record<string, number> = {};

    // upload CSV state
    csvEmployees: AddOrgEmployeeDto[] = [];
    csvFileName = '';
    savedEmployees: AddEmployeesResponseItem[] = [];
    failedEmployees: AddEmployeesResponseItem[] = [];

    constructor(
      private fb: FormBuilder,
      private authServince: AuthService,
      private cdr: ChangeDetectorRef,
      private countryService: CountryCodeService,
      private dashboardService: DashboardService,
      private planService: PlanService,
      private employeeService: EmployeeService
    ) {
      this.countryCodes = this.countryService.getAll();
      this.loadEmployees();

      this.form = this.fb.group({
        name: ['', [
          Validators.required,
          Validators.minLength(5),
          Validators.maxLength(30),
          Validators.pattern(this.NAME_REGEX)
        ]],
        countryCode: ['', Validators.required],
        phoneNumber: ['', [
          Validators.required,
          Validators.pattern(/^\d{9}$/)
        ]],
        email: ['', [
          Validators.required,
          Validators.email,
          Validators.minLength(4),
          Validators.maxLength(30)
        ]],
        role: ['', Validators.required],
        idNumber: ['', Validators.required],
        dob: ['', Validators.required],
        gender: ['', Validators.required]
      });
    }

    openModal(): void {
      this.showModal = true;
      this.submitted = false;
      this.form.markAsPristine();
      this.form.markAsUntouched();
    }

    closeModal(): void {
      this.showModal = false;
      this.form.reset();
      this.submitted = false;
    }

    submit(): void {
      this.submitted = true;

      if (this.form.invalid) {
        this.form.markAllAsTouched();
        return;
      }

      const { countryCode, phoneNumber, ...rest } = this.form.value;
      const payload: AddOrgEmployeeDto = {
        ...rest,
        msisdn: `${countryCode}${phoneNumber}`
      };

      this.add.emit(payload);
      this.employees.push(payload);

      this.employeeService.addEmployee(this.employees).subscribe({
        next: (response) => {
          if (response.code === '200') {
            alert('Added successfully');
            this.loadEmployees();
            this.cdr.detectChanges();
          } else {
            alert('Failed to add employees');
          }
        },
        error: (error) => {
          console.error('Error adding employees:', error);
          alert('Failed to add employees');
        }
      });

      this.closeModal();
    }

    control(name: string) {
      return this.form.get(name);
    }

    formatPhone(event: Event) {
      const input = event.target as HTMLInputElement;
      const digits = input.value.replace(/\D/g, '').slice(0, 9);
      input.value = digits;
      this.form.get('phoneNumber')?.setValue(digits, { emitEvent: false });
    }

    loadEmployees(): void {
      this.dashboardService
        .getOrganizationEmployees(0, this.maxRecords, this.maxRecords, this.backendPageSize)
        .subscribe({
          next: res => {
            this.allEmployzForStats = res.content || [];
            this.total = this.allEmployzForStats.length;

            this.applySearch();
            this.computeStats();
            this.cdr.markForCheck();
          },
          error: err => {
            console.error('Failed to load employees', err);
            this.filteredEmployz = [];
            this.pagedEmployz = [];
            this.allEmployzForStats = [];
            this.total = 0;
            this.computeStats();
          }
        });
    }

    nextPage(): void {
      const maxPage = Math.max(0, Math.ceil(this.filteredEmployz.length / this.size) - 1);
      if (this.page < maxPage) {
        this.page++;
        this.updatePagedEmployees();
      }
    }

    prevPage(): void {
      if (this.page > 0) {
        this.page--;
        this.updatePagedEmployees();
      }
    }

    updatePagedEmployees(): void {
      const start = this.page * this.size;
      this.pagedEmployz = this.filteredEmployz.slice(start, start + this.size);
    }

    applySearch(): void {
      const term = (this.searchTerm || '').trim().toLowerCase();

      if (!term) {
        this.filteredEmployz = [...this.allEmployzForStats];
      } else {
        this.filteredEmployz = this.allEmployzForStats.filter(e => {
          const name = (e.name || '').toLowerCase();
          const idNumber = (e.idNumber || '').toLowerCase();

          return name.includes(term) || idNumber.includes(term);
        });
      }

      this.total = this.filteredEmployz.length;
      this.page = 0;
      this.updatePagedEmployees();
    }

    clearSearch(): void {
      this.searchTerm = '';
      this.applySearch();
    }

    computeStats(): void {
      const statsSource = this.allEmployzForStats;

      this.totalEmployees = statsSource.length;
      this.maleCount = statsSource.filter(e => e.gender === 'MALE').length;
      this.femaleCount = statsSource.filter(e => e.gender === 'FEMALE').length;

      this.rolesCount = {};
      statsSource.forEach(e => {
        const r = e.role ?? 'UNKNOWN';
        this.rolesCount[r] = (this.rolesCount[r] || 0) + 1;
      });
    }

    // ...existing code...
    addSinglePlan(): void {
      this.openPlanModal();
    }

    // Plan modal state & fields
    showPlanModal = false;
    planMemberEmail = '';
    planPartnerName = '';
    planPensionType: PensionType | null = null;

    // lists for selects derived from enums
    pensionTypes: PensionType[] = Object.values(PensionType);

    openPlanModal(): void {
      if (!this.allEmployzForStats.length) {
        this.loadEmployees();
      }

      this.planMemberEmail = '';
      this.planPartnerName = '';
      this.planPensionType = PensionType.RPF;
      this.showPlanModal = true;
    }

    closePlanModal(): void {
      this.showPlanModal = false;
    }

    selectEmployeeForPlan(e: User): void {
      this.planMemberEmail = e.email ?? '';
      this.planPartnerName = e.name ?? '';
    }

    submitPlanFromModal(): void {
      if (!this.planMemberEmail || !this.planPartnerName) {
        alert('Member email and partner name are required');
        return;
      }

      const selectedUser = this.allEmployzForStats.find(
        e => (e.email ?? '').trim().toLowerCase() === this.planMemberEmail.trim().toLowerCase()
      );

      if (!selectedUser) {
        alert('Selected employee was not found.');
        return;
      }

      const plan: AddPlanDto = {
        memberEmail: selectedUser.email ?? '',
        partnerName: selectedUser.name ?? '',
        pensionType: this.planPensionType,
        organizationName: '',
        organizationReference: '',
        personal: false
      };

      this.planService.addPlans([plan]).subscribe({
        next: (res) => {
          const msg = (res.plans || []).map(p => `${p.memberEmail}: ${p.message}`).join('\n');
          alert('Add plans response:\n' + msg);
          this.closePlanModal();
          this.loadEmployees();
        },
        error: (err) => {
          console.error('Failed to add plan', err);
          alert('Failed to add plan');
        }
      });
    }
  // upload CSV employees
      triggerCsvInput(fileInput: HTMLInputElement): void {
      fileInput.click();
    }

    onCsvSelected(event: Event): void {
      const input = event.target as HTMLInputElement;
      const file = input.files && input.files.length ? input.files[0] : null;

      this.csvEmployees = [];
      this.csvFileName = '';
      this.savedEmployees = [];
      this.failedEmployees = [];

      if (!file) {
        this.cdr.detectChanges();
        return;
      }

      this.csvFileName = file.name;

      const reader = new FileReader();

      reader.onload = () => {
        const text = String(reader.result ?? '');
        const parsed = this.parseCsvText(text);

        this.csvEmployees = parsed;

        this.cdr.detectChanges();

        if (!this.csvEmployees.length) {
          alert('No valid employee records found in the CSV file.');
          return;
        }

        alert(`${this.csvEmployees.length} employee record(s) ready for upload.`);
      };

      reader.onerror = () => {
        this.cdr.detectChanges();
        alert('Failed to read CSV file.');
      };

      reader.readAsText(file);
    }
    private parseCsvText(text: string): AddOrgEmployeeDto[] {
  const normalizedText = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = normalizedText
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);

  if (!lines.length) {
    return [];
  }

  const headers = this.splitCsvLine(lines[0]).map(header => this.normalizeCsvHeader(header));

  const requiredHeaders = ['name', 'msisdn', 'email', 'role', 'idnumber', 'dob', 'gender'];
  const missingHeaders = requiredHeaders.filter(header => !headers.includes(header));

  if (missingHeaders.length) {
    alert(`Missing required CSV column(s): ${missingHeaders.join(', ')}`);
    return [];
  }

  const records: AddOrgEmployeeDto[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = this.splitCsvLine(lines[i]);
    const row: Record<string, string> = {};

    headers.forEach((header, index) => {
      row[header] = this.cleanCsvValue(values[index] ?? '');
    });

    const employee: AddOrgEmployeeDto = {
      name: row['name'] ?? '',
      msisdn: row['msisdn'] ?? '',
      email: row['email'] ?? '',
      role: (row['role'] ? row['role'].toUpperCase() : null) as Role | null,
      idNumber: row['idnumber'] ?? '',
      dob: row['dob'] ?? '',
      gender: (row['gender'] ? row['gender'].toUpperCase() : null) as Gender | null
    };

    const hasAnyValue =
      employee.name ||
      employee.msisdn ||
      employee.email ||
      employee.role ||
      employee.idNumber ||
      employee.dob ||
      employee.gender;

    if (hasAnyValue) {
      records.push(employee);
    }
  }

  return records;
}

private splitCsvLine(line: string): string[] {
  const values: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      values.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  values.push(current);
  return values;
}

private normalizeCsvHeader(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
}

private cleanCsvValue(value: string): string {
  return value.trim();
}

    uploadCsvEmployees(): void {
    if (!this.csvEmployees.length) {
      alert('Please choose a CSV file first.');
      return;
    }

    this.savedEmployees = [];
    this.failedEmployees = [];
    this.cdr.detectChanges();

    this.employeeService.addEmployees(this.csvEmployees).subscribe({
      next: (response) => {
        const employees = response.employees ?? [];

        this.savedEmployees = employees.filter(item =>
          (item.message || '').toLowerCase().includes('user added successfully')
        );

        this.failedEmployees = employees.filter(item =>
          !(item.message || '').toLowerCase().includes('user added successfully')
        );

        this.downloadAddEmployeesResponseCsv(employees);

        if (response.code === '200') {
          this.loadEmployees();
          this.cdr.detectChanges();
        }
        this.csvEmployees = [];
        this.csvFileName = '';
        this.cdr.detectChanges();
        alert(
          `Upload complete. Saved: ${this.savedEmployees.length}, Failed: ${this.failedEmployees.length}`
        );
      },
      error: (error) => {
        console.error('Error uploading CSV employees:', error);
        this.cdr.detectChanges();
        alert('Failed to upload CSV employees');
      }
    });
  }
    
  private downloadAddEmployeesResponseCsv(employees: AddEmployeesResponseItem[]): void {
  if (!employees.length) {
    return;
  }

  const headers = ['email', 'message'];
  const rows = employees.map(item => [
    this.escapeCsvValue(item.email),
    this.escapeCsvValue(item.message)
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = this.getAddEmployeesResponseFileName();
  link.style.display = 'none';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.URL.revokeObjectURL(url);
}

private escapeCsvValue(value: string): string {
  const safeValue = String(value ?? '');
  return `"${safeValue.replace(/"/g, '""')}"`;
}

private getAddEmployeesResponseFileName(): string {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');

  return `employee-upload-results-${year}-${month}-${day}-${hours}-${minutes}-${seconds}.csv`;
}


}
