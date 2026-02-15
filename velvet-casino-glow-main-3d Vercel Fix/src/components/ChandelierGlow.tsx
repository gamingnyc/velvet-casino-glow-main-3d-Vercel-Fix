const ChandelierGlow = () => {
  return (
    <div className="absolute inset-0 pointer-events-none z-[5]">
      {/* Left chandelier glow */}
      <div
        className="glow-pulse absolute"
        style={{
          top: "5%",
          left: "20%",
          width: "300px",
          height: "300px",
          borderRadius: "50%",
          background: "radial-gradient(circle, hsl(40 90% 65% / 0.4) 0%, hsl(35 80% 50% / 0.1) 50%, transparent 70%)",
        }}
      />
      {/* Right chandelier glow */}
      <div
        className="glow-pulse absolute"
        style={{
          top: "5%",
          right: "20%",
          width: "300px",
          height: "300px",
          borderRadius: "50%",
          background: "radial-gradient(circle, hsl(40 90% 65% / 0.4) 0%, hsl(35 80% 50% / 0.1) 50%, transparent 70%)",
          animationDelay: "2s",
        }}
      />
      {/* Center warm ambient */}
      <div
        className="glow-pulse absolute"
        style={{
          top: "0",
          left: "50%",
          transform: "translateX(-50%)",
          width: "600px",
          height: "400px",
          borderRadius: "50%",
          background: "radial-gradient(ellipse, hsl(35 70% 50% / 0.15) 0%, transparent 70%)",
          animationDelay: "1s",
        }}
      />
      {/* Bottom warm glow on table */}
      <div
        className="absolute"
        style={{
          bottom: "0",
          left: "50%",
          transform: "translateX(-50%)",
          width: "80%",
          height: "200px",
          background: "radial-gradient(ellipse at bottom, hsl(140 35% 22% / 0.2) 0%, transparent 70%)",
        }}
      />
    </div>
  );
};

export default ChandelierGlow;
