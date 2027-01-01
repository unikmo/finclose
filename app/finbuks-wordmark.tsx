export default function FinbuksWordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`finbuks-wordmark ${className}`.trim()}>
      Finbuks<span className="finbuks-wordmark-dot">.</span>
    </span>
  );
}
