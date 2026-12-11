import type { ErrorResponse } from './common';
import type { PreTaskListResponse } from './pre-task';

export type SupertaskCreate = {
  data: {
    type: 'supertask';
    attributes: {
      pretasks: Array<number>;
      supertaskName: string;
      crackerBinaryTypeId: number;
    };
  };
};

export type SupertaskPatch = {
  data: {
    type: 'supertask';
    id: number;
    attributes: {
      supertaskName?: string;
    };
  };
};

export type SupertaskPatchMultiple = {
  data: Array<{
    id: number;
    type: 'supertask';
    attributes: {
      supertaskName?: string;
    };
  }>;
};

export type SupertaskDeleteMultiple = {
  data: Array<{
    id: number;
    type: 'supertask';
  }>;
};

export type SupertaskResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  links: {
    self: string;
  };
  data: {
    id: number;
    type: 'supertask';
    attributes: {
      supertaskName: string;
      crackerBinaryTypeId: number;
      amountPretasks?: number;
    };
    links: {
      self: string;
    };
    relationships: {
      pretasks: {
        links: {
          self: string;
          related: string;
        };
        data?: Array<{
          type: 'preTask';
          id: number;
        }>;
      };
    };
  };
  included?: Array<{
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
  }>;
};

export type SupertaskSingleResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  links: {
    self: string;
  };
  data: {
    id: number;
    type: 'supertask';
    attributes: {
      supertaskName: string;
      crackerBinaryTypeId: number;
      amountPretasks?: number;
    };
    links: {
      self: string;
    };
    relationships: {
      pretasks: {
        links: {
          self: string;
          related: string;
        };
        data?: Array<{
          type: 'preTask';
          id: number;
        }>;
      };
    };
  };
  included?: Array<{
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
  }>;
};

export type SupertaskPostPatchResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  links: {
    self: string;
  };
  data: {
    id: number;
    type: 'supertask';
    attributes: {
      supertaskName: string;
      crackerBinaryTypeId: number;
      amountPretasks?: number;
    };
    links: {
      self: string;
    };
    relationships: {
      pretasks: {
        links: {
          self: string;
          related: string;
        };
        data?: Array<{
          type: 'preTask';
          id: number;
        }>;
      };
    };
  };
  included?: Array<{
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
  }>;
};

export type SupertaskListResponse = {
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
    type: 'supertask';
    attributes: {
      supertaskName: string;
      crackerBinaryTypeId: number;
      amountPretasks?: number;
    };
    links: {
      self: string;
    };
    relationships: {
      pretasks: {
        links: {
          self: string;
          related: string;
        };
        data?: Array<{
          type: 'preTask';
          id: number;
        }>;
      };
    };
  }>;
  included?: Array<{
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
  }>;
};

export type SupertaskCountResponse = {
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

export type SupertaskRelationPretasks = {
  data: Array<{
    type: 'preTask';
    id: number;
  }>;
};

export type SupertaskRelationPretasksGetResponse = {
  data: Array<{
    type: 'preTask';
    id: number;
  }>;
};

export type DeleteSupertasksData = {
  body: SupertaskDeleteMultiple;
  path?: never;
  query?: never;
  url: '/api/v2/ui/supertasks';
};

export type DeleteSupertasksErrors = {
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

export type DeleteSupertasksError = DeleteSupertasksErrors[keyof DeleteSupertasksErrors];

export type DeleteSupertasksResponses = {
  /**
   * successfully deleted
   */
  204: void;
};

export type DeleteSupertasksResponse = DeleteSupertasksResponses[keyof DeleteSupertasksResponses];

export type GetSupertasksData = {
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
     * Example: `{"primary":{"supertaskId": 123}}` -> `eyJwcmltYXJ5Ijp7InN1cGVydGFza0lkIjogMTIzfX0=`
     */
    'page[after]'?: string;
    /**
     * Pointer to paginate to retrieve the data before the object provided. Specify the `base64` encoded JSON string in a **uniquely identifiable** manner (e.g. object IDs), i.e. by using one (primary) or two (primary and secondary) fields that allow for **stable** sorting.
     *
     *
     * Format: `{"primary":{"someField": 123},"secondary":{"someOtherOptionalField": "Foo"}}`
     *
     *
     * Example: `{"primary":{"supertaskId": 123}}` -> `eyJwcmltYXJ5Ijp7InN1cGVydGFza0lkIjogMTIzfX0=`
     */
    'page[before]'?: string;
    /**
     * Amount of data to retrieve inside a single page
     */
    'page[size]'?: number;
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[supertaskId__gt]=200`.
     */
    filter?: {
      [key: string]: string;
    };
    /**
     * Attributes to sort by, comma separated and applied in order. Prefix an attribute with `-` to sort it descending. `id` stands for the primary key, and a related resource's attribute can be given as `<relationship>.<attribute>` (one level). Without the primary key in the list, it is added as the last sort key, so equal values keep a stable order.
     */
    sort?: Array<string>;
    /**
     * Relationships to include in the response, comma seperated. Possible options: pretasks
     */
    include?: Array<'pretasks'>;
    /**
     * Computed fields to add, per resource type: `aggregate[<type>]=<field>,<field>`. They are added to every resource of that type in the response, included resources as well.
     */
    aggregate?: {
      /**
       * Comma separated, any of: amountPretasks
       */
      supertask?: string;
      /**
       * Comma separated, any of: auxiliaryKeyspace
       */
      pretask?: string;
    };
  };
  url: '/api/v2/ui/supertasks';
};

export type GetSupertasksErrors = {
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

export type GetSupertasksError = GetSupertasksErrors[keyof GetSupertasksErrors];

export type GetSupertasksResponses = {
  /**
   * successful operation
   */
  200: SupertaskListResponse;
};

export type GetSupertasksResponse = GetSupertasksResponses[keyof GetSupertasksResponses];

export type PatchSupertasksData = {
  body: SupertaskPatchMultiple;
  path?: never;
  query?: never;
  url: '/api/v2/ui/supertasks';
};

export type PatchSupertasksErrors = {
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

export type PatchSupertasksError = PatchSupertasksErrors[keyof PatchSupertasksErrors];

export type PatchSupertasksResponses = {
  /**
   * successfully updated
   */
  204: void;
};

export type PatchSupertasksResponse = PatchSupertasksResponses[keyof PatchSupertasksResponses];

export type PostSupertasksData = {
  body: SupertaskCreate;
  path?: never;
  query?: never;
  url: '/api/v2/ui/supertasks';
};

export type PostSupertasksErrors = {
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

export type PostSupertasksError = PostSupertasksErrors[keyof PostSupertasksErrors];

export type PostSupertasksResponses = {
  /**
   * successful operation
   */
  201: SupertaskPostPatchResponse;
};

export type PostSupertasksResponse = PostSupertasksResponses[keyof PostSupertasksResponses];

export type GetSupertasksCountData = {
  body?: never;
  path?: never;
  query?: {
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[supertaskId__gt]=200`.
     */
    filter?: {
      [key: string]: string;
    };
    /**
     * Also report the number of accessible objects without any filter applied, as `meta.total_count`
     */
    include_total?: boolean;
  };
  url: '/api/v2/ui/supertasks/count';
};

export type GetSupertasksCountErrors = {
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

export type GetSupertasksCountError = GetSupertasksCountErrors[keyof GetSupertasksCountErrors];

export type GetSupertasksCountResponses = {
  /**
   * successful operation
   */
  200: SupertaskCountResponse;
};

export type GetSupertasksCountResponse = GetSupertasksCountResponses[keyof GetSupertasksCountResponses];

export type GetSupertasksByIdPretasksData = {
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
  url: '/api/v2/ui/supertasks/{id}/pretasks';
};

export type GetSupertasksByIdPretasksErrors = {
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

export type GetSupertasksByIdPretasksError = GetSupertasksByIdPretasksErrors[keyof GetSupertasksByIdPretasksErrors];

export type GetSupertasksByIdPretasksResponses = {
  /**
   * successful operation
   */
  200: PreTaskListResponse;
};

export type GetSupertasksByIdPretasksResponse =
  GetSupertasksByIdPretasksResponses[keyof GetSupertasksByIdPretasksResponses];

export type DeleteSupertasksByIdRelationshipsPretasksData = {
  body: SupertaskRelationPretasks;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/supertasks/{id}/relationships/pretasks';
};

export type DeleteSupertasksByIdRelationshipsPretasksErrors = {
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

export type DeleteSupertasksByIdRelationshipsPretasksError =
  DeleteSupertasksByIdRelationshipsPretasksErrors[keyof DeleteSupertasksByIdRelationshipsPretasksErrors];

export type DeleteSupertasksByIdRelationshipsPretasksResponses = {
  /**
   * successfully deleted
   */
  204: void;
};

export type DeleteSupertasksByIdRelationshipsPretasksResponse =
  DeleteSupertasksByIdRelationshipsPretasksResponses[keyof DeleteSupertasksByIdRelationshipsPretasksResponses];

export type GetSupertasksByIdRelationshipsPretasksData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/supertasks/{id}/relationships/pretasks';
};

export type GetSupertasksByIdRelationshipsPretasksErrors = {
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

export type GetSupertasksByIdRelationshipsPretasksError =
  GetSupertasksByIdRelationshipsPretasksErrors[keyof GetSupertasksByIdRelationshipsPretasksErrors];

export type GetSupertasksByIdRelationshipsPretasksResponses = {
  /**
   * successful operation
   */
  200: SupertaskRelationPretasksGetResponse;
};

export type GetSupertasksByIdRelationshipsPretasksResponse =
  GetSupertasksByIdRelationshipsPretasksResponses[keyof GetSupertasksByIdRelationshipsPretasksResponses];

export type PatchSupertasksByIdRelationshipsPretasksData = {
  body: SupertaskRelationPretasks;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/supertasks/{id}/relationships/pretasks';
};

export type PatchSupertasksByIdRelationshipsPretasksErrors = {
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

export type PatchSupertasksByIdRelationshipsPretasksError =
  PatchSupertasksByIdRelationshipsPretasksErrors[keyof PatchSupertasksByIdRelationshipsPretasksErrors];

export type PatchSupertasksByIdRelationshipsPretasksResponses = {
  /**
   * Successfull operation
   */
  204: void;
};

export type PatchSupertasksByIdRelationshipsPretasksResponse =
  PatchSupertasksByIdRelationshipsPretasksResponses[keyof PatchSupertasksByIdRelationshipsPretasksResponses];

export type PostSupertasksByIdRelationshipsPretasksData = {
  body: SupertaskRelationPretasks;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/supertasks/{id}/relationships/pretasks';
};

export type PostSupertasksByIdRelationshipsPretasksErrors = {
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

export type PostSupertasksByIdRelationshipsPretasksError =
  PostSupertasksByIdRelationshipsPretasksErrors[keyof PostSupertasksByIdRelationshipsPretasksErrors];

export type PostSupertasksByIdRelationshipsPretasksResponses = {
  /**
   * successfully created
   */
  204: void;
};

export type PostSupertasksByIdRelationshipsPretasksResponse =
  PostSupertasksByIdRelationshipsPretasksResponses[keyof PostSupertasksByIdRelationshipsPretasksResponses];

export type DeleteSupertasksByIdData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/supertasks/{id}';
};

export type DeleteSupertasksByIdErrors = {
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

export type DeleteSupertasksByIdError = DeleteSupertasksByIdErrors[keyof DeleteSupertasksByIdErrors];

export type DeleteSupertasksByIdResponses = {
  /**
   * successfully deleted
   */
  204: void;
};

export type DeleteSupertasksByIdResponse = DeleteSupertasksByIdResponses[keyof DeleteSupertasksByIdResponses];

export type GetSupertasksByIdData = {
  body?: never;
  path: {
    id: number;
  };
  query?: {
    /**
     * Relationships to include in the response, comma seperated. Possible options: pretasks
     */
    include?: Array<'pretasks'>;
    /**
     * Computed fields to add, per resource type: `aggregate[<type>]=<field>,<field>`. They are added to every resource of that type in the response, included resources as well.
     */
    aggregate?: {
      /**
       * Comma separated, any of: amountPretasks
       */
      supertask?: string;
      /**
       * Comma separated, any of: auxiliaryKeyspace
       */
      pretask?: string;
    };
  };
  url: '/api/v2/ui/supertasks/{id}';
};

export type GetSupertasksByIdErrors = {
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

export type GetSupertasksByIdError = GetSupertasksByIdErrors[keyof GetSupertasksByIdErrors];

export type GetSupertasksByIdResponses = {
  /**
   * successful operation
   */
  200: SupertaskResponse;
};

export type GetSupertasksByIdResponse = GetSupertasksByIdResponses[keyof GetSupertasksByIdResponses];

export type PatchSupertasksByIdData = {
  body: SupertaskPatch;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/supertasks/{id}';
};

export type PatchSupertasksByIdErrors = {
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

export type PatchSupertasksByIdError = PatchSupertasksByIdErrors[keyof PatchSupertasksByIdErrors];

export type PatchSupertasksByIdResponses = {
  /**
   * successful operation
   */
  200: SupertaskPostPatchResponse;
};

export type PatchSupertasksByIdResponse = PatchSupertasksByIdResponses[keyof PatchSupertasksByIdResponses];
