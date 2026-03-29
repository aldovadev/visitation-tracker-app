import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { RecognizeService } from './recognize.service';
import { environment } from '../../../environments/environment';

describe('RecognizeService', () => {
  let service: RecognizeService;
  let httpSpy: jest.Mocked<Pick<HttpClient, 'post'>>;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('token', 'authtoken');
    httpSpy = {
      post: jest.fn().mockReturnValue(of({})),
    };
    TestBed.configureTestingModule({
      providers: [{ provide: HttpClient, useValue: httpSpy }],
    });
    service = TestBed.inject(RecognizeService);
  });

  afterEach(() => localStorage.clear());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('recognizeImage', () => {
    it('should POST FormData to /recognize/face/', () => {
      const formData = new FormData();
      service.recognizeImage(formData).subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith(
        `${environment.baseURL}/recognize/face/`,
        formData,
        expect.objectContaining({ headers: expect.anything() }),
      );
    });
  });

  describe('recognizeQR', () => {
    it('should POST to /recognize/qr/:visitorId', () => {
      service.recognizeQR('c1').subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith(
        `${environment.baseURL}/recognize/qr/c1`,
        null,
        expect.objectContaining({ headers: expect.anything() }),
      );
    });
  });

  describe('recognizeSetup', () => {
    it('should POST to /recognize/setup/', () => {
      service.recognizeSetup().subscribe();
      expect(httpSpy.post).toHaveBeenCalledWith(
        `${environment.baseURL}/recognize/setup/`,
        null,
        expect.objectContaining({ headers: expect.anything() }),
      );
    });
  });
});
