import { useEffect, useState } from "react";

function InstallButton() {
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };

    const handleAppInstalled = () => {
      setInstallPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) {
      return;
    }

    const promptEvent = installPrompt;
    await promptEvent.prompt();
    await promptEvent.userChoice;
    setInstallPrompt(null);
  };

  if (!installPrompt) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={handleInstallClick}
      style={{
        backgroundColor: "#B8812A",
        color: "#111111",
        border: "none",
        borderRadius: "6px",
        fontWeight: 600,
        padding: "10px 16px",
        cursor: "pointer",
      }}
    >
      Install app
    </button>
  );
}

export default InstallButton;