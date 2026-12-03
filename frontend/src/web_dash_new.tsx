import React, { useEffect, useMemo, useState } from "react";
import {
  ShieldAlert,
  Settings,
  Sliders,
  Shield,
  Database,
  Save,
  Check,
  RefreshCw,
  Download,
  Search,
  CheckCircle2,
  Activity,
  Terminal,
  Filter,
  BookOpen,
  ListChecks,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

type Priority = "Low" | "Medium" | "High";

interface ALERT_SCHEMA {
  alert_id: string;
  event_id: string;
  timestamp: string;
  detector: string;
  rule_name: string;
  score: number;
  severity: string;
  attack_technique: string;
  evidence: string;
}

interface EVENT_SCHEMA {
  id: string;
  timestamp: string;
  source: string;
  event_type: string;
  src_ip: string;
  dst_ip: string;
  user: string;
  port: number;
  details: string;
  raw: string;
}

export default function SentinelDashboard() {
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [showMitreMatrix, setShowMitreMatrix] = useState(false);

  if (!settingsOpen && !showMitreMatrix) {
    return (
      <div className="min-h-screen bg-sky-50 text-slate-900 p-6 space-y-6">
        <div className="w-full space-y-6">
          <div className="flex flex-col gap-3 border-b border-gray-600 pb-4">
            <div className="flex flex-wrap items-center gap-5">
              <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 text-slate-900">
                Sentinel Dashboard
              </h1>
              <Button
                onClick={() => setSettingsOpen((prev) => !prev)}
                className="bg-sky-600 hover:bg-sky-700 text-white"
              >
                <Settings className="h-4 w-4 mr-2" />
                {settingsOpen ? "Close Settings" : "Open Settings"}
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowMitreMatrix((prev) => !prev)}
                className="border-sky-300 bg-white text-sky-700 hover:bg-sky-100"
              >
                <BookOpen className="h-4 w-4 mr-2" />
                {showMitreMatrix ? "Close MITRE ATT&CK Framework" : "MITRE ATT&CK Framework"}
              </Button>
            </div>
            <p className="text-sm text-slate-600">
              Welcome to Sentinel's dashboard, where you can view alerts and passive log metadata in real time.
            </p>
          </div>
          <div></div>
        </div>
      </div>
    );
  } else if (settingsOpen && !showMitreMatrix) {
    return (
      <div className="min-h-screen bg-sky-50 text-slate-900 p-6 flex flex-col items-start gap-6">
        <Button onClick={() => setSettingsOpen((prev) => !prev)} className="bg-sky-600 hover:bg-sky-700 text-white">
          <Settings className="h-4 w-4 mr-2" />
          {settingsOpen ? "Close Settings" : "Open Settings"}
        </Button>

        <Card className="w-full bg-white border-sky-200 shadow-sm flex flex-col">
          {/* Settings content */}
        </Card>
      </div>
    );
  }
  else if (!settingsOpen && showMitreMatrix) {
    return (
      <div className="min-h-screen bg-sky-50 text-slate-900 p-6 flex flex-col items-start gap-6">
        <Button
          variant="outline"
          onClick={() => setShowMitreMatrix((prev) => !prev)}
          className="border-sky-300 bg-white text-sky-700 hover:bg-sky-100"
        >
          <BookOpen className="h-4 w-4 mr-2" />
          {showMitreMatrix ? "Close MITRE ATT&CK Framework" : "MITRE ATT&CK Framework"}
        </Button>

        <Card className="w-full bg-white border-sky-200 shadow-sm">
          {/* Card content */}
        </Card>
      </div>
    );
  }
  else{
    return (
        <p>Unexpected error.</p>
    )
  }
}