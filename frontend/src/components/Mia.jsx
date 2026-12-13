import { useWardrobe } from "@/context/WardrobeContext";
import { useCompanion } from "@/context/CompanionContext";
import { SIRIN_APPEARANCES, sirinLabel, sirinSpriteStyle } from "./sirinAppearance";
import useMiaBlink from "./useMiaBlink";
import { OUTFIT_APPEARANCES, MIA_EXPRESSIONS, miaSpriteStyle } from "./miaAppearance";

export default function Mia({ expression = "smile", className = "", outfit, character }) {
  const wardrobe = useWardrobe();
  const companion = useCompanion();
  const characterId = character || (outfit ? (SIRIN_APPEARANCES[outfit] ? "sirin" : "mia") : companion?.id) || "mia";
  const sirin = characterId === "sirin";
  const outfitId = outfit || wardrobe?.inventory.equipped_by_character?.[characterId]
    || (sirin ? "sirin-default" : wardrobe?.inventory.equipped || "school-uniform");
  const appearance = sirin
    ? SIRIN_APPEARANCES[outfitId] || SIRIN_APPEARANCES["sirin-default"]
    : OUTFIT_APPEARANCES[outfitId] || OUTFIT_APPEARANCES["school-uniform"];
  const name = Object.hasOwn(MIA_EXPRESSIONS, expression) ? expression : "smile";
  const blink = useMiaBlink(name === "smile");
  const frame = blink ? "blink" : name;

  return (
    <div className={"mia-portrait " + className} role="img"
      aria-label={sirin ? sirinLabel(name) : appearance.labels?.[name] || MIA_EXPRESSIONS[name].label}
      data-expression={name} data-blink={blink ? "closed" : "open"}
      data-character={characterId} data-outfit={appearance.id}>
      <div key={characterId + appearance.id + name}
        className={"mia-sprite " + (name === "smile" ? "is-idle" : "")}
        style={sirin ? sirinSpriteStyle(frame, appearance.id) : miaSpriteStyle(frame, appearance.id)} />
    </div>
  );

}
