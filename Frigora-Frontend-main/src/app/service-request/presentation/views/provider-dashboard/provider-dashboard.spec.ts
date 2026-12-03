import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuthStoreService } from '../../../../iam/application/iam.store';
import { ProviderDashboardComponent } from './provider-dashboard';

describe('ProviderDashboard', () => {
  let component: ProviderDashboardComponent;
  let fixture: ComponentFixture<ProviderDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProviderDashboardComponent],
      providers: [{ provide: AuthStoreService, useValue: { currentUserId: 42 } }],
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProviderDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('shows assigned requests using their names without fetching the owner’s assets', () => {
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/v1/service-requests/provider/42').flush([
      { id: 1, requesterId: 7, status: 'pending', siteId: 3, equipmentId: 8, siteName: 'Site', equipmentName: 'Freezer' },
      { id: 2, requesterId: 7, status: 'accepted', siteId: 3, equipmentId: 8 },
      { id: 3, requesterId: 9, status: 'pending', siteId: 4, equipmentId: 12 },
    ]);
    http.expectOne('/api/v1/technicians?providerId=42').flush([]);

    expect(component.pendingRequests.map(request => [request.siteName, request.equipmentName]))
      .toEqual([['Site', 'Freezer'], ['#4', '#12']]);
    expect(component.kpis.active).toBe(1);
    http.verify();
  });
});
