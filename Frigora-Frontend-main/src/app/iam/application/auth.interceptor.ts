
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthStoreService } from './iam.store';
import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const apiPath = `${environment.apiBaseUrl}/`;
  if (!req.url.startsWith(apiPath) || req.url.startsWith(`${apiPath}authentication/`)) {
    return next(req);
  }

  const auth = inject(AuthStoreService);
  const token = auth.currentToken;

  if (token) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(authReq);
  }

  return next(req);
};
