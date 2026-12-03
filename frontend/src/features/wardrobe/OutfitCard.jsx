import { Check, Coins } from "lucide-react";
import Mia from "@/components/Mia";
import PurchaseNotice from "./PurchaseNotice";

export default function OutfitCard({ item, equipped, busy, shop = false, onAction, insufficientFunds = false, onDismissNotice }) {
  const buying = shop && !item.owned;
  const noticeId = `purchase-notice-${item.id}`;
  return <article className={`outfit-card ${equipped ? "is-equipped" : ""}`} data-outfit-card={item.id}>
    <div className="outfit-preview"><Mia character={item.character || "mia"} outfit={item.id} expression="smile" /></div>
    <div className="outfit-card-body">
      <h2>{item.name}</h2>
      <p>{equipped ? <><Check size={18} /> 正在穿着</> : item.owned ? "已获得" : <><Coins size={18} /> {item.price} 金币</>}</p>
      <div className="outfit-action">
        {insufficientFunds && <PurchaseNotice id={noticeId} onDismiss={onDismissNotice} />}
        <button type="button" className={buying ? "primary-button" : "secondary-button"} disabled={busy || equipped || (shop && item.owned)} aria-describedby={insufficientFunds ? noticeId : undefined} onClick={() => onAction(item.id)}>
          {buying ? "购买服装" : equipped ? "已穿着" : shop ? "已拥有" : "换上这套"}
        </button>
      </div>
    </div>
  </article>;
}
