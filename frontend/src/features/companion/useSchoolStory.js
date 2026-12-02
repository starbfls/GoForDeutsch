import { useCallback, useEffect, useRef, useState } from "react";
import { SCHOOL_STORIES } from "./schoolStories";

// No lesson is started until the introduction has been read and saved.
export default function useSchoolStory({ companion, startActual, prepare, notify }) {
  const [story, setStory] = useState(null);
  const requestVersion = useRef(0);
  const invalidate = useCallback(() => { requestVersion.current++; }, []);
  useEffect(() => invalidate, [invalidate]);
  const clear = () => { invalidate(); setStory(null); };
  const start = async (chosen) => {
    if (!chosen) return;
    const version = ++requestVersion.current;
    if (chosen.unit_id !== "schulzeit") return startActual(chosen);
    const state = companion.ready ? companion.state : await companion.refresh();
    if (version !== requestVersion.current) return;
    if (!state) { notify("伙伴信息暂时未加载，请稍后重试。"); return; }
    const script = SCHOOL_STORIES[chosen.chapter_id];
    if (script && !state.stories_seen.includes(script.id)) {
      if (prepare(chosen) === false) return;
      setStory({ script, mission: chosen, index: 0 });
    } else await startActual(chosen);
  };
  const next = async () => {
    if (!story || companion.busy) return;
    if (story.index < story.script.turns.length - 1) {
      setStory({ ...story, index: story.index + 1 });
      return;
    }
    const version = requestVersion.current;
    const acknowledged = await companion.acknowledge(story.script.id);
    if (version !== requestVersion.current) return;
    if (!acknowledged) {
      notify("对话记录暂时未保存，请再试一次。");
      return;
    }
    const chosen = story.mission;
    setStory(null);
    await startActual(chosen);
  };
  return { story, start, next, clear };
}
