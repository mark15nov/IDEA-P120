export function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const sizeClasses = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-4xl",
  };

  return (
    <div className={`font-bold tracking-tight ${sizeClasses[size]}`}>
      <span className="text-steel-dark">AE</span>
      <span className="gradient-text">VO</span>
    </div>
  );
}
