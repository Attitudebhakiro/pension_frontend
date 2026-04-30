import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators, FormControl, FormsModule } from '@angular/forms';
import { NgbModule, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from '../../../core/services/auth-service';
import { CountryCode } from 'src/app/core/data-sources/CountryCode';
import { User } from 'src/app/core/models/entities/entities';
import { UpdateProfileResponse, UserResponse } from 'src/app/core/models/response/response';
import { CountryCodeService } from 'src/app/core/services/country-code.service';
import { UpdateEmployment } from 'src/app/core/models/dtos/update-record-dtos';
import { ProfileService } from 'src/app/core/services/profile-service';
import { PhoneFormatPipe } from 'src/app/core/pipes/phone-format-pipe';




@Component({
  selector: 'app-profile-component',
  imports: [CommonModule,
              ReactiveFormsModule,
              NgbModule,
             PhoneFormatPipe,
             FormsModule

            ],
  templateUrl: './profile-component.html',
  styleUrl: './profile-component.scss',
})
export class ProfileComponent implements OnInit {

  user?: User
  employmentForm!: FormGroup;
  countryCodes: CountryCode[] = [];
  selectedCountryCode: string = '+263'; // <-- default country code

 editForm!: FormGroup<{
  name: FormControl<string>;
  email: FormControl<string>;
  msisdn: FormControl<string>;
  countryCode: FormControl<string>; 
  country: FormControl<string | null>;
  idNumber: FormControl<string | null>;
  address: FormControl<string | null>;
}>;

  constructor(
    private fb: FormBuilder,
    private modalService: NgbModal,
    private countryService: CountryCodeService,
    private profileService: ProfileService,
    private cdr: ChangeDetectorRef,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.getUser();
    this.countryCodes = this.countryService.getAll();
  }


  openEditModal(content: any) {
  // 1️⃣ Initialize the editForm with all current user values
 this.editForm = this.fb.group({
  name: [
    this.user.name || '',
    [
      Validators.required,
      Validators.pattern(/^[a-zA-Z_ ]*$/),
      Validators.minLength(5),
      Validators.maxLength(30)
    ]
  ],

  email: [{ value: this.user.email || '', disabled: true }], // readonly

  msisdn: [
    this.user.msisdn?.slice(-9) || '',
    [
      Validators.required,
      Validators.pattern(/^[0-9]{9}$/) // exactly 9 digits
    ]
  ],

  countryCode: [
    '+'+this.user.msisdn?.slice(0, this.user.msisdn.length - 9) || '',
    [Validators.required]
  ],

  country: [
    this.user.country || '',
    [
      Validators.required,
      Validators.pattern(/^[a-zA-Z ]*$/),
      Validators.minLength(2),
      Validators.maxLength(50)
    ]
  ],
    idNumber: [
    this.user.idNumber || '',
    [
      Validators.required,
      Validators.pattern(/^[a-zA-Z0-9]*$/),
      Validators.minLength(4),
      Validators.maxLength(30)
    ]
  ],

  address: [
    this.user.address || '',
    [
      Validators.required,
      Validators.pattern(/^[a-zA-Z0-9 ]*$/),
      Validators.minLength(5),
      Validators.maxLength(50)
    ]
  ]
}) as FormGroup<{
  name: FormControl<string>;
  email: FormControl<string>;
  msisdn: FormControl<string>;
  countryCode: FormControl<string>;
  country: FormControl<string>;
  idNumber: FormControl<string>;
  address: FormControl<string>;

}>;

  // 2️⃣ Open the modal AFTER the form is ready
  this.modalService.open(content, { size: 'lg', centered: true });
}

 saveUser(modal: any) {
  if (this.editForm.invalid) {
    this.editForm.markAllAsTouched(); // highlight invalid fields
    return;
  }
 
 

  const formValue = this.editForm.getRawValue(); // includes disabled fields

  // combine country code + 9 digits
  const fullPhone = formValue.countryCode + formValue.msisdn;
  console.log('fullPhone',fullPhone)

  const updatedUser: User = {
    ...this.user,
    name: formValue.name.trim(),
    msisdn: fullPhone.substring(1),
    country: formValue.country?.trim(),
    idNumber: formValue.idNumber?.trim(),
    address: formValue.address?.trim(),
   
  };

  console.log('Send to backend:', updatedUser);

  this.user = updatedUser;
  this.profileService.updateUser(updatedUser).subscribe((resp:UpdateProfileResponse)=>{
    
        // this.cdr.detectChanges();   
      })
      this.cdr.detectChanges();  
  modal.close();
}

  /* ================= EMPLOYMENT ONLY MODAL ================= */

  // openEmploymentModal(content: any) {
  //   this.employmentForm = this.fb.group({
  //     employed: [this.user.employed, Validators.required]
  //   });
  //   this.modalService.open(content, { size: 'sm', centered: true });
  // }

  updateEmployment(modal: any) {
    if (this.employmentForm.invalid) return;
    const updatedEmployment = this.employmentForm.value.employed;
    console.log('Update employment:', updatedEmployment);
    const updateEmployment : UpdateEmployment ={
      email: this.authService.getUsername(),
      employed: updatedEmployment
    }
  this.profileService.updateEmployment(updateEmployment).subscribe((resp:UpdateProfileResponse)=>{
    
        // this.cdr.detectChanges();   
      })
    // this.user.employed = updatedEmployment;
    this.cdr.detectChanges();  
    modal.close();
  }

  getUser(){
    this.authService.getUser(this.authService.getUsername()).subscribe((resp:UserResponse)=>{
      this.user = resp.user
        this.cdr.detectChanges();   
      })

  }

  get f() {
    return this.editForm.controls;
  }

  // <-- format phone input to max 9 digits
  formatPhone(event: any) {
    let v = event.target.value.replace(/\D/g, '');
    if (v.length > 9) v = v.slice(0, 9);
    this.editForm.patchValue({ msisdn: v });
  }
}
