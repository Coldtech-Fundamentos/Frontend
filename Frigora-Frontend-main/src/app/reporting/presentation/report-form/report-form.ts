import { MonitoringApiService } from '../../../monitoring/infrastructure/monitoring-api.service';
import { Component, OnInit } from '@angular/core';

import { CommonModule } from '@angular/common';

import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';

import { ReportingService } from '../../application/reporting.service';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import {
  MatSnackBar,
  MatSnackBarModule
} from '@angular/material/snack-bar';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-report-form',

  standalone: true,

  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,

    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSnackBarModule,
    TranslatePipe
  ],

  templateUrl: './report-form.html',

  styleUrls: ['./report-form.css']
})

export class ReportFormComponent implements OnInit {

  reportForm: FormGroup;
  equipments: { id: number; name: string }[] = [];

  isEditMode: boolean = false;

  reportId?: number;

  constructor(
    private fb: FormBuilder,
    private monitoring: MonitoringApiService,
    private reportingService: ReportingService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {

    this.reportForm = this.fb.group({

      equipmentId: [null, Validators.required],
      title: ['', Validators.required],

      type: ['', Validators.required],

      summary: ['', Validators.required],

      content: ['', Validators.required],

      url: ['', Validators.required],

      status: ['InProgress', Validators.required]

    });
  }

  ngOnInit(): void {

    this.monitoring.getEquipments().subscribe({
      next: items => this.equipments = items,
      error: () => this.snackBar.open('Error al cargar los equipos', 'OK')
    });
    const id = Number(
      this.route.snapshot.paramMap.get('id')
    );

    if (!id) return;

    this.isEditMode = true;
    this.reportForm.controls['type'].disable();

    this.reportId = id;

    this.loadReport(id);
  }

  loadReport(id: number): void {

    this.reportingService
      .getReportById(id)
      .subscribe({

        next: (report) => {

          this.reportForm.patchValue({

            equipmentId: report.equipmentId,
            title: report.title,

            type: report.type,

            summary: report.summary,

            content: report.content,

            url: report.url,

            status: report.status

          });
        },

        error: (err) => {
          console.error(err);
        }

      });
  }

  submit(): void {

    if (this.reportForm.invalid) {

      this.reportForm.markAllAsTouched();

      return;
    }

    const reportData = this.reportForm.value;
    if (!this.isEditMode) delete reportData.status;

    if (this.isEditMode && this.reportId) {

      this.reportingService
        .updateReport(this.reportId, reportData)
        .subscribe({

          next: () => {

            this.snackBar.open(
              'Report updated successfully',
              'Close',
              {
                duration: 3000,
                horizontalPosition: 'end',
                verticalPosition: 'bottom',
                panelClass: ['success-snackbar']
              }
            );

            this.router.navigate(['/reporting']);
          },

          error: (err) => {
            console.error(err);
          }

        });

      return;
    }

    this.reportingService
      .createReport(reportData)
      .subscribe({

        next: () => {

          this.snackBar.open(
            'Report created successfully',
            'Close',
            {
              duration: 3000,
              horizontalPosition: 'end',
              verticalPosition: 'bottom',
              panelClass: ['success-snackbar']
            }
          );

          this.router.navigate(['/reporting']);
        },

        error: (err) => {
          console.error(err);
        }

      });
  }
}
