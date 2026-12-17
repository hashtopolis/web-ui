import * as z from 'zod';

import { zToken, zTokenRequest } from './common';

export const zPostAuthTokenBody = zTokenRequest;

/**
 * Success
 */
export const zPostAuthTokenResponse = zToken;

/**
 * Success
 */
export const zDeleteAuthRefreshResponse = z.void();

/**
 * Success
 */
export const zPostAuthRefreshResponse = zToken;
