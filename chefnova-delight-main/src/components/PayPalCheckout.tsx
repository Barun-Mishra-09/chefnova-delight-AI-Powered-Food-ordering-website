import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";

type Props = {
  amount: number;
  onSuccess: (paymentId: string) => void;
  onError: (error: string) => void;
};

export function PayPalCheckout({ amount, onSuccess, onError }: Props) {
  const clientId = import.meta.env.VITE_PAYPAL_CLIENT_ID as string;

  if (!clientId) {
    return <p className="text-sm text-red-500">PayPal not configured</p>;
  }

  const usdAmount = (amount / 83).toFixed(2);

  return (
    <div className="rounded-2xl bg-white p-3">
      <p className="mb-2 text-xs text-gray-700">
        Amount: Rs {amount} (approx ${usdAmount} USD)
      </p>
      <PayPalScriptProvider options={{ clientId, currency: "USD", intent: "capture" }}>
        <PayPalButtons
          style={{ layout: "vertical", color: "gold", shape: "rect", label: "pay" }}
          createOrder={(_data, actions) => {
            return actions.order.create({
              intent: "CAPTURE",
              purchase_units: [{
                amount: { currency_code: "USD", value: usdAmount },
                description: "ChefNova Food Order",
              }],
            });
          }}
          onApprove={async (_data, actions) => {
            try {
              const details = await actions.order?.capture();
              const paymentId = details?.id || "PAYPAL-" + Date.now();
              onSuccess(paymentId);
            } catch (err: any) {
              onError(err?.message || "Payment failed");
            }
          }}
          onError={(err: any) => {
            console.error("PayPal error:", err);
            onError("Payment failed. Please try again.");
          }}
          onCancel={() => onError("Payment cancelled")}
        />
      </PayPalScriptProvider>
    </div>
  );
}
