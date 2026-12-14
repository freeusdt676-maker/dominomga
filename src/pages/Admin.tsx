import { activeGameTypes } from "@/lib/activeGames";
import { useEffect, useRef, useState } from "react";
import { PasswordInput } from "@/components/PasswordInput";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { playerSortOptions, realAdminPlayers, sortAdminPlayers, type PlayerSort } from "@/lib/adminPlayerSort";
import {
  initialPaymentOperatorBlocks,
  isPaymentOperatorBlocked,
  paymentOperatorIds,
  paymentOperatorLabels,
  paymentOperatorUnavailableMessage,
  type PaymentOperator,
} from "@/lib/paymentOperators";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ArrowLeft, Check, X, Megaphone, Wallet as WalletIcon, UserCheck, Eye, EyeOff, MessageSquare, ArrowDownToLine, ArrowUpFromLine, History, Search, Unlock, Trash2, RotateCcw, ShieldAlert, Share2, Bell, BellOff, Wifi, Download, CheckSquare } from "lucide-react";
import { fmtAr } from "@/lib/constants";
import { toast } from "sonner";
import { DominoTile } from "@/components/DominoTile";
import PendingProfileApprovals from "@/components/PendingProfileApprovals";
import PasswordRecoveryAdmin from "@/components/PasswordRecoveryAdmin";
import TournamentAdmin from "@/components/TournamentAdmin";
import VirtualPlayersAdmin from "@/components/VirtualPlayersAdmin";

import { useAdminNotifications } from "@/hooks/useAdminNotifications";
import OnlineUsersDialog from "@/components/OnlineUsersDialog";
import CircleNavButton from "@/components/CircleNavButton";
import PhoneActions from "@/components/PhoneActions";
import { downloadAllPlayersInformation, downloadPlayerInformation } from "@/components/AdminPlayerReport";
export default function Admin() {
  const { user, isAdmin } = useAuth();
  const nav = useNavigate();
  // Fiarovana: fanamarinana ny role amin'ny serveur (tsy ny state client ihany)
  const [roleOk, setRoleOk] = useState<boolean | null>(null);
  const [unlocked, setUnlocked] = useState(() =>
    typeof window !== "undefined" && sessionStorage.getItem("admin_unlocked") === "1",
  );
  const [gatePin, setGatePin] = useState("");
  const [gateBusy, setGateBusy] = useState(false);
  useEffect(() => {
    let off = false;
    (async () => {
      if (!user) { setRoleOk(false); return; }
      const { data, error } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      if (!off) setRoleOk(!error && data === true);
    })();
    return () => { off = true; };
  }, [user]);
  const allowed = isAdmin && roleOk === true && unlocked;
  const unlock = async () => {
    setGateBusy(true);
    const { data, error } = await supabase.rpc("wallet_verify_pin", { _pin: gatePin });
    setGateBusy(false);
    if (error || data !== true) { setGatePin(""); return toast.error("Code PIN diso"); }
    sessionStorage.setItem("admin_unlocked", "1");
    setUnlocked(true);
    setGatePin("");
  };
  const [notifPerm, setNotifPerm] = useState<NotificationPermission>(
    typeof window !== "undefined" && "Notification" in window ? Notification.permission : "default",
  );
  useAdminNotifications(allowed);

  useEffect(() => {
    if (!allowed) return;
    const i = setInterval(() => {
      if (typeof window !== "undefined" && "Notification" in window) setNotifPerm(Notification.permission);
    }, 5000);
    return () => clearInterval(i);
  }, [allowed]);
  const [pending, setPending] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [userSort, setUserSort] = useState<PlayerSort>("newest");
  const [resets, setResets] = useState<any[]>([]);
  const [broadcast, setBroadcast] = useState("");
  const [adminBalance, setAdminBalance] = useState(0);
  const [totalPlayerBalance, setTotalPlayerBalance] = useState<number | null>(null);
  const [lockedCashPool, setLockedCashPool] = useState<number | null>(null);
  const [showTotal, setShowTotal] = useState(false);
  const [showSecrets, setShowSecrets] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any | null>(null);
  const [rejectFor, setRejectFor] = useState<any | null>(null);
  const [rejectMsg, setRejectMsg] = useState("");
  const [txSubTab, setTxSubTab] = useState<"deposit" | "withdrawal">("deposit");
  const [history, setHistory] = useState<any[]>([]);
  const [historySearch, setHistorySearch] = useState("");
  const [commissions, setCommissions] = useState<any[]>([]);
  const [allTx, setAllTx] = useState<any[]>([]);
  const [adminNames, setAdminNames] = useState<Record<string, string>>({});
  const [selectedGame, setSelectedGame] = useState<any | null>(null);
  const [histSelMode, setHistSelMode] = useState(false);
  const [selHist, setSelHist] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);

  const [gameMoves, setGameMoves] = useState<any[]>([]);
  const [resetTarget, setResetTarget] = useState<any | null>(null);
  const [resetPin, setResetPin] = useState("");
  const [commissionResetOpen, setCommissionResetOpen] = useState(false);
  const [commissionPin, setCommissionPin] = useState("");
  const [cancelTicketInput, setCancelTicketInput] = useState("");
  const [cancelPin, setCancelPin] = useState("");
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelAllOpen, setCancelAllOpen] = useState(false);
  const [cancelAllPin, setCancelAllPin] = useState("");
  const [blockAllOpen, setBlockAllOpen] = useState(false);
  const [blockAllPin, setBlockAllPin] = useState("");
  const [unblockAllOpen, setUnblockAllOpen] = useState(false);
  const [unblockAllPin, setUnblockAllPin] = useState("");
  const [claimOpen, setClaimOpen] = useState(false);
  const [claimUserId, setClaimUserId] = useState("");
  const [claimMode, setClaimMode] = useState<"deposit" | "withdrawal">("deposit");
  const [claimAmount, setClaimAmount] = useState("");
  const [claimPin, setClaimPin] = useState("");
  const [claimNote, setClaimNote] = useState("Réclamation administratif");
  const [pendingProfileCount, setPendingProfileCount] = useState(0);
  const [onlineOpen, setOnlineOpen] = useState(false);
  const [gameBlocks, setGameBlocks] = useState<Record<string, boolean>>({ domino: false, petanque: false });
  const [gameBlockPin, setGameBlockPin] = useState("");
  const [operatorBlocks, setOperatorBlocks] = useState(initialPaymentOperatorBlocks);
  const [operatorBlockBusy, setOperatorBlockBusy] = useState<PaymentOperator | null>(null);
  const adminId = user?.id;
  const normalizeTicket = (value: string) => value.replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  const detectedCancelGame = history.find((item) => normalizeTicket(item.ticket_number ?? "") === normalizeTicket(cancelTicketInput));

  // Pending profile approvals count + realtime
  useEffect(() => {
    if (!allowed) return;
    const loadCount = async () => {
      const { count } = await supabase
        .from("profile_change_requests" as any)
        .select("id", { count: "exact", head: true })
        .eq("status", "pending");
      setPendingProfileCount(count ?? 0);
    };
    loadCount();
    const ch = supabase
      .channel("admin-pcr-count")
      .on("postgres_changes", { event: "*", schema: "public", table: "profile_change_requests" }, () => loadCount())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [allowed]);

  const heavyAtRef = useRef(0);
  const busyRef = useRef(false);
  const load = async (opts?: { heavy?: boolean }) => {
    // Fiarovana: tsy avela mifanindry ny requête (miteraka firaiketana rehefa
    // maro ny pilalao sy ny événements temps réel).
    if (busyRef.current) return;
    busyRef.current = true;
    try {

    // 1) Profiles (rehetra) — alaina tsikelikely mba tsy ho tapaka amin'ny 500/1000.
    // Zava-dehibe izany rehefa mitombo ny compte: tsy tokony hanjavona ny ID tranainy.
    const profiles: any[] = [];
    const profilePageSize = 500;
    for (let from = 0; ; from += profilePageSize) {
      const { data: page, error: uErr } = await supabase
        .from("profiles")
        .select("id,user_id,mvola_name,phone,birth_date,gender,avatar_url,last_seen,is_online,created_at,updated_at,account_status,selfie_url,approved_at,approved_by,player_number")
        .order("created_at", { ascending: false })
        .range(from, from + profilePageSize - 1);
      if (uErr) {
        console.error("profiles load err", uErr);
        break;
      }
      profiles.push(...(page ?? []));
      if (!page || page.length < profilePageSize) break;
    }

    // 2) Wallets — manual map
    const ids = profiles.map((p: any) => p.user_id);
    let walletMap: Record<string, number> = {};
    if (ids.length) {
      for (let from = 0; from < ids.length; from += 200) {
        const idPage = ids.slice(from, from + 200);
        const { data: ws } = await supabase.from("wallets").select("user_id,balance").in("user_id", idPage);
        (ws ?? []).forEach((w: any) => { walletMap[w.user_id] = Number(w.balance ?? 0); });
      }
    }
    // Use the admin-only bot registry, including inactive bots; never infer by name or ID.
    const { data: virtualPlayers, error: virtualError } = await supabase.rpc("admin_list_virtual_players");
    if (virtualError || !virtualPlayers) {
      setUsers([]);
      toast.error("Tsy voamarina ny lisitry ny mpilalao tena izy. Andramo indray.");
    } else {
      setUsers(realAdminPlayers(profiles, virtualPlayers)
        .map((p: any) => ({ ...p, _balance: walletMap[p.user_id] ?? 0 })));
    }

    // 3) Pending transactions + manual profile join (paginated)
    const { data: p, error: pErr } = await supabase
      .from("transactions")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(200);
    if (pErr) console.error("tx load err", pErr);
    const profMap: Record<string, any> = {};
    profiles.forEach((pr: any) => { profMap[pr.user_id] = pr; });
    setPending((p ?? []).map((t: any) => ({ ...t, profiles: profMap[t.user_id] ?? null })));

    // Processed transactions — page the most recent 300 only (older ones stay in DB)
    const { data: at } = await supabase
      .from("transactions")
      .select("*")
      .in("status", ["approved", "rejected"])
      .in("type", ["deposit", "withdrawal"])
      .order("processed_at", { ascending: false })
      .range(0, 299);
    setAllTx(at ?? []);

    // Anaran'ny admin (processed_by)
    const adminIds = Array.from(new Set((at ?? []).map((t: any) => t.processed_by).filter(Boolean)));
    if (adminIds.length) {
      const map: Record<string, string> = {};
      adminIds.forEach((id: string) => {
        if (profMap[id]) map[id] = profMap[id].mvola_name;
      });
      // Fetch missing
      const missing = adminIds.filter((id: string) => !map[id]);
      if (missing.length) {
        const { data: ap } = await supabase.from("profiles").select("user_id,mvola_name").in("user_id", missing);
        (ap ?? []).forEach((pr: any) => { map[pr.user_id] = pr.mvola_name; });
      }
      setAdminNames(map);
    }

    // 4) Password resets
    const { data: r } = await supabase
      .from("password_reset_requests")
      .select("*")
      .eq("status", "pending");
    setResets((r ?? []).map((rr: any) => ({ ...rr, profiles: profMap[rr.user_id] ?? null })));

    const aid = user?.id;
    if (aid) {
      const { data: aw } = await supabase.from("admin_wallets").select("balance").eq("admin_id", aid).maybeSingle();
      setAdminBalance(Number(aw?.balance ?? 0));
      const { data: tot } = await supabase.rpc("admin_total_player_balance", { _admin_id: aid });
      setTotalPlayerBalance(Number(tot ?? 0));
      const { data: lp } = await supabase.rpc("admin_total_locked_cash_pool" as any, { _admin_id: aid });
      setLockedCashPool(Number(lp ?? 0));
    }

    const { data: gb } = await supabase.from("game_blocks" as any).select("game_type, blocked");
    if (gb) {
      const next = { domino: false, petanque: false } as Record<string, boolean>;
      (gb as any[]).forEach((g) => { next[g.game_type] = Boolean(g.blocked); });
      setGameBlocks(next);
    }

    const { data: operatorStatus } = await supabase
      .from("payment_operator_status")
      .select("operator, blocked");
    if (operatorStatus) {
      const next = { ...initialPaymentOperatorBlocks };
      operatorStatus.forEach((row) => {
        if (row.operator in next) next[row.operator as PaymentOperator] = row.blocked;
      });
      setOperatorBlocks(next);
    }

    // Historique (mavesatra) — indray mandeha isaky ny 60s ihany, na raha
    // notakiana mivantana (heavy), mba tsy hiraikitra ny admin.
    if (!opts?.heavy && Date.now() - heavyAtRef.current < 60_000) return;
    heavyAtRef.current = Date.now();
    const [{ data: hg }, { data: lg }, { data: pg }] = await Promise.all([
      supabase
        .from("games")
        .select("id, ticket_number, stake, player1_id, player2_id, player3_id, winner_id, status, created_at, finished_at, turn_started_at, players_count")
        .not("ticket_number", "is", null)
        .order("created_at", { ascending: false })
        .limit(200),
      supabase
        .from("ludo_games" as any)
        .select("id, ticket_number, stake, player1_id, player2_id, player3_id, player4_id, winner_id, status, created_at, finished_at, turn_started_at, players_count")
        .not("ticket_number", "is", null)
        .order("created_at", { ascending: false })
        .limit(200),
      supabase
        .from("petanque_games" as any)
        .select("id, ticket_number, stake, player1_id, player2_id, winner_id, status, created_at, finished_at, turn_started_at, score_p1, score_p2, round_number")
        .not("ticket_number", "is", null)
        .order("created_at", { ascending: false })
        .limit(200),
    ]);


    const dominoHistory = (hg ?? []).map((game: any) => ({
      ...game,
      game_kind: "domino",
      _players: [game.player1_id, game.player2_id, game.player3_id]
        .filter(Boolean)
        .map((id: string) => profMap[id]?.mvola_name ?? "?"),
      _winnerName: game.winner_id ? (profMap[game.winner_id]?.mvola_name ?? "?") : null,
    }));
    const ludoHistory = (lg ?? []).map((game: any) => ({
      ...game,
      game_kind: "ludo",
      _players: [game.player1_id, game.player2_id, game.player3_id, game.player4_id]
        .filter(Boolean)
        .map((id: string) => profMap[id]?.mvola_name ?? "?"),
      _winnerName: game.winner_id ? (profMap[game.winner_id]?.mvola_name ?? "?") : null,
    }));
    const petHistory = (pg ?? []).map((game: any) => ({
      ...game,
      game_kind: "petanque",
      players_count: 2,
      _players: [game.player1_id, game.player2_id]
        .filter(Boolean)
        .map((id: string) => profMap[id]?.mvola_name ?? "?"),
      _winnerName: game.winner_id ? (profMap[game.winner_id]?.mvola_name ?? "?") : null,
    }));

    const allHistory = [...dominoHistory, ...ludoHistory, ...petHistory];

    // ---- Classement (mandresy / 2é / 3é) + antony nandresena, avy amin'ny round_ledger final
    const { data: led } = await supabase
      .from("round_ledger" as any)
      .select("game_id, player_id, cumulative, amount, is_final, is_winner, reason, created_at")
      .eq("is_final", true)
      .order("created_at", { ascending: false })
      .limit(1500);
    const ledByGame: Record<string, any[]> = {};
    ((led ?? []) as any[]).forEach((r: any) => {
      (ledByGame[r.game_id] ??= []).push(r);
    });

    // ---- Solde teo aloha / taorian'ny lalao (naverina mianotra avy amin'ny solde ankehitriny)
    const { data: txAll } = await supabase
      .from("transactions")
      .select("user_id, type, amount, status, game_id, created_at")
      .order("created_at", { ascending: false })
      .limit(3000);
    const signed = (t: any) => {
      const a = Number(t.amount ?? 0);
      if (t.type === "deposit") return ["approved", "completed"].includes(t.status) ? a : 0;
      if (t.type === "withdrawal") return t.status === "rejected" ? 0 : -a;
      if (t.type === "game_stake" || t.type === "game_loss") return -a;
      if (t.type === "game_win" || t.type === "refund") return a;
      return 0;
    };
    const byUser: Record<string, any[]> = {};
    ((txAll ?? []) as any[]).forEach((t: any) => { (byUser[t.user_id] ??= []).push(t); });
    // gameBal[game_id][user_id] = { before, after }
    const gameBal: Record<string, Record<string, { before: number; after: number }>> = {};
    Object.entries(byUser).forEach(([uid, listDesc]) => {
      const asc = [...listDesc].reverse();
      let run = walletMap[uid] ?? 0;
      const after: number[] = [];
      const before: number[] = [];
      for (let i = asc.length - 1; i >= 0; i--) {
        after[i] = run;
        before[i] = run - signed(asc[i]);
        run = before[i];
      }
      asc.forEach((t: any, i: number) => {
        if (!t.game_id) return;
        const slot = (gameBal[t.game_id] ??= {});
        const cur = slot[uid];
        slot[uid] = { before: cur ? cur.before : before[i], after: after[i] };
      });
    });

    const enriched = allHistory.map((g: any) => {
      const rows = ledByGame[g.id] ?? [];
      const ids = [g.player1_id, g.player2_id, g.player3_id, g.player4_id].filter(Boolean);
      const ranking = ids
        .map((id: string) => {
          const row = rows.find((r: any) => r.player_id === id);
          const bal = gameBal[g.id]?.[id];
          return {
            user_id: id,
            name: profMap[id]?.mvola_name ?? "?",
            cumulative: row ? Number(row.cumulative ?? 0) : null,
            amount: row ? Number(row.amount ?? 0) : null,
            is_winner: row ? Boolean(row.is_winner) : id === g.winner_id,
            before: bal?.before ?? null,
            after: bal?.after ?? null,
          };
        })
        .sort((a: any, b: any) => {
          if (a.is_winner !== b.is_winner) return a.is_winner ? -1 : 1;
          return (b.cumulative ?? -1) - (a.cumulative ?? -1);
        });
      return { ...g, _rank: ranking, _reason: rows[0]?.reason ?? g.last_reason ?? null };
    });

    setHistory(
      enriched.sort(
        (a: any, b: any) => new Date(b.created_at ?? 0).getTime() - new Date(a.created_at ?? 0).getTime(),
      ),
    );


    // Commissions Admin (10%) — entrées issues des parties finies
    const commissionRows = [...dominoHistory, ...ludoHistory, ...petHistory]
      .filter((g: any) => g.status === "finished" && Number(g.stake ?? 0) > 0)
      .map((g: any) => {
        const pc = Number(g.players_count ?? 2);
        const stake = Number(g.stake ?? 0);
        const commission = Math.round(stake * 0.1) * pc;
        return {
          id: g.id,
          game_kind: g.game_kind,
          ticket_number: g.ticket_number,
          stake,
          players_count: pc,
          commission,
          finished_at: g.finished_at ?? g.created_at,
          players: g._players ?? [],
          winner: g._winnerName,
        };
      })
      .sort((a, b) => new Date(b.finished_at ?? 0).getTime() - new Date(a.finished_at ?? 0).getTime());
    setCommissions(commissionRows);
    } finally {
      busyRef.current = false;
    }
  };

  useEffect(() => { if (allowed) load({ heavy: true }); }, [allowed, user]);


  useEffect(() => {
    if (!allowed) return;
    // Debounce + throttle: rehefa maro ny pilalao dia arivo ny événements
    // (wallets, games…). Atambatra ho reload iray isaky ny 6s farafahakeliny.
    let t: any = null;
    let last = 0;
    const reload = () => {
      if (document.visibilityState !== "visible") return;
      if (t) clearTimeout(t);
      const wait = Math.max(1500, 6000 - (Date.now() - last));
      t = setTimeout(() => { last = Date.now(); load(); }, wait);
    };
    const ch = supabase
      .channel("admin-rt")
      .on("postgres_changes", { event: "*", schema: "public", table: "transactions" }, reload)
      .on("postgres_changes", { event: "*", schema: "public", table: "password_reset_requests" }, reload)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "profiles" }, reload)
      .subscribe();
    // Rafitra mavesatra (historique, solde) — indray mandeha isaky ny 60s.
    const itv = setInterval(() => {
      if (document.visibilityState === "visible") load({ heavy: true });
    }, 60_000);
    return () => { supabase.removeChannel(ch); clearInterval(itv); if (t) clearTimeout(t); };
  }, [allowed]);



  if (roleOk === null) return (
    <div className="min-h-screen felt-bg flex items-center justify-center text-center p-6">
      <p className="text-sm text-muted-foreground">Fanamarinana…</p>
    </div>
  );

  if (!isAdmin || !roleOk) return (
    <div className="min-h-screen felt-bg flex items-center justify-center text-center p-6">
      <div className="card-felt p-6 rounded-2xl">
        <p className="text-destructive mb-2">Tsy mahazo miditra ianao</p>
        <Button onClick={() => nav("/")}>Hiverina</Button>
      </div>
    </div>
  );

  if (!unlocked) return (
    <div className="min-h-screen felt-bg flex items-center justify-center p-6">
      <div className="card-felt p-6 rounded-2xl w-full max-w-xs space-y-3 text-center">
        <p className="eyebrow">Sécurité admin</p>
        <p className="text-sm text-muted-foreground">Ampidiro ny code PIN mba hidirana</p>
        <PasswordInput
          value={gatePin}
          onChange={(e) => setGatePin(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && gatePin && unlock()}
          placeholder="Code PIN"
        />
        <div className="flex gap-2">
          <Button variant="ghost" className="flex-1" onClick={() => nav("/")}>Hiverina</Button>
          <Button className="flex-1" onClick={unlock} disabled={!gatePin || gateBusy}>Hiditra</Button>
        </div>
      </div>
    </div>
  );


  const approveUser = async (uid: string) => {
    if (!adminId) return toast.error("Mbola tsy vita ny fanamarinana admin, andraso kely");
    const { error } = await supabase.rpc("approve_user_with_message", { _user_id: uid, _admin_id: adminId });
    if (error) return toast.error(error.message);
    toast.success("Nankatoavina + hafatra nalefa");
    setSelectedUser(null);
    load();
  };

  const submitReject = async () => {
    if (!rejectFor || !adminId) return;
    if (!rejectMsg.trim()) return toast.error("Soraty ny antony");
    // Bloquer (et garder le compte) au lieu de supprimer: l'admin peut le rouvrir
    // ensuite via "Débloquer". L'utilisateur reçoit le message d'explication.
    const { error } = await supabase.rpc("admin_block_user_with_message" as any, {
      _user_id: rejectFor.user_id,
      _admin_id: adminId,
      _message: rejectMsg.trim(),
    });
    if (error) return toast.error(error.message);
    toast.success("Voasakana ny compte. Afaka avahana indray rehefa tian'ny admin.");
    setRejectFor(null); setRejectMsg(""); setSelectedUser(null);
    load();
  };

  const approveTx = async (tx: any) => {
    if (!adminId) return toast.error("Mbola tsy vita ny fanamarinana admin, andraso kely");
    const { error } = await supabase.rpc("admin_approve_tx", { _tx_id: tx.id, _admin_id: adminId });
    if (error) return toast.error(error.message);
    toast.success("Nankatoavina");
    load();
  };

  const rejectTx = async (tx: any) => {
    if (!adminId) return toast.error("Mbola tsy vita ny fanamarinana admin, andraso kely");
    const { error } = await supabase.rpc("admin_reject_tx", { _tx_id: tx.id, _admin_id: adminId });
    if (error) return toast.error(error.message);
    toast.error("Nolavina");
    load();
  };

  const sendBroadcast = async () => {
    if (!broadcast.trim()) return;
    if (!adminId) return toast.error("Mbola tsy vita ny fanamarinana admin, andraso kely");
    const { error } = await supabase.rpc("admin_send_broadcast", { _admin_id: adminId, _content: broadcast.trim() });
    if (error) return toast.error(error.message);
    toast.success("Hafatra alefa amin'ny rehetra");
    setBroadcast("");
  };

  const unblockUser = async (uid: string) => {
    if (!adminId) return toast.error("Andraso kely...");
    const { error } = await supabase.rpc("admin_unblock_user", { _user_id: uid, _admin_id: adminId });
    if (error) return toast.error(error.message);
    toast.success("Voavaha ny compte");
    setSelectedUser(null);
    load();
  };

  const deleteTx = async (tx: any) => {
    if (!adminId) return;
    if (!confirm("Hamafa ity transaction ity?")) return;
    const { error } = await supabase.rpc("admin_delete_transaction", { _tx_id: tx.id, _admin_id: adminId });
    if (error) return toast.error(error.message);
    toast.success("Voafafa");
    load();
  };

  const cancelGameByTicket = async () => {
    if (!adminId) return toast.error("Mbola tsy vita ny fanamarinana admin, andraso kely");
    const ticket = (detectedCancelGame?.ticket_number ?? cancelTicketInput).trim();
    if (!ticket) return toast.error("Ampidiro ny numéro ticket");
    const { data, error } = await supabase.rpc("admin_cancel_game_by_ticket", { _ticket: ticket, _admin_id: adminId, _pin: cancelPin });
    if (error) {
      const msg = error.message.includes("pin_diso")
        ? "Code administratif diso"
        : error.message.includes("ticket_not_found")
          ? "Tsy hita io ticket io"
          : error.message.includes("already_closed")
            ? "Efa vita na efa annulé io lalao io"
            : error.message;
      return toast.error(msg);
    }
    toast.success(`Voa-annulé ny ${String((data as any)?.kind ?? "jeu").toUpperCase()} Nº${ticket}`);
    setCancelOpen(false);
    setCancelPin("");
    setCancelTicketInput("");
    await load();
  };

  const cancelAllActiveGames = async () => {
    if (!adminId) return toast.error("Mbola tsy vita ny fanamarinana admin, andraso kely");
    const { data, error } = await supabase.rpc("admin_cancel_all_active_games", { _admin_id: adminId, _pin: cancelAllPin });
    if (error) {
      const msg = error.message.includes("pin_diso") ? "Code administratif diso" : error.message;
      return toast.error(msg);
    }
    toast.success(`Jeux annulés: ${Number((data as any)?.total_cancelled ?? 0)}`);
    setCancelAllOpen(false);
    setCancelAllPin("");
    await load();
  };

  const blockAllAccounts = async () => {
    if (!adminId) return toast.error("Mbola tsy vita ny fanamarinana admin");
    const { data, error } = await supabase.rpc("admin_block_all_accounts" as any, { _admin_id: adminId, _pin: blockAllPin });
    if (error) {
      const msg = error.message.includes("pin_diso") ? "Code administratif diso" : error.message;
      return toast.error(msg);
    }
    toast.success(`Voasakana ny compte rehetra: ${Number((data as any)?.blocked ?? 0)}`);
    setBlockAllOpen(false); setBlockAllPin(""); await load();
  };

  const unblockAllAccounts = async () => {
    if (!adminId) return toast.error("Mbola tsy vita ny fanamarinana admin");
    const { data, error } = await supabase.rpc("admin_unblock_all_accounts" as any, { _admin_id: adminId, _pin: unblockAllPin });
    if (error) {
      const msg = error.message.includes("pin_diso") ? "Code administratif diso" : error.message;
      return toast.error(msg);
    }
    toast.success(`Nosokafana indray ny compte rehetra: ${Number((data as any)?.unblocked ?? 0)}`);
    setUnblockAllOpen(false); setUnblockAllPin(""); await load();
  };

  const setGameBlock = async (gameType: "domino" | "petanque", blocked: boolean) => {
    if (!adminId) return toast.error("Mbola tsy vita ny fanamarinana admin");
    if (!gameBlockPin.trim()) return toast.error("Ampidiro ny code administratif");
    const { error } = await supabase.rpc("admin_set_game_block" as any, {
      _admin_id: adminId,
      _pin: gameBlockPin,
      _game_type: gameType,
      _blocked: blocked,
    });
    if (error) {
      const msg = error.message.includes("pin_diso") ? "Code administratif diso" : error.message;
      return toast.error(msg);
    }
    setGameBlocks((prev) => ({ ...prev, [gameType]: blocked }));
    toast.success(`${gameType.toUpperCase()} ${blocked ? "bloqué" : "débloqué"}`);
    await load();
  };

  const setOperatorBlock = async (operator: PaymentOperator, blocked: boolean) => {
    if (operatorBlockBusy) return;
    setOperatorBlockBusy(operator);
    const { error } = await supabase.rpc("admin_set_payment_operator_block", {
      _operator: operator,
      _blocked: blocked,
    });
    setOperatorBlockBusy(null);
    if (error) {
      return toast.error(error.message.includes("forbidden") ? "Admin ihany no afaka manova ity serivisy ity" : error.message);
    }
    setOperatorBlocks((current) => ({ ...current, [operator]: blocked }));
    if (blocked) toast.error(paymentOperatorUnavailableMessage(operator));
    else toast.success(`Service ${paymentOperatorLabels[operator]} disponible indray`);
  };

  const submitReset = async () => {
    if (!resetTarget || !adminId) return;
    const { error } = await supabase.rpc("admin_reset_user_balance", {
      _user_id: resetTarget.user_id, _admin_id: adminId, _pin: resetPin
    });
    if (error) {
      const msg = error.message.includes("pin_diso") ? "PIN diso" : error.message;
      return toast.error(msg);
    }
    toast.success("Solde nampody amin'ny 0");
    setResetTarget(null); setResetPin(""); setSelectedUser(null);
    load();
  };

  const submitCommissionReset = async () => {
    if (!adminId) return;
    const { error } = await supabase.rpc("admin_reset_commission", { _admin_id: adminId, _pin: commissionPin });
    if (error) {
      const msg = error.message.includes("pin_diso") ? "PIN diso" : error.message;
      return toast.error(msg);
    }
    toast.success("Wallet Admin nampody amin'ny 0 Ar");
    setCommissionResetOpen(false); setCommissionPin("");
    load();
  };

  const submitClaimAdjustment = async () => {
    if (!adminId) return toast.error("Mbola tsy vita ny fanamarinana admin");
    if (!claimUserId) return toast.error("Safidio ny mpilalao");
    const raw = claimAmount.replace(/\s/g, "");
    if (!raw || !/^[+-]?\d+$/.test(raw)) return toast.error("Ampidiro montant miaraka amin'ny + na - (oh: +5000 na -5000)");
    const signed = Number(raw);
    const amount = Math.abs(signed);
    if (!Number.isFinite(amount) || amount <= 0) return toast.error("Ampidiro vola marina");
    const mode: "deposit" | "withdrawal" = raw.startsWith("-") ? "withdrawal" : "deposit";
    const target = users.find((u) => u.user_id === claimUserId);
    const { data, error } = await supabase.rpc("admin_adjust_player_wallet" as any, {
      _user_id: claimUserId,
      _admin_id: adminId,
      _type: mode,
      _amount: amount,
      _pin: claimPin,
      _note: claimNote.trim() || "Réclamation administratif",
    });
    if (error) {
      const msg = error.message.includes("pin_diso") ? "Code administratif diso"
        : error.message.includes("insufficient_balance") ? "Solde tsy ampy amin'io compte io"
        : error.message.includes("invalid_amount") ? "Vola tsy marina"
        : error.message;
      return toast.error(msg);
    }
    const result: any = data ?? {};
    toast.success(
      `${mode === "deposit" ? "Dépôt +" : "Retrait −"}${fmtAr(amount)} vita ho an'i ${target?.mvola_name ?? "mpilalao"} · Solde vaovao ${fmtAr(result.new_balance ?? 0)}`,
      { duration: 6000 },
    );
    setClaimOpen(false);
    setClaimUserId("");
    setClaimAmount("");
    setClaimPin("");
    setClaimNote("Réclamation administratif");
    await load();
  };

  const filteredHistory = history.filter((h) => {
    if (!historySearch.trim()) return true;
    const q = historySearch.trim().toLowerCase();
    return (
      (h.ticket_number ?? "").toLowerCase().includes(q) ||
      (h.game_kind ?? "").toLowerCase().includes(q) ||
      (h._winnerName ?? "").toLowerCase().includes(q) ||
      (h._players ?? []).join(" ").toLowerCase().includes(q)
    );
  });

  const openGameDetails = async (h: any) => {
    setSelectedGame(h);
    setGameMoves([]);
    if (h.game_kind === "domino") {
      const { data: mv } = await supabase
        .from("game_moves")
        .select("*")
        .eq("game_id", h.id)
        .order("created_at", { ascending: true });
      setGameMoves(mv ?? []);
    } else if (h.game_kind === "ludo") {
      const { data: lg } = await supabase.from("ludo_games" as any).select("*").eq("id", h.id).maybeSingle();
      if (lg) setSelectedGame({ ...h, _ludoState: lg });
    } else if (h.game_kind === "petanque") {
      const { data: pg } = await supabase.from("petanque_games" as any).select("*").eq("id", h.id).maybeSingle();
      if (pg) setSelectedGame({ ...h, _petState: pg });
    }
    // VAR verify
    try {
      const { data: v } = await supabase.rpc("verify_game_settlement" as any, { _kind: h.game_kind, _game_id: h.id });
      setSelectedGame((prev: any) => prev ? { ...prev, _verify: v } : prev);
    } catch {}
  };

  const deleteGame = async (h: any) => {
    if (!adminId) return toast.error("Andraso kely...");
    if (h.status === "in_progress" || h.status === "waiting") {
      return toast.error("Tsy azo fafàna ny lalao mbola mandeha. Annuler aloha.");
    }
    if (!confirm(`Hamafa ny lalao Nº${h.ticket_number} (${h.game_kind})? Tsy azo averina.`)) return;
    const rpc = h.game_kind === "ludo" ? "admin_delete_ludo_game"
              : h.game_kind === "petanque" ? "admin_delete_petanque_game"
              : "admin_delete_game";
    const { error } = await supabase.rpc(rpc as any, { _game_id: h.id, _admin_id: adminId });
    if (error) return toast.error(error.message);
    toast.success("Voafafa ny tantaran'ny lalao");
    setSelectedGame(null);
    load();
  };

  const deletableHistory = filteredHistory.filter(
    (h: any) => h.status === "finished" || h.status === "cancelled",
  );

  const toggleHist = (id: string) =>
    setSelHist((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const deleteSelectedGames = async () => {
    if (!adminId) return toast.error("Andraso kely...");
    const targets = deletableHistory.filter((h: any) => selHist.has(h.id));
    if (targets.length === 0) return;
    if (!confirm(`Hamafa lalao ${targets.length}? Tsy azo averina.`)) return;
    setBulkBusy(true);
    let ok = 0;
    let fail = 0;
    for (const h of targets) {
      const rpc = h.game_kind === "ludo" ? "admin_delete_ludo_game"
                : h.game_kind === "petanque" ? "admin_delete_petanque_game"
                : "admin_delete_game";
      const { error } = await supabase.rpc(rpc as any, { _game_id: h.id, _admin_id: adminId });
      if (error) fail++; else ok++;
    }
    setBulkBusy(false);
    setSelHist(new Set());
    setHistSelMode(false);
    if (ok) toast.success(`${ok} lalao voafafa`);
    if (fail) toast.error(`${fail} tsy voafafa`);
    load();
  };


  const downloadPlayerPdf = async (player: any) => {
    try {
      await downloadPlayerInformation(player);
      toast.success("Téléchargement PDF vita");
    } catch (error: any) {
      toast.error(error?.message ?? "Tsy nahomby ny PDF");
    }
  };

  const downloadAllPlayersPdf = async () => {
    try {
      await downloadAllPlayersInformation(users);
      toast.success("PDF an'ny mpilalao rehetra voasintona");
    } catch (error: any) {
      toast.error(error?.message ?? "Tsy nahomby ny PDF");
    }
  };

  const deposits = pending.filter(t => t.type === "deposit");
  const withdrawals = pending.filter(t => t.type === "withdrawal");
  const pendingUsersCount = users.filter(u => u.account_status === "pending").length;
  const txCount = pending.length;

  return (
    <div className="min-h-screen felt-bg">
      <header className="p-4 flex items-center gap-3 border-b border-primary/20">
        <Button variant="ghost" size="icon" onClick={() => nav("/")}><ArrowLeft /></Button>
        <h1 className="font-display text-xl font-bold gold-text flex-1">ADMINISTRATIF</h1>
      </header>
      <div className="px-4 pt-4 max-w-2xl mx-auto">
        <div className="grid grid-cols-3 gap-2">
          <CircleNavButton
            icon={<Wifi />}
            label="En ligne"
            variant="success"
            onClick={() => setOnlineOpen(true)}
          />
          <CircleNavButton
            icon={notifPerm === "granted" ? <Bell /> : <BellOff />}
            label={notifPerm === "granted" ? "Notif ON" : "Notif OFF"}
            variant={notifPerm === "granted" ? "primary" : "default"}
            onClick={async () => {
              if (!("Notification" in window)) {
                toast.error("Tsy mahazaka notification ity navigateur ity");
                return;
              }
              if (Notification.permission === "denied") {
                toast.error("Voasakana — sokafy any amin'ny paramètre ny finday");
                return;
              }
              const p = await Notification.requestPermission();
              setNotifPerm(p);
              if (p === "granted") {
                toast.success("Notification voarindra ✓");
                try { new Notification("ADMINISTRATIF DOMINO MGA", { body: "Notification voarindra tsara", icon: "/icon-192.png" }); } catch {}
              }
            }}
          />
          <CircleNavButton
            icon={<ShieldAlert />}
            label="Sécurité"
            variant="danger"
            onClick={() => nav("/admin/security")}
          />
          <CircleNavButton
            icon={<UserCheck />}
            label="Profils"
            variant="info"
            badge={pendingProfileCount}
          />
          <CircleNavButton
            icon={<WalletIcon />}
            label="Transactions"
            variant="warning"
            badge={txCount}
          />
          <CircleNavButton
            icon={<Megaphone />}
            label="Réclamation"
            variant="primary"
            onClick={() => {
              setClaimOpen(true);
              setClaimPin("");
              setClaimAmount("");
              setClaimMode("deposit");
              setClaimNote("Réclamation administratif");
            }}
          />
        </div>
      </div>
      <OnlineUsersDialog open={onlineOpen} onOpenChange={setOnlineOpen} />
      <div className="p-4 max-w-2xl mx-auto">
        <div className="card-felt rounded-2xl p-4 mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground flex items-center gap-1"><WalletIcon className="w-3 h-3" />Wallet Admin (commission 10%)</p>
            <p className="text-2xl font-display gold-text font-bold">{fmtAr(adminBalance)}</p>
            <p className="text-[10px] text-muted-foreground mt-1">10% alaina automatique vao manomboka ny match</p>
            <Button
              size="sm"
              variant="outline"
              className="mt-2 h-7 text-[11px] border-destructive/50 text-destructive hover:bg-destructive/10"
              onClick={() => { setCommissionResetOpen(true); setCommissionPin(""); }}
            >
              <RotateCcw className="w-3 h-3 mr-1" />Réinitialiser solde commission
            </Button>
          </div>
          <Button size="sm" variant="outline" onClick={() => setShowSecrets(s => !s)}>
            {showSecrets ? <><EyeOff className="w-4 h-4 mr-1" />Hafenina</> : <><Eye className="w-4 h-4 mr-1" />Code</>}
          </Button>
        </div>

        {/* Block / Unblock TOUT les comptes (admin 0345023006 ihany no afaka manao) */}
        <div className="card-felt rounded-2xl p-3 mb-4 flex flex-col sm:flex-row gap-2">
          <Button
            variant="destructive"
            className="flex-1 font-bold"
            onClick={() => { setBlockAllOpen(true); setBlockAllPin(""); }}
          >
            🔒 Bloqué tout le compte
          </Button>
          <Button
            className="flex-1 font-bold bg-green-600 hover:bg-green-700 text-white"
            onClick={() => { setUnblockAllOpen(true); setUnblockAllPin(""); }}
          >
            🔓 Débloquer tout le compte
          </Button>
        </div>

        <div className="card-felt rounded-2xl p-3 mb-4 border border-destructive/30 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-destructive flex items-center gap-1.5"><ShieldAlert className="w-4 h-4" />Bloqué le jeu</p>
              <p className="text-[10px] text-muted-foreground">Sakanana vetivety ny création/entrée room raha misy olana. Wallet tsy kitihina.</p>
            </div>
            <PasswordInput
              
              inputMode="numeric"
              maxLength={6}
              value={gameBlockPin}
              onChange={(e) => setGameBlockPin(e.target.value)}
              placeholder="Code"
              className="w-24 h-8 text-xs"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            {activeGameTypes.map((g) => {
              const blocked = !!gameBlocks[g];

              return (
                <Button
                  key={g}
                  size="sm"
                  variant={blocked ? "destructive" : "outline"}
                  className={`text-[11px] font-bold ${!blocked ? "border-green-500/50 text-green-500 hover:bg-green-500/10" : ""}`}
                  onClick={() => setGameBlock(g, !blocked)}
                >
                  {blocked ? "🔒" : "🟢"} {g === "petanque" ? "Pétanque" : g.charAt(0).toUpperCase() + g.slice(1)}
                </Button>
              );
            })}
          </div>
        </div>

        <button
          onClick={() => setShowTotal((v) => !v)}
          className="card-felt rounded-xl p-3 mb-4 w-full text-left border border-primary/30 hover:bg-primary/5 transition"
        >
          <p className="text-xs text-muted-foreground">💰 Solde mpilalao azo ampiasaina (kitiho hijery)</p>
          {showTotal ? (
            <p className="text-2xl font-display gold-text font-bold">
              {fmtAr(totalPlayerBalance ?? 0)}
            </p>
          ) : (
            <p className="text-2xl font-display gold-text font-bold tracking-widest">••••••</p>
          )}
          <p className="text-[10px] text-muted-foreground mt-1">Wallet an'ny mpilalao rehetra, nesorina ny vola mbola mihidy ao anaty lalao mandeha</p>
        </button>

        <div className="card-felt rounded-xl p-3 mb-4 border border-amber-500/30">
          <p className="text-xs text-muted-foreground">🔒 Vola voafihina amin'ny lalao mandeha (cash_pool)</p>
          <p className="text-xl font-display gold-text font-bold">{fmtAr(lockedCashPool ?? 0)}</p>
          <p className="text-[10px] text-muted-foreground mt-1">Tsy tafiditra ao amin'ny solde mpilalao — averina amin'ny pandresy rehefa vita ny lalao</p>
        </div>

        {/* Fanazavana mazava ny calcul — mba tsy hisalasalana */}
        <div className="card-felt rounded-xl p-3 mb-4 border border-primary/20">
          <p className="text-[11px] font-bold text-primary mb-1">📊 Fanazavana calcul vola</p>
          <div className="text-[10px] text-muted-foreground space-y-1 leading-relaxed">
            <p><b>Total système</b> = Wallet mpilalao + Wallet Admin + Cash pool mihidy.</p>
            <p>Manodidina: <b className="gold-text">{fmtAr((totalPlayerBalance ?? 0) + adminBalance + (lockedCashPool ?? 0))}</b></p>
            <p>► Mitombo IHANY raha misy <b>dépôt nankatoavina</b>.</p>
            <p>► Mihena IHANY raha misy <b>retrait nankatoavina</b>.</p>
            <p>► Isaky ny lalao vita: solde mpilalao MIHENA -{`{commission}`} Ar (lasa ao amin'ny Admin), ny totalin'ny système tsy miova.</p>
          </div>
        </div>

        <Tabs defaultValue="users">
          <TabsList className="flex w-full overflow-x-auto no-scrollbar gap-1 text-[11px] justify-start">
            <TabsTrigger value="users" className="relative shrink-0 whitespace-nowrap px-3">
              Mpilalao
              {pendingUsersCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full w-5 h-5 text-[10px] flex items-center justify-center font-bold">{pendingUsersCount}</span>
              )}
            </TabsTrigger>
            <TabsTrigger value="profiles" className="relative shrink-0 whitespace-nowrap px-3">
              Profils
              {pendingProfileCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full min-w-[22px] h-[22px] px-1.5 text-[10px] flex items-center justify-center font-bold ring-2 ring-red-300 animate-pulse shadow-lg shadow-red-500/60">
                  {pendingProfileCount}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="tx" className="relative shrink-0 whitespace-nowrap px-3">
              Transactions
              {txCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-destructive rounded-full w-2.5 h-2.5" />
              )}
            </TabsTrigger>
            <TabsTrigger value="claim" className="shrink-0 whitespace-nowrap px-3">Réclamation</TabsTrigger>
            <TabsTrigger value="reset" className="shrink-0 whitespace-nowrap px-3">Reset</TabsTrigger>
            <TabsTrigger value="broadcast" className="shrink-0 whitespace-nowrap px-3">Annonce</TabsTrigger>
            <TabsTrigger value="history" className="shrink-0 whitespace-nowrap px-3">Historique</TabsTrigger>
            <TabsTrigger value="commissions" className="shrink-0 whitespace-nowrap px-3">Commission</TabsTrigger>
            <TabsTrigger value="tournoi" className="shrink-0 whitespace-nowrap px-3">🏆 Tournoi</TabsTrigger>
            <TabsTrigger value="gestionnaire" className="shrink-0 whitespace-nowrap px-3">🔐 Gestionnaire</TabsTrigger>
            <TabsTrigger value="bots" className="shrink-0 whitespace-nowrap px-3">🤖 Bots</TabsTrigger>
          </TabsList>

          {/* JOUEURS VIRTUELS (admin only) */}
          <TabsContent value="bots" className="mt-3">
            <VirtualPlayersAdmin />
          </TabsContent>



          {/* MPILALAO */}
          <TabsContent value="users" className="space-y-2 mt-3">
            <div className="card-felt rounded-xl p-3 mb-2 border-l-4 border-primary">
              <p className="text-xs text-foreground/80">👥 <b>Lisitra ny mpilalao.</b> Tsindrio ny anarana hijery ny mombamomba azy. Marika mena = miandry fakatoavana.</p>
              <div className="relative mt-2">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="ID (0001…), anarana, na numéro"
                  className="pl-9"
                />
              </div>
              <Button variant="outline" className="mt-2 w-full" onClick={downloadAllPlayersPdf} disabled={!users.length}>
                <Download className="w-4 h-4 mr-2" /> Download All Players
              </Button>
              <div className="mt-3 space-y-1.5">
                <label htmlFor="player-sort" className="text-xs font-medium text-foreground">Filaharana</label>
                <Select value={userSort} onValueChange={(value) => {
                  const option = playerSortOptions.find((option) => option.value === value);
                  if (option) setUserSort(option.value);
                }}>
                  <SelectTrigger id="player-sort" aria-label="Filaharan'ny mpilalao">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {playerSortOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {users.length === 0 && <p className="text-center text-muted-foreground py-6">Tsy mbola misy mpilalao</p>}
            {sortAdminPlayers(users
              .filter((u) => {
                const q = userSearch.trim().toLowerCase();
                if (!q) return true;
                const idStr = u.player_number != null ? String(u.player_number).padStart(4, "0") : "";
                return (
                  idStr.includes(q) ||
                  String(u.player_number ?? "").includes(q) ||
                  (u.mvola_name ?? "").toLowerCase().includes(q) ||
                  (u.phone ?? "").toLowerCase().includes(q)
                );
              }), userSort)
              .map((u) => (
              <div
                key={u.user_id}
                className="w-full card-felt rounded-xl p-3 text-sm text-left hover:bg-primary/5 transition relative"
              >
                {u.account_status === "pending" && (
                  <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full w-5 h-5 text-[10px] flex items-center justify-center font-bold">!</span>
                )}
                <button className="w-full text-left" onClick={() => setSelectedUser(u)}>
                <div className="flex items-center justify-between">
                  <p className="font-bold flex items-center gap-2">
                    <span className={`inline-block w-2 h-2 rounded-full ${u.is_online ? "bg-green-500" : "bg-muted"}`} />
                    {u.player_number != null && (
                      <span className="font-mono text-[10px] gold-text bg-primary/15 border border-primary/30 px-1.5 py-0.5 rounded">
                        #{String(u.player_number).padStart(4, "0")}
                      </span>
                    )}
                    {u.mvola_name}
                  </p>
                  <p className="gold-text font-bold text-xs">{fmtAr(u._balance ?? 0)}</p>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {u.phone} ·{" "}
                  <span className={u.account_status === "active" ? "text-green-500" : u.account_status === "blocked" ? "text-destructive" : "text-yellow-500"}>
                    {u.account_status === "pending" ? "Miandry" : u.account_status === "active" ? "Active" : "Bloqué"}
                  </span>
                </p>
                </button>
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2 h-8 w-full text-[11px]"
                  onClick={() => downloadPlayerPdf(u)}
                >
                  <Download className="w-3.5 h-3.5 mr-1.5" /> Download Player Information
                </Button>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="claim" className="space-y-3 mt-3">
            <div className="card-felt rounded-xl p-3 border-l-4 border-primary">
              <p className="text-xs text-foreground/80">📌 <b>Réclamation.</b> Dépôt na retrait administratif mivantana amin'ny compte mpilalao.</p>
            </div>
            <div className="card-felt rounded-xl p-4 space-y-3">
              <Button className="btn-gold w-full" onClick={() => setClaimOpen(true)}>
                Ouvrir Réclamation
              </Button>
              <p className="text-[11px] text-muted-foreground text-center">
                Ny opération rehetra dia voarakitra ao amin'ny historique transactions.
              </p>
            </div>
          </TabsContent>

          {/* PROFILS — pending profile change requests */}
          <TabsContent value="profiles" className="space-y-2 mt-3 max-h-[70vh] overflow-y-auto">
            <div className="card-felt rounded-xl p-3 mb-2 border-l-4 border-red-500">
              <p className="text-xs text-foreground/80">
                🔴 <b>Fanovana mombamomba miandry validation.</b> Jereo tsara ny "taloha vs vaovao" alohan'ny mankatò.
              </p>
            </div>
            <PendingProfileApprovals onChange={() => undefined} />
          </TabsContent>

          {/* TRANSACTIONS */}
          <TabsContent value="tx" className="space-y-2 mt-3">
            <div className="card-felt rounded-xl p-4 border border-destructive/40 space-y-3">
              <div>
                <p className="text-sm font-bold flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-destructive" />Blocage / Déblocage opérateur</p>
                <p className="text-[11px] text-muted-foreground mt-1">Raha voakana dia tsy afaka manao dépôt na retrait vaovao ny mpilalao amin’io opérateur io. Tsy kitihina ny solde na ny demands efa misy.</p>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                {paymentOperatorIds.map((operator) => {
                  const blocked = isPaymentOperatorBlocked(operatorBlocks, operator);
                  return (
                    <div key={operator} className={`rounded-xl border p-3 space-y-2 ${blocked ? "border-destructive bg-destructive/10" : "border-success/40 bg-success/5"}`}>
                      <div className="flex items-start gap-2">
                        {blocked ? <ShieldAlert className="w-5 h-5 shrink-0 text-destructive animate-bounce" /> : <Check className="w-5 h-5 shrink-0 text-success" />}
                        <div>
                          <p className="font-bold text-sm">{paymentOperatorLabels[operator]}</p>
                          <p role="status" className={`text-[10px] font-bold ${blocked ? "text-destructive animate-pulse" : "text-success"}`}>
                            {blocked ? paymentOperatorUnavailableMessage(operator) : "Service Disponible"}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant={blocked ? "outline" : "destructive"}
                        className="w-full text-xs"
                        disabled={operatorBlockBusy === operator}
                        onClick={() => setOperatorBlock(operator, !blocked)}
                      >
                        {blocked ? <Unlock className="w-3.5 h-3.5 mr-1" /> : <ShieldAlert className="w-3.5 h-3.5 mr-1" />}
                        {operatorBlockBusy === operator ? "Miandry..." : blocked ? `Débloquer ${paymentOperatorLabels[operator]}` : `Bloquer ${paymentOperatorLabels[operator]}`}
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="card-felt rounded-xl p-3 mb-2 border-l-4 border-primary">
              <p className="text-xs text-foreground/80">💰 <b>Transactions miandry.</b> Sokafy: Dépôt na Retrait. Hamarino tsara aloha vao Approuver.</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={txSubTab === "deposit" ? "default" : "outline"}
                onClick={() => setTxSubTab("deposit")}
                className="relative"
              >
                <ArrowDownToLine className="w-4 h-4 mr-1" />Dépôt
                {deposits.length > 0 && <span className="absolute -top-1 -right-1 bg-destructive rounded-full w-2.5 h-2.5" />}
              </Button>
              <Button
                variant={txSubTab === "withdrawal" ? "default" : "outline"}
                onClick={() => setTxSubTab("withdrawal")}
                className="relative"
              >
                <ArrowUpFromLine className="w-4 h-4 mr-1" />Retrait
                {withdrawals.length > 0 && <span className="absolute -top-1 -right-1 bg-destructive rounded-full w-2.5 h-2.5" />}
              </Button>
            </div>

            {(txSubTab === "deposit" ? deposits : withdrawals).length === 0 && (
              <p className="text-center text-muted-foreground py-6">Tsy misy en attente</p>
            )}
            {(txSubTab === "deposit" ? deposits : withdrawals).map((t) => (
              <div key={t.id} className="card-felt rounded-xl p-3 relative">
                <span className="absolute -top-1 -right-1 bg-destructive rounded-full w-2.5 h-2.5" />
                <div className="flex justify-between items-start">
                  <div className="text-sm">
                    <p className="font-bold">{t.profiles?.mvola_name}</p>
                    <p className="text-xs text-muted-foreground">Compte: {t.profiles?.phone}</p>
                    <p className="mt-1">Vola: <b className="gold-text">{fmtAr(t.amount)}</b></p>
                    {t.mvola_phone && <p className="text-xs">Numéro MVola: <b>{t.mvola_phone}</b></p>}
                    {t.mvola_reference && <p className="text-xs">Réf: <b>{t.mvola_reference}</b></p>}
                    <p className="text-[10px] text-muted-foreground mt-1">{new Date(t.created_at).toLocaleString()}</p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <Button size="sm" onClick={() => approveTx(t)} className="btn-gold"><Check className="w-4 h-4" /></Button>
                    <Button size="sm" variant="destructive" onClick={() => rejectTx(t)}><X className="w-4 h-4" /></Button>
                    <Button size="sm" variant="outline" onClick={() => deleteTx(t)} title="Suprimer"><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </div>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="reset" className="space-y-2 mt-3">
            <div className="card-felt rounded-xl p-3 mb-2 border-l-4 border-primary">
              <p className="text-xs text-foreground/80">🔑 <b>Reset PWD.</b> Demande hanovana mot de passe.</p>
            </div>
            {resets.length === 0 && <p className="text-center text-muted-foreground py-6">Tsy misy demande</p>}
            {resets.map((r) => (
              <div key={r.id} className="card-felt rounded-xl p-3">
                <p className="font-bold">{r.profiles?.mvola_name} ({r.profiles?.phone})</p>
                <p className="text-sm mt-1">{r.message}</p>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="broadcast" className="mt-3 space-y-3">
            <div className="card-felt rounded-xl p-3 border-l-4 border-primary">
              <p className="text-xs text-foreground/80">📢 <b>Annonce.</b> Hafatra alefa amin'ny mpilalao rehetra.</p>
            </div>
            <div className="card-felt rounded-xl p-4">
              <Megaphone className="w-6 h-6 text-primary mb-2" />
              <Input value={broadcast} onChange={(e) => setBroadcast(e.target.value)} placeholder="Hafatra..." />
              <Button onClick={sendBroadcast} className="btn-gold mt-2 w-full">Mandefa</Button>
            </div>
          </TabsContent>

          <TabsContent value="history" className="mt-3 space-y-2 max-h-[70vh] overflow-y-auto">
            <div className="card-felt rounded-xl p-3 mb-2 border-l-4 border-primary">
              <p className="text-xs text-foreground/80 flex items-center gap-1"><History className="w-3 h-3" /><b>Historique jeux Domino + Ludo + Pétanque.</b> Karohy araka ny Numéro Ticket, sokajy, na anaran'ny mpilalao.</p>
            </div>
            <div className="card-felt rounded-xl p-3 space-y-3 border border-destructive/30">
              <div>
                <p className="text-xs font-bold text-destructive">Annuler du jeu</p>
                <p className="text-[11px] text-muted-foreground">Colle numéro ticket, hiseho automatique ny sokajy sy ny status, dia afaka averina amin'ny mpilalao ny mise rehetra.</p>
              </div>
              <Input
                value={cancelTicketInput}
                onChange={(e) => setCancelTicketInput(e.target.value)}
                placeholder="Colle numéro ticket..."
              />
              {cancelTicketInput.trim() && (
                detectedCancelGame ? (
                  <div className="rounded-lg border border-primary/20 bg-card/40 p-3 text-xs space-y-1">
                    <p><b>Type:</b> {detectedCancelGame.game_kind === "ludo" ? "Ludo" : detectedCancelGame.game_kind === "petanque" ? "Pétanque" : "Domino"}</p>
                    <p><b>Status:</b> {detectedCancelGame.status}</p>
                    <p><b>Ticket:</b> Nº{detectedCancelGame.ticket_number}</p>
                    <p><b>Mpilalao:</b> {(detectedCancelGame._players ?? []).join(" · ")}</p>
                  </div>
                ) : (
                  <p className="text-xs text-destructive">Tsy hita io numéro ticket io.</p>
                )
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <Button
                  variant="destructive"
                  disabled={!detectedCancelGame || !["waiting", "in_progress", "blocked"].includes(detectedCancelGame.status)}
                  onClick={() => { setCancelPin(""); setCancelOpen(true); }}
                >
                  Annulé confirmer
                </Button>
                <Button
                  variant="outline"
                  className="border-destructive/50 text-destructive hover:bg-destructive/10"
                  onClick={() => { setCancelAllPin(""); setCancelAllOpen(true); }}
                >
                  Annuler jeux en cours
                </Button>
              </div>
            </div>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder="TICKET Nº na anarana..."
                className="pl-9"
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] text-muted-foreground">{filteredHistory.length} / {history.length} lalao</p>
              <Button size="sm" variant={histSelMode ? "secondary" : "outline"} className="text-[10px] h-7" onClick={() => { setHistSelMode((v) => !v); setSelHist(new Set()); }}>
                <CheckSquare className="w-3 h-3 mr-1" /> {histSelMode ? "Ajanona" : "Fantenana maro"}
              </Button>
            </div>
            {histSelMode && (
              <div className="card-felt rounded-xl p-2 flex items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 accent-destructive"
                    checked={selHist.size > 0 && selHist.size === deletableHistory.length}
                    onChange={(e) => setSelHist(e.target.checked ? new Set(deletableHistory.map((h: any) => h.id)) : new Set())}
                  />
                  Fantenana daholo ({selHist.size})
                </label>
                <Button size="sm" variant="destructive" className="text-[10px] h-7" disabled={selHist.size === 0 || bulkBusy} onClick={deleteSelectedGames}>
                  <Trash2 className="w-3 h-3 mr-1" /> Mamafa voafantina
                </Button>
              </div>
            )}
            {filteredHistory.map((h) => {
              const start = h.turn_started_at ?? h.created_at;
              const isCancelable = ["waiting", "in_progress", "blocked"].includes(h.status);
              const canDelete = h.status === "finished" || h.status === "cancelled";
              return (
                <div
                  key={h.id}
                  onClick={() => { if (histSelMode) { if (canDelete) toggleHist(h.id); } else openGameDetails(h); }}
                  className={`w-full text-left card-felt rounded-xl p-3 text-xs space-y-1 hover:bg-primary/5 transition cursor-pointer ${selHist.has(h.id) ? "ring-2 ring-destructive" : ""}`}
                >
                  <div className="flex justify-between items-start gap-2">
                    {histSelMode && canDelete && (
                      <input
                        type="checkbox"
                        className="mt-0.5 w-4 h-4 accent-destructive shrink-0"
                        checked={selHist.has(h.id)}
                        onClick={(e) => e.stopPropagation()}
                        onChange={() => toggleHist(h.id)}
                      />
                    )}
                    <p className="font-mono font-bold gold-text uppercase flex-1">{h.game_kind} · Nº{h.ticket_number}</p>
                    <span className={`px-2 py-0.5 rounded text-[10px] ${h.status === "finished" ? "bg-success/20 text-success" : h.status === "blocked" ? "bg-destructive/20 text-destructive" : "bg-muted/40"}`}>
                      {h.status}
                    </span>
                  </div>
                  <p><b>{(h._players ?? []).join(" · ")}</b></p>
                  <div className="grid grid-cols-2 gap-1">
                    <p>Mise: <b className="gold-text">{fmtAr(h.stake)}</b></p>
                    <p>Mpilalao: <b>{h.players_count ?? (h._players ?? []).length}P</b></p>
                  </div>
                  {h._reason && (
                    <p className="rounded bg-primary/10 border border-primary/30 px-2 py-1 text-[10px]">
                      Antony nandresena: <b className="gold-text">{h._reason}</b>
                    </p>
                  )}
                  {(h._rank ?? []).length > 0 && (
                    <div className="space-y-1 pt-1">
                      {(h._rank as any[]).map((r, idx) => (
                        <div key={r.user_id} className="rounded-lg border border-primary/15 bg-card/40 px-2 py-1">
                          <div className="flex justify-between gap-2">
                            <span className="font-bold">
                              {idx === 0 ? "🏆 Mandresy" : idx === 1 ? "2é" : idx === 2 ? "3é" : "4é"} — {r.name}
                            </span>
                            {r.cumulative != null && <span className="text-muted-foreground">{r.cumulative} pt</span>}
                          </div>
                          <div className="flex justify-between gap-2 text-[10px] text-muted-foreground">
                            <span>
                              Solde teo aloha: <b className="text-foreground">{r.before != null ? fmtAr(r.before) : "—"}</b>
                              {" → "}taorian'ny lalao: <b className="text-foreground">{r.after != null ? fmtAr(r.after) : "—"}</b>
                            </span>
                            {r.amount != null && (
                              <b className={r.amount >= 0 ? "text-success" : "text-destructive"}>
                                {r.amount >= 0 ? "+" : ""}{fmtAr(r.amount)}
                              </b>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {!(h._rank ?? []).length && h._winnerName && <p>🏆 Pandresy: <b className="text-success">{h._winnerName}</b></p>}

                  <p className="text-[10px] text-muted-foreground">
                    Niatomboka: {new Date(start).toLocaleString()}<br />
                    {h.finished_at && <>Niafarany: {new Date(h.finished_at).toLocaleString()}</>}
                  </p>
                  {!histSelMode && <p className="text-[10px] text-primary mt-1">▶ Tsindrio hijery filaharana...</p>}
                  {!histSelMode && (
                    <div className="pt-1" onClick={(e) => e.stopPropagation()}>
                      {isCancelable && (
                        <Button size="sm" variant="destructive" className="text-[10px] h-7" onClick={(e) => { e.stopPropagation(); setCancelTicketInput(h.ticket_number ?? ""); setCancelPin(""); setCancelOpen(true); }}>
                          Annuler
                        </Button>
                      )}
                      {canDelete && (
                        <Button size="sm" variant="outline" className="text-[10px] h-7 ml-2 border-destructive/50 text-destructive hover:bg-destructive/10" onClick={(e) => { e.stopPropagation(); deleteGame(h); }}>
                          <Trash2 className="w-3 h-3 mr-1" /> Mamafa
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {filteredHistory.length === 0 && <p className="text-center text-muted-foreground py-6">Tsy misy historique</p>}
          </TabsContent>

          {/* COMMISSIONS ADMIN */}
          <TabsContent value="commissions" className="mt-3 space-y-2 max-h-[70vh] overflow-y-auto">
            <div className="card-felt rounded-xl p-3 mb-2 border-l-4 border-amber-500">
              <p className="text-xs text-foreground/80">
                <b>Lisitra ny commission 10% azon'ny Admi</b> isaky ny lalao vita (Domino · Ludo · Pétanque).
              </p>
              <p className="text-[10px] text-muted-foreground mt-1">
                Fitambarany: <b className="gold-text">{fmtAr(commissions.reduce((s, c) => s + c.commission, 0))}</b>
                {" · "}{commissions.length} lalao
              </p>
            </div>
            {commissions.map((c) => (
              <div key={`${c.game_kind}-${c.id}`} className="card-felt rounded-xl p-3 text-xs space-y-1">
                <div className="flex justify-between items-start">
                  <p className="font-mono font-bold gold-text uppercase">{c.game_kind} · Nº{c.ticket_number}</p>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-600 font-bold">
                    +{fmtAr(c.commission)}
                  </span>
                </div>
                <p><b>{(c.players ?? []).join(" · ")}</b></p>
                <p>
                  Mise: <b>{fmtAr(c.stake)}</b> × {c.players_count} mpilalao
                  {" → "}10% = <b className="gold-text">{fmtAr(c.commission)}</b>
                </p>
                {c.winner && <p>🏆 Pandresy: <b className="text-success">{c.winner}</b></p>}
                <p className="text-[10px] text-muted-foreground">
                  {c.finished_at ? new Date(c.finished_at).toLocaleString() : ""}
                </p>
              </div>
            ))}
            {commissions.length === 0 && (
              <p className="text-center text-muted-foreground py-6">Tsy mbola misy commission</p>
            )}
          </TabsContent>

          {/* TOURNOI DU SEMAINE */}
          <TabsContent value="tournoi" className="mt-3 max-h-[70vh] overflow-y-auto">
            <TournamentAdmin />
          </TabsContent>

          {/* GESTIONNAIRE — Mot de passe oublié */}
          <TabsContent value="gestionnaire" className="mt-3 max-h-[70vh] overflow-y-auto">
            <div className="card-felt rounded-xl p-3 mb-2 border-l-4 border-amber-500">
              <p className="text-xs text-foreground/80">
                🔐 <b>Gestionnaire mot de passe.</b> Demandes mot de passe oublié — Mot de passe sy PIN ny olona mipoitra eto en temps réel.
              </p>
            </div>
            <PasswordRecoveryAdmin />
          </TabsContent>
        </Tabs>
      </div>

      {/* DETAILS LALAO — filaharan'ny vato napetraka */}
      <Dialog open={!!selectedGame} onOpenChange={(o) => !o && setSelectedGame(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="gold-text font-mono">Nº{selectedGame?.ticket_number}</DialogTitle>
          </DialogHeader>
          {selectedGame && (
            <div className="space-y-2 text-sm">
              <Row label="Sokajy" value={selectedGame.game_kind === "ludo" ? "Ludo" : selectedGame.game_kind === "petanque" ? "Pétanque" : "Domino"} />
              <Row label="Mpilalao" value={(selectedGame._players ?? []).join(" · ")} />
              <Row label="Mise" value={fmtAr(selectedGame.stake)} />
              <Row label="Pandresy" value={selectedGame._winnerName ?? "—"} />
              <Row label="Status" value={selectedGame.status} />
              <Row label="Niatomboka" value={new Date(selectedGame.turn_started_at ?? selectedGame.created_at).toLocaleString()} />
              <Row label="Niafarany" value={selectedGame.finished_at ? new Date(selectedGame.finished_at).toLocaleString() : "—"} />
              {selectedGame.game_kind === "domino" && <div className="pt-2">
                <p className="text-xs font-bold gold-text mb-2">Filaharan'ny vato napetraka ({gameMoves.length}) — flèche = lafiny nametrahana</p>
                <div className="max-h-72 overflow-y-auto space-y-1">
                  {gameMoves.length === 0 && <p className="text-[11px] text-muted-foreground text-center py-3">Tsy misy hetsika voarakitra</p>}
                  {gameMoves.map((m, i) => {
                    const piece = m.piece as { tile?: [number, number]; flipped?: boolean } | null;
                    const tile = piece?.tile;
                    const playerName = (selectedGame._players ?? [])[m.player_id === selectedGame.player1_id ? 0 : m.player_id === selectedGame.player2_id ? 1 : 2] ?? "?";
                    const prevPlayer = i > 0 ? (selectedGame._players ?? [])[gameMoves[i-1].player_id === selectedGame.player1_id ? 0 : gameMoves[i-1].player_id === selectedGame.player2_id ? 1 : 2] : null;
                    return (
                      <div key={m.id} className="flex items-center gap-2 rounded-lg border border-primary/20 p-2 bg-card/40">
                        <span className="text-[10px] font-mono text-muted-foreground w-6">{i + 1}.</span>
                        {tile ? <DominoTile a={tile[0]} b={tile[1]} size="sm" horizontal /> : <span className="text-xs">—</span>}
                        <div className="flex-1 text-[11px]">
                          <p className="font-bold">
                            {prevPlayer && <span className="text-muted-foreground font-normal">{prevPlayer} → </span>}
                            {playerName}
                          </p>
                          <p className="text-muted-foreground">
                            {m.side === "left" ? "⬅ napetraka havia" : m.side === "right" ? "napetraka havanana ➡" : "—"}
                            {(m.piece as any)?.auto ? " · ⏱ auto (timeout)" : ""}
                            {" · "}
                            {new Date(m.created_at).toLocaleTimeString(undefined, { hour12: false })}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>}
              {selectedGame.game_kind === "ludo" && selectedGame._ludoState && (
                <div className="pt-2">
                  <p className="text-xs font-bold gold-text mb-2">VAR — État farany Ludo</p>
                  <div className="rounded-lg border border-primary/20 p-2 bg-card/40 text-[11px] space-y-1">
                    <p>Seat amperinasa: <b>{selectedGame._ludoState.current_turn_seat}</b> · Dice farany: <b>{selectedGame._ludoState.last_dice ?? "—"}</b></p>
                    <p>Mpilalao: <b>{(selectedGame._players ?? []).join(" · ")}</b></p>
                    <details>
                      <summary className="cursor-pointer text-primary">Pawns (JSON)</summary>
                      <pre className="text-[10px] whitespace-pre-wrap break-all max-h-48 overflow-y-auto">{JSON.stringify(selectedGame._ludoState.pawns, null, 2)}</pre>
                    </details>
                  </div>
                </div>
              )}
              {selectedGame.game_kind === "petanque" && selectedGame._petState && (
                <div className="pt-2">
                  <p className="text-xs font-bold gold-text mb-2">VAR — État farany Pétanque</p>
                  <div className="rounded-lg border border-primary/20 p-2 bg-card/40 text-[11px] space-y-1">
                    <p>Score: <b>P1 {selectedGame._petState.score_p1} — P2 {selectedGame._petState.score_p2}</b> · Round: <b>{selectedGame._petState.round_number}</b></p>
                    <details>
                      <summary className="cursor-pointer text-primary">Balls + Jack (JSON)</summary>
                      <pre className="text-[10px] whitespace-pre-wrap break-all max-h-48 overflow-y-auto">{JSON.stringify(selectedGame._petState.state, null, 2)}</pre>
                    </details>
                  </div>
                </div>
              )}
              {selectedGame._verify && (
                <div className="pt-2">
                  <p className="text-xs font-bold gold-text mb-1">Fanamarinana calcul</p>
                  <div className={`rounded-lg border p-2 text-[11px] ${selectedGame._verify.commission_ok && selectedGame._verify.pot_ok ? "border-success/40 bg-success/5" : "border-destructive/40 bg-destructive/5"}`}>
                    <p>Commission attendue: <b>{fmtAr(selectedGame._verify.expected_commission)}</b> · réelle: <b>{fmtAr(selectedGame._verify.actual_commission ?? 0)}</b> {selectedGame._verify.commission_ok ? "✓" : "✗"}</p>
                    <p>Pot attendu: <b>{fmtAr(selectedGame._verify.expected_pot)}</b> · payé: <b>{fmtAr(selectedGame._verify.pot_paid ?? 0)}</b> {selectedGame._verify.pot_ok ? "✓" : "✗"}</p>
                  </div>
                </div>
              )}
              {(selectedGame.status === "finished" || selectedGame.status === "cancelled") && (
                <Button variant="outline" className="w-full mt-3 border-destructive/50 text-destructive hover:bg-destructive/10" onClick={() => deleteGame(selectedGame)}>
                  <Trash2 className="w-4 h-4 mr-1" /> Mamafa ny tantaran'ity lalao ity
                </Button>
              )}
              <Button
                variant="outline"
                className="w-full mt-2 border-primary/50 text-primary hover:bg-primary/10"
                onClick={async () => {
                  const kind = selectedGame.game_kind;
                  const url = `${window.location.origin}/replay/${kind}/${selectedGame.id}`;
                  const movesText = kind === "domino" ? gameMoves.map((m, i) => {
                    const piece = m.piece as any;
                    const tile = piece?.tile;
                    const pName = (selectedGame._players ?? [])[m.player_id === selectedGame.player1_id ? 0 : m.player_id === selectedGame.player2_id ? 1 : 2] ?? "?";
                    return `${i + 1}. ${pName} → [${tile?.[0]}|${tile?.[1]}] ${m.side === "left" ? "⬅" : "➡"}`;
                  }).join("\n") : "";
                  const summary =
                    `🎴 ${kind?.toUpperCase()} · Nº${selectedGame.ticket_number}\n` +
                    `Mpilalao: ${(selectedGame._players ?? []).join(" · ")}\n` +
                    `Mise: ${fmtAr(selectedGame.stake)}\n` +
                    `🏆 Pandresy: ${selectedGame._winnerName ?? "—"}\n` +
                    `Status: ${selectedGame.status}\n` +
                    (movesText ? `\n— Filaharana —\n${movesText}\n` : "") +
                    `\n🔗 ${url}`;
                  try {
                    if (navigator.share) {
                      await navigator.share({ title: `Tatara lalao Nº${selectedGame.ticket_number}`, text: summary });
                    } else {
                      await navigator.clipboard.writeText(summary);
                      toast.success("Voakopia — azonao apetaka any amin'ny reseau sociaux");
                    }
                  } catch {
                    try {
                      await navigator.clipboard.writeText(summary);
                      toast.success("Voakopia ny tatara");
                    } catch {
                      toast.error("Tsy nahomby ny fanakopiana");
                    }
                  }
                }}
              >
                <Share2 className="w-4 h-4 mr-1" /> Hizara ity tatara ity
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={cancelOpen} onOpenChange={(o) => !o && setCancelOpen(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Annuler du jeu</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <p className="text-muted-foreground">Annulation administrative: tsimisy resy, tsimisy pandresy, miverina avokoa ny mise ary esorina koa ny commission 10%.</p>
            <Row label="Ticket" value={detectedCancelGame?.ticket_number ? `Nº${detectedCancelGame.ticket_number}` : cancelTicketInput || "—"} mono />
            <Row label="Sokajy" value={detectedCancelGame ? (detectedCancelGame.game_kind === "ludo" ? "Ludo" : detectedCancelGame.game_kind === "petanque" ? "Pétanque" : "Domino") : "—"} />
            <Row label="Status" value={detectedCancelGame?.status ?? "—"} />
            <PasswordInput inputMode="numeric" maxLength={6} value={cancelPin} onChange={(e) => setCancelPin(e.target.value)} placeholder="Codé ADMINISTRATIF" />
            <DialogFooter>
              <Button variant="outline" onClick={() => setCancelOpen(false)}>Annuler</Button>
              <Button variant="destructive" disabled={!detectedCancelGame} onClick={cancelGameByTicket}>OK voafafa avy hatrany</Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={claimOpen} onOpenChange={(o) => { if (!o) setClaimOpen(false); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Réclamation — dépôt / retrait</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <p className="text-muted-foreground">
              Safidio ny compte, dia soraty ny montant miaraka amin'ny <b>+</b> (dépôt) na <b>-</b> (retrait). Ohatra: <code>+5000</code> na <code>-5000</code>.
            </p>
            <select
              value={claimUserId}
              onChange={(e) => setClaimUserId(e.target.value)}
              className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">Safidio ny mpilalao...</option>
              {users.map((u) => (
                <option key={u.user_id} value={u.user_id}>
                  {u.player_number != null ? `#${String(u.player_number).padStart(4, "0")} · ` : ""}{u.mvola_name} · {u.phone} · {fmtAr(u._balance ?? 0)}
                </option>
              ))}
            </select>
            <Input
              type="text"
              inputMode="text"
              value={claimAmount}
              onChange={(e) => setClaimAmount(e.target.value)}
              placeholder="+5000 na -5000"
              className={
                claimAmount.trim().startsWith("-")
                  ? "border-destructive text-destructive font-bold"
                  : claimAmount.trim().startsWith("+")
                  ? "border-green-500 text-green-600 font-bold"
                  : ""
              }
            />
            <Textarea
              value={claimNote}
              onChange={(e) => setClaimNote(e.target.value)}
              rows={3}
              placeholder="Antony / fanamarihana"
            />
            <PasswordInput
              
              inputMode="numeric"
              maxLength={6}
              value={claimPin}
              onChange={(e) => setClaimPin(e.target.value)}
              placeholder="Codé ADMINISTRATIF"
            />
            {claimUserId && (
              <div className="rounded-lg border border-primary/20 bg-card/40 p-3 text-xs">
                {(() => {
                  const u = users.find((x) => x.user_id === claimUserId);
                  const raw = claimAmount.replace(/\s/g, "");
                  const signed = Number(raw);
                  const amount = Math.abs(signed || 0);
                  const isWithdraw = raw.startsWith("-");
                  const before = Number(u?._balance ?? 0);
                  const after = isWithdraw ? before - amount : before + amount;
                  return (
                    <>
                      <p><b>Compte:</b> {u?.mvola_name ?? "—"}</p>
                      <p><b>Solde avant:</b> {fmtAr(before)}</p>
                      <p><b>Opération:</b> <span className={isWithdraw ? "text-destructive font-bold" : "text-green-600 font-bold"}>{isWithdraw ? `− ${fmtAr(amount)} (Retrait)` : `+ ${fmtAr(amount)} (Dépôt)`}</span></p>
                      <p><b>Solde après:</b> <span className={after < 0 ? "text-destructive" : "gold-text"}>{fmtAr(after)}</span></p>
                    </>
                  );
                })()}
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setClaimOpen(false)}>Annuler</Button>
              <Button
                className={!claimAmount.trim().startsWith("-") ? "btn-gold" : ""}
                variant={claimAmount.trim().startsWith("-") ? "destructive" : "default"}
                onClick={submitClaimAdjustment}
              >
                Confirmer
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={cancelAllOpen} onOpenChange={(o) => !o && setCancelAllOpen(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Annuler tous les jeux en cours</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <p className="text-muted-foreground">Foanana daholo ny Domino sy Ludo mbola mandeha na miandry amin'izao fotoana izao, ary averina amin'ny mpilalao tsirairay ny volany.</p>
            <PasswordInput inputMode="numeric" maxLength={6} value={cancelAllPin} onChange={(e) => setCancelAllPin(e.target.value)} placeholder="Codé ADMINISTRATIF" />
            <DialogFooter>
              <Button variant="outline" onClick={() => setCancelAllOpen(false)}>Annuler</Button>
              <Button variant="destructive" onClick={cancelAllActiveGames}>Confirmer</Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={blockAllOpen} onOpenChange={(o) => !o && setBlockAllOpen(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-destructive">🔒 Bloqué tout le compte</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <p className="text-muted-foreground">Hosakanana daholo ny compte mpilalao rehetra eto amin'ny app (afa-tsy ny compte administratif). Tsy hisy afaka miditra intsony.</p>
            <PasswordInput inputMode="numeric" maxLength={6} value={blockAllPin} onChange={(e) => setBlockAllPin(e.target.value)} placeholder="Codé ADMINISTRATIF" />
            <DialogFooter>
              <Button variant="outline" onClick={() => setBlockAllOpen(false)}>Hialana</Button>
              <Button variant="destructive" onClick={blockAllAccounts}>Hamarino — Sakàno daholo</Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={unblockAllOpen} onOpenChange={(o) => !o && setUnblockAllOpen(false)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-green-500">🔓 Débloquer tout le compte</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <p className="text-muted-foreground">Hosokafana daholo ny compte mpilalao voasakana rehetra. Afaka miverina milalao avokoa izy ireo.</p>
            <PasswordInput inputMode="numeric" maxLength={6} value={unblockAllPin} onChange={(e) => setUnblockAllPin(e.target.value)} placeholder="Codé ADMINISTRATIF" />
            <DialogFooter>
              <Button variant="outline" onClick={() => setUnblockAllOpen(false)}>Hialana</Button>
              <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={unblockAllAccounts}>Hamarino — Sokafy daholo</Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      {/* DETAILS MODAL */}
      <Dialog open={!!selectedUser} onOpenChange={(o) => !o && setSelectedUser(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="gold-text">Profil mpilalao</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-2 text-sm">
              {selectedUser.selfie_url && (
                <div className="flex justify-center mb-2">
                  <a href={selectedUser.selfie_url} target="_blank" rel="noreferrer">
                    <img
                      src={selectedUser.selfie_url}
                      alt="selfie"
                      className="w-32 h-32 rounded-xl object-cover border-2 border-primary/50 shadow-lg"
                    />
                  </a>
                </div>
              )}
              <Row label="Nom utilisateur" value={selectedUser.mvola_name} />
              <Row label="Numéro téléphone" value={<PhoneActions phone={selectedUser.phone} />} />
              <Row label="Date de naissance" value={selectedUser.birth_date ?? "—"} />
              <Row label="Sexe" value={
                selectedUser.gender === "male" ? "LAHY" :
                selectedUser.gender === "female" ? "VAVY" :
                selectedUser.gender === "other" ? "HAFA" : "—"
              } />
              <Row label="Solde" value={fmtAr(selectedUser._balance ?? 0)} />
              <Row label="Situation" value={
                selectedUser.account_status === "pending" ? "Miandry fakatoavana" :
                selectedUser.account_status === "active" ? "✓ Approuvé" : "✗ Bloqué"
              } />
              <Row label="En ligne" value={selectedUser.is_online ? "🟢 Oui" : "⚫ Non"} />

              {/* Historique transactions an'ity mpilalao ity */}
              <div className="pt-3">
                <p className="text-xs font-bold gold-text mb-1 flex items-center gap-1"><History className="w-3 h-3" />Historique Transactions</p>
                <div className="max-h-60 overflow-y-auto space-y-1">
                  {allTx.filter((t) => t.user_id === selectedUser.user_id).length === 0 && (
                    <p className="text-[11px] text-muted-foreground text-center py-2">Tsy mbola misy</p>
                  )}
                  {allTx.filter((t) => t.user_id === selectedUser.user_id).map((t) => (
                    <div key={t.id} className="rounded-lg border border-primary/20 p-2 text-[11px] bg-card/40">
                      <div className="flex justify-between items-center">
                        <span className="font-bold uppercase">
                          {t.type === "deposit" ? <span className="text-green-500">Dépôt</span> : <span className="text-yellow-500">Retrait</span>}
                          {" · "}
                          {t.status === "approved" ? <span className="text-success">Accepté ✓</span> : <span className="text-destructive">Refusé ✗</span>}
                        </span>
                        <span className="gold-text font-bold">{fmtAr(t.amount)}</span>
                      </div>
                      <p className="text-muted-foreground mt-0.5">
                        {t.processed_at ? new Date(t.processed_at).toLocaleString(undefined, { hour12: false }) : "—"}
                      </p>
                      <p className="text-muted-foreground">
                        Par: <b className="text-foreground">{adminNames[t.processed_by] ?? "Admin"}</b>
                        {t.mvola_reference && <> · Réf: <b className="text-foreground">{t.mvola_reference}</b></>}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {selectedUser.account_status === "pending" && (
                <div className="flex gap-2 pt-3">
                  <Button className="btn-gold flex-1" onClick={() => approveUser(selectedUser.user_id)}>
                    <UserCheck className="w-4 h-4 mr-1" />APPROUVER
                  </Button>
                  <Button variant="destructive" className="flex-1" onClick={() => { setRejectFor(selectedUser); setRejectMsg(""); }}>
                    <X className="w-4 h-4 mr-1" />REFUSER
                  </Button>
                </div>
              )}
              {selectedUser.account_status === "active" && (
                <Button variant="destructive" className="w-full mt-3" onClick={() => { setRejectFor(selectedUser); setRejectMsg(""); }}>
                  <X className="w-4 h-4 mr-1" />Bloquer + hafatra
                </Button>
              )}
              {selectedUser.account_status === "blocked" && (
                <Button className="btn-gold w-full mt-3" onClick={() => unblockUser(selectedUser.user_id)}>
                  <Unlock className="w-4 h-4 mr-1" />Débloquer
                </Button>
              )}
              <Button variant="outline" className="w-full mt-2 border-destructive/50 text-destructive hover:bg-destructive/10" onClick={() => { setResetTarget(selectedUser); setResetPin(""); }}>
                <RotateCcw className="w-4 h-4 mr-1" />Réinitialiser solde (PIN)
              </Button>
              <Button
                variant="outline"
                className="w-full mt-2 border-destructive/60 text-destructive hover:bg-destructive/10"
                onClick={async () => {
                  const pin = window.prompt("Fanamafisana administratif hamafa historique an'i " + (selectedUser.mvola_name || "") + " ?\n\n• Lalao vita/canceled\n• Hafatra rehetra (chat + lobby)\n• Transactions efa vita (pending sy solde wallet TSY kitihina)");
                  if (!pin) return;
                  const { data, error } = await supabase.rpc("admin_clear_user_history", {
                    _user_id: selectedUser.user_id,
                    _admin_pin: pin,
                  });
                  if (error) { toast.error(error.message); return; }
                  const r: any = data ?? {};
                  toast.success(
                    `Voafafa: ${r.games ?? 0} domino, ${r.ludo ?? 0} ludo, ${r.petanque ?? 0} pétanque, ${r.chat_messages ?? 0} hafatra, ${r.transactions ?? 0} transactions`,
                    { duration: 6000 }
                  );
                }}
              >
                <Trash2 className="w-4 h-4 mr-1" />Mamafa historique (lalao + hafatra + tx)
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* RESET BALANCE — mila PIN admin */}
      <Dialog open={!!resetTarget} onOpenChange={(o) => !o && setResetTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Réinitialiser solde — {resetTarget?.mvola_name}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">Ny solde dia hiverina 0 Ar. Ampidiro ny PIN administratif hanamafisana.</p>
          <PasswordInput inputMode="numeric" maxLength={6} value={resetPin} onChange={(e) => setResetPin(e.target.value)} placeholder="PIN" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetTarget(null)}>Aoka</Button>
            <Button variant="destructive" onClick={submitReset}>Hamafa solde</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* RESET COMMISSION ADMIN — mila PIN admin */}
      <Dialog open={commissionResetOpen} onOpenChange={(o) => { if (!o) { setCommissionResetOpen(false); setCommissionPin(""); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Réinitialiser solde commission</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Ny solde Wallet Admin (commission) dia hiverina 0 Ar. Ampidiro ny PIN administratif hanamafisana.
          </p>
          <PasswordInput
            
            inputMode="numeric"
            maxLength={6}
            value={commissionPin}
            onChange={(e) => setCommissionPin(e.target.value)}
            placeholder="PIN"
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => { setCommissionResetOpen(false); setCommissionPin(""); }}>Annulé</Button>
            <Button variant="destructive" onClick={submitCommissionReset}>Confirmer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* REJECT WITH MESSAGE */}
      <Dialog open={!!rejectFor} onOpenChange={(o) => !o && setRejectFor(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hafatra hanazavana ny antony</DialogTitle>
          </DialogHeader>
          <Textarea
            value={rejectMsg}
            onChange={(e) => setRejectMsg(e.target.value)}
            placeholder="Ohatra: Mbola tsy feno taona ianao... na anarana MVola tsy mifanaraka..."
            rows={5}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectFor(null)}>Aoka</Button>
            <Button variant="destructive" onClick={submitReject}>
              <MessageSquare className="w-4 h-4 mr-1" />Mandefa + Refuser
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: any; mono?: boolean }) {
  return (
    <div className="flex justify-between border-b border-primary/10 py-1.5">
      <span className="text-muted-foreground text-xs">{label}</span>
      <span className={`font-bold text-right ${mono ? "font-mono" : ""}`}>{value}</span>
    </div>
  );
}
