import { useState } from "react";
import { CircleHelp, Lightbulb, MessageCircle } from "lucide-react";
import Mia from "@/components/Mia";
import SchoolStory from "@/features/companion/SchoolStory";
import TaskContext from "./TaskContext";
import { sceneGuide } from "@/features/companion/dialogue";
import "@/features/companion/companion.css";
export default function SceneStage({ game, children }) {
  const [talk, setTalk] = useState(false);
  const { scene, run, busy, expression, speech, pending } = game;
  const message = !run && talk ? sceneGuide(scene.id, game.companion.id).observe : speech;
  return (
    <section
      className={`lesson-scene scene-${scene.id} ${game.story ? "has-story" : ""} ${run?.step?.mode ? "has-task-context" : ""}`}
      aria-label={`${scene.location}场景`}
    >
      <div
        className="scene-art"
        style={{ backgroundImage: `url('${scene.image}')` }}
      />
      {game.story && <SchoolStory game={game} />}
      {!game.story && <>
      {run?.step && <TaskContext step={run.step} feedback={game.feedback} />}
      <div className="lesson-mia">
        <button
          className="scene-companion-button"
          aria-label={"和场景里的 " + game.companion.name + " 聊聊"}
          aria-expanded={talk}
          disabled={busy}
          onClick={() => setTalk(!talk)}
        >
          <Mia
            expression={busy ? "thinking" : talk && !run ? "talking" : expression}
          />
        </button>
      </div>
      <div className="dialogue-box" aria-live="polite">
        <strong>{game.companion.name}</strong>
        <p>{busy ? "想一想…" : message}</p>
        {talk && run && !run.completed && (
          <div className="scene-companion-actions">
            <button
              disabled={busy || Boolean(pending)}
              onClick={() => {
                setTalk(false);
                game.turn("hint");
              }}
            >
              <Lightbulb size={16} />
              给一点线索
            </button>
            <button
              disabled={busy || Boolean(pending)}
              onClick={() => {
                setTalk(false);
                game.setAskOpen(true);
                setTimeout(
                  () => document.querySelector("#mia-question")?.focus(),
                  0,
                );
              }}
            >
              <CircleHelp size={16} />
              我想问问
            </button>
          </div>
        )}
        {!run && !talk && (
          <button className="scene-talk-trigger" onClick={() => setTalk(true)}>
            <MessageCircle size={16} />和 {game.companion.name} 聊聊
          </button>
        )}
      </div>
      </>}
      {!game.story && children}
    </section>
  );
}
