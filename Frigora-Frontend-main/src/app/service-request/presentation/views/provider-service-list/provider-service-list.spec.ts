import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { AuthStoreService } from '../../../../iam/application/iam.store';
import { ProviderServiceListComponent } from './provider-service-list';

describe('ProviderServiceList', () => {
  let component: ProviderServiceListComponent;
  let fixture: ComponentFixture<ProviderServiceListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProviderServiceListComponent],
      providers: [{ provide: AuthStoreService, useValue: { currentUserId: 42 } }],
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProviderServiceListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads the open request queue without fetching the customer directory', () => {
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/v1/service-requests/provider/42').flush([]);
    http.expectOne('/api/v1/service-requests/available')
      .flush([{ id: 7, type: 'corrective', priority: 'high' }]);
    expect(component.availableRequests().map(request => request.id)).toEqual([7]);
    http.verify();
  });

  it('opens the details only after a successful claim', () => {
    const http = TestBed.inject(HttpTestingController);
    const navigate = spyOn(TestBed.inject(Router), 'navigateByUrl');
    http.expectOne('/api/v1/service-requests/provider/42').flush([]);
    http.expectOne('/api/v1/service-requests/available')
      .flush([{ id: 7, type: 'corrective', priority: 'high' }]);
    component.claimRequest(7);
    component.claimRequest(7);
    expect(navigate).not.toHaveBeenCalled();
    http.expectOne({ method: 'PATCH', url: '/api/v1/service-requests/7/accept' }).flush({ id: 7 });
    expect(navigate).toHaveBeenCalledOnceWith('/provider/services/7');
    http.verify();
  });

  it('removes a stale listing when another provider has already claimed it', () => {
    const http = TestBed.inject(HttpTestingController);
    const navigate = spyOn(TestBed.inject(Router), 'navigateByUrl');
    http.expectOne('/api/v1/service-requests/provider/42').flush([]);
    http.expectOne('/api/v1/service-requests/available')
      .flush([{ id: 7, type: 'corrective', priority: 'high' }]);
    component.claimRequest(7);
    http.expectOne('/api/v1/service-requests/7/accept')
      .flush(null, { status: 404, statusText: 'Not Found' });
    expect(component.availableRequests()).toEqual([]);
    expect(component.availableError()).toBe('provider.services.open.unavailable');
    expect(navigate).not.toHaveBeenCalled();
    http.verify();
  });
});
