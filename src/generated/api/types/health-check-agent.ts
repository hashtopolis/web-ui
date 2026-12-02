import type { AgentResponse } from './agent';
import type { ErrorResponse } from './common';
import type { HealthCheckResponse } from './health-check';

export type HealthCheckAgentResponse = {
  jsonapi: {
    version: string;
    ext?: Array<string>;
  };
  links: {
    self: string;
  };
  data: {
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
    links: {
      self: string;
    };
    relationships: {
      agent: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'agent';
          id: number;
        } | null;
      };
      healthCheck: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'healthCheck';
          id: number;
        } | null;
      };
    };
  };
  included?: Array<
    | {
        id: number;
        type: 'agent';
        attributes: {
          agentName: string;
          uid: string;
          os: 0 | 1 | 2;
          devices: string;
          cmdPars: string;
          ignoreErrors: 0 | 1 | 2;
          isActive: boolean;
          isTrusted: boolean;
          token: string;
          lastAct: string;
          lastTime: number;
          lastIp: string;
          userId: number | null;
          cpuOnly: boolean;
          clientSignature: string;
        };
      }
    | {
        id: number;
        type: 'healthCheck';
        attributes: {
          time: number;
          status: -1 | 0 | 1;
          checkType: 0 | 3200;
          hashtypeId: number;
          crackerBinaryId: number;
          expectedCracks: number;
          attackCmd: string;
        };
      }
  >;
};

export type HealthCheckAgentListResponse = {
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
    /**
     * Server Unix time in seconds immediately before the collection read.
     */
    serverTime?: number;
    page: {
      total_elements: number;
    };
  };
  data: Array<{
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
    links: {
      self: string;
    };
    relationships: {
      agent: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'agent';
          id: number;
        } | null;
      };
      healthCheck: {
        links: {
          self: string;
          related: string;
        };
        data?: {
          type: 'healthCheck';
          id: number;
        } | null;
      };
    };
  }>;
  included?: Array<
    | {
        id: number;
        type: 'agent';
        attributes: {
          agentName: string;
          uid: string;
          os: 0 | 1 | 2;
          devices: string;
          cmdPars: string;
          ignoreErrors: 0 | 1 | 2;
          isActive: boolean;
          isTrusted: boolean;
          token: string;
          lastAct: string;
          lastTime: number;
          lastIp: string;
          userId: number | null;
          cpuOnly: boolean;
          clientSignature: string;
        };
      }
    | {
        id: number;
        type: 'healthCheck';
        attributes: {
          time: number;
          status: -1 | 0 | 1;
          checkType: 0 | 3200;
          hashtypeId: number;
          crackerBinaryId: number;
          expectedCracks: number;
          attackCmd: string;
        };
      }
  >;
};

export type HealthCheckAgentCountResponse = {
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

export type HealthCheckAgentRelationAgent = {
  data: {
    type: 'agent';
    id: number;
  };
};

export type HealthCheckAgentRelationAgentGetResponse = {
  data: {
    type: 'agent';
    id: number;
  } | null;
};

export type HealthCheckAgentRelationHealthCheck = {
  data: {
    type: 'healthCheck';
    id: number;
  };
};

export type HealthCheckAgentRelationHealthCheckGetResponse = {
  data: {
    type: 'healthCheck';
    id: number;
  } | null;
};

export type GetHealthcheckagentsData = {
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
     * Relationships to include in the response, comma seperated. Possible options: agent, healthCheck
     */
    include?: Array<'agent' | 'healthCheck'>;
  };
  url: '/api/v2/ui/healthcheckagents';
};

export type GetHealthcheckagentsErrors = {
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

export type GetHealthcheckagentsError = GetHealthcheckagentsErrors[keyof GetHealthcheckagentsErrors];

export type GetHealthcheckagentsResponses = {
  /**
   * successful operation
   */
  200: HealthCheckAgentListResponse;
};

export type GetHealthcheckagentsResponse = GetHealthcheckagentsResponses[keyof GetHealthcheckagentsResponses];

export type GetHealthcheckagentsCountData = {
  body?: never;
  path?: never;
  query?: {
    /**
     * Filters results using a query. Every key is an attribute name optionally suffixed with a comparison operator, e.g. `filter[healthCheckAgentId__gt]=200`.
     */
    filter?: {
      [key: string]: string;
    };
    /**
     * Also report the number of accessible objects without any filter applied, as `meta.total_count`
     */
    include_total?: boolean;
  };
  url: '/api/v2/ui/healthcheckagents/count';
};

export type GetHealthcheckagentsCountErrors = {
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

export type GetHealthcheckagentsCountError = GetHealthcheckagentsCountErrors[keyof GetHealthcheckagentsCountErrors];

export type GetHealthcheckagentsCountResponses = {
  /**
   * successful operation
   */
  200: HealthCheckAgentCountResponse;
};

export type GetHealthcheckagentsCountResponse =
  GetHealthcheckagentsCountResponses[keyof GetHealthcheckagentsCountResponses];

export type GetHealthcheckagentsByIdAgentData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/healthcheckagents/{id}/agent';
};

export type GetHealthcheckagentsByIdAgentErrors = {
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

export type GetHealthcheckagentsByIdAgentError =
  GetHealthcheckagentsByIdAgentErrors[keyof GetHealthcheckagentsByIdAgentErrors];

export type GetHealthcheckagentsByIdAgentResponses = {
  /**
   * successful operation
   */
  200: AgentResponse;
};

export type GetHealthcheckagentsByIdAgentResponse =
  GetHealthcheckagentsByIdAgentResponses[keyof GetHealthcheckagentsByIdAgentResponses];

export type GetHealthcheckagentsByIdRelationshipsAgentData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/healthcheckagents/{id}/relationships/agent';
};

export type GetHealthcheckagentsByIdRelationshipsAgentErrors = {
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

export type GetHealthcheckagentsByIdRelationshipsAgentError =
  GetHealthcheckagentsByIdRelationshipsAgentErrors[keyof GetHealthcheckagentsByIdRelationshipsAgentErrors];

export type GetHealthcheckagentsByIdRelationshipsAgentResponses = {
  /**
   * successful operation
   */
  200: HealthCheckAgentRelationAgentGetResponse;
};

export type GetHealthcheckagentsByIdRelationshipsAgentResponse =
  GetHealthcheckagentsByIdRelationshipsAgentResponses[keyof GetHealthcheckagentsByIdRelationshipsAgentResponses];

export type PatchHealthcheckagentsByIdRelationshipsAgentData = {
  body: HealthCheckAgentRelationAgent;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/healthcheckagents/{id}/relationships/agent';
};

export type PatchHealthcheckagentsByIdRelationshipsAgentErrors = {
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

export type PatchHealthcheckagentsByIdRelationshipsAgentError =
  PatchHealthcheckagentsByIdRelationshipsAgentErrors[keyof PatchHealthcheckagentsByIdRelationshipsAgentErrors];

export type PatchHealthcheckagentsByIdRelationshipsAgentResponses = {
  /**
   * Successfull operation
   */
  204: void;
};

export type PatchHealthcheckagentsByIdRelationshipsAgentResponse =
  PatchHealthcheckagentsByIdRelationshipsAgentResponses[keyof PatchHealthcheckagentsByIdRelationshipsAgentResponses];

export type GetHealthcheckagentsByIdHealthCheckData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/healthcheckagents/{id}/healthCheck';
};

export type GetHealthcheckagentsByIdHealthCheckErrors = {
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

export type GetHealthcheckagentsByIdHealthCheckError =
  GetHealthcheckagentsByIdHealthCheckErrors[keyof GetHealthcheckagentsByIdHealthCheckErrors];

export type GetHealthcheckagentsByIdHealthCheckResponses = {
  /**
   * successful operation
   */
  200: HealthCheckResponse;
};

export type GetHealthcheckagentsByIdHealthCheckResponse =
  GetHealthcheckagentsByIdHealthCheckResponses[keyof GetHealthcheckagentsByIdHealthCheckResponses];

export type GetHealthcheckagentsByIdRelationshipsHealthCheckData = {
  body?: never;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/healthcheckagents/{id}/relationships/healthCheck';
};

export type GetHealthcheckagentsByIdRelationshipsHealthCheckErrors = {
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

export type GetHealthcheckagentsByIdRelationshipsHealthCheckError =
  GetHealthcheckagentsByIdRelationshipsHealthCheckErrors[keyof GetHealthcheckagentsByIdRelationshipsHealthCheckErrors];

export type GetHealthcheckagentsByIdRelationshipsHealthCheckResponses = {
  /**
   * successful operation
   */
  200: HealthCheckAgentRelationHealthCheckGetResponse;
};

export type GetHealthcheckagentsByIdRelationshipsHealthCheckResponse =
  GetHealthcheckagentsByIdRelationshipsHealthCheckResponses[keyof GetHealthcheckagentsByIdRelationshipsHealthCheckResponses];

export type PatchHealthcheckagentsByIdRelationshipsHealthCheckData = {
  body: HealthCheckAgentRelationHealthCheck;
  path: {
    id: number;
  };
  query?: never;
  url: '/api/v2/ui/healthcheckagents/{id}/relationships/healthCheck';
};

export type PatchHealthcheckagentsByIdRelationshipsHealthCheckErrors = {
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

export type PatchHealthcheckagentsByIdRelationshipsHealthCheckError =
  PatchHealthcheckagentsByIdRelationshipsHealthCheckErrors[keyof PatchHealthcheckagentsByIdRelationshipsHealthCheckErrors];

export type PatchHealthcheckagentsByIdRelationshipsHealthCheckResponses = {
  /**
   * Successfull operation
   */
  204: void;
};

export type PatchHealthcheckagentsByIdRelationshipsHealthCheckResponse =
  PatchHealthcheckagentsByIdRelationshipsHealthCheckResponses[keyof PatchHealthcheckagentsByIdRelationshipsHealthCheckResponses];

export type GetHealthcheckagentsByIdData = {
  body?: never;
  path: {
    id: number;
  };
  query?: {
    /**
     * Relationships to include in the response, comma seperated. Possible options: agent, healthCheck
     */
    include?: Array<'agent' | 'healthCheck'>;
  };
  url: '/api/v2/ui/healthcheckagents/{id}';
};

export type GetHealthcheckagentsByIdErrors = {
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

export type GetHealthcheckagentsByIdError = GetHealthcheckagentsByIdErrors[keyof GetHealthcheckagentsByIdErrors];

export type GetHealthcheckagentsByIdResponses = {
  /**
   * successful operation
   */
  200: HealthCheckAgentResponse;
};

export type GetHealthcheckagentsByIdResponse =
  GetHealthcheckagentsByIdResponses[keyof GetHealthcheckagentsByIdResponses];
