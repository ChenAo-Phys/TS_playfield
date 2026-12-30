/**
 * The AI's fixed configuration: one network, one search, full strength (CLAUDE.md: "the single
 * highest-rated model and weights on the leaderboard"; docs/ARCHITECTURE.md "AI").
 *
 * Network  E9-A53-R219-S45@32000M+(S45,46,47)@32400..32800M (the "wide" A53 run's seed soup: per-side
 *          networks, 512 / 960 wide), DeepStruggle (MIT). Self-hosted in public/models/ (fetched by
 *          scripts/fetch-model.sh) with Hugging Face at a pinned commit as the fallback. Either way the
 *          bytes must hash to MODEL_SHA256 or they are refused. It reads obs_features 112652 (headline_reveal,
 *          opp_event_gated, uncapped_deficit, honest_context, relative_effects, own_known, coup_loss_slot), which
 *          needs the E9 engine (vendor/DeepStruggle at ea99e1f or later).
 * Search   the network's leaderboard rollout player, the raced 64-world rollout root with keyedev chance.
 */
import type { AiConfig } from "../game/contract";

/** What the network is called on the leaderboard and in its ONNX metadata (ts.label). */
export const MODEL_LABEL = "E9-A53-R219-S45@32000M+(S45,46,47)@32400..32800M";
/** The served file name in public/models/ (URL-safe; scripts/fetch-model.sh writes it). */
export const MODEL_FILE = "ds-e9-a53-r219-soup-181c90ae.onnx";
export const MODEL_SHA256 = "181c90ae611134f07702f2e1135983dadd934fbb4942b190b3201b6d00734518";
/** Exact size of the file, used for download progress when the server sends no Content-Length. */
export const MODEL_BYTES = 26_050_941;

export const MODEL_HF_REPO = "mihaild/deepstruggle";
/** A commit, not `main`: a branch on Hugging Face moves. */
export const MODEL_HF_REVISION = "47f1d1ef1d8b1bb7ad085ed295d559352ccf4686";
export const MODEL_HF_PATH = "_models/E9-A53-R219-S45@32000M+(S45,46,47)@32400..32800M.onnx";

/** Port of DS hf_catalog.ts `hfFileUrl`: each path segment URL-encoded. */
export function hfFileUrl(repo: string, revision: string, path: string): string {
  return `https://huggingface.co/${repo}/resolve/${encodeURIComponent(revision)}/${path.split("/").map(encodeURIComponent).join("/")}`;
}

/** The self-hosted copy, under the site's base path (`/TS_playfield/` in production). */
export const MODEL_URL = `${import.meta.env.BASE_URL}models/${MODEL_FILE}`;
/** Hugging Face at the pinned commit, tried when the self-hosted copy cannot be fetched or fails the hash. */
export const MODEL_HF_URL = hfFileUrl(MODEL_HF_REPO, MODEL_HF_REVISION, MODEL_HF_PATH);

/**
 * Leaderboard #1 of the E9 epoch (2026-12-29; anchor scale 1771 ± 6, Playdek estimate 1894 ± 84): the network
 * above with rollout(k=4, worlds=64, horizon=4, rule=z2, stop=earlier, leaf=own, chance=keyedev, aligned, box4,
 * race=16), the same search as DeepStruggle's site levels. No belief over the opponent's hand: the leaderboard
 * has no belief player for this network. Every AI decision with two or more legal moves is one such search.
 */
export const SEARCH = "rollout:4:64:4:z2:earlier:own:keyedev:aligned:box4:race16";

/**
 * Every AI decision takes at least this long, so a fast answer (a near-forced choice, a reused
 * belief) tells the human nothing, and the board can follow one placement at a time.
 */
export const MIN_DELAY_MS = 600;

/**
 * Decisions whose mere existence is hidden information: Blockade (10), Missile Envy (49) and Latin
 * American Debt Crisis (95) ask the player whether to discard / which card to give. The AI pads these
 * to a delay drawn from its own recent search times (src/ai/index.ts), and the controller should pad
 * the AI's auto-played answers at these nodes the same way (`AiPlayerHandle.thinkingDelayMs`).
 */
export const SENSITIVE_RESOLVING_CARDS: readonly number[] = [10, 49, 95];

export const AI_CONFIG: AiConfig = {
  modelUrl: MODEL_URL,
  modelSha256: MODEL_SHA256,
  search: SEARCH,
  minDelayMs: MIN_DELAY_MS,
};
