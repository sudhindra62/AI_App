/**
 * api-factory.ts — Dynamic Next.js Route Handler Factory
 *
 * Exposes a helper to construct fully functional GET, POST, PUT, DELETE
 * endpoints for dynamic entities.
 */

import { NextRequest, NextResponse } from 'next/server';
import { CRUDEngine } from './crud-engine';
import { handleApiError, APIError } from './error-engine';
import { applyRateLimit } from './rate-limiter';
import { auth } from '@/modules/auth/auth';

type RouteContext = { params: Promise<{ appId: string; entitySlug: string; recordId?: string }> };

/**
 * Creates dynamic Route Handlers for an application's entity endpoints.
 * Mount this in: /app/api/apps/[appId]/data/[entitySlug]/route.ts
 */
export function createCollectionApiHandler() {
  return {
    async GET(req: NextRequest, { params }: RouteContext) {
      try {
        const resolvedParams = await params;
        const session = await auth();
        if (!session?.user?.id) throw new APIError(401, 'Unauthorized');

        await applyRateLimit(session.user.id);

        const searchParams = req.nextUrl.searchParams;
        const skip = parseInt(searchParams.get('skip') || '0', 10);
        const take = parseInt(searchParams.get('take') || '50', 10);

        const result = await CRUDEngine.list(resolvedParams.appId, resolvedParams.entitySlug, session.user.id, skip, take);
        return NextResponse.json(result);
      } catch (error) {
        return handleApiError(error);
      }
    },

    async POST(req: NextRequest, { params }: RouteContext) {
      try {
        const resolvedParams = await params;
        const session = await auth();
        if (!session?.user?.id) throw new APIError(401, 'Unauthorized');

        await applyRateLimit(session.user.id);

        let body;
        try {
          body = await req.json();
        } catch {
          throw new APIError(400, 'Malformed JSON payload');
        }

        const result = await CRUDEngine.create(resolvedParams.appId, resolvedParams.entitySlug, body, session.user.id);
        return NextResponse.json(result, { status: 201 });
      } catch (error) {
        return handleApiError(error);
      }
    }
  };
}

/**
 * Creates dynamic Route Handlers for an application's individual record endpoints.
 * Mount this in: /app/api/apps/[appId]/data/[entitySlug]/[recordId]/route.ts
 */
export function createRecordApiHandler() {
  return {
    async GET(req: NextRequest, { params }: RouteContext) {
      try {
        const resolvedParams = await params;
        const session = await auth();
        if (!session?.user?.id) throw new APIError(401, 'Unauthorized');

        await applyRateLimit(session.user.id);

        if (!resolvedParams.recordId) throw new APIError(400, 'recordId is required');

        const result = await CRUDEngine.read(resolvedParams.appId, resolvedParams.entitySlug, resolvedParams.recordId, session.user.id);
        return NextResponse.json(result);
      } catch (error) {
        return handleApiError(error);
      }
    },

    async PUT(req: NextRequest, { params }: RouteContext) {
      try {
        const resolvedParams = await params;
        const session = await auth();
        if (!session?.user?.id) throw new APIError(401, 'Unauthorized');

        await applyRateLimit(session.user.id);

        if (!resolvedParams.recordId) throw new APIError(400, 'recordId is required');

        let body;
        try {
          body = await req.json();
        } catch {
          throw new APIError(400, 'Malformed JSON payload');
        }

        const result = await CRUDEngine.update(resolvedParams.appId, resolvedParams.entitySlug, resolvedParams.recordId, body, session.user.id);
        return NextResponse.json(result);
      } catch (error) {
        return handleApiError(error);
      }
    },

    async DELETE(req: NextRequest, { params }: RouteContext) {
      try {
        const resolvedParams = await params;
        const session = await auth();
        if (!session?.user?.id) throw new APIError(401, 'Unauthorized');

        await applyRateLimit(session.user.id);

        if (!resolvedParams.recordId) throw new APIError(400, 'recordId is required');

        const result = await CRUDEngine.delete(resolvedParams.appId, resolvedParams.entitySlug, resolvedParams.recordId, session.user.id);
        return NextResponse.json(result);
      } catch (error) {
        return handleApiError(error);
      }
    }
  };
}
