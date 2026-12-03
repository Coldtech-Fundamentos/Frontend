import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { NgModule } from '@angular/core';
import { getTestBed } from '@angular/core/testing';
import { BrowserTestingModule, platformBrowserTesting } from '@angular/platform-browser/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';

@NgModule({
  imports: [BrowserTestingModule],
  providers: [provideRouter([]), provideTranslateService(), provideHttpClient(), provideHttpClientTesting()],
})
class AppTestingModule {}

getTestBed().initTestEnvironment(AppTestingModule, platformBrowserTesting(), {
  errorOnUnknownElements: true,
  errorOnUnknownProperties: true,
});
