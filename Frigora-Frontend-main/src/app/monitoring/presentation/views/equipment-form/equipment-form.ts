import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

import { MonitoringStore } from '../../../application/monitoring.store';

@Component({
  selector: 'app-equipment-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TranslatePipe],
  templateUrl: './equipment-form.html',
  styleUrl: './equipment-form.css'
})
export class EquipmentFormComponent {
  equipment = {
    equipmentId: '',
    name: '',
    model: '',
    type: '',
    serial: '',
    status: 'active',
    manufacturer: '',
    installed: '',
    lastSeen: '',
    setPoint: 0,
    online: true,
    currentTemperature: null as number | null,
    created: '',
    updated: ''
  };

  constructor(
    private monitoringStore: MonitoringStore,
    private router: Router
  ) {}

  saveEquipment(): void {
    this.monitoringStore.createEquipment(this.equipment, () => {
      this.router.navigate(['/equipments']);
    });
  }
}
