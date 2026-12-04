
import { os, ORPCError } from "@orpc/server";
import { z } from "zod";

import { getAuth } from "../config/auth.js";
import {
  createJournalService,
  getJournalsService,
  getJournalByIdService,
  updateJournalService,
  deleteJournalService,
} from "../services/journalService.js";

// Authentication middleware using Better Auth sessions.
const requireAuth = os.middleware(async ({ context, next }) => {
  const session = await getAuth().api.getSession({
    headers: context.req.headers,
  });

  if (!session?.user) {
    throw new ORPCError("UNAUTHORIZED", {
      message: "Please log in to continue.",
    });
  }

  return next({
    context: {
      user: {
        userId: session.user.id,
      },
    },
  });
});

const protectedProcedure = os.use(requireAuth);

// Input validation.
const journalSchema = z.object({
  title: z.string().trim().min(1).max(200),
  content: z.string().min(1),
  mood: z.string().optional(),
  date: z.coerce.date().optional(),
  clientId: z.string().max(100).optional(),
});

const updateSchema = z.object({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/),
  title: z.string().trim().min(1).max(200).optional(),
  content: z.string().min(1).optional(),
  mood: z.string().optional(),
  date: z.coerce.date().optional(),
}).refine(
  (data) => Object.keys(data).some((key) => key !== "id"),
  { message: "At least one field must be updated." }
);

const idSchema = z.object({
  id: z.string().regex(/^[a-fA-F0-9]{24}$/),
});

// oRPC router.
export const router = {
  health: os.handler(async () => ({
    success: true,
    message: "oRPC is working!",
  })),

  journals: {
    list: protectedProcedure.handler(async ({ context }) => {
      return await getJournalsService(context.user.userId);
    }),

    get: protectedProcedure
      .input(idSchema)
      .handler(async ({ input, context }) => {
        const journal = await getJournalByIdService(
          input.id,
          context.user.userId
        );

        if (!journal) {
          throw new ORPCError("NOT_FOUND", {
            message: "Journal entry not found.",
          });
        }

        return journal;
      }),

        create: protectedProcedure
      .input(journalSchema)
      .handler(async ({ input, context }) => {
        try {
          return await createJournalService(
            input,
            context.user.userId
          );
        } catch (error) {
          console.error("JOURNAL CREATE ERROR:", error);
          throw error;
        }
      }),

    update: protectedProcedure
      .input(updateSchema)
      .handler(async ({ input, context }) => {
        const { id, ...updates } = input;

        const journal = await updateJournalService(
          id,
          context.user.userId,
          updates
        );

        if (!journal) {
          throw new ORPCError("NOT_FOUND", {
            message: "Journal entry not found.",
          });
        }

        return journal;
      }),

    delete: protectedProcedure
      .input(idSchema)
      .handler(async ({ input, context }) => {
        const journal = await deleteJournalService(
          input.id,
          context.user.userId
        );

        if (!journal) {
          throw new ORPCError("NOT_FOUND", {
            message: "Journal entry not found.",
          });
        }

        return {
          success: true,
          message: "Journal deleted successfully.",
          data: journal,
        };
      }),
  },
};
