// Display-only estimate, derived during render. The server sets the real fee.
const VIDEO_RATE = 0.8;
export default function FeeSummary({ doctor, visitType }) {
  const base = doctor?.consultationFee;
  const fee = base && (visitType === 'video' ? Math.round(VIDEO_RATE * base) : base);
  return <p>Payable fee: ₹{fee ?? '___'}</p>;
}
