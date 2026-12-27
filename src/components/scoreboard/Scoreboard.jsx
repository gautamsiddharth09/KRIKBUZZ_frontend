import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, Crosshair, Gauge, Target } from "lucide-react";
import { useAppSelector } from "../../store/hooks.js";
import {
  makeSelectRecentBalls,
  makeSelectScoreboard,
} from "../../store/selectors.js";
import { formatOvers, requiredRunRate } from "../../utils/format.js";
import { Card } from "../common/Card.jsx";
import LiveIndicator from "../match/LiveIndicator.jsx";
import ScoreStat from "./ScoreStat.jsx";
import BattingPanel from "./BattingPanel.jsx";
import BowlingPanel from "./BowlingPanel.jsx";
import PartnershipBar from "./PartnershipBar.jsx";
import LastSixBalls from "./LastSixBalls.jsx";
import RunRateChart from "./RunRateChart.jsx";

export default function Scoreboard({ match }) {
  const matchId = match?.matchId || "demo";
  const selectBoard = useMemo(() => makeSelectScoreboard(matchId), [matchId]);
  const selectBalls = useMemo(
    () => makeSelectRecentBalls(matchId, 30),
    [matchId],
  );
  const board = useAppSelector(selectBoard);
  const balls = useAppSelector(selectBalls);
  const matchState = useAppSelector((state) => state.match.selectedMatch);

  const runs = board.runs;
  const wickets = board.wickets;
  const overs = formatOvers(board.legalBalls);
  const rrr = board.target
    ? requiredRunRate(board.target, runs, board.legalBalls)
    : null;
  // Prefer the match passed to this component so the homepage featured board
  // works even when no match has been selected in MatchCentrePage yet.
  const bowlers = match?.bowlers || matchState?.bowlers || [];
  const batsmen = match?.currentBatsmen || matchState?.currentBatsmen || [];
  const bowler = match?.currentBowler || matchState?.currentBowler;
  const partnership = match?.partnership || matchState?.partnership;

  return (
    <Card className="relative overflow-hidden p-0">
      <div className="stadium-grid pointer-events-none absolute inset-x-0 top-0 h-52" />
      <div className="relative border-b border-white/[0.06] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow">· Innings {board.innings}</p>
            <p className="mt-1.5 font-display text-lg font-bold text-body">
              {match?.teams?.a?.name}
              <span className="mx-2 text-muted">vs</span>
              {match?.teams?.b?.name}
            </p>
          </div>
          <LiveIndicator />
        </div>

        <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-3">
          <div>
            <AnimatePresence mode="popLayout">
              <motion.div
                key={`${runs}-${wickets}`}
                initial={{ opacity: 0.4, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="font-display text-5xl font-extrabold leading-none tracking-tight text-gradient-lime sm:text-7xl"
              >
                {runs}
                <span className="text-3xl text-muted sm:text-5xl">
                  /{wickets}
                </span>
              </motion.div>
            </AnimatePresence>
            <p className="mt-2 font-mono text-sm text-muted">{overs} overs</p>
          </div>

          <div className="grid w-full grid-cols-3 gap-2 sm:flex sm:w-auto sm:gap-2 sm:pb-1">
            <ScoreStat
              label="Run rate"
              value={board.runRate.toFixed(2)}
              accent="lime"
              hint="runs / over"
            />
            {board.target ? (
              <ScoreStat
                label="Target"
                value={board.target}
                accent="warning"
                hint={`Need ${Math.max(0, board.target - runs)}`}
              />
            ) : (
              <ScoreStat
                label="Last over"
                value={board.lastOverRuns ?? "—"}
                hint="runs"
              />
            )}
            {rrr !== null && (
              <ScoreStat
                label="Req. rate"
                value={rrr.toFixed(2)}
                accent="danger"
                hint="to win"
              />
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-2">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Crosshair className="h-4 w-4 text-lime" aria-hidden="true" />
            <h3 className="eyebrow">Batting</h3>
          </div>
          <BattingPanel batsmen={batsmen} />
          <div className="mt-4">
            <PartnershipBar partnership={partnership} />
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center gap-2">
            <Gauge className="h-4 w-4 text-violetGlow" aria-hidden="true" />
            <h3 className="eyebrow">Bowling</h3>
          </div>
          <BowlingPanel bowler={bowler} figures={bowlers} />
        </div>
      </div>

      <div className="grid gap-5 border-t border-white/[0.06] p-5 sm:p-6 lg:grid-cols-2">
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="eyebrow">Last six balls</h3>
            <span className="font-mono text-[10px] text-muted">
              seq {board.lastSeq}
            </span>
          </div>
          <LastSixBalls balls={balls} />
        </div>
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Activity className="h-4 w-4 text-lime" aria-hidden="true" />
            <h3 className="eyebrow">Run rate trend</h3>
          </div>
          <RunRateChart balls={balls} />
        </div>
      </div>

      {board.target && (
        <div className="flex items-center gap-2 border-t border-white/[0.06] px-5 py-3 text-xs text-muted sm:px-6">
          <Target className="h-4 w-4 text-warning" aria-hidden="true" />
          Chase on: {runs}/{wickets} after {overs} overs —{" "}
          {Math.max(0, board.target - runs)} runs needed.
        </div>
      )}
    </Card>
  );
}
