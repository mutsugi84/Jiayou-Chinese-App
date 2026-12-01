import Link from "next/link";
import { Button } from "@jiayou/ui/button";
import { supabaseServer } from "@/platform/supabase";
import copy from "@/i18n/vi.json";
import { accountAction } from "./actions";
import { getLocalAccountAdmin } from "@/platform/account-admin";

function isAccountStatus(status: string): status is keyof typeof copy.account.status {
  return Object.hasOwn(copy.account.status, status);
}

export default async function Account({ searchParams }: {
  searchParams: Promise<{ mode?: string; status?: string }>;
}) {
  const { mode, status } = await searchParams;
  const message = status && isAccountStatus(status) ? copy.account.status[status] : null;
  const text = copy.account;
  const client = await supabaseServer();
  const user = client ? (await client.auth.getUser()).data.user : null;
  const profile = client && user
    ? (await client.from("profiles").select("display_name,address_style,goal,level,minutes_per_session").eq("user_id", user.id).maybeSingle()).data
    : null;
  const isPassword = mode === "password" && !!user;
  const isRecover = mode === "recover";
  const isRegister = mode === "register";
  const isPasswordLogin = mode === "password-login";
  const isPasswordless = !user && !isRecover && !isRegister && !isPasswordLogin;
  const title = isPassword ? text.title.password : user ? text.title.account :
    isRecover ? text.title.recover : isRegister ? text.title.register : text.title.login;

  return (
    <section className="account">
      <h1>{title}</h1>
      <div className="card">
        {message && <p role="status">{message}</p>}
        {!client ? <p>{text.localMessage}</p> :
          user && !isPassword ? (
            <>
              <p>{user.email}</p><nav className="account-actions" aria-label="Hồ sơ"><Link prefetch={false} href="/progress">Tiến bộ</Link><Link prefetch={false} href="/cai-dat">Cài đặt</Link></nav>
              <form id="profile" action={accountAction}>
                <label>{text.nameQuestion}<input name="displayName" autoComplete="nickname" maxLength={24} defaultValue={profile?.display_name ?? ""} required /></label>
                <p>{text.nameHint}</p>
                <label>{text.addressStyleLabel}<select name="addressStyle" defaultValue={profile?.address_style ?? "to_cau"}>
                  {Object.entries(text.addressStyles).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select></label>
                <label htmlFor="profile-goal">{text.goalLabel}</label><select id="profile-goal" name="goal" defaultValue={profile?.goal ?? ""}>
                  <option value="">{text.skipProfileField}</option>
                  {Object.entries(text.goals).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
                <label>{text.levelLabel}<select name="level" defaultValue={profile?.level ?? "zero"}>
                  {Object.entries(text.levels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select></label>
                <label>{text.minutesLabel}<select name="minutes" defaultValue={profile?.minutes_per_session ?? 10}>
                  {[5, 10, 15, 20].map((value) => <option key={value} value={value}>{value}</option>)}
                </select></label>
                <Button type="submit" name="intent" value="profile">{text.saveName}</Button>
                {!profile?.display_name && <Link prefetch={false} href="/">{text.skipOnboarding}</Link>}
              </form>
              <p>{text.syncMessage}</p>
              <a href="/api/account/export" download>{text.exportData}</a>
              {getLocalAccountAdmin() && <details>
                <summary>{text.deleteAccount}</summary>
                <form action={accountAction}>
                  <label><input type="checkbox" name="confirmDelete" required />{text.confirmDelete}</label>
                  <Button type="submit" name="intent" value="delete-account">{text.deleteAccount}</Button>
                </form>
              </details>}
              {process.env.NODE_ENV === "development" && <DraftImport scope={user.id} />}
              <form action={accountAction}>
                <Button type="submit" name="intent" value="logout">{text.submit.logout}</Button>
              </form>
            </>
          ) : isPasswordless ? (
            <>
              <form action={accountAction}>
                <label>{text.emailLabel}<input type="email" name="email" autoComplete="email" maxLength={254} required /></label>
                <Button type="submit" name="intent" value="magic">{text.magicLink}</Button>
              </form>
              {process.env.JIAYOU_ENABLE_GOOGLE_OAUTH === "1" && <form action={accountAction}>
                <Button type="submit" name="intent" value="google">{text.google}</Button>
              </form>}
            </>
          ) : (
            <form action={accountAction}>
              {!isPassword && <label>{text.emailLabel}<input type="email" name="email" autoComplete="email" maxLength={254} required /></label>}
              {!isRecover && <label>{text.passwordLabel}<input type="password" name="password"
                autoComplete={isPassword || isRegister ? "new-password" : "current-password"}
                minLength={isPassword || isRegister ? 8 : undefined} maxLength={72} required /></label>}
              <Button type="submit" name="intent" value={isPassword ? "password" : isRecover ? "recover" : isRegister ? "register" : "login"}>
                {isRecover ? text.submit.recover : title}
              </Button>
            </form>
          )}
        <p className="account-actions">
          {client && !user && <><Link prefetch={false} href="/tai-khoan">{text.link.login}</Link>
            <Link prefetch={false} href="/tai-khoan?mode=password-login">{text.passwordLogin}</Link>
            <Link prefetch={false} href="/tai-khoan?mode=register">{text.link.register}</Link>
            <Link prefetch={false} href="/tai-khoan?mode=recover">{text.link.recover}</Link></>}
          <Link prefetch={false} href="/">{text.link.today}</Link>
        </p>
      </div>
    </section>
  );
}

async function DraftImport({ scope }: { scope: string }) {
  const { ImportProgress } = await import("@/modules/phase1/import-progress");
  return <ImportProgress scope={scope} />;
}
