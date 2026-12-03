import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthStoreService } from '../../../application/iam.store';
import { RouterModule } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    TranslateModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule
  ],
  templateUrl: './admin-users.html',
  styleUrl: './admin-users.css',
})
export class AdminUsers implements OnInit {
  private fb = inject(FormBuilder);
  private translate = inject(TranslateService);
  private snackBar = inject(MatSnackBar);

  readonly auth = inject(AuthStoreService);
  saving = false;
  userForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]]
  });

  ngOnInit(): void {
    this.cancelChanges();
  }

  async saveProfile(): Promise<void> {
    const name = this.userForm.controls.name.value.trim();
    if (!name || this.userForm.invalid || this.saving) return;
    this.saving = true;
    try {
      await this.auth.updateProfile(name);
      this.cancelChanges();
      this.snackBar.open(this.translate.instant('profile.saved'), 'OK', { duration: 3000 });
    } catch {
      this.snackBar.open(this.translate.instant('errors.occurred'), 'OK');
    } finally {
      this.saving = false;
    }
  }

  cancelChanges(): void {
    this.userForm.reset({ name: this.auth.currentUser?.name ?? '' });
  }
}
