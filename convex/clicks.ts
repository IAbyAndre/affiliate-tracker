import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const record = mutation({
  args: { linkId: v.id("links") },
  handler: async (ctx, args) => {
    const link = await ctx.db.get(args.linkId);
    if (!link) throw new Error("Link not found");
    await ctx.db.insert("clicks", {
      linkId: args.linkId,
      timestamp: Date.now(),
    });
    return link.url;
  },
});
