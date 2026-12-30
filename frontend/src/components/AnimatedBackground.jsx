const FLOATING_ITEMS = [
  { text: "7", left: "4%", size: "3.4rem", duration: "18s", delay: "-2s", drift: "30px", opacity: 0.24, blur: "0px" },
  { text: "?", left: "12%", size: "4.6rem", duration: "23s", delay: "-11s", drift: "-36px", opacity: 0.2, blur: "0.5px" },
  { text: "42", left: "21%", size: "2.6rem", duration: "16s", delay: "-6s", drift: "24px", opacity: 0.26, blur: "0px" },
  { text: "19", left: "31%", size: "3rem", duration: "21s", delay: "-15s", drift: "-28px", opacity: 0.18, blur: "1px" },
  { text: "∞", left: "42%", size: "3.8rem", duration: "25s", delay: "-4s", drift: "34px", opacity: 0.18, blur: "1px" },
  { text: "88", left: "53%", size: "2.7rem", duration: "19s", delay: "-9s", drift: "-24px", opacity: 0.24, blur: "0px" },
  { text: "?", left: "63%", size: "4rem", duration: "22s", delay: "-17s", drift: "38px", opacity: 0.2, blur: "0.5px" },
  { text: "3", left: "73%", size: "3.2rem", duration: "17s", delay: "-3s", drift: "-32px", opacity: 0.25, blur: "0px" },
  { text: "64", left: "82%", size: "2.5rem", duration: "20s", delay: "-13s", drift: "26px", opacity: 0.22, blur: "0.5px" },
  { text: "99", left: "91%", size: "3.3rem", duration: "24s", delay: "-7s", drift: "-30px", opacity: 0.21, blur: "0.5px" },
  { text: "25", left: "8%", size: "2.1rem", duration: "26s", delay: "-20s", drift: "20px", opacity: 0.18, blur: "1px" },
  { text: "50", left: "48%", size: "2.4rem", duration: "15s", delay: "-12s", drift: "-22px", opacity: 0.23, blur: "0px" },
  { text: "12", left: "69%", size: "2rem", duration: "27s", delay: "-19s", drift: "24px", opacity: 0.17, blur: "1px" },
  { text: "100", left: "87%", size: "2.2rem", duration: "22s", delay: "-1s", drift: "-20px", opacity: 0.2, blur: "0.5px" },
  { text: "77", left: "36%", size: "2rem", duration: "20s", delay: "-8s", drift: "18px", opacity: 0.19, blur: "0.5px" },
  { text: "5", left: "58%", size: "2.2rem", duration: "18s", delay: "-14s", drift: "-20px", opacity: 0.21, blur: "0px" },
];

const STARS = [
  { left: "6%", top: "12%", size: "3px", delay: "0s", duration: "2.8s" },
  { left: "14%", top: "32%", size: "2px", delay: "0.9s", duration: "3.6s" },
  { left: "19%", top: "76%", size: "3.5px", delay: "1.4s", duration: "3.1s" },
  { left: "27%", top: "18%", size: "2.5px", delay: "0.3s", duration: "4.2s" },
  { left: "34%", top: "54%", size: "2px", delay: "2.1s", duration: "3.4s" },
  { left: "41%", top: "10%", size: "4px", delay: "0.7s", duration: "3.9s" },
  { left: "47%", top: "82%", size: "3px", delay: "1.8s", duration: "2.9s" },
  { left: "55%", top: "24%", size: "2.5px", delay: "1.1s", duration: "4.4s" },
  { left: "61%", top: "64%", size: "3.5px", delay: "0.4s", duration: "3.2s" },
  { left: "68%", top: "14%", size: "2px", delay: "2.4s", duration: "3.7s" },
  { left: "74%", top: "42%", size: "3px", delay: "1.5s", duration: "3.0s" },
  { left: "81%", top: "78%", size: "4px", delay: "0.2s", duration: "4.0s" },
  { left: "88%", top: "22%", size: "2.5px", delay: "1.9s", duration: "3.5s" },
  { left: "94%", top: "58%", size: "3px", delay: "0.6s", duration: "2.7s" },
  { left: "10%", top: "88%", size: "2.5px", delay: "2.2s", duration: "3.8s" },
  { left: "25%", top: "44%", size: "3px", delay: "1.2s", duration: "3.3s" },
  { left: "78%", top: "8%", size: "3px", delay: "2.6s", duration: "4.1s" },
  { left: "92%", top: "88%", size: "2.5px", delay: "0.8s", duration: "3.2s" },
];

const SHOOTING_STARS = [
  { top: "10%", left: "18%", delay: "0s", duration: "6.5s" },
  { top: "26%", left: "64%", delay: "2.3s", duration: "7.2s" },
  { top: "48%", left: "8%", delay: "4.1s", duration: "8.0s" },
  { top: "62%", left: "52%", delay: "1.4s", duration: "6.8s" },
];

export default function AnimatedBackground() {
  return (
    <div className="bg-scene" aria-hidden="true">
      <div className="aurora-beam aurora-beam-1" />
      <div className="aurora-beam aurora-beam-2" />
      <div className="bg-grid" />

      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />
      <div className="orb orb-4" />

      <div className="pulse-ring ring-1" />
      <div className="pulse-ring ring-2" />

      <div className="shooting-layer">
        {SHOOTING_STARS.map((star, idx) => (
          <span
            key={idx}
            className="shooting-star"
            style={{
              top: star.top,
              left: star.left,
              animationDelay: star.delay,
              animationDuration: star.duration,
            }}
          />
        ))}
      </div>

      <div className="floating-layer">
        {FLOATING_ITEMS.map((item, idx) => (
          <span
            key={idx}
            className="floating-token"
            style={{
              left: item.left,
              fontSize: item.size,
              animationDuration: item.duration,
              animationDelay: item.delay,
              "--drift-x": item.drift,
              "--token-opacity": item.opacity,
              filter: item.blur !== "0px" ? `blur(${item.blur})` : undefined,
            }}
          >
            {item.text}
          </span>
        ))}
      </div>

      <div className="sparkle-layer">
        {STARS.map((s, idx) => (
          <span
            key={idx}
            className="sparkle"
            style={{
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              animationDelay: s.delay,
              animationDuration: s.duration,
            }}
          />
        ))}
      </div>
    </div>
  );
}
