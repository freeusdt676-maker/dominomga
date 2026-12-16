import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import santa from "@/assets/santa-body.webp.asset.json";
import hand from "@/assets/santa-hand.webp.asset.json";
import { newYearCountdown } from "@/lib/newYearCountdown";

export default function FestiveWelcome() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const remaining = newYearCountdown(now);

  return (
    <section className="festive-welcome" aria-label="Tongasoa amin’ny taona vaovao 2027">
      <div className="festive-stars" aria-hidden="true">✧ <span>✦</span> ✧</div>
      <div className="festive-intro">
        <div className="santa-scene" role="img" aria-label="Dadabe Noël milalao domy sy mikopakopaka tanana">
          <div className="santa-character">
            <img src={santa.url} className="santa-body" alt="" width="325" height="615" />
            <img src={hand.url} className="santa-hand" alt="" width="69" height="108" />
          </div>
          <div className="santa-table" aria-hidden="true">
            <span className="holiday-domino holiday-domino-one">⠿<i />⠿</span>
            <span className="holiday-domino holiday-domino-two">⠛<i />⠛</span>
            <span className="holiday-domino holiday-domino-play">⠿<i />⠛</span>
          </div>
        </div>
        <div className="festive-copy">
          <p className="eyebrow inline-flex items-center gap-1.5"><Sparkles size={12} /> Fety miaraka amintsika</p>
          <h2 className="festive-greeting">NY "DOMINO MGA" DIA MIRARY ANAO HAHATRATRA NY NOËL ARY TAONA VAOVAO 2027</h2>
          <p>Dadabe Noël miarahaba anao.<br />Andao hilalao domy!</p>
        </div>
      </div>
      <div className="new-year-heading">{remaining.complete ? "Tratry ny taona vaovao 2027!" : "Miandry ny taona vaovao 2027"}</div>
      <div className="new-year-countdown" role="timer" aria-label="Fanisana miandry ny taona 2027">
        {[[remaining.days, "Andro"], [remaining.hours, "Ora"], [remaining.minutes, "Minitra"], [remaining.seconds, "Segondra"]].map(([value, label]) => (
          <div className="countdown-unit" key={label}><strong>{String(value).padStart(2, "0")}</strong><span>{label}</span></div>
        ))}
      </div>
      <p className="new-year-zone">1 Janoary 2027 · 00:00 · Ora Madagasikara</p>
    </section>
  );
}