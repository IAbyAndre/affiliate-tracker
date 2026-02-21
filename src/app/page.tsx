"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Link2,
  Plus,
  Trash2,
  Copy,
  Check,
  MousePointerClick,
  TrendingUp,
} from "lucide-react";

export default function DashboardPage() {
  const links = useQuery(api.links.list);
  const createLink = useMutation(api.links.create);
  const removeLink = useMutation(api.links.remove);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [adding, setAdding] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const totalClicks = links?.reduce((sum, l) => sum + l.clicks, 0) ?? 0;
  const topLink = links ? [...links].sort((a, b) => b.clicks - a.clicks)[0] : null;

  async function handleAdd() {
    if (!name.trim() || !url.trim()) return;
    setAdding(true);
    try {
      let normalized = url.trim();
      if (!/^https?:\/\//i.test(normalized)) normalized = "https://" + normalized;
      await createLink({ name: name.trim(), url: normalized });
      setName("");
      setUrl("");
      setOpen(false);
    } finally {
      setAdding(false);
    }
  }

  function getTrackedUrl(linkId: string) {
    if (typeof window === "undefined") return `/r/${linkId}`;
    return `${window.location.origin}/r/${linkId}`;
  }

  async function copyTrackedUrl(linkId: string) {
    await navigator.clipboard.writeText(getTrackedUrl(linkId));
    setCopiedId(linkId);
    setTimeout(() => setCopiedId(null), 2000);
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link2 className="h-5 w-5 text-primary" />
            <span className="font-semibold text-lg tracking-tight">
              AffiliateTracker
            </span>
          </div>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-1.5">
                <Plus className="h-4 w-4" />
                Add Link
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Affiliate Link</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Label</Label>
                  <Input
                    id="name"
                    placeholder="e.g. Amazon Product"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="url">Destination URL</Label>
                  <Input
                    id="url"
                    placeholder="https://example.com/ref=..."
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                  />
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="ghost">Cancel</Button>
                </DialogClose>
                <Button
                  onClick={handleAdd}
                  disabled={adding || !name.trim() || !url.trim()}
                >
                  {adding ? "Adding..." : "Add Link"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* Stat Cards */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Links
              </CardTitle>
            </CardHeader>
            <CardContent>
              {links === undefined ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-bold">{links.length}</span>
                  <Link2 className="h-5 w-5 mb-1 text-muted-foreground" />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Clicks
              </CardTitle>
            </CardHeader>
            <CardContent>
              {links === undefined ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="flex items-end gap-2">
                  <span className="text-3xl font-bold">{totalClicks}</span>
                  <MousePointerClick className="h-5 w-5 mb-1 text-muted-foreground" />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Top Link
              </CardTitle>
            </CardHeader>
            <CardContent>
              {links === undefined ? (
                <Skeleton className="h-8 w-24" />
              ) : !topLink ? (
                <span className="text-muted-foreground text-sm">—</span>
              ) : (
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-semibold truncate max-w-[120px]">
                    {topLink.name}
                  </span>
                  <TrendingUp className="h-4 w-4 text-green-500 shrink-0" />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Avg. Clicks
              </CardTitle>
            </CardHeader>
            <CardContent>
              {links === undefined ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <span className="text-3xl font-bold">
                  {links.length === 0
                    ? "0"
                    : (totalClicks / links.length).toFixed(1)}
                </span>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Links Table */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Affiliate Links</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {links === undefined ? (
              <div className="p-6 space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : links.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
                <Link2 className="h-8 w-8 opacity-30" />
                <p className="text-sm">No links yet. Add your first one.</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead className="hidden md:table-cell">Destination</TableHead>
                    <TableHead>Tracked URL</TableHead>
                    <TableHead className="text-right">Clicks</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {links.map((link) => (
                    <TableRow key={link._id}>
                      <TableCell className="font-medium">{link.name}</TableCell>
                      <TableCell className="hidden md:table-cell max-w-[200px]">
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-foreground truncate block text-sm underline-offset-4 hover:underline"
                        >
                          {link.url}
                        </a>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <code className="text-xs bg-muted px-2 py-1 rounded truncate max-w-[160px] block">
                            /r/{link._id}
                          </code>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 shrink-0"
                                onClick={() => copyTrackedUrl(link._id)}
                              >
                                {copiedId === link._id ? (
                                  <Check className="h-3.5 w-3.5 text-green-500" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              {copiedId === link._id ? "Copied!" : "Copy full URL"}
                            </TooltipContent>
                          </Tooltip>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge
                          variant={link.clicks > 0 ? "default" : "secondary"}
                          className="tabular-nums"
                        >
                          {link.clicks}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={() =>
                                removeLink({ id: link._id as Id<"links"> })
                              }
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Delete link</TooltipContent>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
