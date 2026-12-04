import { Request } from 'express';
import { AuditLog } from '../models/AuditLog';

export async function logAudit(params: {
  userId?: string;
  action: string;
  resource: string;
  resourceId?: string;
  req?: Request;
  details?: Record<string, unknown>;
}): Promise<void> {
  try {
    await AuditLog.create({
      userId: params.userId,
      action: params.action,
      resource: params.resource,
      resourceId: params.resourceId,
      ipAddress: params.req?.ip,
      userAgent: params.req?.headers['user-agent'],
      details: params.details,
    });
  } catch {
    // Non-blocking audit logging
  }
}
