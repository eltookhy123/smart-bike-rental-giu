import { useEffect, useState } from "react";

function OfflineBanner() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      style={{
        backgroundColor: "#B8812A",
        color: "#111111",
        fontWeight: 600,
        textAlign: "center",
        padding: "12px",
      }}
    >
      You are offline. Showing saved data.
    </div>
  );
}

export default OfflineBanner;