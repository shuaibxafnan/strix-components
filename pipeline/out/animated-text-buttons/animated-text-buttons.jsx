const EFFECTS = {
  jumping: {
    label: "Jumping",
    bg: "#275efe",
    text: "#ffffff",
    shadow: "#275efe",
    letters: "group-hover:[&>span]:animate-[move_var(--duration)_linear_var(--d)]",
    vars: {
      "--move": "-4px",
      "--duration": "0.5s",
      "--shadow-active": "0 3px 1px rgba(0, 0, 0, 0.2)",
    },
  },
  smoke: {
    label: "Smoke",
    bg: "#2F3545",
    text: "#ffffff",
    shadow: "#151924",
    letters: "group-hover:[&>span]:animate-[smoke_1s_linear_var(--d)]",
    vars: {
      "--move": "12px",
      "--move-y": "-8px",
      "--blur": "4px",
    },
  },
  drive: {
    label: "Drive",
    bg: "#ffffff",
    text: "#275efe",
    shadow: "#0c1621",
    letters:
      "group-hover:[&>span]:origin-[50%_100%] group-hover:[&>span]:animate-[drive_1s_linear_var(--d)]",
    vars: {
      "--move": "16px",
      "--skew": "25deg",
      "--skew-fast": "40deg",
      "--skew-bounce": "-12px",
    },
  },
};

export default function AnimatedTextButtons({
  effect = "jumping",
  label = null,
  bgColor = null,
  textColor = null,
  shadowColor = null,
  fontSize = "16px",
  letterSpacing = "0.5px",
  className = "",
}) {
  const preset = EFFECTS[effect] || EFFECTS.jumping;
  const text = label ?? preset.label;
  const shadow = shadowColor ?? preset.shadow;

  return (
    <div
      className={`w-full h-screen flex items-center justify-center overflow-hidden font-sans ${className}`}
    >
      <button
        className="group relative block outline-none border-0 font-medium rounded-[24px] cursor-pointer transition-all duration-500 ease-out select-none [box-shadow:0_2px_8px_-1px_var(--sh-rest)] hover:[box-shadow:0_4px_20px_-2px_var(--sh-hover)] hover:-translate-y-1"
        style={{
          padding: "16px 32px",
          fontSize,
          lineHeight: fontSize,
          letterSpacing,
          backgroundColor: bgColor ?? preset.bg,
          color: textColor ?? preset.text,
          "--sh-rest": `color-mix(in srgb, ${shadow} 32%, transparent)`,
          "--sh-hover": `color-mix(in srgb, ${shadow} 50%, transparent)`,
          ...preset.vars,
        }}
      >
        <div className={`flex ${preset.letters}`}>
          {text.split("").map((char, index) => (
            <span
              key={index}
              className="block [backface-visibility:hidden] not-italic"
              style={{ "--d": `${(index + 1) / 20}s` }}
            >
              {char === " " ? "\u00A0" : char}
            </span>
          ))}
        </div>
      </button>

      <style>{`
        @keyframes move {
          40% {
            transform: translateY(var(--move));
            text-shadow: var(--shadow-active);
          }
        }

        @keyframes smoke {
          45%,
          55% {
            filter: blur(var(--blur));
          }
          50%,
          50.1% {
            opacity: 0;
          }
          25%,
          75% {
            transform: translateX(0);
          }
          50% {
            transform: translateX(var(--move)) translateY(var(--move-y));
          }
          50.1% {
            transform: translateX(calc(var(--move) * -1));
          }
        }

        @keyframes drive {
          40% {
            opacity: 1;
          }
          55% {
            transform: skewX(var(--skew)) translateX(var(--move));
          }
          56% {
            transform: skewX(var(--skew-fast))
              translateX(calc(var(--move) * -1));
          }
          55%,
          56% {
            opacity: 0;
          }
          75% {
            transform: skewX(var(--skew));
          }
          85% {
            transform: skewX(var(--skew-bounce));
          }
        }
      `}</style>
    </div>
  );
}