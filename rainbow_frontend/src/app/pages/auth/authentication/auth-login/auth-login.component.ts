// project import
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../../core/services/auth-service';
import { LoginResponse } from 'src/app/core/models/response/response';


@Component({
  selector: 'app-auth-login',
  imports: [RouterModule, ReactiveFormsModule, CommonModule],
  templateUrl: './auth-login.component.html',
  styleUrl: './auth-login.component.scss'
})
export class AuthLoginComponent implements OnInit {
  loginForm!: FormGroup;
  submitted = false;
  failed = false
  formError: string | null = null;
  

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,

  ) {}

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      remember: [true]
    });
  }
  // public method
  SignInOptions = [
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


  get f() {
      return this.loginForm.controls as {
    username: any;
    password: any;
    remember: any;
  };
  }

 
  login() {
    this.submitted = true;
    this.formError = null;

    if (this.loginForm.invalid) {
      this.formError = 'Please fix the highlighted fields';
      this.failed = true;
       this.cdr.detectChanges();
      return;
    }

    const payload = this.loginForm.value;

    console.log('Login payload:', payload);

    this.authService.login(this.loginForm.value.username, this.loginForm.value.password).subscribe({
      next: (res: LoginResponse) => {
             if(res.code === '200'){
         this.failed = false
        localStorage.setItem('token', res.token);
        localStorage.setItem('username', res.username)
        console.log('token:', res.token);
        this.router.navigate(['/dashboard']);
          }else{
            this.formError = "Invalid Login"
            this.failed = true 
             this.cdr.detectChanges();
          }
      },
      error: err => {
        this.formError ='Invalid Login';
       this.failed = true
       console.log(this.failed+this.formError)
        this.cdr.detectChanges();
      }
    });
  }
}
