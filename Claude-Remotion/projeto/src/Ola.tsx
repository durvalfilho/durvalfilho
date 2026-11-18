import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

// Vídeo de teste: 3 segundos, formato vertical (Reels/Stories).
export const Ola = () => {
  const frame = useCurrentFrame();
  const opacidade = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0a0a0a",
        justifyContent: "center",
        alignItems: "center",
        color: "#D97757",
        fontSize: 120,
        fontFamily: "sans-serif",
        fontWeight: 900,
        opacity: opacidade,
      }}
    >
      Olá, Remotion!
    </AbsoluteFill>
  );
};
