import type { ErrorResponse } from './common';
import type { FileListResponse } from './file';

export type PreTaskCreate = {
  data: {
    type: 'preTask';
    attributes: {
      files: Array<number>;
      taskName: string;
      attackCmd: string;
      chunkTime: number;
      statusTimer: number;
      color: string;
      isSmall: boolean;
      isCpuTask: boolean;
      useNewBench: boolean;
      priority: number;
      maxAgents: number;
      /**
       * Set by the server: true for pretasks the mask supertask builder created, false for every other create. A value sent on creation is ignored.
       */
      isMaskImport?: boolean;
      crackerBinaryTypeId: number;
    };
  };
};

export type PreTaskPatch = {
  data: {
    type: 'preTask';
    id: number;
    attributes: {
      attackCmd?: string;
      chunkTime?: number;
      color?: string;
      crackerBinaryTypeId?: number;
      isCpuTask?: boolean;
      isMaskImport?: boolean;
      isSmall?: boolean;
      maxAgents?: number;
      priority?: number;
      statusTimer?: number;
      taskName?: string;
      useNewBench?: boolean;
    };
  };
};

export type PreTaskPatchMultiple = {
  data: Array<{
    id: number;
    type: 'preTask';
    attributes: {
      attackCmd?: string;
      chunkTime?: number;
      color?: string;
      crackerBinaryTypeId?: number;
      isCpuTask?: boolean;
      isMaskImport?: boolean;
      isSmall?: boolean;
      maxAgents?: number;
      priority?: number;
      statusTimer?: number;
      taskName?: string;
      useNewBench?: boolean;
    };
  }>;
};

export type PreTaskDeleteMultiple = {
  data: Array<{
    id: number;
    type: 'preTask';
  }>;
};

export type PreTaskResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  links: {
    self: string;
  };
  data: {
    id: number;
    type: 'preTask';
    attributes: {
      taskName: string;
      attackCmd: string;
      chunkTime: number;
      statusTimer: number;
      color: string;
      isSmall: boolean;
      isCpuTask: boolean;
      useNewBench: boolean;
      priority: number;
      maxAgents: number;
      /**
       * Set by the server: true for pretasks the mask supertask builder created, false for every other create. A value sent on creation is ignored.
       */
      isMaskImport: boolean;
      crackerBinaryTypeId: number;
      auxiliaryKeyspace?: number;
    };
    links: {
      self: string;
    };
    relationships: {
      pretaskFiles: {
        links: {
          self: string;
          related: string;
        };
        data?: Array<{
          type: 'file';
          id: number;
        }>;
      };
    };
  };
  included?: Array<{
    id: number;
    type: 'file';
    attributes: {
      filename: string;
      size: number;
      isSecret: boolean;
      fileType: 0 | 1 | 2 | 100;
      accessGroupId: number;
      lineCount: number;
      checksum: string | null;
    };
  }>;
};

export type PreTaskPostPatchResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  links: {
    self: string;
  };
  data: {
    id: number;
    type: 'preTask';
    attributes: {
      taskName: string;
      attackCmd: string;
      chunkTime: number;
      statusTimer: number;
      color: string;
      isSmall: boolean;
      isCpuTask: boolean;
      useNewBench: boolean;
      priority: number;
      maxAgents: number;
      /**
       * Set by the server: true for pretasks the mask supertask builder created, false for every other create. A value sent on creation is ignored.
       */
      isMaskImport: boolean;
      crackerBinaryTypeId: number;
      auxiliaryKeyspace?: number;
    };
    links: {
      self: string;
    };
    relationships: {
      pretaskFiles: {
        links: {
          self: string;
          related: string;
        };
        data?: Array<{
          type: 'file';
          id: number;
        }>;
      };
    };
  };
  included?: Array<{
    id: number;
    type: 'file';
    attributes: {
      filename: string;
      size: number;
      isSecret: boolean;
      fileType: 0 | 1 | 2 | 100;
      accessGroupId: number;
      lineCount: number;
      checksum: string | null;
    };
  }>;
};

export type PreTaskListResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  links: {
    self: string;
    first: string;
    last: string | null;
    next: string | null;
    prev: string | null;
  };
  meta: {
    page: {
      total_elements: number;
    };
  };
  data: Array<{
    id: number;
    type: 'preTask';
    attributes: {
      taskName: string;
      attackCmd: string;
      chunkTime: number;
      statusTimer: number;
      color: string;
      isSmall: boolean;
      isCpuTask: boolean;
      useNewBench: boolean;
      priority: number;
      maxAgents: number;
      /**
       * Set by the server: true for pretasks the mask supertask builder created, false for every other create. A value sent on creation is ignored.
       */
      isMaskImport: boolean;
      crackerBinaryTypeId: number;
      auxiliaryKeyspace?: number;
    };
    links: {
      self: string;
    };
    relationships: {
      pretaskFiles: {
        links: {
          self: string;
          related: string;
        };
        data?: Array<{
          type: 'file';
          id: number;
        }>;
      };
    };
  }>;
  included?: Array<{
    id: number;
    type: 'file';
    attributes: {
      filename: string;
      size: number;
      isSecret: boolean;
      fileType: 0 | 1 | 2 | 100;
      accessGroupId: number;
      lineCount: number;
      checksum: string | null;
    };
  }>;
};

export type PreTaskCountResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  meta: {
    /**
     * Number of objects accessible to the current user matching the given filters
     */
    count: number;
    /**
     * Number of objects accessible to the current user without any filter applied, only present when `include_total=true` was requested
     */
    total_count?: number;
  };
  /**
   * Always empty: the count is reported under meta.
   */
  data: Array<{
    [key: string]: unknown;
  }>;
};

export type PreTaskRelationPretaskFiles = {
  data: Array<{
    type: 'file';
    id: number;
  }>;
};

export type PreTaskRelationPretaskFilesGetResponse = {
  data: Array<{
    type: 'file';
    id: number;
  }>;
};

export type DeletePretasksData = {
  body: PreTaskDeleteMultiple;
  path?: never;
  query?: never;
  url: '/api/v2/ui/pretasks';
};

export type DeletePretasksErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
};

export type DeletePretasksError = DeletePretasksErrors[keyof DeletePretasksErrors];

export type DeletePretasksResponses = {
  /**
   * successfully deleted
   */
  204: void;
};

export type DeletePretasksResponse = DeletePretasksResponses[keyof DeletePretasksResponses];

export type GetPretasksData = {
  body?: never;
  path?: never;
  query?: {
    /**
     * Pointer to paginate to retrieve the data after the object provided. Specify the `base64` encoded JSON string in a **uniquely identifiable** manner (e.g. object IDs), i.e. by using one (primary) or two (primary and secondary) fields that allow for **stable** sorting.
     *
     *
     * Format: `{"primary":{"someField": 123},"secondary":{"someOtherOptionalField": "Foo"}}`
     *
     *
     * Example: `{"primary":{"pretaskId": 123}}` -> `eyJwcmltYXJ5Ijp7InByZXRhc2tJZCI6IDEyM319`
     */
    'page[after]'?: string;
    /**
     * Pointer to paginate to retrieve the data before the object provided. Specify the `base64` encoded JSON string in a **uniquely identifiable** manner (e.g. object IDs), i.e. by using one (primary) or two (primary and secondary) fields that allow for **stable** sorting.
     *
     *
     * Format: `{"primary":{"someField": 123},"secondary":{"someOtherOptionalField": "Foo"}}`
     *
     *
     * Example: `{"primary":{"pretaskId": 123}}` -> `eyJwcmltYXJ5Ijp7InByZXRhc2tJZCI6IDEyM319`
     */
    'page[before]'?: string;
    /**
     * Amount of data to retrieve inside a single page
     */
    'page[size]'?: number;
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[pretaskId__gt]=200`.
     */
    filter?: {
      [key: string]: string;
    };
    /**
     * Attributes to sort by, comma separated and applied in order. Prefix an attribute with `-` to sort it descending. `id` stands for the primary key, and a related resource's attribute can be given as `<relationship>.<attribute>` (one level). Without the primary key in the list, it is added as the last sort key, so equal values keep a stable order.
     */
    sort?: Array<string>;
    /**
     * Relationships to include in the response, comma seperated. Possible options: pretaskFiles
     */
    include?: Array<'pretaskFiles'>;
    /**
     * Computed fields to add, per resource type: `aggregate[<type>]=<field>,<field>`. They are added to every resource of that type in the response, included resources as well.
     */
    aggregate?: {
      /**
       * Comma separated, any of: auxiliaryKeyspace
       */
      pretask?: string;
    };
  };
  url: '/api/v2/ui/pretasks';
};

export type GetPretasksErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
};

export type GetPretasksError = GetPretasksErrors[keyof GetPretasksErrors];

export type GetPretasksResponses = {
  /**
   * successful operation
   */
  200: PreTaskListResponse;
};

export type GetPretasksResponse = GetPretasksResponses[keyof GetPretasksResponses];

export type PatchPretasksData = {
  body: PreTaskPatchMultiple;
  path?: never;
  query?: never;
  url: '/api/v2/ui/pretasks';
};

export type PatchPretasksErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
  /**
   * Resource already exists
   */
  409: ErrorResponse;
};

export type PatchPretasksError = PatchPretasksErrors[keyof PatchPretasksErrors];

export type PatchPretasksResponses = {
  /**
   * successfully updated
   */
  204: void;
};

export type PatchPretasksResponse = PatchPretasksResponses[keyof PatchPretasksResponses];

export type PostPretasksData = {
  body: PreTaskCreate;
  path?: never;
  query?: never;
  url: '/api/v2/ui/pretasks';
};

export type PostPretasksErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Resource already exists
   */
  409: ErrorResponse;
};

export type PostPretasksError = PostPretasksErrors[keyof PostPretasksErrors];

export type PostPretasksResponses = {
  /**
   * successful operation
   */
  201: PreTaskPostPatchResponse;
};

export type PostPretasksResponse = PostPretasksResponses[keyof PostPretasksResponses];

export type GetPretasksCountData = {
  body?: never;
  path?: never;
  query?: {
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[pretaskId__gt]=200`.
     */
    filter?: {
      [key: string]: string;
    };
    /**
     * Also report the number of accessible objects without any filter applied, as `meta.total_count`
     */
    include_total?: boolean;
  };
  url: '/api/v2/ui/pretasks/count';
};

export type GetPretasksCountErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
};

export type GetPretasksCountError = GetPretasksCountErrors[keyof GetPretasksCountErrors];

export type GetPretasksCountResponses = {
  /**
   * successful operation
   */
  200: PreTaskCountResponse;
};

export type GetPretasksCountResponse = GetPretasksCountResponses[keyof GetPretasksCountResponses];

export type GetPretasksByIdPretaskFilesData = {
  body?: never;
  path: {
    id: number;
  };
  query?: {
    /**
     * Pointer to paginate to retrieve the data after the object provided. Specify the `base64` encoded JSON string in a **uniquely identifiable** manner (e.g. object IDs), i.e. by using one (primary) or two (primary and secondary) fields that allow for **stable** sorting.
     *
     *
     * Format: `{"primary":{"someField": 123},"secondary":{"someOtherOptionalField": "Foo"}}`
     *
     *
     * Example: `{"primary":{"fileId": 123}}` -> `eyJwcmltYXJ5Ijp7ImZpbGVJZCI6IDEyM319`
     */
    'page[after]'?: string;
    /**
     * Pointer to paginate to retrieve the data before the object provided. Specify the `base64` encoded JSON string in a **uniquely identifiable** manner (e.g. object IDs), i.e. by using one (primary) or two (primary and secondary) fields that allow for **stable** sorting.
     *
     *
     * Format: `{"primary":{"someField": 123},"secondary":{"someOtherOptionalField": "Foo"}}`
     *
     *
     * Example: `{"primary":{"fileId": 123}}` -> `eyJwcmltYXJ5Ijp7ImZpbGVJZCI6IDEyM319`
     */
    'page[before]'?: string;
    /**
     * Amount of data to retrieve inside a single page
     */
    'page[size]'?: number;
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[fileId__gt]=200`.
     */
    filter?: {
      [key: string]: string;
    };
    /**
     * Attributes to sort by, comma separated and applied in order. Prefix an attribute with `-` to sort it descending. `id` stands for the primary key, and a related resource's attribute can be given as `<relationship>.<attribute>` (one level). Without the primary key in the list, it is added as the last sort key, so equal values keep a stable order.
     */
    sort?: Array<string>;
    /**
     * Relationships to include in the response, comma seperated. Possible options: accessGroup
     */
    include?: Array<'accessGroup'>;
  };
  url: '/api/v2/ui/pretasks/{id}/pretaskFiles';
};

export type GetPretasksByIdPretaskFilesErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
};

export type GetPretasksByIdPretaskFilesError =
  GetPretasksByIdPretaskFilesErrors[keyof GetPretasksByIdPretaskFilesErrors];

export type GetPretasksByIdPretaskFilesResponses = {
  /**
   * successful operation
   */
  200: FileListResponse;
};

export type GetPretasksByIdPretaskFilesResponse =
  GetPretasksByIdPretaskFilesResponses[keyof GetPretasksByIdPretaskFilesResponses];

export type DeletePretasksByIdRelationshipsPretaskFilesData = {
  body: PreTaskRelationPretaskFiles;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/pretasks/{id}/relationships/pretaskFiles';
};

export type DeletePretasksByIdRelationshipsPretaskFilesErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
};

export type DeletePretasksByIdRelationshipsPretaskFilesError =
  DeletePretasksByIdRelationshipsPretaskFilesErrors[keyof DeletePretasksByIdRelationshipsPretaskFilesErrors];

export type DeletePretasksByIdRelationshipsPretaskFilesResponses = {
  /**
   * successfully deleted
   */
  204: void;
};

export type DeletePretasksByIdRelationshipsPretaskFilesResponse =
  DeletePretasksByIdRelationshipsPretaskFilesResponses[keyof DeletePretasksByIdRelationshipsPretaskFilesResponses];

export type GetPretasksByIdRelationshipsPretaskFilesData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/pretasks/{id}/relationships/pretaskFiles';
};

export type GetPretasksByIdRelationshipsPretaskFilesErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
};

export type GetPretasksByIdRelationshipsPretaskFilesError =
  GetPretasksByIdRelationshipsPretaskFilesErrors[keyof GetPretasksByIdRelationshipsPretaskFilesErrors];

export type GetPretasksByIdRelationshipsPretaskFilesResponses = {
  /**
   * successful operation
   */
  200: PreTaskRelationPretaskFilesGetResponse;
};

export type GetPretasksByIdRelationshipsPretaskFilesResponse =
  GetPretasksByIdRelationshipsPretaskFilesResponses[keyof GetPretasksByIdRelationshipsPretaskFilesResponses];

export type PatchPretasksByIdRelationshipsPretaskFilesData = {
  body: PreTaskRelationPretaskFiles;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/pretasks/{id}/relationships/pretaskFiles';
};

export type PatchPretasksByIdRelationshipsPretaskFilesErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
  /**
   * Resource already exists
   */
  409: ErrorResponse;
};

export type PatchPretasksByIdRelationshipsPretaskFilesError =
  PatchPretasksByIdRelationshipsPretaskFilesErrors[keyof PatchPretasksByIdRelationshipsPretaskFilesErrors];

export type PatchPretasksByIdRelationshipsPretaskFilesResponses = {
  /**
   * Successfull operation
   */
  204: void;
};

export type PatchPretasksByIdRelationshipsPretaskFilesResponse =
  PatchPretasksByIdRelationshipsPretaskFilesResponses[keyof PatchPretasksByIdRelationshipsPretaskFilesResponses];

export type PostPretasksByIdRelationshipsPretaskFilesData = {
  body: PreTaskRelationPretaskFiles;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/pretasks/{id}/relationships/pretaskFiles';
};

export type PostPretasksByIdRelationshipsPretaskFilesErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
  /**
   * Resource already exists
   */
  409: ErrorResponse;
};

export type PostPretasksByIdRelationshipsPretaskFilesError =
  PostPretasksByIdRelationshipsPretaskFilesErrors[keyof PostPretasksByIdRelationshipsPretaskFilesErrors];

export type PostPretasksByIdRelationshipsPretaskFilesResponses = {
  /**
   * successfully created
   */
  204: void;
};

export type PostPretasksByIdRelationshipsPretaskFilesResponse =
  PostPretasksByIdRelationshipsPretaskFilesResponses[keyof PostPretasksByIdRelationshipsPretaskFilesResponses];

export type DeletePretasksByIdData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/pretasks/{id}';
};

export type DeletePretasksByIdErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
};

export type DeletePretasksByIdError = DeletePretasksByIdErrors[keyof DeletePretasksByIdErrors];

export type DeletePretasksByIdResponses = {
  /**
   * successfully deleted
   */
  204: void;
};

export type DeletePretasksByIdResponse = DeletePretasksByIdResponses[keyof DeletePretasksByIdResponses];

export type GetPretasksByIdData = {
  body?: never;
  path: {
    id: number;
  };
  query?: {
    /**
     * Relationships to include in the response, comma seperated. Possible options: pretaskFiles
     */
    include?: Array<'pretaskFiles'>;
    /**
     * Computed fields to add, per resource type: `aggregate[<type>]=<field>,<field>`. They are added to every resource of that type in the response, included resources as well.
     */
    aggregate?: {
      /**
       * Comma separated, any of: auxiliaryKeyspace
       */
      pretask?: string;
    };
  };
  url: '/api/v2/ui/pretasks/{id}';
};

export type GetPretasksByIdErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
};

export type GetPretasksByIdError = GetPretasksByIdErrors[keyof GetPretasksByIdErrors];

export type GetPretasksByIdResponses = {
  /**
   * successful operation
   */
  200: PreTaskResponse;
};

export type GetPretasksByIdResponse = GetPretasksByIdResponses[keyof GetPretasksByIdResponses];

export type PatchPretasksByIdData = {
  body: PreTaskPatch;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/pretasks/{id}';
};

export type PatchPretasksByIdErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
  /**
   * Permission denied
   */
  403: ErrorResponse;
  /**
   * Not Found
   */
  404: ErrorResponse;
  /**
   * Resource already exists, or data.id does not match the id in the path
   */
  409: ErrorResponse;
};

export type PatchPretasksByIdError = PatchPretasksByIdErrors[keyof PatchPretasksByIdErrors];

export type PatchPretasksByIdResponses = {
  /**
   * successful operation
   */
  200: PreTaskPostPatchResponse;
};

export type PatchPretasksByIdResponse = PatchPretasksByIdResponses[keyof PatchPretasksByIdResponses];
