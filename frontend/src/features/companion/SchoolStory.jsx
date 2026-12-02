import { ArrowRight } from "lucide-react";
import Mia from "@/components/Mia";
import "./schoolStory.css";

export default function SchoolStory({ game }) {
  const { script, index } = game.story;
  const turn = script.turns[index];
  return <section className="school-story" aria-label={script.title} aria-live="polite">
    <div className="story-portraits" aria-hidden="true">
      {["mia", "sirin"].map((id) => <Mia key={id} character={id}
        expression={turn.who === id ? turn.expression : "smile"}
        className={turn.who === id ? "story-active" : "story-listening"} />)}
    </div>
    <div className="story-message">
      <span className="story-title">{script.title} · {index + 1}/{script.turns.length}</span>
      <strong>{turn.who === "mia" ? "Mia" : "Sirin"}</strong>
      <p>{turn.text}</p>
      <button className="primary-button story-next" disabled={game.companion.busy}
        onClick={game.nextStory}>{index === script.turns.length - 1 ? "开始练习" : "继续"}<ArrowRight size={19} /></button>
    </div>
  </section>;
}
