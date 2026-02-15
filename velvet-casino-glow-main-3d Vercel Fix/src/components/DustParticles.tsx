import { useMemo } from "react";

interface DustParticle {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  reverse: boolean;
  opacity: number;
}

const DustParticles = ({ count = 40 }: { count?: number }) => {
  const particles = useMemo<DustParticle[]>(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      size: Math.random() * 3 + 1,
      duration: Math.random() * 15 + 10,
      delay: Math.random() * 15,
      reverse: Math.random() > 0.5,
      opacity: Math.random() * 0.6 + 0.2,
    }));
  }, [count]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
      {particles.map((p) => (
        <div
          key={p.id}
          className={p.reverse ? "dust-particle-reverse" : "dust-particle"}
          style={{
            position: "absolute",
            left: p.left,
            bottom: "-10px",
            width: `${p.size}px`,
            height: `${p.size}px`,
            borderRadius: "50%",
            backgroundColor: `hsl(40 80% 70% / ${p.opacity})`,
            boxShadow: `0 0 ${p.size * 2}px hsl(40 80% 65% / 0.3)`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
};

export default DustParticles;
