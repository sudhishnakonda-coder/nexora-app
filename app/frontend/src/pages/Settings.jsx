import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";

export default function Settings() {
  const { user } = useAuth();
  const [notifs, setNotifs] = useState({ email: true, push: true, weekly: false });
  const [dark, setDark] = useState(false);

  return (
    <div className="space-y-6" data-testid="settings-page">
      <div>
        <div className="text-xs font-semibold uppercase tracking-widest text-slate-500">Settings</div>
        <h1 className="mt-1 text-3xl md:text-4xl font-display font-semibold text-slate-900 tracking-tight">Preferences</h1>
        <p className="mt-1 text-slate-500 text-sm">Manage your profile, security, and workspace</p>
      </div>

      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="bg-white border border-slate-200 rounded-xl p-1 h-auto">
          {[
            ["profile", "Profile"], ["business", "Business"], ["security", "Security"],
            ["notifications", "Notifications"], ["subscription", "Subscription"],
          ].map(([v, l]) => (
            <TabsTrigger key={v} value={v} data-testid={`settings-tab-${v}`} className="text-sm data-[state=active]:bg-slate-900 data-[state=active]:text-white rounded-lg px-4 py-2">{l}</TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="profile" className="mt-6">
          <div className="card-soft p-6 md:p-8">
            <h3 className="font-display font-semibold text-slate-900 text-lg">Profile</h3>
            <div className="mt-6 flex items-center gap-5">
              <Avatar className="w-20 h-20"><AvatarImage src={user?.avatar} /><AvatarFallback>{user?.name?.[0]}</AvatarFallback></Avatar>
              <div>
                <button className="text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-4 py-2 transition">Change avatar</button>
                <div className="text-xs text-slate-500 mt-2">JPG or PNG, up to 2MB</div>
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-5 mt-6">
              {[["Full name", user?.name], ["Email", user?.email]].map(([l, v]) => (
                <div key={l}>
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">{l}</label>
                  <input defaultValue={v} className="mt-1.5 w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none" />
                </div>
              ))}
            </div>
            <div className="mt-6 flex justify-end">
              <button onClick={() => toast.success("Profile updated")} data-testid="settings-save-profile" className="text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-5 py-2.5 shadow-lg shadow-blue-600/20 transition">Save changes</button>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="business" className="mt-6">
          <div className="card-soft p-6 md:p-8 space-y-5">
            <h3 className="font-display font-semibold text-slate-900 text-lg">Business information</h3>
            <div className="grid md:grid-cols-2 gap-5">
              {[["Business name", user?.business], ["Industry", "Retail"], ["Country", "United States"], ["Currency", "USD ($)"]].map(([l, v]) => (
                <div key={l}>
                  <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">{l}</label>
                  <input defaultValue={v} className="mt-1.5 w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none" />
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="security" className="mt-6">
          <div className="card-soft p-6 md:p-8 space-y-5">
            <h3 className="font-display font-semibold text-slate-900 text-lg">Security</h3>
            {[["Current password"], ["New password"], ["Confirm password"]].map(([l]) => (
              <div key={l}>
                <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">{l}</label>
                <input type="password" className="mt-1.5 w-full px-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none" />
              </div>
            ))}
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <div>
                <div className="font-medium text-slate-900">Two-factor authentication</div>
                <div className="text-xs text-slate-500 mt-0.5">Add extra security to your account</div>
              </div>
              <Switch data-testid="settings-2fa-switch" />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="notifications" className="mt-6">
          <div className="card-soft p-6 md:p-8 divide-y divide-slate-100">
            {[
              ["Email notifications", "Get order + billing updates", "email"],
              ["Push notifications", "Real-time alerts on your device", "push"],
              ["Weekly digest", "AI-powered performance recap", "weekly"],
            ].map(([t, d, k]) => (
              <div key={k} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                <div>
                  <div className="font-medium text-slate-900">{t}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{d}</div>
                </div>
                <Switch data-testid={`settings-notif-${k}`} checked={notifs[k]} onCheckedChange={(v) => setNotifs({ ...notifs, [k]: v })} />
              </div>
            ))}
            <div className="flex items-center justify-between py-4">
              <div>
                <div className="font-medium text-slate-900">Dark mode</div>
                <div className="text-xs text-slate-500 mt-0.5">Coming soon</div>
              </div>
              <Switch data-testid="settings-dark-mode" checked={dark} onCheckedChange={setDark} />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="subscription" className="mt-6">
          <div className="card-soft p-6 md:p-8">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-widest text-emerald-600">Current plan</div>
                <div className="mt-2 text-2xl font-display font-semibold text-slate-900">Pro · $49/month</div>
                <div className="text-sm text-slate-500 mt-1">Unlimited products, AI insights, priority support</div>
              </div>
              <button className="text-sm font-medium bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-4 py-2 transition">Manage</button>
            </div>
            <div className="mt-6 grid md:grid-cols-3 gap-4">
              {[["Products", "Unlimited"], ["Team seats", "5 / 10"], ["AI credits", "8.5k / 20k"]].map(([l, v]) => (
                <div key={l} className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold">{l}</div>
                  <div className="mt-1.5 font-display font-semibold text-slate-900">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
