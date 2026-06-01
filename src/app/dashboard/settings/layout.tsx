import { SettingsNav } from "@/features/settings/settings-nav";

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold">Settings</h1>
      <div className="mt-4">
        <SettingsNav />
      </div>
      <div className="mt-6">{children}</div>
    </div>
  );
}
