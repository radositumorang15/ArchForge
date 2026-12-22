"use client";

import React, { useState, useCallback, useMemo, useEffect } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  Handle,
  Position,
  type Node,
  type Edge,
  type Connection,
  type NodeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  Zap,
  AlertTriangle,
  CheckCircle2,
  FileText,
  X,
  Activity,
  ChevronDown,
  Save,
  Trash2,
  Layers,
  Power,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { RawSdScenario } from "@/lib/content-store";
import { maxPropagationSteps, validateNewEdge } from "@/lib/sd-graph";

type ComponentKind =
  | "client"
  | "dns"
  | "cdn"
  | "lb"
  | "gateway"
  | "rate_limiter"
  | "api"
  | "cache"
  | "db_primary"
  | "db_replica"
  | "queue"
  | "worker"
  | "object_storage";

interface ArchNodeData extends Record<string, unknown> {
  label: string;
  kind: ComponentKind;
  capacityRps: number;
  baseLatencyMs: number;
  cost: number;
  instances: number;
  down?: boolean;
  loadRps?: number;
  overloaded?: boolean;
  onToggleDown?: (id: string) => void;
  onDelete?: (id: string) => void;
}

const NODE_CATALOG: Array<{
  kind: ComponentKind;
  label: string;
  capacityRps: number;
  baseLatencyMs: number;
  cost: number;
  badgeColor: string;
}> = [
  { kind: "client", label: "Client", capacityRps: 999999, baseLatencyMs: 0, cost: 0, badgeColor: "bg-slate-600" },
  { kind: "cdn", label: "CDN", capacityRps: 200000, baseLatencyMs: 8, cost: 25, badgeColor: "bg-sky-600" },
  { kind: "lb", label: "Load Balancer", capacityRps: 80000, baseLatencyMs: 3, cost: 20, badgeColor: "bg-indigo-600" },
  { kind: "rate_limiter", label: "Rate Limiter", capacityRps: 100000, baseLatencyMs: 2, cost: 15, badgeColor: "bg-amber-600" },
  { kind: "api", label: "API Server", capacityRps: 12000, baseLatencyMs: 18, cost: 30, badgeColor: "bg-orange-600" },
  { kind: "cache", label: "Cache (Redis)", capacityRps: 60000, baseLatencyMs: 3, cost: 35, badgeColor: "bg-rose-600" },
  { kind: "db_primary", label: "DB Primary", capacityRps: 4500, baseLatencyMs: 35, cost: 60, badgeColor: "bg-emerald-700" },
  { kind: "db_replica", label: "DB Replica", capacityRps: 8000, baseLatencyMs: 22, cost: 40, badgeColor: "bg-teal-600" },
  { kind: "queue", label: "Message Queue", capacityRps: 50000, baseLatencyMs: 6, cost: 25, badgeColor: "bg-purple-600" },
  { kind: "worker", label: "Worker", capacityRps: 10000, baseLatencyMs: 25, cost: 20, badgeColor: "bg-fuchsia-600" },
  { kind: "object_storage", label: "Object Storage", capacityRps: 40000, baseLatencyMs: 40, cost: 15, badgeColor: "bg-cyan-700" },
];

const COLOR_MAP = Object.fromEntries(NODE_CATALOG.map((c) => [c.kind, c.badgeColor]));

const NODE_SPRITE_MAP: Partial<Record<ComponentKind, string>> = {
  client: "/assets/3d/node/node-client.webp",
  cdn: "/assets/3d/node/node-cdn.webp",
  api: "/assets/3d/node/node-api-server.webp",
  cache: "/assets/3d/node/node-cache.webp",
  db_primary: "/assets/3d/node/node-db-primary.webp",
  lb: "/assets/3d/node/node-load-balancer.webp",
  queue: "/assets/3d/node/node-queue.webp",
  object_storage: "/assets/3d/node/node-object-storage.webp",
};

function ArchNode({ id, data }: NodeProps<Node<ArchNodeData>>) {
  const isDown = Boolean(data.down);
  const overloaded = Boolean(data.overloaded);
  const load = Math.round(data.loadRps || 0);
  const totalCap = data.capacityRps * (data.instances || 1);
  const util = totalCap > 0 && data.kind !== "client" ? Math.min(200, Math.round((load / totalCap) * 100)) : 0;
  const sprite = NODE_SPRITE_MAP[data.kind];

  return (
    <div
      className={cn(
        "min-w-[172px] rounded-2xl border-2 px-3 py-2.5 shadow-card transition-all text-ink-900 bg-white",
        isDown
          ? "border-red-500 bg-red-50 opacity-80"
          : overloaded
          ? "border-amber-500 bg-amber-50"
          : "border-line hover:border-orange-400"
      )}
    >
      <Handle type="target" position={Position.Left} className="!bg-orange-500 !w-2.5 !h-2.5" />
      <div className="flex items-start gap-2.5">
        {sprite ? (
          <img
            src={sprite}
            alt={data.label}
            width={36}
            height={36}
            loading="lazy"
            className="w-9 h-9 rounded-lg object-cover bg-[#181410] flex-shrink-0 border border-line"
          />
        ) : (
          <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center text-[10px] font-bold uppercase text-white flex-shrink-0", COLOR_MAP[data.kind] || "bg-slate-600")}>
            {data.kind.slice(0, 2)}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1">
            <span className={cn("text-[9px] font-bold uppercase px-1.5 py-0.5 rounded text-white", COLOR_MAP[data.kind] || "bg-slate-600")}>
              {data.kind.replace("_", " ")}
            </span>
            <div className="flex items-center gap-0.5">
              {data.kind !== "client" && data.onToggleDown && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    data.onToggleDown?.(id);
                  }}
                  title={isDown ? "Hidupkan node" : "Matikan node (Chaos)"}
                  className="p-0.5 rounded hover:bg-surface-100 text-ink-500 hover:text-ink-900"
                >
                  <Power className={cn("w-3 h-3", isDown ? "text-red-500" : "text-green-600")} />
                </button>
              )}
              {data.kind !== "client" && data.onDelete && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    data.onDelete?.(id);
                  }}
                  title="Hapus node"
                  className="p-0.5 rounded hover:bg-red-50 text-ink-400 hover:text-red-600"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
          <div className="text-xs font-bold truncate mt-1 text-ink-900">{data.label}</div>
        </div>
      </div>
      {data.kind !== "client" && (
        <div className="mt-2 space-y-1 text-[10px] font-mono text-ink-600">
          <div className="flex justify-between">
            <span>{isDown ? "DOWN" : `${load.toLocaleString()} rps`}</span>
            <span>{isDown ? "—" : `${util}%`}</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-surface-200 overflow-hidden">
            <div
              className={cn(
                "h-full transition-all",
                isDown ? "bg-red-500" : util > 100 ? "bg-red-500" : util > 75 ? "bg-amber-500" : "bg-emerald-500"
              )}
              style={{ width: `${Math.min(100, util)}%` }}
            />
          </div>
        </div>
      )}
      <Handle type="source" position={Position.Right} className="!bg-orange-500 !w-2.5 !h-2.5" />
    </div>
  );
}

const nodeTypes = { archNode: ArchNode };

function createDefaultGraph(): { nodes: Node<ArchNodeData>[]; edges: Edge[] } {
  return {
    nodes: [
      { id: "n-client", type: "archNode", position: { x: 20, y: 150 }, data: { label: "Client / Browser", kind: "client", capacityRps: 999999, baseLatencyMs: 0, cost: 0, instances: 1 } },
      { id: "n-lb", type: "archNode", position: { x: 220, y: 150 }, data: { label: "Load Balancer", kind: "lb", capacityRps: 80000, baseLatencyMs: 3, cost: 20, instances: 1 } },
      { id: "n-api", type: "archNode", position: { x: 430, y: 150 }, data: { label: "API Server", kind: "api", capacityRps: 12000, baseLatencyMs: 18, cost: 30, instances: 1 } },
      { id: "n-cache", type: "archNode", position: { x: 650, y: 70 }, data: { label: "Cache Redis", kind: "cache", capacityRps: 60000, baseLatencyMs: 3, cost: 35, instances: 1 } },
      { id: "n-db", type: "archNode", position: { x: 650, y: 230 }, data: { label: "DB Primary", kind: "db_primary", capacityRps: 4500, baseLatencyMs: 35, cost: 60, instances: 1 } },
    ],
    edges: [
      { id: "e-c-lb", source: "n-client", target: "n-lb", animated: true },
      { id: "e-lb-api", source: "n-lb", target: "n-api", animated: true },
      { id: "e-api-cache", source: "n-api", target: "n-cache", animated: true },
      { id: "e-api-db", source: "n-api", target: "n-db", animated: true },
    ],
  };
}

interface SystemDesignSimulatorProps {
  initialScenarioId?: string;
  scenarios: RawSdScenario[];
}

export function SystemDesignSimulator({
  initialScenarioId,
  scenarios,
}: SystemDesignSimulatorProps) {
  const initialIdx = Math.max(
    0,
    initialScenarioId
      ? scenarios.findIndex((s) => s.id === initialScenarioId)
      : 0
  );

  const [selectedScenarioIndex, setSelectedScenarioIndex] = useState(initialIdx);
  const [scenarioDropdownOpen, setScenarioDropdownOpen] = useState(false);

  const defaultGraph = useMemo(() => createDefaultGraph(), []);
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<ArchNodeData>>(defaultGraph.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(defaultGraph.edges);

  const activeScenario = scenarios[selectedScenarioIndex] || scenarios[0];
  const baseTargetRps = activeScenario?.trafficProfile?.[0]?.rps || 1000;

  const [rps, setRps] = useState<number>(baseTargetRps);
  const [spikeActive, setSpikeActive] = useState(false);
  const [coldCache, setColdCache] = useState(false);
  const [adrDrawerOpen, setAdrDrawerOpen] = useState(false);
  const [adrNotes, setAdrNotes] = useState("");
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showBeginnerGuide, setShowBeginnerGuide] = useState(true);
  const [connectionMessage, setConnectionMessage] = useState<string | null>(null);

  useEffect(() => {
    setRps(activeScenario?.trafficProfile?.[0]?.rps || 1000);
    setSpikeActive(false);
    setColdCache(false);
    setSaveMessage(null);
  }, [activeScenario]);

  // K3: tolak self-loop, edge duplikat, dan edge yang membentuk siklus.
  // Validasi di onConnect (bukan isValidConnection) agar alasan penolakan
  // bisa ditampilkan ke pengguna, bukan diam-diam membatalkan drag.
  const onConnect = useCallback(
    (connection: Connection) => {
      const validation = validateNewEdge(edges, connection.source, connection.target);
      if (!validation.ok) {
        setConnectionMessage(validation.message);
        return;
      }
      setConnectionMessage(null);
      setEdges((eds) => addEdge({ ...connection, animated: true }, eds));
    },
    [edges, setEdges]
  );

  const handleToggleDown = useCallback(
    (id: string) => {
      setNodes((nds) =>
        nds.map((n) =>
          n.id === id ? { ...n, data: { ...n.data, down: !n.data.down } } : n
        )
      );
    },
    [setNodes]
  );

  const handleDeleteNode = useCallback(
    (id: string) => {
      setNodes((nds) => nds.filter((n) => n.id !== id));
      setEdges((eds) => eds.filter((e) => e.source !== id && e.target !== id));
    },
    [setNodes, setEdges]
  );

  const handleAddNode = (item: (typeof NODE_CATALOG)[number]) => {
    const newId = `n-${item.kind}-${Date.now().toString(36)}`;
    const newNode: Node<ArchNodeData> = {
      id: newId,
      type: "archNode",
      position: { x: 260 + Math.round(Math.random() * 240), y: 60 + Math.round(Math.random() * 220) },
      data: {
        label: item.label,
        kind: item.kind,
        capacityRps: item.capacityRps,
        baseLatencyMs: item.baseLatencyMs,
        cost: item.cost,
        instances: 1,
        down: false,
      },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  // Real graph-based load propagation & bottleneck/SPOF simulation
  const sim = useMemo(() => {
    const effectiveRps = spikeActive ? rps * 10 : rps;
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const outMap = new Map<string, string[]>();
    const seenEdges = new Set<string>();
    for (const e of edges) {
      // Pertahanan berlapis: abaikan self-loop/duplikat bila graf lama
      // (mis. attempt tersimpan) mengandungnya, walau onConnect menolaknya.
      if (e.source === e.target) continue;
      const edgeKey = `${e.source}->${e.target}`;
      if (seenEdges.has(edgeKey)) continue;
      seenEdges.add(edgeKey);
      if (!outMap.has(e.source)) outMap.set(e.source, []);
      outMap.get(e.source)!.push(e.target);
    }

    const loads = new Map<string, number>();
    const visited = new Set<string>();
    const clientNodes = nodes.filter((n) => n.data.kind === "client");
    const queue: Array<{ id: string; rps: number }> = clientNodes.map((c) => ({
      id: c.id,
      rps: effectiveRps / Math.max(1, clientNodes.length),
    }));

    const hasHealthyCache = nodes.some((n) => n.data.kind === "cache" && !n.data.down);
    const cacheHitRate = hasHealthyCache ? (coldCache ? 0.15 : 0.85) : 0;

    // K3 anti-hang: batas keras langkah propagasi. Siklus yang lolos dari
    // sumber mana pun berhenti di sini, bukan membekukan tab.
    const stepLimit = maxPropagationSteps(nodes.length, edges.length);
    let steps = 0;
    while (queue.length > 0) {
      if (++steps > stepLimit) break;
      const { id, rps: incoming } = queue.shift()!;
      if (visited.has(id) && incoming < 1) continue;
      const node = nodeMap.get(id);
      if (!node || node.data.down) continue;
      visited.add(id);

      loads.set(id, (loads.get(id) || 0) + incoming);
      const targets = (outMap.get(id) || []).filter((tid) => {
        const tn = nodeMap.get(tid);
        return tn && !tn.data.down;
      });
      if (targets.length === 0) continue;

      const cacheTargets = targets.filter((tid) => nodeMap.get(tid)?.data.kind === "cache");
      const dbTargets = targets.filter((tid) =>
        ["db_primary", "db_replica"].includes(String(nodeMap.get(tid)?.data.kind))
      );

      if (cacheTargets.length > 0 && dbTargets.length > 0) {
        const toCache = incoming;
        const toDb = incoming * (1 - cacheHitRate);
        const others = targets.filter((tid) => !cacheTargets.includes(tid) && !dbTargets.includes(tid));

        for (const tid of cacheTargets) {
          queue.push({ id: tid, rps: toCache / cacheTargets.length });
        }
        for (const tid of dbTargets) {
          queue.push({ id: tid, rps: toDb / dbTargets.length });
        }
        for (const tid of others) {
          queue.push({ id: tid, rps: (incoming * 0.25) / others.length });
        }
      } else {
        const split = incoming / targets.length;
        for (const tid of targets) {
          queue.push({ id: tid, rps: split });
        }
      }
    }

    let p95Ms = 10;
    let errorRate = 0;
    let totalCost = 0;
    const overloadedNames: string[] = [];

    for (const n of nodes) {
      totalCost += n.data.cost * (n.data.instances || 1);
      if (n.data.kind === "client" || n.data.down) continue;
      const load = loads.get(n.id) || 0;
      const cap = n.data.capacityRps * (n.data.instances || 1);
      const ratio = cap > 0 ? load / cap : 0;

      if (load > 0) {
        p95Ms += n.data.baseLatencyMs * (ratio > 1 ? 1 + (ratio - 1) * 4 : 1 + ratio * 0.5);
      }
      if (ratio > 1) {
        overloadedNames.push(n.data.label);
        errorRate = Math.max(errorRate, Math.min(95, Math.round(((ratio - 1) / ratio) * 1000) / 10));
      }
    }

    const healthyApiCount = nodes.filter((n) => n.data.kind === "api" && !n.data.down).length;
    const hasReplica = nodes.some((n) => n.data.kind === "db_replica" && !n.data.down);
    const hasLb = nodes.some((n) => n.data.kind === "lb" && !n.data.down);
    const hasQueue = nodes.some((n) => n.data.kind === "queue" && !n.data.down);
    const reachedAnyDb = nodes.some(
      (n) => (n.data.kind === "db_primary" || n.data.kind === "db_replica") && (loads.get(n.id) || 0) > 0
    );

    if (!reachedAnyDb && effectiveRps > 0) {
      errorRate = 100;
    }

    // Score calculation (deterministic rules)
    const checks = [
      { label: "Jalur Client → API → DB terhubung aktif", ok: reachedAnyDb, weight: 25 },
      { label: "Load Balancer tersedia di jalur masuk", ok: hasLb, weight: 15 },
      { label: "Strategi Caching (Redis/CDN) aktif", ok: hasHealthyCache, weight: 20 },
      { label: "Tidak ada overload pada RPS aktif", ok: overloadedNames.length === 0 && errorRate < 1, weight: 20 },
      { label: "Redundansi (≥2 API atau DB Replica)", ok: healthyApiCount >= 2 || hasReplica, weight: 10 },
      { label: "Mini-ADR berisi alasan trade-off", ok: adrNotes.trim().length >= 30, weight: 10 },
    ];
    const score = checks.reduce((sum, c) => sum + (c.ok ? c.weight : 0), 0);

    return {
      effectiveRps,
      loads,
      p95Ms: Math.round(p95Ms),
      errorRate,
      cacheHitRate: Math.round(cacheHitRate * 100),
      totalCost,
      overloadedNames,
      checks,
      score,
      hasQueue,
      reachedAnyDb,
    };
  }, [nodes, edges, rps, spikeActive, coldCache, adrNotes]);

  const renderedNodes = useMemo(
    () =>
      nodes.map((n) => {
        const load = sim.loads.get(n.id) || 0;
        const cap = n.data.capacityRps * (n.data.instances || 1);
        return {
          ...n,
          data: {
            ...n.data,
            loadRps: load,
            overloaded: !n.data.down && n.data.kind !== "client" && load > cap,
            onToggleDown: handleToggleDown,
            onDelete: handleDeleteNode,
          },
        };
      }),
    [nodes, sim.loads, handleToggleDown, handleDeleteNode]
  );

  const handleSaveAttempt = async () => {
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch("/api/sd/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioId: activeScenario.id,
          graph: {
            nodes: nodes.map(({ id, position, data }) => ({
              id,
              position,
              label: data.label,
              kind: data.kind,
              down: data.down,
            })),
            edges: edges.map(({ id, source, target }) => ({ id, source, target })),
          },
          adrNotes,
          simResult: {
            effectiveRps: sim.effectiveRps,
            p95Ms: sim.p95Ms,
            errorRate: sim.errorRate,
            cacheHitRate: sim.cacheHitRate,
            totalCost: sim.totalCost,
          },
          score: sim.score,
          rubric: sim.checks,
        }),
      });
      if (res.ok) {
        setSaveMessage("Tersimpan ke database!");
      } else {
        const d = await res.json().catch(() => ({}));
        setSaveMessage(d.error || "Login diperlukan untuk menyimpan ke DB.");
      }
    } catch {
      setSaveMessage("Gagal menyimpan (offline).");
    } finally {
      setSaving(false);
    }
  };

  const handleResetGraph = () => {
    const fresh = createDefaultGraph();
    setNodes(fresh.nodes);
    setEdges(fresh.edges);
    setSpikeActive(false);
    setColdCache(false);
    setConnectionMessage(null);
  };

  return (
    <div className="space-y-4">
      {/* Beginner 3-Step Quick Guide */}
      {showBeginnerGuide && (
        <div className="p-4 rounded-2xl bg-orange-50 border border-orange-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-ink-800">
          <div className="space-y-1">
            <div className="font-bold text-orange-900">Baru Pertama Kali Pakai Simulator? Ikuti 3 Langkah Ini:</div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-ink-700">
              <span><strong>1.</strong> Geser slider <strong>Trafik</strong> atau klik <strong>Spike 10×</strong> untuk melihat komponen mana yang kewalahan (kuning/merah).</span>
              <span><strong>2.</strong> Klik <strong>+ API Server / + DB Replica / + Cache</strong> lalu tarik titik oranye untuk menyambungkan.</span>
              <span><strong>3.</strong> Buka <strong>Mini-ADR & Simpan</strong> untuk mencatat alasan keputusan desainmu.</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowBeginnerGuide(false)}
            className="px-3 py-1 rounded-full bg-white border border-orange-200 text-orange-700 font-semibold hover:bg-orange-100 whitespace-nowrap self-start sm:self-center"
          >
            Mengerti, Tutup
          </button>
        </div>
      )}

      {/* Header Scenario Picker */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-card bg-surface-50 border border-line">
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setScenarioDropdownOpen(!scenarioDropdownOpen)}
              className="flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 text-orange-600 hover:bg-orange-500/20 text-xs font-bold uppercase tracking-wider transition border border-orange-500/30"
            >
              <span>Skenario #{activeScenario.order}</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            <h2 className="text-base sm:text-lg font-bold text-ink-900">{activeScenario.title}</h2>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-surface-200 text-ink-700 capitalize">
              {activeScenario.level}
            </span>
          </div>
          <p className="text-xs text-ink-500 mt-1 max-w-2xl">{activeScenario.story}</p>

          {scenarioDropdownOpen && (
            <div className="absolute left-0 top-full mt-2 w-80 sm:w-96 rounded-xl bg-white border border-line shadow-2xl p-2 z-50 space-y-1">
              <div className="text-[11px] font-bold text-ink-400 px-2 py-1 uppercase tracking-wider">
                Pilih Skenario ({scenarios.length} Tersedia):
              </div>
              {scenarios.map((sc, idx) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    setSelectedScenarioIndex(idx);
                    setScenarioDropdownOpen(false);
                  }}
                  className={cn(
                    "w-full text-left p-2 rounded-lg text-xs transition flex items-center justify-between",
                    selectedScenarioIndex === idx
                      ? "bg-orange-500/10 text-orange-700 font-bold"
                      : "hover:bg-surface-100 text-ink-700"
                  )}
                >
                  <span className="truncate">
                    <span className="font-mono text-ink-400 mr-1.5">#{sc.order}</span>
                    {sc.title}
                  </span>
                  <span className="text-[10px] uppercase text-ink-400 ml-2">{sc.level}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleResetGraph}
            className="px-3 py-1.5 rounded-full bg-white border border-line hover:border-orange-400 text-xs font-semibold text-ink-700 inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Kanvas
          </button>
          <a
            href="/tracks/system-design"
            className="px-3 py-1.5 rounded-full bg-orange-500/10 hover:bg-orange-500/20 text-orange-700 border border-orange-500/30 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Layers className="w-3.5 h-3.5" /> Materi Track F
          </a>
          <button
            type="button"
            onClick={() => setAdrDrawerOpen(true)}
            className="px-3 py-1.5 rounded-full bg-ink-900 hover:bg-black text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5 text-orange-400" />
            <span>Mini-ADR & Simpan</span>
          </button>
        </div>
      </div>

      {/* Requirements strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 rounded-xl bg-surface-50 border border-line text-xs">
        <div>
          <span className="font-bold text-ink-800 text-[11px] uppercase tracking-wider block mb-1.5">
            Kebutuhan Fungsional:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {activeScenario.functional.map((req, i) => (
              <span key={i} className="px-2 py-0.5 rounded bg-white border border-line text-[11px] text-ink-700">
                ✓ {req}
              </span>
            ))}
          </div>
        </div>
        <div>
          <span className="font-bold text-ink-800 text-[11px] uppercase tracking-wider block mb-1.5">
            Estimasi Cepat (Back-of-Envelope):
          </span>
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {Object.entries(activeScenario.estimation || {}).map(([k, v]) => (
              <span key={k} className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-800 font-mono font-semibold">
                {k}: {v}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Palette */}
        <div className="lg:col-span-2 bg-surface-50 p-3 rounded-card border border-line space-y-1.5 max-h-[480px] overflow-y-auto">
          <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500 mb-1">
            Tambah Node
          </div>
          {NODE_CATALOG.filter((c) => c.kind !== "client").map((item) => (
            <button
              key={item.kind}
              type="button"
              onClick={() => handleAddNode(item)}
              className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-white border border-line hover:border-orange-400 text-[11px] font-semibold text-ink-800 transition text-left"
            >
              <span className="truncate">+ {item.label}</span>
              <span className="text-[10px] font-mono text-ink-400">${item.cost}</span>
            </button>
          ))}
        </div>

        {/* Interactive React Flow Canvas */}
        <div className="lg:col-span-7 flex flex-col gap-2">
          <div className="h-[440px] rounded-card overflow-hidden border border-white/10 bg-[#14110E] shadow-inner">
            <ReactFlow
              nodes={renderedNodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              nodeTypes={nodeTypes}
              fitView
              proOptions={{ hideAttribution: true }}
            >
              <Background color="#3a3129" gap={20} size={1.2} />
              <Controls className="!bg-[#221D18] !border-white/15 !text-white" />
              <MiniMap className="!bg-[#1b1612] !border-white/15" nodeColor="#ee833a" />
            </ReactFlow>
          </div>

          {/* Traffic & Chaos Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-[#1A1612] text-white border border-white/10 text-xs">
            <div className="flex items-center gap-3">
              <span className="text-white/70 font-semibold">Trafik:</span>
              <input
                type="range"
                min={500}
                max={50000}
                step={500}
                value={rps}
                onChange={(e) => setRps(Number(e.target.value))}
                className="w-32 sm:w-40 accent-orange-500 cursor-pointer"
              />
              <span className="font-mono font-bold text-orange-400">
                {sim.effectiveRps.toLocaleString()} RPS
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setColdCache((v) => !v)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[11px] font-bold transition border",
                  coldCache
                    ? "bg-sky-600 border-sky-400 text-white"
                    : "bg-white/10 border-white/15 text-white/80 hover:bg-white/20"
                )}
              >
                {coldCache ? "Cold Cache AKTIF" : "Simulasi Cold Cache"}
              </button>
              <button
                type="button"
                onClick={() => setSpikeActive((v) => !v)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[11px] font-bold transition inline-flex items-center gap-1 border",
                  spikeActive
                    ? "bg-red-600 border-red-400 text-white animate-pulse"
                    : "bg-white/10 border-white/15 text-white/80 hover:bg-white/20"
                )}
              >
                <Zap className="w-3.5 h-3.5" />
                {spikeActive ? "Spike 10× AKTIF" : "Spike 10×"}
              </button>
            </div>
          </div>
          {connectionMessage && (
            <p className="text-[11px] font-semibold text-red-600" role="alert">
              {connectionMessage}
            </p>
          )}
          <p className="text-[11px] text-ink-500">
            Tips: Tarik node untuk memindahkan, seret titik oranye kiri/kanan untuk menghubungkan edge, klik ikon Power pada node untuk mematikan (chaos test). Edge siklus, self-loop, dan duplikat ditolak.
          </p>
        </div>

        {/* Live Telemetry & Rubric */}
        <div className="lg:col-span-3 bg-surface-50 p-4 rounded-card border border-line space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-line">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-orange-500" />
              <h3 className="font-bold text-xs uppercase tracking-wider text-ink-900">
                Telemetri Live
              </h3>
            </div>
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-700">
              Skor: {sim.score}/100
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-2.5 bg-white rounded-xl border border-line">
              <div className="text-[10px] text-ink-500">Latensi p95</div>
              <div className={cn("text-base font-bold font-mono", sim.p95Ms > 100 ? "text-red-600" : "text-green-600")}>
                {sim.p95Ms}ms
              </div>
            </div>
            <div className="p-2.5 bg-white rounded-xl border border-line">
              <div className="text-[10px] text-ink-500">Error Rate</div>
              <div className={cn("text-base font-bold font-mono", sim.errorRate > 1 ? "text-red-600" : "text-green-600")}>
                {sim.errorRate}%
              </div>
            </div>
            <div className="p-2.5 bg-white rounded-xl border border-line">
              <div className="text-[10px] text-ink-500">Cache Hit</div>
              <div className="text-base font-bold font-mono text-orange-600">{sim.cacheHitRate}%</div>
            </div>
            <div className="p-2.5 bg-white rounded-xl border border-line">
              <div className="text-[10px] text-ink-500">Biaya Relatif</div>
              <div className="text-base font-bold font-mono text-ink-900">${sim.totalCost}</div>
            </div>
          </div>

          {sim.overloadedNames.length > 0 ? (
            <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-[11px] flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-500" />
              <span>
                <strong>Bottleneck:</strong> {sim.overloadedNames.join(", ")} melebihi kapasitas! Tambah instance, Cache, atau DB Replica.
              </span>
            </div>
          ) : !sim.reachedAnyDb ? (
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px]">
              Hubungkan jalur dari <strong>Client</strong> hingga ke <strong>DB Primary/Replica</strong> agar request terlayani.
            </div>
          ) : (
            <div className="p-2.5 rounded-xl bg-green-50 border border-green-200 text-green-800 text-[11px] flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-green-600" />
              <span>Semua node berada di bawah kapasitas pada beban saat ini.</span>
            </div>
          )}

          <div className="space-y-1.5 pt-1 border-t border-line">
            <div className="text-[11px] font-bold text-ink-700">Rubrik Otomatis:</div>
            {sim.checks.map((c, i) => (
              <div key={i} className="flex items-start gap-2 text-[11px]">
                <span className={cn("font-bold mt-0.5", c.ok ? "text-green-600" : "text-ink-300")}>
                  {c.ok ? "✓" : "○"}
                </span>
                <span className={c.ok ? "text-ink-800" : "text-ink-500"}>
                  {c.label} <span className="font-mono text-ink-400">({c.weight})</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mini-ADR Drawer (saves to DB /api/sd/attempts) */}
      {adrDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-md h-full bg-white shadow-2xl p-6 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="font-bold text-base text-ink-900">
                Mini-ADR & Trade-off
              </h3>
              <button
                type="button"
                onClick={() => setAdrDrawerOpen(false)}
                className="p-1 rounded-lg hover:bg-surface-100 text-ink-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-ink-700">
              <p className="font-semibold text-ink-900">Pertimbangan utama untuk skenario ini:</p>
              <ul className="list-disc pl-4 space-y-1 text-ink-600">
                {activeScenario.tradeoffs.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>

              <label className="block font-bold text-ink-900 pt-2">
                Tuliskan keputusan & alasan arsitekturmu (minimal 30 karakter untuk skor penuh):
              </label>
              <textarea
                rows={6}
                value={adrNotes}
                onChange={(e) => setAdrNotes(e.target.value)}
                placeholder="Contoh: Memakai Cache-Aside dengan Redis di depan PostgreSQL untuk menahan 85% trafik baca, ditambah Load Balancer agar tidak ada SPOF di API Server..."
                className="w-full p-3 rounded-xl border border-line bg-surface-50 text-xs text-ink-900 focus:outline-none focus:border-orange-500"
              />

              <div className="p-3 rounded-xl bg-surface-50 border border-line text-[11px] space-y-1">
                <div className="font-bold text-ink-900">Solusi Referensi:</div>
                <p className="text-ink-600">{activeScenario.referenceSolution}</p>
              </div>

              {saveMessage && (
                <div className="p-2.5 rounded-lg bg-orange-50 border border-orange-200 text-orange-800 text-xs font-semibold">
                  {saveMessage}
                </div>
              )}

              <button
                type="button"
                disabled={saving}
                onClick={handleSaveAttempt}
                className="w-full py-2.5 rounded-full bg-orange-500 hover:bg-orange-600 text-white font-semibold shadow-sm inline-flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? "Menyimpan..." : "Simpan ADR & Hasil Simulasi"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
