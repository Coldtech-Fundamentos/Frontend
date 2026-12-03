import { HttpRequest, HttpResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { authInterceptor } from './auth.interceptor';
import { AuthStoreService } from './iam.store';

describe('Authentication interceptor', () => {
  it('only forwards the token for authenticated Gateway calls', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: AuthStoreService, useValue: { currentToken: 'test-token' } }],
    });
    const next = jasmine.createSpy('next').and.returnValue(of(new HttpResponse()));

    for (const url of ['/api/v1/sites', '/api/v1/authentication/sign-in', '/i18n/es.json', 'https://example.test/api/v1/sites']) {
      TestBed.runInInjectionContext(() => authInterceptor(new HttpRequest('GET', url), next)).subscribe();
    }

    const headers = next.calls.allArgs().map(([request]) => request.headers.get('Authorization'));
    expect(headers).toEqual(['Bearer test-token', null, null, null]);
  });
});
