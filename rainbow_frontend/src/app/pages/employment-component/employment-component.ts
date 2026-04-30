import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { AddEmploymentDto } from 'src/app/core/models/dtos/add-record-dtos';
import { Employment } from 'src/app/core/models/entities/entities';
import { AddEmploymentResponse } from 'src/app/core/models/response/response';
import { EmployeeService } from 'src/app/core/services/emplyee-service';

@Component({
  selector: 'app-employment-component',
  imports: [ReactiveFormsModule, BrowserModule, CommonModule, FormsModule],
  templateUrl: './employment-component.html',
  styleUrl: './employment-component.scss',
})
export class EmploymentComponent {
    // upload CSV state
      csvEmployees: AddEmploymentDto[] = [];
      csvFileName = '';
      csvValidationErrors: { row: number; employeeEmail: string; message: string }[] = [];
      csvUploadResponse: AddEmploymentResponse | null = null;

  constructor(
    private employeeService: EmployeeService,
    private cdr: ChangeDetectorRef
  ) {
    this.loadEmployments()
  }

  triggerCsvInput(fileInput: HTMLInputElement): void {
    fileInput.click();
  }

  onCsvSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files && input.files.length ? input.files[0] : null;

    this.csvEmployees = [];
    this.csvFileName = '';
    this.csvValidationErrors = [];
    this.csvUploadResponse = null;
    this.cdr.detectChanges();

    if (!file) {
      return;
    }

    this.csvFileName = file.name;
    this.cdr.detectChanges();

    const reader = new FileReader();

    reader.onload = () => {
      const text = String(reader.result ?? '');
      const parsed = this.parseEmploymentCsvText(text);

      this.csvEmployees = parsed.validRecords;
      this.csvValidationErrors = parsed.errors;
      this.cdr.detectChanges();

      if (!this.csvEmployees.length && this.csvValidationErrors.length) {
        alert(`CSV loaded with ${this.csvValidationErrors.length} validation error(s). No valid records found.`);
        return;
      }

      if (this.csvValidationErrors.length) {
        alert(
          `CSV loaded. Valid records: ${this.csvEmployees.length}. Validation errors: ${this.csvValidationErrors.length}.`
        );
        return;
      }

      alert(`${this.csvEmployees.length} employment record(s) ready for upload.`);
    };

    reader.onerror = () => {
      this.cdr.detectChanges();
      alert('Failed to read CSV file.');
    };

    reader.readAsText(file);
  }

  uploadCsvEmployees(): void {
    if (!this.csvEmployees.length) {
      alert('Please choose a valid CSV file first.');
      return;
    }

    if (this.csvValidationErrors.length) {
      alert('Please fix CSV validation errors before uploading.');
      return;
    }

    this.csvUploadResponse = null;
    this.cdr.detectChanges();

    this.employeeService.addEmployments(this.csvEmployees).subscribe({
      next: (response) => {
        this.csvUploadResponse = response;
        this.cdr.detectChanges();

        alert(
          `${response.message} Success: ${response.successCount}, Failed: ${response.failureCount}`
        );
      },
      error: (error) => {
        console.error('Error uploading employment CSV:', error);
        this.cdr.detectChanges();
        alert('Failed to upload employment CSV');
      }
    });
  }

  private parseEmploymentCsvText(text: string): {
    validRecords: AddEmploymentDto[];
    errors: { row: number; employeeEmail: string; message: string }[];
  } {
    const normalizedText = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const lines = normalizedText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    if (!lines.length) {
      return { validRecords: [], errors: [] };
    }

    const headers = this.splitCsvLine(lines[0]).map(header => this.normalizeCsvHeader(header));

    const requiredHeaders = [
      'employeeemail',
      'employeename',
      'companyname',
      'occupation',
      'startdate',
      'currency',
      'salary',
      'employmenttype',
      'current'
    ];

    const missingHeaders = requiredHeaders.filter(header => !headers.includes(header));

    if (missingHeaders.length) {
      return {
        validRecords: [],
        errors: [
          {
            row: 0,
            employeeEmail: '',
            message: `Missing required CSV column(s): ${missingHeaders.join(', ')}`
          }
        ]
      };
    }

    const validRecords: AddEmploymentDto[] = [];
    const errors: { row: number; employeeEmail: string; message: string }[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = this.splitCsvLine(lines[i]);
      const row: Record<string, string> = {};

      headers.forEach((header, index) => {
        row[header] = this.cleanCsvValue(values[index] ?? '');
      });

      const employment: AddEmploymentDto = {
        employeeEmail: row['employeeemail'] ?? '',
        employeeName: row['employeename'] ?? '',
        companyName: row['companyname'] ?? '',
        occupation: row['occupation'] ?? '',
        startDate: row['startdate'] ?? '',
        endDate: row['enddate'] ?? '',
        currency: row['currency'] ?? '',
        salary: row['salary'] ? Number(row['salary']) : null,
        employmentType: row['employmenttype'] ?? '',
        current: this.parseBoolean(row['current'])
      };

      const rowErrors = this.validateEmploymentRecord(employment);

      if (rowErrors.length) {
        errors.push({
          row: i + 1,
          employeeEmail: employment.employeeEmail,
          message: rowErrors.join('; ')
        });
      } else {
        validRecords.push(employment);
      }
    }

    return { validRecords, errors };
  }

  private validateEmploymentRecord(employment: AddEmploymentDto): string[] {
    const errors: string[] = [];

    if (!employment.employeeEmail) {
      errors.push('employeeEmail is required');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(employment.employeeEmail)) {
      errors.push('employeeEmail must be a valid email');
    } else if (employment.employeeEmail.length < 4 || employment.employeeEmail.length > 30) {
      errors.push('employeeEmail must be between 4 and 30 characters');
    }

    if (!employment.employeeName) {
      errors.push('employeeName is required');
    } else if (!/^[a-zA-Z_ ]*$/.test(employment.employeeName)) {
      errors.push('employeeName can only have letters');
    } else if (employment.employeeName.length < 5 || employment.employeeName.length > 30) {
      errors.push('employeeName must be between 5 and 30 characters');
    }

    if (!employment.companyName) {
      errors.push('companyName is required');
    } else if (!/^[a-zA-Z_ ]*$/.test(employment.companyName)) {
      errors.push('companyName can only have letters');
    } else if (employment.companyName.length < 2 || employment.companyName.length > 30) {
      errors.push('companyName must be between 2 and 30 characters');
    }

    if (!employment.occupation) {
      errors.push('occupation is required');
    } else if (!/^[a-zA-Z_ ]*$/.test(employment.occupation)) {
      errors.push('occupation can only have letters');
    } else if (employment.occupation.length < 2 || employment.occupation.length > 30) {
      errors.push('occupation must be between 2 and 30 characters');
    }

    if (!employment.startDate) {
      errors.push('startDate is required');
    } else if (!this.isValidDateString(employment.startDate)) {
      errors.push('startDate must be in yyyy-MM-dd format');
    }

    if (employment.endDate && !this.isValidDateString(employment.endDate)) {
      errors.push('endDate must be in yyyy-MM-dd format');
    }

    if (!employment.currency) {
      errors.push('currency is required');
    }

    if (employment.salary === null || Number.isNaN(employment.salary)) {
      errors.push('salary is required');
    } else if (employment.salary <= 0) {
      errors.push('salary must be positive');
    }

    if (!employment.employmentType) {
      errors.push('employmentType is required');
    }

    if (employment.current === null) {
      errors.push('current must be true or false');
    }

    return errors;
  }

  private isValidDateString(value: string): boolean {
    return /^\d{4}-\d{2}-\d{2}$/.test(value);
  }

  private parseBoolean(value: string): boolean | null {
    const normalized = String(value ?? '').trim().toLowerCase();

    if (normalized === 'true') {
      return true;
    }

    if (normalized === 'false') {
      return false;
    }

    return null;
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


  //table
  public Math = Math;

  allEmployments: Employment[] = [];
  filteredEmployments: Employment[] = [];
  pagedEmployments: Employment[] = [];

  page = 0;
  size = 5;
  total = 0;
  maxRecords = 5000;
  backendPageSize = 5000;
  searchTerm = '';

loadEmployments(): void {
  this.employeeService
    .getEmployments(0, this.maxRecords, this.maxRecords, this.backendPageSize)
    .subscribe({
      next: res => {
        this.allEmployments = res.data || [];
        this.total = this.allEmployments.length;
        this.applySearch();
        this.cdr.detectChanges();
      },
      error: err => {
        console.error('Failed to load employments', err);
        this.allEmployments = [];
        this.filteredEmployments = [];
        this.pagedEmployments = [];
        this.total = 0;
        this.cdr.detectChanges();
      }
    });
}

applySearch(): void {
  const term = (this.searchTerm || '').trim().toLowerCase();

  if (!term) {
    this.filteredEmployments = [...this.allEmployments];
  } else {
    this.filteredEmployments = this.allEmployments.filter(e => {
      const employeeName = (e.employeeName || '').toLowerCase();
      const employeeEmail = (e.employeeEmail || '').toLowerCase();
      const companyName = (e.companyName || '').toLowerCase();
      const occupation = (e.occupation || '').toLowerCase();

      return (
        employeeName.includes(term) ||
        employeeEmail.includes(term) ||
        companyName.includes(term) ||
        occupation.includes(term)
      );
    });
  }

  this.total = this.filteredEmployments.length;
  this.page = 0;
  this.updatePagedEmployments();
}

clearSearch(): void {
  this.searchTerm = '';
  this.applySearch();
}

updatePagedEmployments(): void {
  const start = this.page * this.size;
  this.pagedEmployments = this.filteredEmployments.slice(start, start + this.size);
}

nextPage(): void {
  const maxPage = Math.max(0, Math.ceil(this.filteredEmployments.length / this.size) - 1);
  if (this.page < maxPage) {
    this.page++;
    this.updatePagedEmployments();
  }
}

prevPage(): void {
  if (this.page > 0) {
    this.page--;
    this.updatePagedEmployments();
  }
}

}
