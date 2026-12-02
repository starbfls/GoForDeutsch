import { useState } from "react";
import { ArrowRight, MessageCircle, X } from "lucide-react";
import Mia from "@/components/Mia";
import { mapGreeting, mapRecommendation, nextDestination } from "./dialogue";
import "./companion.css";

export default function MapCompanion({ game }) {
  const [open, setOpen] = useState(false);
  const destination = nextDestination(game);
  const destinationUnit = game.data?.units.find((unit) => unit.id === destination?.unit_id);
  const outsideUnit = destination?.unit_id !== game.activeUnit?.id;
  const allDone = Boolean(game.data?.missions.length)
    && game.data.missions.every((mission) => game.progress.completed.includes(mission.id));
  const goNext = () => {
    if (allDone) game.navigate("cards");
    else if (destination) {
      if (outsideUnit) game.selectUnit(destination.unit_id);
      else game.enterScene(destination);
    }
  };
  const label = allDone ? "复习单词"
    : outsideUnit && destinationUnit ? `前往第${destinationUnit.number}单元 · ${destinationUnit.title}`
      : `去${destination?.location || "地图"}看看`;

  return (
    <section className="map-companion" aria-label={game.companion.name + " 学习伙伴"}>
      <button className="companion-portrait" onClick={() => setOpen(!open)}
        disabled={game.busy} aria-label={"和 " + game.companion.name + " 聊聊"} aria-expanded={open}>
        <Mia expression={open ? "ponder" : "smile"} />
        <span className="companion-name">{game.companion.name} <MessageCircle size={18} /></span>
      </button>
      {open && (
        <div className="companion-dialogue" role="region" aria-label="下一步去哪儿">
          <button className="companion-close" aria-label="关闭伙伴对话" onClick={() => setOpen(false)}><X size={18} /></button>
          <strong>下一步去哪儿</strong>
          <p aria-live="polite">{game.activeUnit?.id === "schulzeit" && !game.unitCompleted ? mapGreeting(game) : mapRecommendation(game)}</p>
          <button className="companion-next" onClick={goNext}
            disabled={game.busy || (!allDone && !destination)}>
            {label}<ArrowRight size={18} />
          </button>
        </div>
      )}
    </section>
  );
}
