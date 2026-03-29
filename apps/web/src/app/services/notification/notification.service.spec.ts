import { NotificationService } from './notification.service';
import { toast } from 'ngx-sonner';

jest.mock('ngx-sonner', () => ({
  toast: Object.assign(jest.fn(), {
    success: jest.fn(),
    error: jest.fn(),
    warning: jest.fn(),
    info: jest.fn(),
  }),
}));

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    service = new NotificationService();
    jest.clearAllMocks();
  });

  it('should call toast.success', () => {
    service.success('done');
    expect(toast.success).toHaveBeenCalledWith('done');
  });

  it('should call toast.error', () => {
    service.error('fail');
    expect(toast.error).toHaveBeenCalledWith('fail');
  });

  it('should call toast.warning', () => {
    service.warning('warn');
    expect(toast.warning).toHaveBeenCalledWith('warn');
  });

  it('should call toast.info', () => {
    service.info('info');
    expect(toast.info).toHaveBeenCalledWith('info');
  });

  it('should call toast for show', () => {
    service.show('msg');
    expect(toast).toHaveBeenCalledWith('msg');
  });
});
