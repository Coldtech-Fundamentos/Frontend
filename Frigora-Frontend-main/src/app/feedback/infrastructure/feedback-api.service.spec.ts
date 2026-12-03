import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FeedbackApiService } from './feedback-api.service';

describe('Feedback API', () => {
  it('uses the service-request route to get reviews for one request', () => {
    const api = TestBed.inject(FeedbackApiService);
    const http = TestBed.inject(HttpTestingController);

    api.getReviewsByServiceRequest(42).subscribe(result => expect(result).toEqual([]));
    http.expectOne({ method: 'GET', url: '/api/v1/reviews/service-request/42' }).flush([]);
    http.verify();
  });
});
