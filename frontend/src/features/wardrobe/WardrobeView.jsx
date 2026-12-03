import { useState } from "react";
import { ArrowRight, LockKeyhole, Shirt } from "lucide-react";
import { useWardrobe } from "@/context/WardrobeContext";
import { useCompanion } from "@/context/CompanionContext";
import CompanionCollection from "@/features/companion/CompanionCollection";
import OutfitCard from "./OutfitCard";
import "./wardrobe.css";

export default function WardrobeView({ game, shop = false }) {
  const { inventory, busy, error, equip, purchase, refresh } = useWardrobe();
  const companion = useCompanion();
  const [choice, setChoice] = useState(null);
  const character = choice || companion.id;
  const name = character === "sirin" ? "Sirin" : "Mia";
  const characterUnlocked = character === "mia" || Boolean(inventory.character_unlocked?.sirin);
  const equipped = inventory.equipped_by_character?.[character] || (character === "mia" ? inventory.equipped : "sirin-default");
  const [notice, setNotice] = useState(null);
  const noticeId = notice?.inventory === inventory ? notice.id : null;
  const items = inventory.catalog.filter((item) => (item.character || "mia") === character && (shop ? item.source !== "default" : item.owned));
  const act = async (id) => {
    setNotice(null);
    const item = inventory.catalog.find((outfit) => outfit.id === id);
    if (shop && item && !item.owned && inventory.wallet.balance < item.price) {
      setNotice({ id, inventory });
      return;
    }
    const result = await (shop ? purchase(id) : equip(id));
    if (result.code === "insufficient_coins") { setNotice({ id, inventory }); return; }
    if (result.ok) {
      game.setToast(shop ? "服装已放入背包。" : name + " 服装已更换。");
      if (shop) await game.load();
    }
  };
  return <div className="wardrobe-view">
    {!shop && <CompanionCollection game={game} />}
    {error && <div className="connection-error" role="alert"><span>{error}</span><button onClick={refresh}>重试</button></div>}
    <div className="wardrobe-characters" role="group" aria-label="选择服装角色">
      {["mia", "sirin"].map((id) => <button key={id} type="button" aria-pressed={character === id}
        data-wardrobe-character={id} onClick={() => { setChoice(id); setNotice(null); }}>{id === "mia" ? "Mia" : "Sirin"}</button>)}
    </div>
    {shop && !inventory.shop_unlocked ? <section className="shop-locked">
      <LockKeyhole size={32} /><h2>完成服装店，开启商店</h2>
      <p>服装店 {inventory.unlock_completed}/{inventory.unlock_total} · 通关获得粉格常服</p>
      <button className="primary-button" onClick={() => game.selectUnit("einkaufen")}>去服装店看看 <ArrowRight size={20} /></button>
    </section> : !characterUnlocked ? <section className="shop-locked">
      <LockKeyhole size={32} /><h2>先邀请 Sirin 成为学习伙伴</h2>
      <p>完成第四单元音乐教室的三个练习后，即可为她换装。</p>
      <button className="primary-button" onClick={() => game.selectUnit("schulzeit")}>前往第四单元 <ArrowRight size={20} /></button>
    </section> : <>
      <div className="wardrobe-heading"><p><Shirt size={21} />{shop ? "为 " + name + " 挑选服装。" : "为 " + name + " 换装。"}</p>
      <button className="text-button" onClick={() => game.navigate(shop ? "backpack" : "shop")}>{shop ? "打开背包" : "逛逛商店"}<ArrowRight size={18} /></button></div>
      {inventory.catalog.length === 0 && !error && <p role="status">正在打开背包…</p>}
      <div className="outfit-grid">{items.map((item) => <OutfitCard key={item.id} item={item} equipped={equipped === item.id} busy={busy} shop={shop} onAction={act} insufficientFunds={shop && noticeId === item.id} onDismissNotice={() => setNotice(null)} />)}</div>
    </>}
  </div>;
}
