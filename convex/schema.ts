import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  // Add app tables here as needed
  notes: defineTable({
    body: v.string(),
    userId: v.string(),
  }).index('by_user', ['userId']),
});
