import { X } from "lucide-react";

export default function PurchaseNotice({ id, onDismiss }) {
  return (
    <div id={id} className="purchase-notice" role="alert" aria-atomic="true">
      <strong>金币不足，暂时无法购买。</strong>
      <span lang="de">Du hast nicht genug Münzen.</span>
      <button
        type="button"
        className="purchase-notice-close"
        aria-label="关闭金币不足提示"
        onClick={onDismiss}
      >
        <X size={17} aria-hidden="true" />
      </button>
    </div>
  );
}
