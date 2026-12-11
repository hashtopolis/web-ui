import type { ErrorResponse, Token, TokenRequest } from './common';

export type PostAuthTokenData = {
  body: TokenRequest;
  path?: never;
  query?: never;
  url: '/api/v2/auth/token';
};

export type PostAuthTokenErrors = {
  /**
   * Invalid request
   */
  400: ErrorResponse;
  /**
   * Authentication failed
   */
  401: ErrorResponse;
};

export type PostAuthTokenError = PostAuthTokenErrors[keyof PostAuthTokenErrors];

export type PostAuthTokenResponses = {
  /**
   * Success
   */
  201: Token;
};

export type PostAuthTokenResponse = PostAuthTokenResponses[keyof PostAuthTokenResponses];

export type DeleteAuthRefreshData = {
  body?: never;
  path?: never;
  query?: never;
  url: '/api/v2/auth/refresh';
};

export type DeleteAuthRefreshErrors = {
  /**
   * The request origin is not allowed to send credentials
   */
  403: ErrorResponse;
};

export type DeleteAuthRefreshError = DeleteAuthRefreshErrors[keyof DeleteAuthRefreshErrors];

export type DeleteAuthRefreshResponses = {
  /**
   * Success
   */
  204: void;
};

export type DeleteAuthRefreshResponse = DeleteAuthRefreshResponses[keyof DeleteAuthRefreshResponses];

export type PostAuthRefreshData = {
  body?: never;
  path?: never;
  query?: never;
  url: '/api/v2/auth/refresh';
};

export type PostAuthRefreshErrors = {
  /**
   * The refresh token is missing, expired, revoked or already used
   */
  401: ErrorResponse;
  /**
   * The user has been deactivated
   */
  403: ErrorResponse;
};

export type PostAuthRefreshError = PostAuthRefreshErrors[keyof PostAuthRefreshErrors];

export type PostAuthRefreshResponses = {
  /**
   * Success
   */
  201: Token;
};

export type PostAuthRefreshResponse = PostAuthRefreshResponses[keyof PostAuthRefreshResponses];
