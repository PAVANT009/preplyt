import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

type Tab = "profile" | "appearance" | "notifications" | "account";

const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
  {
    id: "profile",
    label: "Profile",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <circle cx="8" cy="5" r="3" />
        <path d="M2 14c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      </svg>
    ),
  },
  {
    id: "appearance",
    label: "Appearance",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <circle cx="8" cy="8" r="6" />
        <path d="M8 2v2M8 12v2M2 8h2M12 8h2" />
      </svg>
    ),
  },
  {
    id: "notifications",
    label: "Notifications",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path d="M8 1a5 5 0 0 1 5 5v3l1.5 2h-13L3 9V6a5 5 0 0 1 5-5z" />
        <path d="M6.5 13a1.5 1.5 0 0 0 3 0" />
      </svg>
    ),
  },
  {
    id: "account",
    label: "Account",
    icon: (
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <rect x="2" y="2" width="12" height="12" rx="2" />
        <path d="M5 8h6M5 5h6M5 11h4" />
      </svg>
    ),
  },
];

function Toggle({ defaultChecked = false }: { defaultChecked?: boolean }) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <button
      onClick={() => setChecked(!checked)}
      className={`relative w-10 h-5 rounded-full transition-colors duration-200 focus:outline-none ${
        checked ? "bg-primary" : "bg-muted"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-background shadow transition-transform duration-200 ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

function ProfileSection() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-card-foreground">
          Profile
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your public profile information.
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 select-none items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary">
          JD
        </div>
        <div className="flex flex-col gap-1">
          <button className="rounded-lg border border-border px-3 py-1.5 text-left text-sm transition-colors hover:bg-muted">
            Upload photo
          </button>
          <button className="px-3 py-1.5 text-left text-sm text-muted-foreground transition-colors hover:text-foreground">
            Remove
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">
            First name
          </label>
          <input
            type="text"
            defaultValue="Jane"
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground transition focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/50"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">
            Last name
          </label>
          <input
            type="text"
            defaultValue="Doe"
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground transition focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/50"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-foreground">Username</label>
        <input
          type="text"
          defaultValue="@janedoe"
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground transition focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/50"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-foreground">Bio</label>
        <textarea
          rows={3}
          defaultValue="Frontend developer. Coffee enthusiast."
          className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground transition focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/50"
        />
      </div>

      <button className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
        Save changes
      </button>
    </div>
  );
}

const accentColors = [
  { bg: "bg-primary", ring: "ring-primary" },
  { bg: "bg-secondary", ring: "ring-secondary" },
  { bg: "bg-accent", ring: "ring-accent" },
  { bg: "bg-muted", ring: "ring-muted" },
  { bg: "bg-destructive", ring: "ring-destructive" },
  { bg: "bg-chart-1", ring: "ring-chart-1" },
];

function AppearanceSection() {
  const [selected, setSelected] = useState(0);
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-card-foreground">
          Appearance
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Customize how the interface looks.
        </p>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-foreground">Theme</label>
        <select className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground transition focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/50">
          <option>System default</option>
          <option>Light</option>
          <option>Dark</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">
          Accent color
        </label>
        <p className="text-xs text-muted-foreground">
          Choose from the app&apos;s built-in palette.
        </p>
        <div className="flex gap-2 mt-1">
          {accentColors.map((c, i) => (
            <button
              key={i}
              onClick={() => setSelected(i)}
              className={`w-7 h-7 rounded-full ${c.bg} transition-all ${
                selected === i
                  ? `ring-2 ring-offset-2 ring-offset-background ${c.ring}`
                  : ""
              }`}
            />
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-foreground">Font size</label>
        <select className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground transition focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/50">
          <option>Small</option>
          <option selected>Medium</option>
          <option>Large</option>
        </select>
      </div>

      <button className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
        Save changes
      </button>
    </div>
  );
}

const notificationItems = [
  {
    label: "Email notifications",
    desc: "Receive updates via email",
    defaultChecked: true,
  },
  {
    label: "Push notifications",
    desc: "Get notified in your browser",
    defaultChecked: true,
  },
  {
    label: "Product updates",
    desc: "News about new features",
    defaultChecked: false,
  },
  {
    label: "Marketing emails",
    desc: "Tips, offers, and promotions",
    defaultChecked: false,
  },
  {
    label: "Security alerts",
    desc: "Sign-ins and account changes",
    defaultChecked: true,
  },
];

function NotificationsSection() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-card-foreground">
          Notifications
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Control what you get notified about.
        </p>
      </div>
      <div className="divide-y divide-border">
        {notificationItems.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between py-3.5"
          >
            <div>
              <p className="text-sm font-medium text-foreground">
                {item.label}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {item.desc}
              </p>
            </div>
            <Toggle defaultChecked={item.defaultChecked} />
          </div>
        ))}
      </div>
    </div>
  );
}

function AccountSection() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-card-foreground">
          Account
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your account details and security.
        </p>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-foreground">
          Email address
        </label>
        <input
          type="email"
          defaultValue="jane@example.com"
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground transition focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/50"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-foreground">
          Current password
        </label>
        <input
          type="password"
          defaultValue="password123"
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground transition focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/50"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">
            New password
          </label>
          <input
            type="password"
            placeholder="Enter new password"
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground transition placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/50"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">
            Confirm password
          </label>
          <input
            type="password"
            placeholder="Confirm new password"
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground transition placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/50"
          />
        </div>
      </div>

      <button className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90">
        Update password
      </button>

      <hr className="border-border" />

      <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-4">
        <p className="text-sm font-semibold text-destructive">Delete account</p>
        <p className="mb-3 mt-1 text-xs text-muted-foreground">
          This will permanently delete your account and all associated data.
          This action cannot be undone.
        </p>
        <button className="rounded-lg border border-destructive/30 px-3 py-1.5 text-sm text-destructive transition-colors hover:bg-destructive/10">
          Delete my account
        </button>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/_app/settings")({
  component: Settings,
});

function Settings() {
  const [activeTab, setActiveTab] = useState<Tab>("profile");

  return (
    <div className="flex items-start min-h-[90vh] justify-center bg-background p-1  text-foreground">
      <div className=" w-full overflow-hidden ">
        {/* Top tab bar */}
        <div className="border-b border-border px-2">
          <div className="flex">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
                  activeTab === tab.id
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                }`}
              >
                <span
                  className={
                    activeTab === tab.id
                      ? "text-primary"
                      : "text-muted-foreground"
                  }
                >
                  {tab.icon}
                </span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {activeTab === "profile" && <ProfileSection />}
          {activeTab === "appearance" && <AppearanceSection />}
          {activeTab === "notifications" && <NotificationsSection />}
          {activeTab === "account" && <AccountSection />}
        </div>
      </div>
    </div>
  );
}
