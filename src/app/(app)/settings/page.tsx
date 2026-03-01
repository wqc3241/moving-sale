"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, Copy, ExternalLink, Loader2 } from "lucide-react";
import { getProfile } from "@/actions/profile";
import { updateUsername } from "@/actions/profile";
import { toast } from "sonner";
import type { Profile } from "@/types";

export default function SettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [username, setUsername] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function load() {
      const data = await getProfile();
      if (data) {
        setProfile(data as Profile);
        setUsername(data.username || "");
      }
      setLoading(false);
    }
    load();
  }, []);

  const handleSaveUsername = async () => {
    setSaving(true);
    try {
      await updateUsername(username);
      setProfile((prev) => (prev ? { ...prev, username } : null));
      toast.success("Username saved!");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const shareUrl = profile?.username
    ? `${window.location.origin}/s/${profile.username}`
    : null;

  const copyLink = () => {
    if (shareUrl) {
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Link copied!");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>Your Shop URL</CardTitle>
          <CardDescription>
            Choose a username to create your shareable shop link.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <div className="flex gap-2">
              <div className="flex-1 flex items-center gap-0">
                <span className="text-sm text-muted-foreground whitespace-nowrap pr-1">
                  /s/
                </span>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) =>
                    setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))
                  }
                  placeholder="your-username"
                />
              </div>
              <Button onClick={handleSaveUsername} disabled={saving || !username}>
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Save"
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Lowercase letters, numbers, and hyphens. 3-30 characters.
            </p>
          </div>

          {shareUrl && (
            <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
              <code className="flex-1 text-sm truncate">{shareUrl}</code>
              <Button variant="outline" size="icon" onClick={copyLink}>
                {copied ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
              <a href={shareUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="icon">
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </a>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div>
            <Label className="text-muted-foreground">Name</Label>
            <p>{profile?.full_name || "Not set"}</p>
          </div>
          <div>
            <Label className="text-muted-foreground">Email</Label>
            <p>{profile?.email}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
