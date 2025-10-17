import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home-redirect',
  standalone: true,
  template: '<div>Redirecting...</div>'
})
export class HomeRedirectComponent implements OnInit {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    // Redirect based on user role
    if (this.authService.isMember()) {
      this.router.navigate(['/programs']);
    } else {
      this.router.navigate(['/dashboard']);
    }
  }
}