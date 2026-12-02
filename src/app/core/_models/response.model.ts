import { TJsonApiBody } from 'jsona/lib/JsonaTypes';

/**
 * Interface for response object received by json:api call
 * @extends TJsonApiBody This interface extends TJsonApiBody from jsona library containing data and included
 * relationships
 * @prop jsonapi  Object containing json:api version and extensions
 * @prop links    Object containing json:api links
 * @prop meta     Object containing metadata like count of received and total objects/resources
 */
export interface ResponseWrapper<TMeta = Meta> extends TJsonApiBody {
  jsonapi?: JsonApi;
  links: Links;
  meta: TMeta;
  /** Client-side metadata: HTTP Date header, in milliseconds since the Unix epoch, when requested. */
  responseDate?: number | undefined;
}

/**
 * Interface for json:api data
 * @prop version Version of json:api specification
 * @prop ext     List of used json:api extensions
 */
export interface JsonApi {
  version: string;
  ext: string[];
}

/**
 * Interface for json:api links containing links for pagination
 * @prop self URL of the current resource or request
 * @prop first URL of the first page of results.
 * @prop last URL of the last page of results.
 * @prop next URL of the next page of results.
 * @prop prev URL of the previous page of results.
 */
export interface Links {
  self: string;
  first?: string;
  last?: string;
  next?: string | null;
  prev?: string | null;
}

/**
 * Interface for json:api metadata
 * @prop count Amount of returned objects/resources
 * @prop total_count Total amount of objects/resources on the server for a count api call
 * @prop total_elements Total amount of elements that can be paginated through.
 */
export interface Meta {
  count?: number;
  total_count?: number;
  page: {
    total_elements: number;
  };
  totalLines?: number;
  newCracked?: number;
  alreadyCracked?: number;
  invalid?: number;
  notFound?: number;
  processTime?: number;
  tooLongPlaintexts?: number;
}
