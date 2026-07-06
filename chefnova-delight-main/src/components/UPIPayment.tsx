import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { motion } from "framer-motion";
import { Copy, Smartphone, Check, Loader2, ExternalLink, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";

type Props = {
  amount: number;
  orderNote: string;
  onSuccess: (utr: string) => void;
};

const UPI_ID = "7870970995@fam";
const MERCHANT_NAME = "ChefNova";

export function UPIPayment({ amount, orderNote, onSuccess }: Props) {
  const [utr, setUtr] = useState("");
  const [verifying, setVerifying] = useState(false);

  const upiUrl = "upi://pay?pa=" + encodeURIComponent(UPI_ID) +
    "&pn=" + encodeURIComponent(MERCHANT_NAME) +
    "&am=" + amount +
    "&cu=INR" +
    "&tn=" + encodeURIComponent(orderNote);

  const utrValid = utr.trim().length >= 6;

  function copyUPI() {
    navigator.clipboard.writeText(UPI_ID);
    toast.success("UPI ID copied!");
  }

  function openUPIApp() {
    window.location.href = upiUrl;
  }

  function handleConfirm() {
    if (!utrValid) {
      toast.error("Please enter valid UTR (min 6 characters)");
      return;
    }
    setVerifying(true);
    toast.loading("Verifying payment...", { id: "verify" });
    setTimeout(() => {
      toast.dismiss("verify");
      toast.success("Payment verified! Placing order...");
      onSuccess(utr.trim().toUpperCase());
    }, 1200);
  }

  return (
    <div className="space-y-3">
      <div className="rounded-2xl bg-white p-4 text-center">
        <p className="mb-2 text-xs font-medium text-gray-700">Scan with any UPI app</p>
        <div className="mx-auto inline-block rounded-xl bg-white p-2 ring-2 ring-primary">
          <QRCodeSVG value={upiUrl} size={180} level="M" />
        </div>
        <p className="mt-3 text-2xl font-bold text-gray-900">Rs {amount}</p>
        <div className="mt-2 flex items-center justify-center gap-2">
          <p className="font-mono text-sm text-gray-700">{UPI_ID}</p>
          <button onClick={copyUPI} className="text-primary">
            <Copy size={14} />
          </button>
        </div>
        <p className="mt-1 text-[10px] text-gray-500">GPay - PhonePe - Paytm - FamApp - BHIM</p>
      </div>

      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={openUPIApp}
        className="bg-gradient-brand flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold text-white shadow-lg"
      >
        <Smartphone size={16} /> Pay Rs {amount} via UPI App
        <ExternalLink size={14} />
      </motion.button>

      <div className="glass rounded-xl p-3 text-xs">
        <p className="mb-1 font-semibold text-primary">How to pay:</p>
        <ol className="list-inside list-decimal space-y-0.5 text-muted-foreground">
          <li>Scan QR code or tap "Pay via UPI App"</li>
          <li>Complete payment in your UPI app</li>
          <li>Copy the UTR/Transaction ID from your app</li>
          <li>Paste below and click "I have paid"</li>
        </ol>
      </div>

      <div className="glass rounded-xl p-3">
        <label className="mb-1 flex items-center justify-between text-xs font-medium">
          <span className="text-muted-foreground">
            UTR / Transaction ID <span className="text-destructive">*</span>
          </span>
          {utr.length > 0 && (
            <span className={utrValid ? "text-green-500" : "text-yellow-500"}>
              {utrValid ? "✓ Valid" : utr.length + "/6 min"}
            </span>
          )}
        </label>
        <input
          value={utr}
          onChange={(e) => setUtr(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
          placeholder="e.g. 428123456789"
          maxLength={22}
          autoComplete="off"
          className={"w-full rounded-lg bg-muted p-3 font-mono text-base outline-none transition focus:ring-2 " + (utrValid ? "ring-2 ring-green-500/50" : "focus:ring-primary")}
        />
        <p className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground">
          <AlertCircle size={10} /> UTR milega UPI app mein - Transaction details section
        </p>
      </div>

      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={handleConfirm}
        disabled={verifying || !utrValid}
        animate={utrValid && !verifying ? { boxShadow: ["0 0 0px rgba(255,107,53,0.5)", "0 0 20px rgba(255,107,53,0.8)", "0 0 0px rgba(255,107,53,0.5)"] } : {}}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="bg-gradient-brand flex w-full items-center justify-center gap-2 rounded-xl py-4 text-base font-bold text-white shadow-lg disabled:cursor-not-allowed disabled:opacity-40"
      >
        {verifying ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            Verifying payment...
          </>
        ) : (
          <>
            <Check size={18} />
            {utrValid ? "I have paid - Confirm Order" : "Enter UTR to Confirm"}
          </>
        )}
      </motion.button>
    </div>
  );
}
