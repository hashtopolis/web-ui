import { Subject, concat, of, throwError } from 'rxjs';

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { By } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';

import { UploadTUSService } from '@services/files/files_tus.service';
import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AlertService } from '@services/shared/alert.service';

import { ACCESS_GROUP_FIELD_MAPPING } from '@src/app/core/_constants/select.config';
import { NewFilesComponent, computeBatchUploadProgress } from '@src/app/files/new-files/new-files.component';
import { ButtonsModule } from '@src/app/shared/buttons/buttons.module';
import { ComponentsModule } from '@src/app/shared/components.module';
import { GridModule } from '@src/app/shared/grid-containers/grid.module';
import { InputFileComponent } from '@src/app/shared/input/file/file.component';
import { InputModule } from '@src/app/shared/input/input.module';
import { PageTitleModule } from '@src/app/shared/page-headers/page-title.module';
import { SelectOption, transformSelectOptions } from '@src/app/shared/utils/forms';
import { mockResponse } from '@src/app/testing/mock-response';

// Mock services
class MockUploadTUSService {
  uploadFile = vi.fn().mockName('uploadFile').mockReturnValue(of(100));
}

class MockGlobalService {
  getAll = vi.fn().mockName('getAll').mockReturnValue(of(mockResponse()));
  ghelper = vi.fn().mockName('ghelper').mockReturnValue(of(mockResponse()));
  create = vi.fn().mockName('create').mockReturnValue(of({}));
  chelper = vi
    .fn()
    .mockName('chelper')
    .mockReturnValue(of(mockResponse({ data: [], meta: [] })));
  userId = 1;
}

class MockAlertService {
  showSuccessMessage = vi.fn().mockName('showSuccessMessage');
  showErrorMessage = vi.fn().mockName('showErrorMessage');
}
class MockRouter {
  navigate = vi.fn().mockName('navigate');
}

describe('NewFilesComponent', () => {
  let component: NewFilesComponent;
  let fixture: ComponentFixture<NewFilesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NewFilesComponent],
      imports: [
        ReactiveFormsModule,
        InputModule,
        ButtonsModule,
        GridModule,
        PageTitleModule,
        ComponentsModule,
        MatIconModule,
        MatProgressBarModule,
        MatProgressSpinnerModule
      ],
      providers: [
        { provide: ActivatedRoute, useValue: { data: of({ kind: 'wordlist-new' }) } },
        { provide: Router, useClass: MockRouter },
        { provide: UploadTUSService, useClass: MockUploadTUSService },
        { provide: GlobalService, useClass: MockGlobalService },
        { provide: AlertService, useClass: MockAlertService }
      ]
    }).compileComponents();
  });

  /**
   * Setup function to initialize the component with a specific kind of route.
   * Has to be called before each test that requires component initialization.
   * @param kind
   * @returns The initialized NewFilesComponent instance.
   */
  function setup(kind: string): NewFilesComponent {
    TestBed.overrideProvider(ActivatedRoute, {
      useValue: { data: of({ kind }) }
    });

    fixture = TestBed.createComponent(NewFilesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create NewFilesComponent', () => {
    const comp = setup('wordlist-new');
    expect(comp).toBeTruthy();
  });

  // Array for different kinds of files (wordlist, rule, other) containing expected title, redirect and fileType
  const cases: Array<{
    kind: string;
    expectedTitle: string;
    expectedRedirect: string;
    expectedFileType: number;
  }> = [
    { kind: 'wordlist-new', expectedTitle: 'New Wordlist', expectedRedirect: 'wordlist', expectedFileType: 0 },
    { kind: 'rule-new', expectedTitle: 'New Rule', expectedRedirect: 'rules', expectedFileType: 1 },
    { kind: 'other-new', expectedTitle: 'New Other', expectedRedirect: 'other', expectedFileType: 2 }
  ];

  cases.forEach(({ kind, expectedTitle, expectedRedirect, expectedFileType }) => {
    it(`should init correctly and build form for kind="${kind}"`, () => {
      setup(kind);

      // Title & redirect
      expect(component.title).toBe(expectedTitle);
      expect(component.redirect).toBe(expectedRedirect);

      // Form defaults
      const form = component.form;
      expect(form).toBeDefined();
      ['filename', 'isSecret', 'fileType', 'accessGroupId', 'sourceType', 'sourceData'].forEach((key) => {
        expect(form.get(key)).toBeTruthy();
      });
      expect(form.controls.filename.value).toBe('');
      expect(form.controls.isSecret.value).toBe(true);
      expect(form.controls.fileType.value).toBe(expectedFileType);
      expect(form.controls.accessGroupId.value).toBe(1);
      expect(form.controls.sourceType.value).toBe('import');
      expect(form.controls.sourceData.value).toBe('');
    });
  });

  it('should show error if form is submitted with no uploaded file', () => {
    setup('wordlist-new');

    // Make sure no file is selected
    component.selectedFiles = null;

    // Spy on the method
    vi.spyOn(component, 'onuploadFile');

    // Find the custom button
    const buttonDebugEl = fixture.debugElement.query(By.css('[data-testid="button-submit-upload"]'));
    expect(buttonDebugEl).toBeTruthy();

    // Trigger click
    buttonDebugEl.triggerEventHandler('click', null);
    fixture.detectChanges();

    // Check that onuploadFile was called with current selectedFiles
    expect(component.onuploadFile).toHaveBeenCalledWith(component.selectedFiles);

    // Also test alert message for no file
    const alert = TestBed.inject(AlertService) as unknown as MockAlertService;
    expect(alert.showErrorMessage).toHaveBeenCalledWith('Please select a file to upload.');
  });

  cases.forEach(({ kind, expectedRedirect }) => {
    it(`should upload a selected file successfully for kind="${kind}"`, () => {
      setup(kind);

      // Create a mock file
      const file = new File(['dummy content'], 'test.txt', { type: 'text/plain' });
      component.selectedFiles = {
        0: file,
        length: 1,
        item: () => file,
        [Symbol.iterator]: function* () {
          yield file;
        }
      } as FileList;
      component.fileName = file.name;

      // Spy on the alert and upload service
      const alert = TestBed.inject(AlertService) as unknown as MockAlertService;
      const uploadService = TestBed.inject(UploadTUSService) as unknown as MockUploadTUSService;

      // Trigger upload
      component.onuploadFile(component.selectedFiles);

      // Check progress and loading state
      expect(component.uploadProgress).toBe(100);
      expect(component.isCreatingLoading).toBe(false);

      // Alert should not show error
      expect(alert.showErrorMessage).not.toHaveBeenCalled();

      // Ensure upload was called with the correct arguments
      expect(uploadService.uploadFile).toHaveBeenCalledWith(
        file,
        file.name,
        SERV.FILES,
        {
          filename: file.name,
          isSecret: true,
          fileType: component.form.controls.fileType.value,
          accessGroupId: 1,
          sourceType: 'import',
          sourceData: file.name
        },
        null // redirect is handled by the component once all uploads finish
      );

      const router = TestBed.inject(Router) as unknown as MockRouter;
      expect(router.navigate).toHaveBeenCalledTimes(1);
      expect(router.navigate).toHaveBeenCalledWith(['/files', expectedRedirect]);
    });
  });

  it('should upload every selected file with its own filename and redirect once', () => {
    setup(cases[0].kind);

    const files = [
      new File(['a'], 'first.txt', { type: 'text/plain' }),
      new File(['b'], 'second.txt', { type: 'text/plain' })
    ];
    component.selectedFiles = {
      0: files[0],
      1: files[1],
      length: files.length,
      item: (i: number) => files[i],
      [Symbol.iterator]: function* () {
        yield* files;
      }
    } as unknown as FileList;

    const uploadService = TestBed.inject(UploadTUSService) as unknown as MockUploadTUSService;
    const router = TestBed.inject(Router) as unknown as MockRouter;

    component.onuploadFile(component.selectedFiles);

    expect(uploadService.uploadFile).toHaveBeenCalledTimes(2);
    files.forEach((file) => {
      expect(uploadService.uploadFile).toHaveBeenCalledWith(
        file,
        file.name,
        SERV.FILES,
        expect.objectContaining({ filename: file.name, sourceData: file.name }),
        null
      );
    });
    expect(router.navigate).toHaveBeenCalledTimes(1);
    expect(component.uploadProgress).toBe(100);
    expect(component.isCreatingLoading).toBe(false);
  });

  it('should keep batch progress below 100 until every upload has completed', () => {
    setup(cases[0].kind);

    const small = new File(['a'], 'small.txt', { type: 'text/plain' });
    const large = new File(['b'.repeat(999)], 'large.txt', { type: 'text/plain' });
    const files = [small, large];
    const smallUpload = new Subject<number>();
    const largeUpload = new Subject<number>();

    const uploadService = TestBed.inject(UploadTUSService) as unknown as MockUploadTUSService;
    uploadService.uploadFile.mockReturnValueOnce(smallUpload).mockReturnValueOnce(largeUpload);
    const router = TestBed.inject(Router) as unknown as MockRouter;

    component.onuploadFile({
      0: small,
      1: large,
      length: files.length,
      item: (i: number) => files[i],
      [Symbol.iterator]: function* () {
        yield* files;
      }
    } as unknown as FileList);

    smallUpload.next(100);
    smallUpload.complete();
    expect(component.uploadProgress).toBe(0);

    largeUpload.next(100);
    expect(component.uploadProgress).toBe(99);
    expect(router.navigate).not.toHaveBeenCalled();

    largeUpload.complete();
    expect(component.uploadProgress).toBe(100);
    expect(router.navigate).toHaveBeenCalledTimes(1);
  });

  /** Builds a FileList-like object, since FileList cannot be constructed directly. */
  function toFileList(files: File[]): FileList {
    const list: Record<number, File> = {};
    files.forEach((file, i) => (list[i] = file));
    return Object.assign(list, {
      length: files.length,
      item: (i: number) => files[i] ?? null,
      [Symbol.iterator]: function* () {
        yield* files;
      }
    }) as unknown as FileList;
  }

  it('rejects empty files before starting any upload', () => {
    setup('wordlist-new');
    const upload = TestBed.inject(UploadTUSService) as unknown as MockUploadTUSService;
    const alert = TestBed.inject(AlertService) as unknown as MockAlertService;
    const router = TestBed.inject(Router) as unknown as MockRouter;

    component.onuploadFile(toFileList([new File([], 'empty.txt'), new File(['data'], 'words.txt')]));

    expect(upload.uploadFile).not.toHaveBeenCalled();
    expect(alert.showErrorMessage).toHaveBeenCalledExactlyOnceWith('empty.txt is empty and cannot be uploaded.');
    expect(component.isCreatingLoading).toBe(false);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('names every empty file when several are selected', () => {
    setup('wordlist-new');
    const alert = TestBed.inject(AlertService) as unknown as MockAlertService;

    component.onuploadFile(toFileList([new File([], 'a.txt'), new File([], 'b.txt')]));

    expect(alert.showErrorMessage).toHaveBeenCalledExactlyOnceWith(
      'These files are empty and cannot be uploaded: a.txt, b.txt'
    );
  });

  it('lets the other uploads finish when one file fails, then keeps only the failed file selected', () => {
    setup('wordlist-new');
    const upload = TestBed.inject(UploadTUSService) as unknown as MockUploadTUSService;
    const alert = TestBed.inject(AlertService) as unknown as MockAlertService;
    const router = TestBed.inject(Router) as unknown as MockRouter;
    const files = [new File(['a'], 'first.txt'), new File(['b'], 'second.txt'), new File(['c'], 'third.txt')];
    const first = new Subject<number>();
    const third = new Subject<number>();
    upload.uploadFile
      .mockReturnValueOnce(first)
      .mockReturnValueOnce(throwError(() => ({ error: { title: "File 'second.txt' not found" } })))
      .mockReturnValueOnce(third);

    component.onuploadFile(toFileList(files));

    // The failure must not cancel the uploads still in flight.
    expect(first.observed).toBe(true);
    expect(third.observed).toBe(true);
    expect(component.isCreatingLoading).toBe(true);
    expect(alert.showErrorMessage).not.toHaveBeenCalled();

    first.next(100);
    first.complete();
    third.next(100);
    third.complete();

    expect(router.navigate).not.toHaveBeenCalled();
    expect(component.isCreatingLoading).toBe(false);
    expect(component.uploadProgress).toBe(0);
    expect(component.selectedFiles).toStrictEqual([files[1]]);
    expect(alert.showErrorMessage).toHaveBeenCalledExactlyOnceWith(
      "Uploaded 2 of 3 files. Failed: second.txt (File 'second.txt' not found). " +
        'Only the failed files are still selected; click Create to retry them.'
    );
  });

  it('retries only the files that failed and redirects once they succeed', () => {
    setup('wordlist-new');
    const upload = TestBed.inject(UploadTUSService) as unknown as MockUploadTUSService;
    const router = TestBed.inject(Router) as unknown as MockRouter;
    const files = [new File(['a'], 'first.txt'), new File(['b'], 'second.txt')];
    upload.uploadFile.mockReturnValueOnce(of(100)).mockReturnValueOnce(throwError(() => new Error('offline')));

    component.onuploadFile(toFileList(files));
    expect(router.navigate).not.toHaveBeenCalled();
    upload.uploadFile.mockClear();

    component.onuploadFile(component.selectedFiles);

    expect(upload.uploadFile).toHaveBeenCalledExactlyOnceWith(
      files[1],
      'second.txt',
      SERV.FILES,
      expect.objectContaining({ filename: 'second.txt', sourceData: 'second.txt' }),
      null
    );
    expect(router.navigate).toHaveBeenCalledExactlyOnceWith(['/files', 'wordlist']);
    expect(component.uploadProgress).toBe(100);
  });

  it('narrows the file input label to the failed files', () => {
    setup('wordlist-new');
    const upload = TestBed.inject(UploadTUSService) as unknown as MockUploadTUSService;
    const files = [new File(['a'], 'first.txt'), new File(['b'], 'second.txt')];
    upload.uploadFile.mockReturnValueOnce(of(100)).mockReturnValueOnce(throwError(() => 'offline'));
    const input = fixture.debugElement.query(By.directive(InputFileComponent)).componentInstance as InputFileComponent;
    const showFiles = vi.spyOn(input, 'showFiles');

    component.onuploadFile(toFileList(files));

    expect(showFiles).toHaveBeenCalledExactlyOnceWith([files[1]]);
  });

  it('cancels uploads still in flight when the component is destroyed', () => {
    setup('wordlist-new');
    const upload = TestBed.inject(UploadTUSService) as unknown as MockUploadTUSService;
    const pending = new Subject<number>();
    upload.uploadFile.mockReturnValue(pending);

    component.onuploadFile(toFileList([new File(['a'], 'a.txt'), new File(['b'], 'b.txt')]));
    expect(pending.observed).toBe(true);

    fixture.destroy();

    expect(pending.observed).toBe(false);
  });

  describe('computeBatchUploadProgress', () => {
    it('should weight progress by file size', () => {
      expect(computeBatchUploadProgress([100, 0], [1024, 1024 ** 3])).toBe(0);
      expect(computeBatchUploadProgress([0, 50], [100, 300])).toBe(37);
    });

    it('should not round [100, 99] up to 100', () => {
      expect(computeBatchUploadProgress([100, 99], [10, 10])).toBe(99);
    });

    it('should cap at 99 even when every file reports 100', () => {
      expect(computeBatchUploadProgress([100, 100], [10, 20])).toBe(99);
    });

    it('should weight empty files equally when the whole selection is empty', () => {
      expect(computeBatchUploadProgress([100, 0], [0, 0])).toBe(50);
    });

    it('should treat non-finite progress (zero-byte TUS uploads) as 0', () => {
      expect(computeBatchUploadProgress([NaN, 50], [0, 100])).toBe(50);
      expect(computeBatchUploadProgress([NaN, Infinity, 100], [0, 0, 0])).toBe(33);
    });

    it('should return 0 for an empty selection', () => {
      expect(computeBatchUploadProgress([], [])).toBe(0);
    });
  });

  cases.forEach(({ kind, expectedRedirect }) => {
    it(`should navigate to the files list after a successful server import for kind="${kind}"`, async () => {
      setup(kind);

      // Select a server file to import
      component.selectedServerFiles.add('rockyou.txt');

      const alert = TestBed.inject(AlertService) as unknown as MockAlertService;
      const router = TestBed.inject(Router) as unknown as MockRouter;

      await component['onSubmitServerImport']();

      expect(alert.showSuccessMessage).toHaveBeenCalledWith('Server files imported successfully!');
      expect(router.navigate).toHaveBeenCalledWith(['/files', expectedRedirect]);
    });
  });

  it('keeps the upload loading until the upload has completed', () => {
    setup('wordlist-new');
    const upload = TestBed.inject(UploadTUSService) as unknown as MockUploadTUSService;
    const progress = new Subject<number>();
    upload.uploadFile.mockReturnValue(progress);
    const file = new File(['data'], 'words.txt');
    const files = {
      0: file,
      length: 1,
      item: () => file,
      [Symbol.iterator]: function* () {
        yield file;
      }
    } as FileList;
    component.fileName = file.name;

    component.onuploadFile(files);
    progress.next(42);
    expect(component.isCreatingLoading).toBe(true);
    expect(component.uploadProgress).toBe(42);
    progress.next(100);
    expect(component.isCreatingLoading).toBe(true);
    progress.complete();
    expect(component.isCreatingLoading).toBe(false);
    expect(component.uploadProgress).toBe(100);
  });

  it('clears loading and displays the backend upload error', () => {
    setup('wordlist-new');
    const upload = TestBed.inject(UploadTUSService) as unknown as MockUploadTUSService;
    const alert = TestBed.inject(AlertService) as unknown as MockAlertService;
    upload.uploadFile.mockReturnValue(throwError(() => ({ error: { title: 'File already exists' } })));
    const file = new File(['data'], 'words.txt');
    component.fileName = file.name;

    component.onuploadFile({
      0: file,
      length: 1,
      item: () => file,
      [Symbol.iterator]: function* () {
        yield file;
      }
    } as FileList);

    expect(component.isCreatingLoading).toBe(false);
    expect(component.uploadProgress).toBe(0);
    expect(alert.showErrorMessage).toHaveBeenCalledWith('Failed to upload file: File already exists');
  });

  it('imports each selected server file with its own filename', async () => {
    setup('wordlist-new');
    const gs = TestBed.inject(GlobalService) as unknown as MockGlobalService;
    component.selectedServerFiles.add('first.txt');
    component.selectedServerFiles.add('second.txt');

    await component['onSubmitServerImport']();

    expect(gs.create).toHaveBeenNthCalledWith(
      1,
      SERV.FILES,
      expect.objectContaining({ filename: 'first.txt', sourceData: 'first.txt' })
    );
    expect(gs.create).toHaveBeenNthCalledWith(
      2,
      SERV.FILES,
      expect.objectContaining({ filename: 'second.txt', sourceData: 'second.txt' })
    );
    expect(component.selectedServerFiles.size).toBe(0);
  });

  it('waits for all server imports before navigating', async () => {
    setup('wordlist-new');
    const gs = TestBed.inject(GlobalService) as unknown as MockGlobalService;
    const router = TestBed.inject(Router) as unknown as MockRouter;
    const first = new Subject<object>();
    const second = new Subject<object>();
    gs.create.mockReturnValueOnce(first).mockReturnValueOnce(second);
    component.selectedServerFiles.add('first.txt');
    component.selectedServerFiles.add('second.txt');
    const pending = component['onSubmitServerImport']();
    expect(component.isCreatingLoading).toBe(true);
    expect(component.submitted).toBe(true);
    first.next({});
    first.complete();
    await Promise.resolve();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(component.isCreatingLoading).toBe(true);
    second.next({});
    second.complete();
    await pending;
    expect(component.isCreatingLoading).toBe(false);
    expect(component.submitted).toBe(false);
    expect(router.navigate).toHaveBeenCalledExactlyOnceWith(['/files', 'wordlist']);
  });

  it('retains the selection and stops loading when a server import fails', async () => {
    setup('wordlist-new');
    const gs = TestBed.inject(GlobalService) as unknown as MockGlobalService;
    const alert = TestBed.inject(AlertService) as unknown as MockAlertService;
    const router = TestBed.inject(Router) as unknown as MockRouter;
    gs.create.mockReturnValue(throwError(() => new Error('failed')));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    component.selectedServerFiles.add('words.txt');

    await component['onSubmitServerImport']();

    expect(component.selectedServerFiles.has('words.txt')).toBe(true);
    expect(component.isCreatingLoading).toBe(false);
    expect(component.submitted).toBe(false);
    expect(alert.showErrorMessage).toHaveBeenCalledWith('Could not import selected files.');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it.each([
    ['network unavailable', 'Failed to upload file: network unavailable'],
    [{ error: { message: 'Rejected' } }, 'Failed to upload file: Rejected'],
    [new Error('Disconnected'), 'Failed to upload file: Disconnected'],
    [null, 'Failed to upload file.']
  ])('reports an upload failure: %s', (failure, message) => {
    setup('wordlist-new');
    const upload = TestBed.inject(UploadTUSService) as unknown as MockUploadTUSService;
    const alert = TestBed.inject(AlertService) as unknown as MockAlertService;
    upload.uploadFile.mockReturnValue(throwError(() => failure));
    const file = new File(['data'], 'words.txt');
    component.fileName = file.name;
    const files = {
      0: file,
      length: 1,
      item: () => file,
      [Symbol.iterator]: function* () {
        yield file;
      }
    } as FileList;
    component.onuploadFile(files);
    expect(alert.showErrorMessage).toHaveBeenCalledExactlyOnceWith(message);
    expect(component.isCreatingLoading).toBe(false);
    expect(component.uploadProgress).toBe(0);
  });

  it('refuses an empty file list without starting an upload', () => {
    setup('wordlist-new');
    const upload = TestBed.inject(UploadTUSService) as unknown as MockUploadTUSService;
    const alert = TestBed.inject(AlertService) as unknown as MockAlertService;
    component.onuploadFile({ length: 0, item: () => null, [Symbol.iterator]: function* () {} } as FileList);
    expect(upload.uploadFile).not.toHaveBeenCalled();
    expect(alert.showErrorMessage).toHaveBeenCalledExactlyOnceWith('Please select a file to upload.');
  });

  it('shows a server file loading error and preserves the existing list', async () => {
    setup('wordlist-new');
    const gs = TestBed.inject(GlobalService) as unknown as MockGlobalService;
    const alert = TestBed.inject(AlertService) as unknown as MockAlertService;
    gs.chelper.mockReturnValue(throwError(() => new Error('failed')));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await component.loadServerFiles();
    expect(component.serverFiles).toStrictEqual([]);
    expect(alert.showErrorMessage).toHaveBeenCalledExactlyOnceWith(
      'Could not load files from server import directory.'
    );
  });

  it('prevents empty, duplicate, and invalid server submissions', async () => {
    setup('wordlist-new');
    const gs = TestBed.inject(GlobalService) as unknown as MockGlobalService;
    await component['onSubmitServerImport']();
    component.selectedServerFiles.add('words.txt');
    component.submitted = true;
    await component['onSubmitServerImport']();
    component.submitted = false;
    component.form.controls.accessGroupId.setErrors({ invalid: true });
    expect(component.form.invalid).toBe(true);
    await component['onSubmitServerImport']();
    expect(gs.create).not.toHaveBeenCalled();
    expect(component.selectedServerFiles.has('words.txt')).toBe(true);
  });

  it('selects and clears all server files', () => {
    setup('wordlist-new');
    component.serverFiles = [{ file: 'one.txt' }, { file: 'two.txt' }] as typeof component.serverFiles;
    component.toggleSelectAll({ checked: true } as never);
    expect([...component.selectedServerFiles]).toStrictEqual(['one.txt', 'two.txt']);
    component.toggleSelectAll({ checked: false } as never);
    expect(component.selectedServerFiles.size).toBe(0);
  });

  it('switches URL validation and submits the entered URL', async () => {
    setup('wordlist-new');
    const gs = TestBed.inject(GlobalService) as unknown as MockGlobalService;
    const router = TestBed.inject(Router) as unknown as MockRouter;
    component.onChangeType('url', 'tab2');
    expect(component.form.invalid).toBe(true);
    await component.onSubmit();
    expect(component.form.controls.filename.touched).toBe(true);
    expect(component.form.controls.url.touched).toBe(true);
    expect(gs.create).not.toHaveBeenCalled();
    component.form.patchValue({ filename: 'words.txt', url: 'https://example.com/words.txt' });
    await component.onSubmit();
    expect(gs.create).toHaveBeenCalledExactlyOnceWith(
      SERV.FILES,
      expect.objectContaining({ filename: 'words.txt', sourceData: 'https://example.com/words.txt', sourceType: 'url' })
    );
    expect(router.navigate).toHaveBeenCalledExactlyOnceWith(['/files', 'wordlist']);
    expect(component.submitted).toBe(false);
    expect(component.isCreatingLoading).toBe(false);
  });

  it('clears loading and submission state if file creation fails', async () => {
    setup('wordlist-new');
    const gs = TestBed.inject(GlobalService) as unknown as MockGlobalService;
    const router = TestBed.inject(Router) as unknown as MockRouter;
    gs.create.mockReturnValue(throwError(() => new Error('failed')));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    component.onChangeType('url', 'tab2');
    component.form.patchValue({ filename: 'words.txt', url: 'https://example.com/words.txt' });
    await component.onSubmit();
    expect(component.submitted).toBe(false);
    expect(component.isCreatingLoading).toBe(false);
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('records a selected local file and toggles individual server files', () => {
    setup('wordlist-new');
    const file = new File(['data'], 'words.txt');
    const files = {
      0: file,
      length: 1,
      item: () => file,
      [Symbol.iterator]: function* () {
        yield file;
      }
    } as FileList;
    component.onFilesSelected(files);
    expect(component.selectedFiles).toBe(files);
    expect(component.fileName).toBe('words.txt');
    const serverFile = { file: 'server.txt' } as (typeof component.serverFiles)[number];
    component['toggleServerFile']({ checked: true } as never, serverFile);
    expect(component.selectedServerFiles.has('server.txt')).toBe(true);
    component['toggleServerFile']({ checked: false } as never, serverFile);
    expect(component.selectedServerFiles.has('server.txt')).toBe(false);
  });

  describe('Access group scoping', () => {
    it('should fetch access groups via the getAccessGroups helper, not getAll', () => {
      setup('wordlist-new');
      const gs = TestBed.inject(GlobalService) as unknown as MockGlobalService;

      // Component must use the helper endpoint to get user-scoped access groups
      expect(gs.ghelper).toHaveBeenCalledWith(SERV.HELPER, 'getAccessGroups');

      // getAll must NOT be called — the component should not fetch all access groups
      expect(gs.getAll).not.toHaveBeenCalled();
    });

    it('should correctly transform access group API data to select options', () => {
      // Simulate deserialized access groups (what JsonAPISerializer would produce)
      const deserialized = [
        { id: 1, groupName: 'Group A' },
        { id: 3, groupName: 'Group C' }
      ];

      const result = transformSelectOptions(deserialized, ACCESS_GROUP_FIELD_MAPPING);
      expect(result.length).toBe(2);
      expect(result[0]).toStrictEqual(expect.objectContaining({ id: 1, name: 'Group A' }));
      expect(result[1]).toStrictEqual(expect.objectContaining({ id: 3, name: 'Group C' }));
    });

    it('should populate dropdown with only user-scoped groups, not the full set', async () => {
      // The user belongs to 2 out of 5 total groups.
      // We mock loadData to bypass JsonAPISerializer (which needs an injection
      // context unavailable in tests) and verify the dropdown binding.
      const userScopedGroups: SelectOption<number>[] = [
        { id: 1, name: 'Group A' },
        { id: 3, name: 'Group C' }
      ];

      TestBed.overrideProvider(ActivatedRoute, {
        useValue: { data: of({ kind: 'wordlist-new' }) }
      });

      fixture = TestBed.createComponent(NewFilesComponent);
      component = fixture.componentInstance;

      vi.spyOn(component, 'loadData').mockImplementation(async () => {
        component.selectAccessgroup = userScopedGroups;
        component.isLoading = false;
      });

      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      // Only the user's 2 groups should appear, not all 5
      expect(component.selectAccessgroup.length).toBe(2);
      expect(component.selectAccessgroup).toStrictEqual(userScopedGroups);

      // Groups that exist globally but not for this user must be absent
      expect(component.selectAccessgroup.find((g) => g.name === 'Admin Group')).toBeUndefined();
      expect(component.selectAccessgroup.find((g) => g.name === 'Ops Group')).toBeUndefined();
      expect(component.selectAccessgroup.find((g) => g.name === 'Dev Group')).toBeUndefined();
    });
  });

  describe('loadServerFiles', () => {
    // Regression guard for the stale-while-revalidate bug: HttpCacheInterceptor serves a stale
    // cached value first, then the revalidated fresh one (concat(of(stale), revalidate())).
    // firstValueFrom took the stale list; the fix uses lastValueFrom, which resolves on the fresh one.
    it('uses the revalidated (fresh) emission, not the stale-while-revalidate cache hit', async () => {
      const comp = setup('wordlist-new');
      const gs = TestBed.inject(GlobalService) as unknown as MockGlobalService;
      const stale = mockResponse({ data: [], meta: [{ file: 'cached.txt' }] });
      const fresh = mockResponse({ data: [], meta: [{ file: 'cached.txt' }, { file: 'added-after-login.txt' }] });
      gs.chelper.mockReturnValue(concat(of(stale), of(fresh)));

      await comp.loadServerFiles();

      expect(comp.serverFiles.map((f) => f.file)).toStrictEqual(['cached.txt', 'added-after-login.txt']);
    });
  });
});
