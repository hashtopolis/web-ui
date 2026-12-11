import type { ErrorResponse } from './common';
import type { CrackerBinaryResponse } from './cracker-binary';
import type { HashTypeResponse } from './hash-type';
import type { HealthCheckAgentListResponse } from './health-check-agent';

export type HealthCheckCreate = {
  data: {
    type: 'healthCheck';
    attributes: {
      /**
       * Brute-Force
       */
      checkType: 0;
      hashtypeId: 0 | 3200;
      crackerBinaryId: number;
    };
  };
};

export type HealthCheckPatch = {
  data: {
    type: 'healthCheck';
    id: number;
    attributes: {
      /**
       * Brute-Force
       */
      checkType?: 0;
    };
  };
};

export type HealthCheckPatchMultiple = {
  data: Array<{
    id: number;
    type: 'healthCheck';
    attributes: {
      /**
       * Brute-Force
       */
      checkType?: 0;
    };
  }>;
};

export type HealthCheckDeleteMultiple = {
  data: Array<{
    id: number;
    type: 'healthCheck';
  }>;
};

export type HealthCheckResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  links: {
    self: string;
  };
  data: {
    id: number;
    type: 'healthCheck';
    attributes: {
      time: number;
      status: -1 | 0 | 1;
      /**
       * Brute-Force
       */
      checkType: 0;
      hashtypeId: 0 | 3200;
      crackerBinaryId: number;
      expectedCracks: number;
      attackCmd: string;
    };
    links: {
      self: string;
    };
    relationships: {
      crackerBinary: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'crackerBinary';
          id: number;
        } | null;
      };
      hashType: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'hashType';
          id: number;
        } | null;
      };
      healthCheckAgents: {
        links: {
          self: string;
          related: string;
        };
        data?: Array<{
          type: 'healthCheckAgent';
          id: number;
        }>;
      };
    };
  };
  included?: Array<
    | {
        id: number;
        type: 'crackerBinary';
        attributes: {
          crackerBinaryTypeId: number;
          version: string;
          /**
           * External http/https url where the agent downloads the binary archive from. The server keeps a local copy of the archive for later analysis: on creation it is downloaded from this url, and changing the url re-downloads it from the new url. The creation or change is rejected if that download fails or the archive is not a valid 7z file. Mutually exclusive with sourceType: when the archive is uploaded with sourceType, this url is set automatically to the download endpoint of this server and cannot be changed afterwards.
           */
          downloadUrl: string | null;
          binaryName: string;
          /**
           * Filename of the locally stored 7z archive, null when the binary is downloaded from the downloadUrl. Cannot be provided.
           */
          filename: string | null;
          /**
           * Access group containing this cracker binary. Required on creation; the requesting user must belong to the group. It can be changed only when the user belongs to both the current and new groups.
           */
          accessGroupId: number;
        };
      }
    | {
        id: number;
        type: 'hashType';
        attributes: {
          description: string;
          isSalted: boolean;
          isSlowHash: boolean;
        };
      }
    | {
        id: number;
        type: 'healthCheckAgent';
        attributes: {
          healthCheckId: number;
          agentId: number;
          status: -1 | 0 | 1;
          cracked: number;
          numGpus: number;
          start: number;
          end: number;
          errors: string;
        };
      }
  >;
};

export type HealthCheckPostPatchResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  links: {
    self: string;
  };
  data: {
    id: number;
    type: 'healthCheck';
    attributes: {
      time: number;
      status: -1 | 0 | 1;
      /**
       * Brute-Force
       */
      checkType: 0;
      hashtypeId: 0 | 3200;
      crackerBinaryId: number;
      expectedCracks: number;
      attackCmd: string;
    };
    links: {
      self: string;
    };
    relationships: {
      crackerBinary: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'crackerBinary';
          id: number;
        } | null;
      };
      hashType: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'hashType';
          id: number;
        } | null;
      };
      healthCheckAgents: {
        links: {
          self: string;
          related: string;
        };
        data?: Array<{
          type: 'healthCheckAgent';
          id: number;
        }>;
      };
    };
  };
  included?: Array<
    | {
        id: number;
        type: 'crackerBinary';
        attributes: {
          crackerBinaryTypeId: number;
          version: string;
          /**
           * External http/https url where the agent downloads the binary archive from. The server keeps a local copy of the archive for later analysis: on creation it is downloaded from this url, and changing the url re-downloads it from the new url. The creation or change is rejected if that download fails or the archive is not a valid 7z file. Mutually exclusive with sourceType: when the archive is uploaded with sourceType, this url is set automatically to the download endpoint of this server and cannot be changed afterwards.
           */
          downloadUrl: string | null;
          binaryName: string;
          /**
           * Filename of the locally stored 7z archive, null when the binary is downloaded from the downloadUrl. Cannot be provided.
           */
          filename: string | null;
          /**
           * Access group containing this cracker binary. Required on creation; the requesting user must belong to the group. It can be changed only when the user belongs to both the current and new groups.
           */
          accessGroupId: number;
        };
      }
    | {
        id: number;
        type: 'hashType';
        attributes: {
          description: string;
          isSalted: boolean;
          isSlowHash: boolean;
        };
      }
    | {
        id: number;
        type: 'healthCheckAgent';
        attributes: {
          healthCheckId: number;
          agentId: number;
          status: -1 | 0 | 1;
          cracked: number;
          numGpus: number;
          start: number;
          end: number;
          errors: string;
        };
      }
  >;
};

export type HealthCheckListResponse = {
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
    type: 'healthCheck';
    attributes: {
      time: number;
      status: -1 | 0 | 1;
      /**
       * Brute-Force
       */
      checkType: 0;
      hashtypeId: 0 | 3200;
      crackerBinaryId: number;
      expectedCracks: number;
      attackCmd: string;
    };
    links: {
      self: string;
    };
    relationships: {
      crackerBinary: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'crackerBinary';
          id: number;
        } | null;
      };
      hashType: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'hashType';
          id: number;
        } | null;
      };
      healthCheckAgents: {
        links: {
          self: string;
          related: string;
        };
        data?: Array<{
          type: 'healthCheckAgent';
          id: number;
        }>;
      };
    };
  }>;
  included?: Array<
    | {
        id: number;
        type: 'crackerBinary';
        attributes: {
          crackerBinaryTypeId: number;
          version: string;
          /**
           * External http/https url where the agent downloads the binary archive from. The server keeps a local copy of the archive for later analysis: on creation it is downloaded from this url, and changing the url re-downloads it from the new url. The creation or change is rejected if that download fails or the archive is not a valid 7z file. Mutually exclusive with sourceType: when the archive is uploaded with sourceType, this url is set automatically to the download endpoint of this server and cannot be changed afterwards.
           */
          downloadUrl: string | null;
          binaryName: string;
          /**
           * Filename of the locally stored 7z archive, null when the binary is downloaded from the downloadUrl. Cannot be provided.
           */
          filename: string | null;
          /**
           * Access group containing this cracker binary. Required on creation; the requesting user must belong to the group. It can be changed only when the user belongs to both the current and new groups.
           */
          accessGroupId: number;
        };
      }
    | {
        id: number;
        type: 'hashType';
        attributes: {
          description: string;
          isSalted: boolean;
          isSlowHash: boolean;
        };
      }
    | {
        id: number;
        type: 'healthCheckAgent';
        attributes: {
          healthCheckId: number;
          agentId: number;
          status: -1 | 0 | 1;
          cracked: number;
          numGpus: number;
          start: number;
          end: number;
          errors: string;
        };
      }
  >;
};

export type HealthCheckCountResponse = {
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

export type HealthCheckRelationCrackerBinaryGetResponse = {
  data: {
    type: 'crackerBinary';
    id: number;
  } | null;
};

export type HealthCheckRelationHashTypeGetResponse = {
  data: {
    type: 'hashType';
    id: number;
  } | null;
};

export type HealthCheckRelationHealthCheckAgents = {
  data: Array<{
    type: 'healthCheckAgent';
    id: number;
  }>;
};

export type HealthCheckRelationHealthCheckAgentsGetResponse = {
  data: Array<{
    type: 'healthCheckAgent';
    id: number;
  }>;
};

export type DeleteHealthchecksData = {
  body: HealthCheckDeleteMultiple;
  path?: never;
  query?: never;
  url: '/api/v2/ui/healthchecks';
};

export type DeleteHealthchecksErrors = {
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

export type DeleteHealthchecksError = DeleteHealthchecksErrors[keyof DeleteHealthchecksErrors];

export type DeleteHealthchecksResponses = {
  /**
   * successfully deleted
   */
  204: void;
};

export type DeleteHealthchecksResponse = DeleteHealthchecksResponses[keyof DeleteHealthchecksResponses];

export type GetHealthchecksData = {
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
     * Example: `{"primary":{"healthCheckId": 123}}` -> `eyJwcmltYXJ5Ijp7ImhlYWx0aENoZWNrSWQiOiAxMjN9fQ==`
     */
    'page[after]'?: string;
    /**
     * Pointer to paginate to retrieve the data before the object provided. Specify the `base64` encoded JSON string in a **uniquely identifiable** manner (e.g. object IDs), i.e. by using one (primary) or two (primary and secondary) fields that allow for **stable** sorting.
     *
     *
     * Format: `{"primary":{"someField": 123},"secondary":{"someOtherOptionalField": "Foo"}}`
     *
     *
     * Example: `{"primary":{"healthCheckId": 123}}` -> `eyJwcmltYXJ5Ijp7ImhlYWx0aENoZWNrSWQiOiAxMjN9fQ==`
     */
    'page[before]'?: string;
    /**
     * Amount of data to retrieve inside a single page
     */
    'page[size]'?: number;
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[healthCheckId__gt]=200`.
     */
    filter?: {
      [key: string]: string;
    };
    /**
     * Attributes to sort by, comma separated and applied in order. Prefix an attribute with `-` to sort it descending. `id` stands for the primary key, and a related resource's attribute can be given as `<relationship>.<attribute>` (one level). Without the primary key in the list, it is added as the last sort key, so equal values keep a stable order.
     */
    sort?: Array<string>;
    /**
     * Relationships to include in the response, comma seperated. Possible options: crackerBinary, hashType, healthCheckAgents
     */
    include?: Array<'crackerBinary' | 'hashType' | 'healthCheckAgents'>;
  };
  url: '/api/v2/ui/healthchecks';
};

export type GetHealthchecksErrors = {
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

export type GetHealthchecksError = GetHealthchecksErrors[keyof GetHealthchecksErrors];

export type GetHealthchecksResponses = {
  /**
   * successful operation
   */
  200: HealthCheckListResponse;
};

export type GetHealthchecksResponse = GetHealthchecksResponses[keyof GetHealthchecksResponses];

export type PatchHealthchecksData = {
  body: HealthCheckPatchMultiple;
  path?: never;
  query?: never;
  url: '/api/v2/ui/healthchecks';
};

export type PatchHealthchecksErrors = {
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

export type PatchHealthchecksError = PatchHealthchecksErrors[keyof PatchHealthchecksErrors];

export type PatchHealthchecksResponses = {
  /**
   * successfully updated
   */
  204: void;
};

export type PatchHealthchecksResponse = PatchHealthchecksResponses[keyof PatchHealthchecksResponses];

export type PostHealthchecksData = {
  body: HealthCheckCreate;
  path?: never;
  query?: never;
  url: '/api/v2/ui/healthchecks';
};

export type PostHealthchecksErrors = {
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

export type PostHealthchecksError = PostHealthchecksErrors[keyof PostHealthchecksErrors];

export type PostHealthchecksResponses = {
  /**
   * successful operation
   */
  201: HealthCheckPostPatchResponse;
};

export type PostHealthchecksResponse = PostHealthchecksResponses[keyof PostHealthchecksResponses];

export type GetHealthchecksCountData = {
  body?: never;
  path?: never;
  query?: {
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[healthCheckId__gt]=200`.
     */
    filter?: {
      [key: string]: string;
    };
    /**
     * Also report the number of accessible objects without any filter applied, as `meta.total_count`
     */
    include_total?: boolean;
  };
  url: '/api/v2/ui/healthchecks/count';
};

export type GetHealthchecksCountErrors = {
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

export type GetHealthchecksCountError = GetHealthchecksCountErrors[keyof GetHealthchecksCountErrors];

export type GetHealthchecksCountResponses = {
  /**
   * successful operation
   */
  200: HealthCheckCountResponse;
};

export type GetHealthchecksCountResponse = GetHealthchecksCountResponses[keyof GetHealthchecksCountResponses];

export type GetHealthchecksByIdCrackerBinaryData = {
  body?: never;
  path: {
    id: number;
  };
  query?: {
    /**
     * Relationships to include in the response, comma seperated. Possible options: crackerBinaryType, accessGroup, tasks, hashtypes
     */
    include?: Array<'crackerBinaryType' | 'accessGroup' | 'tasks' | 'hashtypes'>;
    /**
     * Computed fields to add, per resource type: `aggregate[<type>]=<field>,<field>`. They are added to every resource of that type in the response, included resources as well.
     */
    aggregate?: {
      /**
       * Comma separated, any of: totalAssignedAgents, dispatched, searched, status, totalNumberOfChunks, currentSpeed, estimatedTime, cprogress, timeSpent, cracked
       */
      task?: string;
    };
  };
  url: '/api/v2/ui/healthchecks/{id}/crackerBinary';
};

export type GetHealthchecksByIdCrackerBinaryErrors = {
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

export type GetHealthchecksByIdCrackerBinaryError =
  GetHealthchecksByIdCrackerBinaryErrors[keyof GetHealthchecksByIdCrackerBinaryErrors];

export type GetHealthchecksByIdCrackerBinaryResponses = {
  /**
   * successful operation
   */
  200: CrackerBinaryResponse;
};

export type GetHealthchecksByIdCrackerBinaryResponse =
  GetHealthchecksByIdCrackerBinaryResponses[keyof GetHealthchecksByIdCrackerBinaryResponses];

export type GetHealthchecksByIdRelationshipsCrackerBinaryData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/healthchecks/{id}/relationships/crackerBinary';
};

export type GetHealthchecksByIdRelationshipsCrackerBinaryErrors = {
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

export type GetHealthchecksByIdRelationshipsCrackerBinaryError =
  GetHealthchecksByIdRelationshipsCrackerBinaryErrors[keyof GetHealthchecksByIdRelationshipsCrackerBinaryErrors];

export type GetHealthchecksByIdRelationshipsCrackerBinaryResponses = {
  /**
   * successful operation
   */
  200: HealthCheckRelationCrackerBinaryGetResponse;
};

export type GetHealthchecksByIdRelationshipsCrackerBinaryResponse =
  GetHealthchecksByIdRelationshipsCrackerBinaryResponses[keyof GetHealthchecksByIdRelationshipsCrackerBinaryResponses];

export type GetHealthchecksByIdHashTypeData = {
  body?: never;
  path: {
    id: number;
  };
  query?: {
    /**
     * Relationships to include in the response, comma seperated. Possible options: crackerBinaries
     */
    include?: Array<'crackerBinaries'>;
  };
  url: '/api/v2/ui/healthchecks/{id}/hashType';
};

export type GetHealthchecksByIdHashTypeErrors = {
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

export type GetHealthchecksByIdHashTypeError =
  GetHealthchecksByIdHashTypeErrors[keyof GetHealthchecksByIdHashTypeErrors];

export type GetHealthchecksByIdHashTypeResponses = {
  /**
   * successful operation
   */
  200: HashTypeResponse;
};

export type GetHealthchecksByIdHashTypeResponse =
  GetHealthchecksByIdHashTypeResponses[keyof GetHealthchecksByIdHashTypeResponses];

export type GetHealthchecksByIdRelationshipsHashTypeData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/healthchecks/{id}/relationships/hashType';
};

export type GetHealthchecksByIdRelationshipsHashTypeErrors = {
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

export type GetHealthchecksByIdRelationshipsHashTypeError =
  GetHealthchecksByIdRelationshipsHashTypeErrors[keyof GetHealthchecksByIdRelationshipsHashTypeErrors];

export type GetHealthchecksByIdRelationshipsHashTypeResponses = {
  /**
   * successful operation
   */
  200: HealthCheckRelationHashTypeGetResponse;
};

export type GetHealthchecksByIdRelationshipsHashTypeResponse =
  GetHealthchecksByIdRelationshipsHashTypeResponses[keyof GetHealthchecksByIdRelationshipsHashTypeResponses];

export type GetHealthchecksByIdHealthCheckAgentsData = {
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
     * Example: `{"primary":{"healthCheckAgentId": 123}}` -> `eyJwcmltYXJ5Ijp7ImhlYWx0aENoZWNrQWdlbnRJZCI6IDEyM319`
     */
    'page[after]'?: string;
    /**
     * Pointer to paginate to retrieve the data before the object provided. Specify the `base64` encoded JSON string in a **uniquely identifiable** manner (e.g. object IDs), i.e. by using one (primary) or two (primary and secondary) fields that allow for **stable** sorting.
     *
     *
     * Format: `{"primary":{"someField": 123},"secondary":{"someOtherOptionalField": "Foo"}}`
     *
     *
     * Example: `{"primary":{"healthCheckAgentId": 123}}` -> `eyJwcmltYXJ5Ijp7ImhlYWx0aENoZWNrQWdlbnRJZCI6IDEyM319`
     */
    'page[before]'?: string;
    /**
     * Amount of data to retrieve inside a single page
     */
    'page[size]'?: number;
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[healthCheckAgentId__gt]=200`.
     */
    filter?: {
      [key: string]: string;
    };
    /**
     * Attributes to sort by, comma separated and applied in order. Prefix an attribute with `-` to sort it descending. `id` stands for the primary key, and a related resource's attribute can be given as `<relationship>.<attribute>` (one level). Without the primary key in the list, it is added as the last sort key, so equal values keep a stable order.
     */
    sort?: Array<string>;
    /**
     * Relationships to include in the response, comma seperated. Possible options: agent, healthCheck
     */
    include?: Array<'agent' | 'healthCheck'>;
    /**
     * Computed fields to add, per resource type: `aggregate[<type>]=<field>,<field>`. They are added to every resource of that type in the response, included resources as well.
     */
    aggregate?: {
      /**
       * Comma separated, any of: crackingTime
       */
      agent?: string;
    };
  };
  url: '/api/v2/ui/healthchecks/{id}/healthCheckAgents';
};

export type GetHealthchecksByIdHealthCheckAgentsErrors = {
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

export type GetHealthchecksByIdHealthCheckAgentsError =
  GetHealthchecksByIdHealthCheckAgentsErrors[keyof GetHealthchecksByIdHealthCheckAgentsErrors];

export type GetHealthchecksByIdHealthCheckAgentsResponses = {
  /**
   * successful operation
   */
  200: HealthCheckAgentListResponse;
};

export type GetHealthchecksByIdHealthCheckAgentsResponse =
  GetHealthchecksByIdHealthCheckAgentsResponses[keyof GetHealthchecksByIdHealthCheckAgentsResponses];

export type DeleteHealthchecksByIdRelationshipsHealthCheckAgentsData = {
  body: HealthCheckRelationHealthCheckAgents;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/healthchecks/{id}/relationships/healthCheckAgents';
};

export type DeleteHealthchecksByIdRelationshipsHealthCheckAgentsErrors = {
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

export type DeleteHealthchecksByIdRelationshipsHealthCheckAgentsError =
  DeleteHealthchecksByIdRelationshipsHealthCheckAgentsErrors[keyof DeleteHealthchecksByIdRelationshipsHealthCheckAgentsErrors];

export type DeleteHealthchecksByIdRelationshipsHealthCheckAgentsResponses = {
  /**
   * successfully deleted
   */
  204: void;
};

export type DeleteHealthchecksByIdRelationshipsHealthCheckAgentsResponse =
  DeleteHealthchecksByIdRelationshipsHealthCheckAgentsResponses[keyof DeleteHealthchecksByIdRelationshipsHealthCheckAgentsResponses];

export type GetHealthchecksByIdRelationshipsHealthCheckAgentsData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/healthchecks/{id}/relationships/healthCheckAgents';
};

export type GetHealthchecksByIdRelationshipsHealthCheckAgentsErrors = {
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

export type GetHealthchecksByIdRelationshipsHealthCheckAgentsError =
  GetHealthchecksByIdRelationshipsHealthCheckAgentsErrors[keyof GetHealthchecksByIdRelationshipsHealthCheckAgentsErrors];

export type GetHealthchecksByIdRelationshipsHealthCheckAgentsResponses = {
  /**
   * successful operation
   */
  200: HealthCheckRelationHealthCheckAgentsGetResponse;
};

export type GetHealthchecksByIdRelationshipsHealthCheckAgentsResponse =
  GetHealthchecksByIdRelationshipsHealthCheckAgentsResponses[keyof GetHealthchecksByIdRelationshipsHealthCheckAgentsResponses];

export type PatchHealthchecksByIdRelationshipsHealthCheckAgentsData = {
  body: HealthCheckRelationHealthCheckAgents;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/healthchecks/{id}/relationships/healthCheckAgents';
};

export type PatchHealthchecksByIdRelationshipsHealthCheckAgentsErrors = {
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

export type PatchHealthchecksByIdRelationshipsHealthCheckAgentsError =
  PatchHealthchecksByIdRelationshipsHealthCheckAgentsErrors[keyof PatchHealthchecksByIdRelationshipsHealthCheckAgentsErrors];

export type PatchHealthchecksByIdRelationshipsHealthCheckAgentsResponses = {
  /**
   * Successfull operation
   */
  204: void;
};

export type PatchHealthchecksByIdRelationshipsHealthCheckAgentsResponse =
  PatchHealthchecksByIdRelationshipsHealthCheckAgentsResponses[keyof PatchHealthchecksByIdRelationshipsHealthCheckAgentsResponses];

export type PostHealthchecksByIdRelationshipsHealthCheckAgentsData = {
  body: HealthCheckRelationHealthCheckAgents;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/healthchecks/{id}/relationships/healthCheckAgents';
};

export type PostHealthchecksByIdRelationshipsHealthCheckAgentsErrors = {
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

export type PostHealthchecksByIdRelationshipsHealthCheckAgentsError =
  PostHealthchecksByIdRelationshipsHealthCheckAgentsErrors[keyof PostHealthchecksByIdRelationshipsHealthCheckAgentsErrors];

export type PostHealthchecksByIdRelationshipsHealthCheckAgentsResponses = {
  /**
   * successfully created
   */
  204: void;
};

export type PostHealthchecksByIdRelationshipsHealthCheckAgentsResponse =
  PostHealthchecksByIdRelationshipsHealthCheckAgentsResponses[keyof PostHealthchecksByIdRelationshipsHealthCheckAgentsResponses];

export type DeleteHealthchecksByIdData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/healthchecks/{id}';
};

export type DeleteHealthchecksByIdErrors = {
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

export type DeleteHealthchecksByIdError = DeleteHealthchecksByIdErrors[keyof DeleteHealthchecksByIdErrors];

export type DeleteHealthchecksByIdResponses = {
  /**
   * successfully deleted
   */
  204: void;
};

export type DeleteHealthchecksByIdResponse = DeleteHealthchecksByIdResponses[keyof DeleteHealthchecksByIdResponses];

export type GetHealthchecksByIdData = {
  body?: never;
  path: {
    id: number;
  };
  query?: {
    /**
     * Relationships to include in the response, comma seperated. Possible options: crackerBinary, hashType, healthCheckAgents
     */
    include?: Array<'crackerBinary' | 'hashType' | 'healthCheckAgents'>;
  };
  url: '/api/v2/ui/healthchecks/{id}';
};

export type GetHealthchecksByIdErrors = {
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

export type GetHealthchecksByIdError = GetHealthchecksByIdErrors[keyof GetHealthchecksByIdErrors];

export type GetHealthchecksByIdResponses = {
  /**
   * successful operation
   */
  200: HealthCheckResponse;
};

export type GetHealthchecksByIdResponse = GetHealthchecksByIdResponses[keyof GetHealthchecksByIdResponses];

export type PatchHealthchecksByIdData = {
  body: HealthCheckPatch;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/healthchecks/{id}';
};

export type PatchHealthchecksByIdErrors = {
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

export type PatchHealthchecksByIdError = PatchHealthchecksByIdErrors[keyof PatchHealthchecksByIdErrors];

export type PatchHealthchecksByIdResponses = {
  /**
   * successful operation
   */
  200: HealthCheckPostPatchResponse;
};

export type PatchHealthchecksByIdResponse = PatchHealthchecksByIdResponses[keyof PatchHealthchecksByIdResponses];
