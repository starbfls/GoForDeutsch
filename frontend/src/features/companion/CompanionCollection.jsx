import Mia from "@/components/Mia";
import { useCompanion } from "@/context/CompanionContext";
import "./schoolStory.css";

export default function CompanionCollection({ game }) {
  const companion = useCompanion();
  return <section className="companion-collection" aria-label="学习伙伴">
    <h2>学习伙伴</h2>
    {companion.error && <div className="connection-error" role="alert"><span>{companion.error}</span><button onClick={companion.refresh}>重试</button></div>}
    <div className="companion-options">{companion.state.catalog.map((item) =>
      <article key={item.id} className={"companion-option " + (companion.id === item.id ? "is-selected" : "")} data-companion={item.id}>
        <Mia character={item.id} expression="smile" />
        <div><h3>{item.name}</h3>
          <p>{item.id === "mia" ? "一起尝试，也一起进步。" : item.unlocked ? "喜欢读书，也喜欢和朋友一起唱歌。" : "完成音乐教室的三个练习后解锁。"}</p>
          <button className="secondary-button" disabled={companion.busy || !item.unlocked || companion.id === item.id}
            onClick={async () => { if (await companion.select(item.id)) game.setToast(item.name + " 已成为当前学习伙伴。"); }}>
            {companion.id === item.id ? "当前伙伴" : item.unlocked ? "选择伙伴" : "尚未解锁 · " + companion.state.unlock_completed + "/3"}
          </button>
        </div>
      </article>)}</div>
  </section>;
}
