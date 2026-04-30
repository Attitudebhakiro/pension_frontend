// Angular import
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../../core/services/auth-service';
import { HttpErrorResponse } from '@angular/common/http';
import { AddUserDto } from 'src/app/core/models/dtos/add-record-dtos';

import { CountryCodeService } from 'src/app/core/services/country-code.service';
import { CountryCode } from 'src/app/core/data-sources/CountryCode';
import { RegisterResponse } from 'src/app/core/models/response/response';


@Component({
  selector: 'app-auth-register',
  imports: [RouterModule, ReactiveFormsModule, CommonModule],
  templateUrl: './auth-register.component.html',
  styleUrl: './auth-register.component.scss'
})
export class AuthRegisterComponent implements OnInit {
  // public method
  SignUpOptions = [
    {
      image: 'assets/images/authentication/google.svg',
      name: 'Google'
    },
    {
      image: 'assets/images/authentication/twitter.svg',
      name: 'Twitter'
    },
    {
      image: 'assets/images/authentication/facebook.svg',
      name: 'Facebook'
    }
  ];
  signupForm!: FormGroup;

  submitted = false;
  success = false;
  failed = false;
  formError = '';
  successMessage = '';
  user: AddUserDto
  countryCodes: CountryCode[] = [];

  constructor(
    private fb: FormBuilder,
    private authServince: AuthService,
     private cdr: ChangeDetectorRef,
      private countryService: CountryCodeService
  ) {}

 
  ngOnInit(): void {
  this.countryCodes = this.countryService.getAll();

  this.signupForm = this.fb.group(
    {
      firstName: ['', [Validators.required, Validators.pattern(/^[A-Za-z]{2,20}$/)]],
      lastName: ['', [Validators.required, Validators.pattern(/^[A-Za-z]{2,20}$/)]],
      countryCode: ['', Validators.required],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^\d{9}$/)]],
      organizationName: [''],
      role: ['', Validators.required],
      idNumber: ['',[Validators.required, Validators.pattern(/^[A-Z0-9]{5,20}$/)]],
      dob: ['', Validators.required],
      gender: ['', Validators.required],
      emailAddress: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(20)]],
      confirmPassword: ['', Validators.required]
    },
    { validators: this.passwordMatch }
  );

  this.signupForm.get('role')?.valueChanges.subscribe((value) => {
    const organizationName = this.signupForm.get('organizationName');

    if (value === 'ORG_ADMIN') {
      organizationName?.setValidators([
        Validators.required,
        Validators.pattern(/^[A-Za-z ]{2,50}$/)
      ]);
    } else {
      organizationName?.clearValidators();
      organizationName?.setValue('');
    }

    organizationName?.updateValueAndValidity();
  });

  const organizationName = this.signupForm.get('organizationName');
  if (this.signupForm.get('role')?.value === 'ORG_ADMIN') {
    organizationName?.setValidators([
      Validators.required,
      Validators.pattern(/^[A-Za-z ]{2,20}$/)
    ]);
  } else {
    organizationName?.clearValidators();
  }
  organizationName?.updateValueAndValidity();
}

  passwordMatch(group: AbstractControl) {
    const pass = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return pass === confirm ? null : { notMatching: true };
  }

  get f() {
  return this.signupForm.controls as {
    firstName: any;
    lastName: any;
    countryCode: any;
    phoneNumber: any;
    organizationName: any;
    role:any;
    idNumber:any;
    dob:any;
    gender:any;
    emailAddress: any;
    password: any;
    confirmPassword: any;
  };
}


  // formatting mask → digits only, max 9
  formatPhone(event: any) {
    let v = event.target.value.replace(/\D/g, '');
    if (v.length > 9) v = v.slice(0, 9);
    this.signupForm.patchValue({ phoneNumber: v });
  }

  submit(): void {
  this.submitted = true;
  this.success = false;
  this.failed = false;

  if (this.signupForm.invalid) {
    this.failed = true;
    this.formError = 'Please fix validation errors before submitting.';
    return;
  }

  const fullPhone =
    this.signupForm.value.countryCode + this.signupForm.value.phoneNumber;
    console.log('fullPhone',fullPhone)
  this.user = {
    name: this.signupForm.value.firstName + ' ' + this.signupForm.value.lastName,
    msisdn: fullPhone.substring(1),
    organizationName: this.signupForm.value.organizationName ?? '',
    email: this.signupForm.value.emailAddress ?? '',
    password: this.signupForm.value.password ?? '',
    role: this.signupForm.value.role,
    idNumber: this.signupForm.value.idNumber,
    dob: this.signupForm.value.dob ?? '',
    gender: this.signupForm.value.gender ?? null,
    title: ''
  };

  console.log('Full User:', this.user);

  this.authServince.register(this.user).subscribe(
    (data: RegisterResponse) => {
      console.log(data.message);
      this.success = true;
      this.successMessage = data.message;
      this.signupForm.reset();
      this.submitted = false;
      this.cdr.detectChanges();
    },
    (error: HttpErrorResponse) => {
      console.log(error);
      this.failed = true;
      this.formError = 'Registration failed';
      this.signupForm.reset();
      this.submitted = false;
      this.cdr.detectChanges();
    }
  );
}
}
