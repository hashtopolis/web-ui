import { HttpHeaderName, HttpMethod } from '@constants/http.config';
import { Observable, catchError, forkJoin, map, of, switchMap, throwError } from 'rxjs';

import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';

import type {
  Allow,
  AllowIncludes,
  BulkUpdateAttributesOf,
  CreateAttributesOf,
  HelperBodyOf,
  HelperEndpoint,
  HelperFor,
  HelperPatchAttributesOf,
  HelperQueryOf,
  RelatedName,
  RelationshipDataOf,
  RelationshipName,
  UpdateAttributesOf
} from '@services/api.types';
import { EndpointConfig, ServiceConfig } from '@services/main.config';

import type { IncludesOfParams, RequestParams } from '@src/app/core/_models/request-params.model';
import { ResponseWrapper } from '@src/app/core/_models/response.model';
import { AuthService } from '@src/app/core/_services/access/auth.service';
import { JsonAPISerializer } from '@src/app/core/_services/api/serializer-service';
import { setParameter } from '@src/app/core/_services/buildparams';
import { ConfigService } from '@src/app/core/_services/shared/config.service';
import { environment } from '@src/environments/environment';

/** The two methods the `helper` endpoints accept. */
type HelperHttpMethod = typeof HttpMethod.GET | typeof HttpMethod.POST;

@Injectable({
  providedIn: 'root'
})
export class GlobalService {
  constructor(
    private http: HttpClient,
    private as: AuthService,
    private cs: ConfigService
  ) {}

  /**
   * Get logged user id
   * @returns  id
   **/
  get userId() {
    return this.as.userId;
  }

  /**
   * Gets the maximum number of results from the environment configuration.
   * @returns {number} The maximum number of results.
   */
  get maxResults(): number {
    return Number(environment.config.prodApiMaxResults);
  }

  /**
   * Service method to retrieve data from the API.
   * If a value is specified for maxResults, it will be utilized; otherwise, the system will default to the maxResults defined in the configuration and load the data in chunks of the specified maxResults.
   * @param serviceConfig Service config for the requested endpoint (URL and resource type)
   * @param routerParams  Optional request parameters (e.g. filters, includes)
   * @param httpOptions   Optional HTTP options (e.g., custom headers)
   * @returns An observable that emits the API response.
   */
  getAll<const U extends string, const P extends RequestParams = RequestParams>(
    serviceConfig: EndpointConfig<U> & Allow<U, 'getAll'>,
    routerParams?: P & AllowIncludes<U, IncludesOfParams<P>, 'getAll'>,
    httpOptions?: { headers?: HttpHeaders }
  ): Observable<ResponseWrapper> {
    let queryParams = new HttpParams();
    let fixedMaxResults = false;

    // Check if routerParams exist
    if (routerParams) {
      queryParams = setParameter(routerParams);
      // Check if 'page[size]' is not present in routerParams
      if (!routerParams?.page?.size) {
        fixedMaxResults = true;
      }
    } else {
      fixedMaxResults = true;
    }

    const options: { params?: HttpParams; headers?: HttpHeaders } = { params: queryParams };
    if (httpOptions?.headers) {
      options.headers = httpOptions.headers;
    }

    return this.http.get<ResponseWrapper>(this.cs.getEndpoint() + serviceConfig.URL, options).pipe(
      switchMap((response: ResponseWrapper) => {
        // TODO: ResponseWrapper has no 'total' field — should be response.meta?.page?.total_elements.
        // This means the pagination branch below has likely never executed.
        const total = (response as ResponseWrapper & { total?: number }).total || 0;
        const maxResults = this.maxResults;

        // Check if total is greater than maxResults and fixedMaxResults is true
        if (total > maxResults && fixedMaxResults) {
          const requests: Observable<ResponseWrapper>[] = [];
          const numRequests = Math.ceil(total / maxResults);

          // Create multiple requests based on the total number of items
          for (let i = 0; i < numRequests; i++) {
            const startsAt = i * maxResults;
            const partialParams = setParameter({
              ...(routerParams ?? {}),
              page: { after: startsAt }
            });
            const partialOptions: { params?: HttpParams; headers?: HttpHeaders } = { params: partialParams };
            if (httpOptions?.headers) {
              partialOptions.headers = httpOptions.headers;
            }
            requests.push(this.http.get<ResponseWrapper>(this.cs.getEndpoint() + serviceConfig.URL, partialOptions));
          }

          // Use forkJoin to combine the original response with additional responses
          // Note: forkJoin returns ResponseWrapper[] on success — callers expect a single ResponseWrapper.
          // This branch has never executed (see TODO above), so this cast preserves existing behavior.
          return forkJoin([of(response), ...requests]).pipe(
            catchError((error) => {
              console.error('Error in forkJoin:', error);
              return of(response); // Return the original response in case of an error
            })
          ) as unknown as Observable<ResponseWrapper>;
        } else {
          return of(response);
        }
      }),
      catchError((error) => {
        console.error('Error in switchMap:', error);
        // Re-throw the error so downstream handlers (datasource) can catch it
        // Don't silently convert to empty response
        return throwError(() => error);
      })
    );
  }

  /**
   * Get a single object from backend by its ID
   * Overloads keep backwards compatibility and allow passing custom headers.
   */
  // Overload 1 (compat)
  get<const U extends string, const P extends RequestParams = RequestParams>(
    serviceConfig: EndpointConfig<U> & Allow<U, 'get'>,
    id: number,
    routerParams?: P & AllowIncludes<U, IncludesOfParams<P>, 'get'>
  ): Observable<ResponseWrapper>;
  // Overload 2 (with headers)
  get<const U extends string, const P extends RequestParams = RequestParams>(
    serviceConfig: EndpointConfig<U> & Allow<U, 'get'>,
    id: number,
    routerParams: (P & AllowIncludes<U, IncludesOfParams<P>, 'get'>) | undefined,
    httpOptions: { headers?: HttpHeaders }
  ): Observable<ResponseWrapper>;
  // Implementation
  get(
    serviceConfig: EndpointConfig,
    id: number,
    routerParams?: RequestParams,
    httpOptions?: { headers?: HttpHeaders }
  ): Observable<ResponseWrapper> {
    let queryParams = new HttpParams();
    if (routerParams) {
      queryParams = setParameter(routerParams);
    }

    const options: { params?: HttpParams; headers?: HttpHeaders } = {};
    if (queryParams.keys().length) {
      options.params = queryParams;
    }
    if (httpOptions?.headers) {
      options.headers = httpOptions.headers;
    }

    return this.http.get<ResponseWrapper>(`${this.cs.getEndpoint() + serviceConfig.URL}/${id}`, options);
  }

  /**
   * Download a file from the backend helper endpoint
   * @param serviceConfig Service config for the requested endpoint (URL and resource type)
   * @param id            ID of file to get
   * @param filename      Filname to use for the downloaded file
   */
  getFile(serviceConfig: ServiceConfig, id: number, filename: string): void {
    this.downloadFromUrl(`${this.cs.getEndpoint() + serviceConfig.URL}?file=${id}`, filename).subscribe({
      error: (error) => {
        console.error('Error downloading file:', error);
      }
    });
  }

  /**
   * Download a blob from an absolute url and save it in the browser
   * @param url       Absolute url to download from, the auth interceptor adds the bearer token
   * @param filename  Filename to use for the downloaded file
   * @param headers   Optional request headers (e.g. to skip the global error dialog)
   * @returns Observable emitting once the download was handed to the browser
   */
  downloadFromUrl(url: string, filename: string, headers?: HttpHeaders): Observable<void> {
    // archives can be large, never keep them in the in-memory response cache
    const requestHeaders = (headers ?? new HttpHeaders()).set(HttpHeaderName.SKIP_CACHE, 'true');
    return this.http.get(url, { responseType: 'blob', headers: requestHeaders }).pipe(
      map((response: Blob) => {
        const blob = new Blob([response], { type: response.type });
        const objectUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = objectUrl;
        a.download = filename;
        a.click();
        window.URL.revokeObjectURL(objectUrl);
      })
    );
  }

  /**
   * Create an object
   * @param serviceConfig Service config for the requested endpoint (URL and resource type)
   * @param item          Data of item to create
   */
  create<const U extends string>(
    serviceConfig: ServiceConfig<U> & Allow<U, 'create'>,
    item: CreateAttributesOf<U>,
    httpOptions?: { headers?: HttpHeaders }
  ): Observable<ResponseWrapper> {
    const data = { type: serviceConfig.RESOURCE, ...(item as object) };
    const serializedData = new JsonAPISerializer().serialize({ stuff: data });
    return this.http.post<ResponseWrapper>(this.cs.getEndpoint() + serviceConfig.URL, serializedData, httpOptions);
  }

  /**
   * Delete an object
   * @param serviceConfig Service config for the requested endpoint (URL and resource type)
   * @param id            ID of object to delete
   */
  delete<const U extends string>(
    serviceConfig: EndpointConfig<U> & Allow<U, 'delete'>,
    id: number
  ): Observable<object> {
    return this.http.delete<object>(this.cs.getEndpoint() + serviceConfig.URL + '/' + id);
  }

  bulkDelete<const U extends string>(
    serviceConfig: ServiceConfig<U> & Allow<U, 'bulkDelete'>,
    objects: { id: number }[]
  ): Observable<object> {
    const objectdata: { id: number; type: string }[] = [];

    for (const object of objects) {
      objectdata.push({ id: object.id, type: serviceConfig.RESOURCE });
    }
    const data = { data: objectdata };
    return this.http.delete<object>(this.cs.getEndpoint() + serviceConfig.URL, { body: data });
  }

  /**
   * Update element information
   * @param serviceConfig
   * @param id - element id
   * @param arr - fields to be updated
   * @returns Object
   **/
  update<const U extends string>(
    serviceConfig: ServiceConfig<U> & Allow<U, 'update'>,
    id: number,
    arr: UpdateAttributesOf<U>
  ): Observable<object> {
    const item = { type: serviceConfig.RESOURCE, id: id, ...(arr as object) };
    const serializedData = new JsonAPISerializer().serialize({ stuff: item });
    return this.http.patch<object>(this.cs.getEndpoint() + serviceConfig.URL + '/' + id, serializedData);
  }

  /**
   * Bulk update information of object
   * @param serviceConfig the serviceconfig of the API endpoint
   * @param objects the objects that needs to be updated
   * @param attributes the attributes that needs to be changed
   */
  bulkUpdate<const U extends string>(
    serviceConfig: ServiceConfig<U> & Allow<U, 'bulkUpdate'>,
    objects: { id: number }[],
    attributes: BulkUpdateAttributesOf<U>
  ): Observable<object> {
    const objectdata: { id: number; type: string; attributes: BulkUpdateAttributesOf<U> }[] = [];

    for (const object of objects) {
      objectdata.push({
        id: object.id,
        type: serviceConfig.RESOURCE,
        attributes: attributes
      });
    }
    const data = { data: objectdata };
    return this.http.patch<object>(this.cs.getEndpoint() + serviceConfig.URL, data);
  }

  /**
   * Add resources to a to-many relationship
   * @param serviceConfig the serviceconfig of the API endpoint
   * @param id id of the base resource
   * @param relType name of the relationship, checked against the spec for literal /ui URLs
   * @param data identifiers of the resources to add, typed with the JSON:API type of the related resource
   */
  postRelationships<const U extends string, const R extends RelationshipName<U, 'Post'>>(
    serviceConfig: EndpointConfig<U>,
    id: number,
    relType: R,
    data: RelationshipDataOf<U, R>,
    httpOptions?: { headers?: HttpHeaders }
  ): Observable<object> {
    return this.http.post<object>(
      this.cs.getEndpoint() + serviceConfig.URL + '/' + id + '/relationships/' + relType,
      data,
      httpOptions
    );
  }

  /**
   * Remove resources from a to-many relationship
   * @param serviceConfig the serviceconfig of the API endpoint
   * @param id id of the base resource
   * @param relType name of the relationship, checked against the spec for literal /ui URLs
   * @param data identifiers of the resources to remove, typed with the JSON:API type of the related resource
   */
  deleteRelationships<const U extends string, const R extends RelationshipName<U, 'Delete'>>(
    serviceConfig: EndpointConfig<U>,
    id: number,
    relType: R,
    data: RelationshipDataOf<U, R>
  ): Observable<object> {
    return this.http.delete<object>(
      this.cs.getEndpoint() + serviceConfig.URL + '/' + id + '/relationships/' + relType,
      {
        body: data
      }
    );
  }

  /**
   * Get the ids of a to-many relationship (the relationship link, without the related resources)
   * @param serviceConfig the serviceconfig of the API endpoint
   * @param id id of the base resource
   * @param relType name of the relationship, checked against the spec for literal /ui URLs
   * @param httpOptions optional headers, e.g. to bypass the HTTP cache
   */
  getRelationshipLink<const U extends string>(
    serviceConfig: EndpointConfig<U>,
    id: number,
    relType: RelationshipName<U, 'Get'>,
    httpOptions?: { headers?: HttpHeaders }
  ): Observable<ResponseWrapper> {
    return this.http.get<ResponseWrapper>(
      this.cs.getEndpoint() + serviceConfig.URL + '/' + id + '/relationships/' + relType,
      httpOptions
    );
  }

  /**
   * Get the related resources of a resource
   * @param serviceConfig the serviceconfig of the API endpoint
   * @param id id of the base resource
   * @param relType name of the related resources, checked against the spec for literal /ui URLs
   */
  getRelationships<const U extends string>(
    serviceConfig: EndpointConfig<U>,
    id: number,
    relType: RelatedName<U>
  ): Observable<ResponseWrapper> {
    return this.http.get<ResponseWrapper>(this.cs.getEndpoint() + serviceConfig.URL + '/' + id + '/' + relType);
  }

  /**
   * Update agent information
   * @param serviceConfig the serviceconfig of the API endpoint
   * @param id - agent id
   * @returns Object
   **/
  archive<const U extends string>(
    serviceConfig: EndpointConfig<U> & Allow<U, 'update'>,
    id: number
  ): Observable<object> {
    return this.http.patch<object>(this.cs.getEndpoint() + serviceConfig.URL + '/' + id, { isArchived: true });
  }

  /**
   * Helper get function
   * @param serviceConfig the serviceconfig of the API endpoint
   * @param option        A helper that accepts GET, i.e. getUserPermission
   */
  ghelper<const H extends HelperFor<'Get'>>(
    serviceConfig: ServiceConfig,
    option: H,
    params?: HelperQueryOf<H>
  ): Observable<ResponseWrapper> {
    return this.http.get<ResponseWrapper>(this.cs.getEndpoint() + serviceConfig.URL + '/' + option, {
      params: this.helperParams(params)
    });
  }

  /**
   * Get the binary answer of a GET helper as a Blob, e.g. an image to show
   * @param serviceConfig the serviceconfig of the API endpoint
   * @param option        A helper that accepts GET, i.e. getTaskProgressImage
   * @param params        Query parameters of the helper
   * @param httpOptions   Optional headers
   */
  ghelperBlob<const H extends HelperFor<'Get'>>(
    serviceConfig: ServiceConfig,
    option: H,
    params?: HelperQueryOf<H>,
    httpOptions?: { headers?: HttpHeaders }
  ): Observable<Blob> {
    return this.http.get(this.cs.getEndpoint() + serviceConfig.URL + '/' + option, {
      ...httpOptions,
      params: this.helperParams(params),
      responseType: 'blob'
    });
  }

  /**
   * Get the binary answer of a GET helper as raw bytes, e.g. a byte range of a file
   * @param serviceConfig the serviceconfig of the API endpoint
   * @param option        A helper that accepts GET, i.e. getFile
   * @param params        Query parameters of the helper
   * @param httpOptions   Optional headers, e.g. a Range header
   */
  ghelperArrayBuffer<const H extends HelperFor<'Get'>>(
    serviceConfig: ServiceConfig,
    option: H,
    params?: HelperQueryOf<H>,
    httpOptions?: { headers?: HttpHeaders }
  ): Observable<ArrayBuffer> {
    return this.http.get(this.cs.getEndpoint() + serviceConfig.URL + '/' + option, {
      ...httpOptions,
      params: this.helperParams(params),
      responseType: 'arraybuffer'
    });
  }

  /** Query parameters of a GET helper */
  private helperParams(params?: object): HttpParams {
    let httpParams = new HttpParams();
    for (const [key, value] of Object.entries(params ?? {})) {
      if (value != null) {
        httpParams = httpParams.set(key, String(value));
      }
    }

    return httpParams;
  }

  /**
   * Helper Create function
   * @param serviceConfig the service config of the API endpoint
   * @param option - a helper that accepts the method, ie. abortChunk, importFile
   * @param arr - fields to be updated (optional)
   * @param method - HTTP method: 'POST' (default) or 'GET'
   * @returns Observable<T>
   **/
  chelper<T = ResponseWrapper, const H extends HelperFor<'Post'> = HelperFor<'Post'>>(
    serviceConfig: ServiceConfig,
    option: H,
    arr?: HelperBodyOf<H>,
    method?: typeof HttpMethod.POST,
    httpOptions?: { headers?: HttpHeaders }
  ): Observable<T>;
  chelper<T = ResponseWrapper, const H extends HelperFor<'Get'> = HelperFor<'Get'>>(
    serviceConfig: ServiceConfig,
    option: H,
    arr: HelperQueryOf<H> | undefined,
    method: typeof HttpMethod.GET,
    httpOptions?: { headers?: HttpHeaders }
  ): Observable<T>;
  chelper<T = ResponseWrapper>(
    serviceConfig: ServiceConfig,
    option: HelperEndpoint,
    arr?: Record<string, unknown>,
    method: HelperHttpMethod = HttpMethod.POST,
    httpOptions?: { headers?: HttpHeaders }
  ): Observable<T> {
    const url = `${this.cs.getEndpoint()}${serviceConfig.URL}/${option}`;

    if (method === HttpMethod.GET) {
      let params = new HttpParams();
      if (arr) {
        for (const [key, value] of Object.entries(arr)) {
          if (value != null) {
            params = params.set(key, String(value));
          }
        }
      }
      const options: { params?: HttpParams; headers?: HttpHeaders } = { params };
      if (httpOptions?.headers) {
        options.headers = httpOptions.headers;
      }
      return this.http.get<T>(url, options);
    }

    // default POST
    return this.http.post<T>(url, arr ?? {}, httpOptions);
  }

  /**
   * Helper Update function
   * @param serviceConfig the serviceconfig of the API endpoint
   * @param option - a helper that accepts PATCH, ie. currentUser
   * @param arr - fields to be updated
   * @returns Object
   **/
  uhelper<const H extends HelperFor<'Patch'>>(
    serviceConfig: ServiceConfig,
    id: number,
    option: H,
    arr: HelperPatchAttributesOf<H>
  ): Observable<object> {
    const item = { type: serviceConfig.RESOURCE, id: id, ...(arr as object) };
    const serializedData = new JsonAPISerializer().serialize({ stuff: item });
    return this.http.patch<object>(this.cs.getEndpoint() + serviceConfig.URL + '/' + option, serializedData);
  }
}
