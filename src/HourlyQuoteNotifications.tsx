import { useEffect, useState } from "react";
import { Bell, BellOff, Check, X } from "lucide-react";

const QUOTES = [
  { title: "Anime-inspired wisdom", body: "A long journey is still made of the step you choose today." },
  { title: "Success reminder", body: "Consistency is quiet. Results make the noise." },
  { title: "Anime-inspired wisdom", body: "Even the strongest hero has to begin as a beginner." },
  { title: "Focus reminder", body: "Protect your attention; it is one of your most valuable resources." },
  { title: "Success reminder", body: "You do not need a perfect day. You need one honest next step." },
  { title: "Anime-inspired wisdom", body: "Courage is not having every answer; it is being willing to learn." },
  { title: "Learning reminder", body: "Mistakes are information. Use them to improve your next attempt." },
  { title: "Success reminder", body: "Small efforts repeated often become meaningful progress." },
  { title: "Anime-inspired wisdom", body: "Your path does not need to look like someone else's adventure." },
  { title: "Mindset reminder", body: "Pause, think clearly, and choose what deserves your energy." },
  { title: "Success reminder", body: "Build a routine that helps your future self." },
  { title: "Anime-inspired wisdom", body: "A quiet comeback is still a comeback. Keep learning." },
  { title: "Focus reminder", body: "One focused task is better than ten half-started ones." },
  { title: "Success reminder", body: "Progress is not always fast, but practice makes it visible." },
  { title: "Wisdom reminder", body: "Be curious enough to change your mind when evidence changes." },
  { title: "Anime-inspired wisdom", body: "The next chapter starts with the choice you make now." },
  { title: "Success reminder", body: "Do the useful thing, even when nobody is watching." },
  { title: "Learning reminder", body: "Understanding grows when you try before checking the solution." },
  { title: "Anime-inspired wisdom", body: "You can be patient with yourself and serious about your goals." },
  { title: "Success reminder", body: "Make today a little stronger than yesterday." }
];

const STORAGE_KEY = "jee-vault-hourly-quotes-enabled";
const INTERVAL_MS = 60 * 60 * 1000;

async function sendQuoteNotification() {
  const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
  const options: NotificationOptions = {
    body: quote.body,
    icon: new URL("./icon-192.png", document.baseURI).toString(),
    badge: new URL("./icon-192.png", document.baseURI).toString(),
    tag: "jee-vault-hourly-quote",
    renotify: false,
    data: { url: new URL("./", document.baseURI).toString() }
  };
  if ("serviceWorker" in navigator) {
    const registration = await navigator.serviceWorker.ready;
    await registration.showNotification("JEE Vault · " + quote.title, options);
  } else {
    new Notification("JEE Vault · " + quote.title, options);
  }
}

export default function HourlyQuoteNotifications() {
  const [enabled, setEnabled] = useState(() => localStorage.getItem(STORAGE_KEY) === "true");
  const [permission, setPermission] = useState<NotificationPermission>(() =>
    "Notification" in window ? Notification.permission : "denied"
  );
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!enabled || permission !== "granted") return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible" || document.visibilityState === "hidden") {
        void sendQuoteNotification().catch(error => console.warn("Quote notification:", error));
      }
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [enabled, permission]);

  async function enable() {
    if (!("Notification" in window)) {
      setMessage("This browser does not support notifications.");
      return;
    }
    try {
      const result = Notification.permission === "default"
        ? await Notification.requestPermission()
        : Notification.permission;
      setPermission(result);
      if (result !== "granted") {
        setMessage(result === "denied" ? "Allow notifications for JEE Vault in Android site settings." : "Notification permission was not granted.");
        return;
      }
      localStorage.setItem(STORAGE_KEY, "true");
      setEnabled(true);
      setMessage("Hourly quotes enabled while JEE Vault stays open.");
      await sendQuoteNotification();
    } catch {
      setMessage("Could not enable notifications. Check browser permission and try again.");
    }
  }

  function disable() {
    localStorage.setItem(STORAGE_KEY, "false");
    setEnabled(false);
    setMessage("Hourly quote notifications turned off.");
  }

  return <div className="hourlyQuotes">
    <button className={"hourlyQuotesTrigger " + (enabled ? "isEnabled" : "")} onClick={() => setOpen(value => !value)} aria-expanded={open} aria-label="Hourly quote notification settings">
      {enabled ? <Bell size={17}/> : <BellOff size={17}/>}
      <span>{enabled ? "Hourly quotes on" : "Hourly quotes"}</span>
    </button>
    {open && <section className="hourlyQuotesPanel" aria-label="Hourly quote settings">
      <div className="hourlyQuotesHeading"><b><Bell size={17}/> Quote notifications</b><button onClick={() => setOpen(false)} aria-label="Close"><X size={16}/></button></div>
      <p>Get an anime-inspired or success quote every hour.</p>
      <div className="hourlyQuotesStatus"><span className={enabled ? "statusDot active" : "statusDot"}/>{enabled ? "Enabled" : "Off"} · {permission === "granted" ? "Browser permission granted" : "Permission needed"}</div>
      {!enabled
        ? <button className="primary compact" onClick={() => void enable()}><Bell size={16}/> Enable hourly quotes</button>
        : <button className="secondary compact" onClick={disable}><BellOff size={16}/> Turn off notifications</button>}
      <small>Important: this lightweight version sends hourly reminders while the app remains open. Android may pause timers in the background, and closing the app stops them. Reliable notifications while the app is closed need a push server, which is not connected yet.</small>
      {message && <div className="hourlyQuotesMessage" role="status"><Check size={14}/>{message}</div>}
    </section>}
  </div>;
}
