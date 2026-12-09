import { z } from 'zod';
import { BUDGET_CATEGORIES } from '../../shared/catalog/event-profiles';
import { MAX_BUDGET_INR } from '../../shared/limits';
import { FindingSchema, PlanSchema, ScheduleItemSchema } from '../../shared/schemas/plan';

export const MAX_SAVED_EVENTS = 20;

export const VendorSchema = z
  .object({
    id: z.string().min(1).max(64),
    name: z.string().trim().min(1).max(80),
    category: z.enum(BUDGET_CATEGORIES),
    contactName: z.string().trim().max(80).optional(),
    email: z.email().max(254).optional(),
    phone: z.string().trim().max(30).optional(),
    estimate: z.number().int().min(0).max(MAX_BUDGET_INR),
    bookingStatus: z.enum(['prospect', 'contacted', 'booked', 'declined']),
    paymentStatus: z.enum(['not_due', 'deposit_paid', 'paid']),
  })
  .strict();

export const ActualSpendSchema = z
  .object({
    category: z.enum(BUDGET_CATEGORIES),
    amount: z.number().int().min(0).max(MAX_BUDGET_INR),
    updatedAt: z.iso.datetime(),
  })
  .strict();

export const TaskDetailSchema = z
  .object({
    index: z.number().int().min(0).max(999),
    assignee: z.string().trim().min(1).max(40),
    priority: z.enum(['low', 'medium', 'high']),
    dueDate: z.iso.date().nullable(),
  })
  .strict();

const ReviewSnapshotSchema = z
  .object({
    reviewedAt: z.iso.datetime(),
    verdict: z.enum(['ready', 'ready_with_notes']),
    rounds: z.number().int().min(0),
    findings: z.array(FindingSchema).max(200),
  })
  .strict();

export const EventWorkspaceSchema = z
  .object({
    id: z.string().min(1).max(64),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
    plan: PlanSchema,
    checked: z.array(z.number().int().min(0).max(999)).max(1000),
    schedule: z.array(ScheduleItemSchema).max(100).default([]),
    taskDetails: z.array(TaskDetailSchema).max(100).default([]),
    vendors: z.array(VendorSchema).max(40).default([]),
    actuals: z
      .array(ActualSpendSchema)
      .max(BUDGET_CATEGORIES.length)
      .refine((items) => new Set(items.map((item) => item.category)).size === items.length)
      .default([]),
    reviewHistory: z.array(ReviewSnapshotSchema).max(20).default([]),
  })
  .strict()
  .superRefine((workspace, context) => {
    const indexes = new Set<number>();
    workspace.taskDetails.forEach((detail, position) => {
      if (detail.index >= workspace.plan.checklist.length || indexes.has(detail.index)) {
        context.addIssue({
          code: 'custom',
          path: ['taskDetails', position, 'index'],
          message: 'Task details must refer to a unique task in this plan.',
        });
      }
      indexes.add(detail.index);
      if (detail.dueDate !== null && detail.dueDate > workspace.plan.request.date) {
        context.addIssue({
          code: 'custom',
          path: ['taskDetails', position, 'dueDate'],
          message: 'Task due dates must be on or before the event date.',
        });
      }
    });
  });

export const WorkspaceStoreSchema = z
  .object({
    version: z.literal(1),
    activeId: z.string().min(1).max(64).nullable(),
    events: z.array(EventWorkspaceSchema).max(MAX_SAVED_EVENTS),
  })
  .strict();

export type EventWorkspace = z.infer<typeof EventWorkspaceSchema>;
export type WorkspaceStore = z.infer<typeof WorkspaceStoreSchema>;
export type Vendor = z.infer<typeof VendorSchema>;
export type ActualSpend = z.infer<typeof ActualSpendSchema>;
export type TaskDetail = z.infer<typeof TaskDetailSchema>;
export type ReviewSnapshot = z.infer<typeof ReviewSnapshotSchema>;
