import { Bot, UserRound } from "lucide-react";
import { cn } from "../../utils/format.js";

export default function AiMessage({ message }) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex gap-3", isUser && "flex-row-reverse")}>
      <span
        className={cn(
          "grid h-8 w-8 shrink-0 place-items-center rounded-xl border",
          isUser
            ? "border-white/10 bg-white/[0.05] text-muted"
            : "border-violetGlow/30 bg-violetGlow/10 text-violetGlow-soft",
        )}
      >
        {isUser ? (
          <UserRound className="h-4 w-4" />
        ) : (
          <Bot className="h-4 w-4" />
        )}
      </span>
      <div
        className={cn(
          "max-w-[85%] [overflow-wrap:anywhere] rounded-2xl px-4 py-3 text-sm leading-relaxed",
          isUser
            ? "rounded-tr-sm bg-white/[0.06] text-body"
            : "rounded-tl-sm border border-violetGlow/20 bg-violetGlow/[0.07] text-body",
        )}
      >
        {message.text}
        {!isUser && message.grounded && (
          <p className="mt-2 text-[10px] uppercase tracking-wider text-violetGlow-soft">
            Answer checked against stored match data
          </p>
        )}
        {message.error && (
          <p className="mt-2 text-[10px] text-danger">Temporary data error</p>
        )}
      </div>
    </div>
  );
}
