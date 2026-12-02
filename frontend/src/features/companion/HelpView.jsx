import { useRef, useState } from "react";
import Mia from "@/components/Mia";
import { LEARNING_TOPICS } from "./qaTopics";
import "./qa.css";

export default function HelpView({ game }) {
  const [selected, setSelected] = useState("study");
  const answer = useRef(null);
  const profileTopics = (game.companion.profile?.topics || game.data?.companion?.topics || []).map((topic) => ({
    ...topic, paragraphs: [topic.message],
  }));
  const learningTopics = LEARNING_TOPICS.map((topic) =>
    topic.id === "wardrobe" && game.companion.id === "sirin"
      ? { ...topic, paragraphs: [topic.paragraphs[0], "商店里的服装目前属于 Mia，可以在背包为她更换。切换回来时，她会继续穿你选的那一套。"] }
      : topic);
  const groups = [
    { title: "学习与关卡", topics: learningTopics },
    { title: "认识 " + game.companion.name, topics: profileTopics },
  ];
  const current = [...learningTopics, ...profileTopics].find((topic) => topic.id === selected) || LEARNING_TOPICS[0];
  const choose = (id) => {
    setSelected(id);
    requestAnimationFrame(() => answer.current?.scrollIntoView({ block: "nearest" }));
  };
  return (
    <div className="qa-layout">
      <aside className="qa-mia-panel" aria-label={game.companion.name + " 学习伙伴"}>
        <Mia expression={current.expression} />
        <div className="qa-mia-copy"><h2>{game.companion.name}</h2><p>有想问的吗？我们一起看看。</p></div>
      </aside>
      <div className="qa-content">
        <section ref={answer} className="qa-answer" aria-labelledby="qa-answer-title" aria-live="polite" aria-atomic="true">
          <span className="qa-speaker">{game.companion.name}</span>
          <h2 id="qa-answer-title">{current.label}</h2>
          {current.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </section>
        <div className="qa-topics">
          {groups.filter((group) => group.topics.length).map((group) => (
            <section key={group.title}>
              <h2>{group.title}</h2>
              <div className="qa-topic-buttons" role="group" aria-label={group.title}>
                {group.topics.map((topic) => (
                  <button key={topic.id} aria-pressed={current.id === topic.id}
                    aria-controls="qa-answer-title" onClick={() => choose(topic.id)}>{topic.label}</button>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
