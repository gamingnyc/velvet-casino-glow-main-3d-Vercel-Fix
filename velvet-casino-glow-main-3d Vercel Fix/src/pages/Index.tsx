import casinoBg from "@/assets/casino-bg.png";
import logo from "@/assets/logo.png";
import DustParticles from "@/components/DustParticles";
import RPSRouletteGame from "@/components/RPSRouletteGame";

const Index = () => {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Background image — the uploaded casino room with curtains & chandeliers */}
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `url(${casinoBg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      />

      {/* Subtle vignette to deepen edges */}
      <div
        className="absolute inset-0 z-[1]"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, hsl(15 10% 4% / 0.5) 80%, hsl(15 10% 4% / 0.85) 100%)",
        }}
      />

      {/* Left chandelier glow */}
      <div
        className="glow-pulse absolute z-[5]"
        style={{
          top: "2%",
          left: "22%",
          width: "260px",
          height: "300px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, hsl(38 85% 60% / 0.45) 0%, hsl(35 70% 45% / 0.15) 40%, transparent 70%)",
        }}
      />

      {/* Right chandelier glow */}
      <div
        className="glow-pulse absolute z-[5]"
        style={{
          top: "2%",
          right: "22%",
          width: "260px",
          height: "300px",
          borderRadius: "50%",
          background:
            "radial-gradient(circle, hsl(38 85% 60% / 0.45) 0%, hsl(35 70% 45% / 0.15) 40%, transparent 70%)",
          animationDelay: "2s",
        }}
      />

      {/* Warm ambient spill between chandeliers */}
      <div
        className="glow-pulse absolute z-[4]"
        style={{
          top: "0",
          left: "50%",
          transform: "translateX(-50%)",
          width: "500px",
          height: "350px",
          borderRadius: "50%",
          background:
            "radial-gradient(ellipse, hsl(35 60% 50% / 0.1) 0%, transparent 70%)",
          animationDelay: "1s",
        }}
      />

      {/* Dust particles */}
      <DustParticles count={50} />

      {/* Content overlay */}
      <div className="relative z-20 flex min-h-screen flex-col items-center justify-center px-6 py-16">
        {/* Logo */}
        <img src={logo} alt="RPS Showdown Spin Logo" className="max-w-2xl w-full px-4 drop-shadow-2xl" />

        <div className="-mt-6 text-center space-y-1">
          <p className="font-body text-lg tracking-wider text-foreground">
            2 OF 3 WINS &nbsp;|&nbsp; WIN ON HIT OR BEAT &nbsp;|&nbsp; 1.5X PAYOUT
          </p>
          <p className="font-body text-lg text-gold tracking-wider">
            JOKER — 40:1 PAYOUT
          </p>
        </div>

        {/* Roulette Game */}
        <div className="mt-12 w-full max-w-4xl">
          <RPSRouletteGame />
        </div>
      </div>

      {/* Bottom gradient fade */}
      <div
        className="absolute bottom-0 left-0 right-0 z-[15] h-32"
        style={{
          background: "linear-gradient(to top, hsl(15 10% 6%) 0%, transparent 100%)",
        }}
      />
    </div>
  );
};

export default Index;
