import { firstValueFrom, of } from 'rxjs';

import { TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';

import { RelationshipType, SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { FieldType, MetadataService } from '@services/metadata.service';
import { TooltipService } from '@services/shared/tooltip.service';

import { mockResponse } from '@src/app/testing/mock-response';

describe('Global permission group creation metadata', () => {
  let metadataService: MetadataService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MetadataService,
        {
          provide: GlobalService,
          useValue: {
            userId: 17,
            getRelationships: vi.fn().mockName('GlobalService.getRelationships').mockReturnValue(of(mockResponse()))
          }
        },
        { provide: TooltipService, useValue: { getConfigTooltips: () => ({}) } }
      ]
    });

    metadataService = TestBed.inject(MetadataService);
  });

  it('uses the backend resource type', () => {
    expect(SERV.ACCESS_PERMISSIONS_GROUPS.RESOURCE).toBe('globalPermissionGroup');
  });

  it('includes an empty permissions object without showing another field', () => {
    const permissionsField = metadataService
      .getFormMetadata('newglobalpermissionsgp')
      .find((field) => field.name === 'permissions');

    expect(permissionsField).toStrictEqual(
      expect.objectContaining({
        type: FieldType.Hidden,
        defaultValue: {}
      })
    );
  });

  it.each([
    ['editwordlist', 'editfile'],
    ['editrule', 'editfile'],
    ['editother', 'editfile'],
    ['newagentbinary', 'agentbinary'],
    ['editagentbinary', 'agentbinary'],
    ['edithashtype', 'edithashtype'],
    ['newaccessgroups', 'accessgroups'],
    ['serveragent', 'serveragent'],
    ['servertaskchunk', 'servertaskchunk'],
    ['serverhch', 'serverhch'],
    ['servernotif', 'servernotif'],
    ['servergs', 'servergs']
  ] as const)('resolves %s to its configured field definitions', (form, property) => {
    expect(metadataService.getFormMetadata(form)).toBe(metadataService[property]);
  });

  it.each([
    'editwordlistInfo',
    'editruleInfo',
    'editotherInfo',
    'newagentbinaryInfo',
    'editagentbinaryInfo',
    'edithashtypeInfo',
    'newglobalpermissionsgpInfo',
    'newaccessgroupsInfo',
    'serveragentInfo',
    'servertaskchunkInfo',
    'serverhchInfo',
    'servernotifInfo',
    'servergsInfo'
  ] as const)('resolves the %s page metadata', (name) => {
    expect(metadataService.getInfoMetadata(name)).toBe(metadataService[name]);
  });

  it('returns empty metadata for an unknown form', () => {
    expect(metadataService.getFormMetadata('unknown')).toStrictEqual([]);
    expect(metadataService.getInfoMetadata('unknownInfo')).toStrictEqual([]);
  });

  it.each([
    [null, null],
    ['25', null],
    ['not-a-number', { invalidNumber: true }]
  ])('validates numeric metadata input %s', (value, error) => {
    expect(metadataService.numberValidator(new FormControl(value))).toStrictEqual(error);
  });

  it('requests the current user’s access groups for the file form', async () => {
    const field = metadataService.getFormMetadata('editwordlist').find(({ name }) => name === 'accessGroupId')!;

    await expect(firstValueFrom(field.selectEndpoint$!())).resolves.toStrictEqual(mockResponse());

    expect(TestBed.inject(GlobalService).getRelationships).toHaveBeenCalledExactlyOnceWith(
      SERV.USERS,
      17,
      RelationshipType.ACCESSGROUPS
    );
  });
});
