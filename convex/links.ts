import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  handler: async (ctx) => {
    const links = await ctx.db.query("links").order("desc").collect();
    const linksWithClicks = await Promise.all(
      links.map(async (link) => {
        const clicks = await ctx.db
          .query("clicks")
          .withIndex("by_linkId", (q) => q.eq("linkId", link._id))
          .collect();
        return { ...link, clicks: clicks.length };
      })
    );
    return linksWithClicks;
  },
});

export const create = mutation({
  args: { name: v.string(), url: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db.insert("links", {
      name: args.name,
      url: args.url,
      createdAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { id: v.id("links") },
  handler: async (ctx, args) => {
    const clicks = await ctx.db
      .query("clicks")
      .withIndex("by_linkId", (q) => q.eq("linkId", args.id))
      .collect();
    await Promise.all(clicks.map((click) => ctx.db.delete(click._id)));
    await ctx.db.delete(args.id);
  },
});
