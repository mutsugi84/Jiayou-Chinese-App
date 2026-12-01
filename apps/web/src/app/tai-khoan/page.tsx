import Link from "next/link";
import { Button } from "@jiayou/ui/button";
import { supabaseServer } from "@/platform/supabase";
import copy from "@/i18n/vi.json";
import { accountAction } from "./actions";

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
              <p>{user.email}</p>
              <p>{text.syncMessage}</p>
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
              <form action={accountAction}>
                <Button type="submit" name="intent" value="google">{text.google}</Button>
              </form>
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
          {client && !user && <><Link href="/tai-khoan">{text.link.login}</Link>
            <Link href="/tai-khoan?mode=password-login">{text.passwordLogin}</Link>
            <Link href="/tai-khoan?mode=register">{text.link.register}</Link>
            <Link href="/tai-khoan?mode=recover">{text.link.recover}</Link></>}
          <Link href="/">{text.link.today}</Link>
        </p>
      </div>
    </section>
  );
}
