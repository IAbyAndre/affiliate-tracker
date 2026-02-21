import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  links: defineTable({
    name: v.string(),
    url: v.string(),
    createdAt: v.number(),
  }),
  clicks: defineTable({
    linkId: v.id("links"),
    timestamp: v.number(),
  }).index("by_linkId", ["linkId"]),
});
