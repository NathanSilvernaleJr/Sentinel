import React, { useState } from "react";
import { ShieldAlert, CheckCircle2, Terminal, Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

type Severity = "Critical" | "High" | "Medium";

interface SentinelAlert {
  id: string;
  timestamp: string;
  sourceIp: string;
  destIp: string;
  eventType: string;
  mitreId: string;
  mitreTactic: string;
  anomalyScore: number; // Isolation Forest score (-1.0 to 0.0)
  severity: Severity;
  acknowledged: boolean;
  evidence: string;
}

const INITIAL_ALERTS: SentinelAlert[] = [
  {
    id: "ALT-1042",
    timestamp: "2026-12-01 22:14:08",
    sourceIp: "192.168.10.47",
    destIp: "192.168.10.5",
    eventType: "SSH Brute Force + Off-Hours Login",
    mitreId: "T1110.001",
    mitreTactic: "Credential Access",
    anomalyScore: -0.89,
    severity: "Critical",
    acknowledged: false,
    evidence:
      "42 failed SSH attempts for user 'admin' from 192.168.10.47 within 18s on eth0 (SPAN), followed by successful pubkey auth outside baseline window.",
  },
  {
    id: "ALT-1041",
    timestamp: "2026-12-01 21:52:31",
    sourceIp: "10.0.4.112",
    destIp: "10.0.4.1",
    eventType: "Anomalous Outbound DNS Volume",
    mitreId: "T1048.003",
    mitreTactic: "Exfiltration",
    anomalyScore: -0.76,
    severity: "High",
    acknowledged: false,
    evidence:
      "Host 10.0.4.112 transmitted 1,840 TXT queries (412 KB payload) in 45s. Isolation Forest flagged packet-size variance 4.3x above 7-day baseline.",
  },
  {
    id: "ALT-1040",
    timestamp: "2026-12-01 20:09:15",
    sourceIp: "192.168.10.88",
    destIp: "192.168.10.0/24",
    eventType: "Internal SYN Port Sweep",
    mitreId: "T1046",
    mitreTactic: "Discovery",
    anomalyScore: -0.64,
    severity: "Medium",
    acknowledged: true,
    evidence:
      "Sequential TCP SYN probes across ports 22, 80, 443, 445, and 3389 across 38 internal hosts detected via passive SPAN capture.",
  },
];

export default function SentinelDashboard() {
  const [alerts, setAlerts] = useState<SentinelAlert[]>(INITIAL_ALERTS);
  const [selectedAlert, setSelectedAlert] = useState<SentinelAlert | null>(null);

  const acknowledgeAlert = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a))
    );
    if (selectedAlert?.id === id) {
      setSelectedAlert({ ...selectedAlert, acknowledged: true });
    }
  };

  const severityBadgeColor = (severity: Severity) => {
    switch (severity) {
      case "Critical":
        return "bg-red-600/20 text-red-400 border-red-500/40";
      case "High":
        return "bg-amber-500/20 text-amber-300 border-amber-500/40";
      case "Medium":
        return "bg-sky-500/20 text-sky-300 border-sky-500/40";
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <ShieldAlert className="h-6 w-6 text-emerald-400" />
            Sentinel Threat Triage
          </h1>
          <p className="text-sm text-zinc-400">
            Passive SPAN Interface (eth0) · Hybrid Rules + Isolation Forest Engine
          </p>
        </div>
        <Button variant="outline" className="border-zinc-700 bg-zinc-900 hover:bg-zinc-800">
          <Download className="h-4 w-4 mr-2" />
          Export JSON / CSV
        </Button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Unacknowledged Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-400">
              {alerts.filter((a) => !a.acknowledged).length}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">
              Detection Latency
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-400">1.4s</div>
            <p className="text-xs text-zinc-500 mt-1">Target: &lt; 60s from log ingest</p>
          </CardContent>
        </Card>

        <Card className="bg-zinc-900 border-zinc-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400">
              SQLite Telemetry Store
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-zinc-100">Encrypted</div>
            <p className="text-xs text-zinc-500 mt-1">148,920 events normalized</p>
          </CardContent>
        </Card>
      </div>

      {/* Alert Feed Table */}
      <Card className="bg-zinc-900 border-zinc-800">
        <CardHeader>
          <CardTitle className="text-lg">Alert Feed Window</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-zinc-800 hover:bg-transparent">
                <TableHead className="text-zinc-400">Timestamp</TableHead>
                <TableHead className="text-zinc-400">Source IP</TableHead>
                <TableHead className="text-zinc-400">Event Type</TableHead>
                <TableHead className="text-zinc-400">MITRE ATT&amp;CK</TableHead>
                <TableHead className="text-zinc-400">IF Score</TableHead>
                <TableHead className="text-zinc-400">Severity</TableHead>
                <TableHead className="text-right text-zinc-400">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {alerts.map((alert) => (
                <TableRow
                  key={alert.id}
                  onClick={() => setSelectedAlert(alert)}
                  className="border-zinc-800 cursor-pointer hover:bg-zinc-800/60"
                >
                  <TableCell className="font-mono text-xs text-zinc-300">
                    {alert.timestamp}
                  </TableCell>
                  <TableCell className="font-mono text-xs">{alert.sourceIp}</TableCell>
                  <TableCell className="font-medium">{alert.eventType}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="border-zinc-700 text-zinc-300">
                      {alert.mitreId} · {alert.mitreTactic}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-amber-300">
                    {alert.anomalyScore.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Badge className={severityBadgeColor(alert.severity)}>
                      {alert.severity}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {alert.acknowledged ? (
                      <span className="inline-flex items-center text-xs text-emerald-400">
                        <CheckCircle2 className="h-4 w-4 mr-1" /> Assessed
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          acknowledgeAlert(alert.id);
                        }}
                      >
                        Acknowledge
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Slide-Over Evidence & MITRE Context Drawer */}
      <Sheet open={!!selectedAlert} onOpenChange={() => setSelectedAlert(null)}>
        <SheetContent className="bg-zinc-950 border-zinc-800 text-zinc-100 sm:max-w-lg">
          {selectedAlert && (
            <>
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2 text-zinc-100">
                  <Terminal className="h-5 w-5 text-emerald-400" />
                  {selectedAlert.id}: {selectedAlert.eventType}
                </SheetTitle>
                <SheetDescription className="text-zinc-400">
                  {selectedAlert.sourceIp} → {selectedAlert.destIp} at{" "}
                  {selectedAlert.timestamp}
                </SheetDescription>
              </SheetHeader>

              <div className="mt-6 space-y-4">
                <div className="flex gap-2">
                  <Badge className={severityBadgeColor(selectedAlert.severity)}>
                    {selectedAlert.severity} Severity
                  </Badge>
                  <Badge variant="outline" className="border-zinc-700 text-zinc-300">
                    {selectedAlert.mitreId} ({selectedAlert.mitreTactic})
                  </Badge>
                </div>

                <div className="rounded-lg bg-zinc-900 border border-zinc-800 p-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                    Supporting Evidence
                  </h4>
                  <p className="font-mono text-xs leading-relaxed text-zinc-200">
                    {selectedAlert.evidence}
                  </p>
                </div>

                {!selectedAlert.acknowledged && (
                  <Button
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white"
                    onClick={() => acknowledgeAlert(selectedAlert.id)}
                  >
                    Mark Alert as Assessed
                  </Button>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}