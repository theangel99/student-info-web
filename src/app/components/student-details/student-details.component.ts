import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ChipModule } from 'primeng/chip';
import { DialogModule } from 'primeng/dialog';
import { MultiSelectModule } from 'primeng/multiselect';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { StudentService } from '../../services/student.service';
import { Student } from '../../models/student.model';

@Component({
  selector: 'app-student-details',
  standalone: true,
  imports: [CommonModule, CardModule, ButtonModule, ChipModule, DialogModule, MultiSelectModule, FormsModule, ReactiveFormsModule, ToastModule],
  providers: [MessageService],
  template: `
    <p-toast></p-toast>
    <div class="details-container">
      <div class="header-actions">
        <p-button
          icon="pi pi-arrow-left"
          label="Nazaj"
          styleClass="p-button-text"
          (onClick)="goBack()">
        </p-button>
      </div>

      <div *ngIf="student" class="student-details">
        <p-card>
          <ng-template pTemplate="header">
            <div class="card-header">
              <div class="student-avatar">
                <i class="pi pi-user"></i>
              </div>
              <div class="student-title">
                <h1>{{ student.firstName }} {{ student.lastName }}</h1>
                <p class="student-email">{{ student.email }}</p>
              </div>
            </div>
          </ng-template>

          <div class="details-grid">
            <div class="detail-item">
              <label><i class="pi pi-id-card"></i> ID</label>
              <span>{{ student.id }}</span>
            </div>

            <div class="detail-item">
              <label><i class="pi pi-envelope"></i> Email</label>
              <span>{{ student.email }}</span>
            </div>

            <div class="detail-item">
              <label><i class="pi pi-user"></i> Ime</label>
              <span>{{ student.firstName }}</span>
            </div>

            <div class="detail-item">
              <label><i class="pi pi-user"></i> Priimek</label>
              <span>{{ student.lastName }}</span>
            </div>


            <div class="detail-item">
              <label><i class="pi pi-calendar"></i> Datum vpisa</label>
              <span>{{ student.enrollmentDate | date: 'dd.MM.yyyy' }}</span>
            </div>

            <div class="detail-item">
              <label><i class="pi pi-book"></i> Število predmetov</label>
              <span>{{ student.courses.length }}</span>
            </div>
          </div>

          <div class="courses-section">
            <div class="courses-header">
              <h2>Vpisani predmeti</h2>
              <p-button
                icon="pi pi-pencil"
                label="Uredi predmete"
                styleClass="p-button-sm"
                (onClick)="showEditDialog()">
              </p-button>
            </div>
            <div class="courses-list">
              <p-chip *ngFor="let course of student.courses" [label]="course" styleClass="course-chip"></p-chip>
            </div>
          </div>

          <ng-template pTemplate="footer">

          </ng-template>
        </p-card>
      </div>

      <div *ngIf="!student && !loading" class="not-found">
        <i class="pi pi-exclamation-circle"></i>
        <h2>Študent ni najden</h2>
        <p>Študent s tem ID-jem ne obstaja.</p>
        <p-button
          label="Nazaj na seznam"
          icon="pi pi-arrow-left"
          (onClick)="goBack()">
        </p-button>
      </div>

      <div *ngIf="loading" class="loading">
        <i class="pi pi-spin pi-spinner"></i>
        <p>Nalaganje...</p>
      </div>

      <!-- Edit Student Courses Dialog -->
      <p-dialog
        [(visible)]="displayEditDialog"
        [modal]="true"
        [style]="{ width: '450px' }"
        header="Uredi predmete študenta"
        [draggable]="false"
        [resizable]="false">
        <form [formGroup]="editStudentForm">
          <div class="form-group">
            <label for="courses">Predmeti *</label>
            <p-multiSelect
              id="courses"
              formControlName="courses"
              [options]="availableCourses"
              placeholder="Izberi predmete"
              [style]="{ width: '100%' }"
              optionLabel="label"
              optionValue="value"
              [showToggleAll]="true"
              [filter]="true"
              filterBy="label"
              appendTo="body"
              [panelStyle]="{ 'max-height': '300px' }">
            </p-multiSelect>
            <small *ngIf="editStudentForm.get('courses')?.invalid && editStudentForm.get('courses')?.touched" class="error-message">
              Izbrati morate vsaj en predmet
            </small>
          </div>
        </form>

        <ng-template pTemplate="footer">
          <p-button
            label="Prekliči"
            icon="pi pi-times"
            styleClass="p-button-text"
            (onClick)="displayEditDialog = false">
          </p-button>
          <p-button
            label="Posodobi"
            icon="pi pi-check"
            (onClick)="updateStudentCourses()"
            [disabled]="editStudentForm.invalid">
          </p-button>
        </ng-template>
      </p-dialog>
    </div>
  `,
  styles: [`
    .details-container {
      padding: 2rem;
      max-width: 900px;
      margin: 0 auto;
      overflow-x: hidden;
    }

    .student-details {
      width: 100%;
    }

    ::ng-deep .student-details .p-card {
      overflow: hidden;
    }

    ::ng-deep .student-details .p-card .p-card-body {
      overflow: hidden;
    }

    ::ng-deep .student-details .p-card .p-card-content {
      overflow: hidden;
    }

    .header-actions {
      margin-bottom: 1.5rem;
    }

    .card-header {
      display: flex;
      align-items: center;
      gap: 2rem;
      padding: 2rem;
      background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
      color: white;
    }

    .student-avatar {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.2);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2.5rem;
    }

    .student-title h1 {
      margin: 0;
      font-size: 2rem;
      font-weight: 600;
      color: white;
    }

    .student-email {
      margin: 0.5rem 0 0 0;
      opacity: 0.9;
      font-size: 1rem;
      color: white;
    }

    .details-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .detail-item {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .detail-item label {
      font-size: 0.875rem;
      color: #64748b;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .detail-item label i {
      color: #dc2626;
    }

    .detail-item span {
      font-size: 1rem;
      color: #1e293b;
      font-weight: 500;
    }

    .courses-section {
      margin-top: 2rem;
      padding-top: 2rem;
      border-top: 1px solid #e2e8f0;
      width: 100%;
      overflow: hidden;
    }

    .courses-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .courses-section h2 {
      font-size: 1.25rem;
      font-weight: 600;
      color: #1e293b;
      margin: 0;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .courses-section h2 i {
      color: #dc2626;
    }

    .courses-list {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      width: 100%;
      overflow-x: hidden;
    }

    ::ng-deep .course-chip {
      background: #fee2e2;
      color: #991b1b;
      font-weight: 500;
      white-space: nowrap;
      max-width: 100%;
    }

    ::ng-deep .course-chip .p-chip-text {
      overflow: hidden;
      text-overflow: ellipsis;
    }



    .not-found, .loading {
      text-align: center;
      padding: 4rem 2rem;
    }

    .not-found i, .loading i {
      font-size: 4rem;
      color: #94a3b8;
      margin-bottom: 1rem;
    }

    .not-found h2 {
      font-size: 1.5rem;
      color: #1e293b;
      margin-bottom: 0.5rem;
    }

    .not-found p {
      color: #64748b;
      margin-bottom: 2rem;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    .form-group label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: #1e293b;
    }

    .error-message {
      display: block;
      color: #dc2626;
      margin-top: 0.25rem;
    }

    ::ng-deep .p-dialog {
      overflow: visible !important;
    }

    ::ng-deep .p-dialog .p-dialog-content {
      overflow: visible !important;
    }

    ::ng-deep .p-multiselect-panel {
      z-index: 1101 !important;
      max-height: 300px;
    }

    @media (max-width: 768px) {
      .details-container {
        padding: 1rem;
      }

      .card-header {
        flex-direction: column;
        text-align: center;
        padding: 1.5rem;
      }

      .student-title h1 {
        font-size: 1.5rem;
      }

      .details-grid {
        grid-template-columns: 1fr;
      }

      .courses-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 1rem;
      }

      .courses-list {
        width: 100%;
      }

      ::ng-deep .course-chip {
        font-size: 0.875rem;
      }
    }
  `]
})
export class StudentDetailsComponent implements OnInit {
  student: Student | null = null;
  loading: boolean = true;
  studentId: number = 0;
  displayEditDialog = false;
  editStudentForm!: FormGroup;

  availableCourses = [
    { label: 'Matematika', value: 'Matematika' },
    { label: 'Fizika', value: 'Fizika' },
    { label: 'Računalništvo', value: 'Računalništvo' },
    { label: 'Biologija', value: 'Biologija' },
    { label: 'Kemija', value: 'Kemija' },
    { label: 'Angleščina', value: 'Angleščina' },
    { label: 'Zgodovina', value: 'Zgodovina' },
    { label: 'Geografija', value: 'Geografija' },
    { label: 'Umetnost', value: 'Umetnost' },
    { label: 'Glasba', value: 'Glasba' },
    { label: 'Ekonomija', value: 'Ekonomija' },
    { label: 'Psihologija', value: 'Psihologija' },
    { label: 'Arhitektura', value: 'Arhitektura' },
    { label: 'Zdravstvena nega', value: 'Zdravstvena nega' },
    { label: 'Računovodstvo', value: 'Računovodstvo' },
    { label: 'Novinarstvo', value: 'Novinarstvo' },
    { label: 'Elektrotehnika', value: 'Elektrotehnika' },
    { label: 'Fotografija', value: 'Fotografija' }
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private studentService: StudentService,
    private fb: FormBuilder,
    private messageService: MessageService
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.studentId = +params['id'];
      this.loadStudent();
    });
  }

  loadStudent(): void {
    this.loading = true;
    this.studentService.getStudent(this.studentId).subscribe({
      next: (data) => {
        this.student = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading student:', error);
        this.student = null;
        this.loading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/overview']);
  }

  initializeForm(): void {
    this.editStudentForm = this.fb.group({
      courses: [[], [Validators.required, Validators.minLength(1)]]
    });
  }

  showEditDialog(): void {
    if (this.student) {
      this.editStudentForm.patchValue({
        courses: this.student.courses
      });
      this.displayEditDialog = true;
    }
  }

  updateStudentCourses(): void {
    if (this.editStudentForm.valid && this.student) {
      const updatedStudent: Student = {
        ...this.student,
        courses: this.editStudentForm.value.courses
      };

      this.studentService.updateStudent(this.student.id!, updatedStudent).subscribe({
        next: (student) => {
          this.student = student;
          this.displayEditDialog = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Uspeh',
            detail: 'Predmeti študenta uspešno posodobljeni'
          });
        },
        error: (error) => {
          this.messageService.add({
            severity: 'error',
            summary: 'Napaka',
            detail: 'Napaka pri posodabljanju predmetov'
          });
          console.error('Error updating student courses:', error);
        }
      });
    }
  }
}
